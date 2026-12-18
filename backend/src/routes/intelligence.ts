import type { FastifyInstance } from 'fastify';

import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAgentAuth } from '../lib/auth.js';
import { getEntitlements, PLAN_CATALOG } from '../lib/entitlements.js';
import { safeFetchPublicText } from '../lib/ssrf.js';
import { escapeCsvCell } from '../lib/crypto.js';
import { exportWorkspaceBundle } from '../services/move.js';
import { recordAuditEvent } from '../services/verify.js';
import { computePrivacyPreservingAnalytics, runProductIntelligenceAnalysis } from '../services/intelligence.js';

export async function registerIntelligenceRoutes(app: FastifyInstance) {
  // Knowledge Base
  app.get('/api/v1/knowledge', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const sources = await prisma.knowledgeSource.findMany({
      where: { workspaceId: agent.workspaceId },
      orderBy: { createdAt: 'desc' }
    });
    return { sources };
  });

  app.post('/api/v1/knowledge', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const parsed = z
      .object({
        type: z.enum(['text', 'faq', 'doc']).default('text'),
        title: z.string().min(1).max(160),
        content: z.string().min(10).max(50_000)
      })
      .safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid knowledge source' });

    const source = await prisma.knowledgeSource.create({
      data: {
        workspaceId: agent.workspaceId,
        type: parsed.data.type,
        title: parsed.data.title,
        content: parsed.data.content,
        chunkCount: Math.max(1, Math.ceil(parsed.data.content.length / 420)),
        status: 'indexed',
        approved: true
      }
    });
    return reply.code(201).send({ source });
  });

  app.post('/api/v1/knowledge/ingest-url', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const parsed = z
      .object({
        url: z.string().url(),
        title: z.string().max(160).optional()
      })
      .safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Valid URL required' });

    try {
      const content = await safeFetchPublicText(parsed.data.url);
      const source = await prisma.knowledgeSource.create({
        data: {
          workspaceId: agent.workspaceId,
          type: 'url',
          title: parsed.data.title ?? new URL(parsed.data.url).hostname,
          sourceUrl: parsed.data.url,
          content,
          chunkCount: Math.max(1, Math.ceil(content.length / 420)),
          status: 'indexed',
          approved: true
        }
      });
      return reply.code(201).send({ source });
    } catch (err) {
      return reply.code(400).send({
        error: err instanceof Error ? err.message : 'Failed to ingest URL'
      });
    }
  });

  app.delete('/api/v1/knowledge/:id', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const { id } = req.params as { id: string };
    await prisma.knowledgeSource.deleteMany({
      where: { id, workspaceId: agent.workspaceId }
    });
    return { ok: true };
  });

  // Answer Receipts
  app.get('/api/v1/answer-receipts', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const receipts = await prisma.answerReceipt.findMany({
      where: { workspaceId: agent.workspaceId },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    return {
      receipts: receipts.map((r) => ({
        ...r,
        sources: JSON.parse(r.sourcesJson)
      }))
    };
  });

  app.post('/api/v1/answer-receipts/:id/correct', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const { id } = req.params as { id: string };
    const parsed = z.object({ humanCorrection: z.string().min(1).max(2000) }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Correction text required' });

    const receipt = await prisma.answerReceipt.findFirst({
      where: { id, workspaceId: agent.workspaceId }
    });
    if (!receipt) return reply.code(404).send({ error: 'Answer receipt not found' });

    const updated = await prisma.answerReceipt.update({
      where: { id },
      data: {
        humanCorrection: parsed.data.humanCorrection,
        resolutionStatus: 'corrected'
      }
    });
    return { receipt: { ...updated, sources: JSON.parse(updated.sourcesJson) } };
  });

  // Knowledge Gaps
  app.get('/api/v1/knowledge-gaps', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const gaps = await prisma.knowledgeGap.findMany({
      where: { workspaceId: agent.workspaceId },
      orderBy: [{ occurrenceCount: 'desc' }, { updatedAt: 'desc' }]
    });
    return {
      gaps: gaps.map((g) => ({
        ...g,
        sampleQuestions: JSON.parse(g.sampleQuestionsJson) as string[],
        conversationIds: JSON.parse(g.conversationIdsJson) as string[]
      }))
    };
  });

  app.post('/api/v1/knowledge-gaps/:id/approve', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const { id } = req.params as { id: string };
    const parsed = z
      .object({
        title: z.string().min(1).max(160),
        answer: z.string().min(5).max(10_000)
      })
      .safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Title and answer required' });

    const gap = await prisma.knowledgeGap.findFirst({
      where: { id, workspaceId: agent.workspaceId }
    });
    if (!gap) return reply.code(404).send({ error: 'Knowledge gap not found' });

    const source = await prisma.knowledgeSource.create({
      data: {
        workspaceId: agent.workspaceId,
        type: 'faq',
        title: parsed.data.title,
        content: parsed.data.answer,
        chunkCount: 1,
        status: 'indexed',
        approved: true
      }
    });

    const updatedGap = await prisma.knowledgeGap.update({
      where: { id },
      data: {
        status: 'approved',
        suggestedTitle: parsed.data.title,
        suggestedAnswer: parsed.data.answer
      }
    });

    return { gap: updatedGap, publishedSource: source };
  });

  // Revenue Inbox (Leads)
  app.get('/api/v1/leads', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const leads = await prisma.lead.findMany({
      where: { workspaceId: agent.workspaceId },
      orderBy: [{ intentScore: 'desc' }, { createdAt: 'desc' }]
    });
    return { leads };
  });

  app.patch('/api/v1/leads/:id', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const { id } = req.params as { id: string };
    const parsed = z
      .object({
        status: z.enum(['new', 'qualified', 'contacted', 'converted', 'archived']).optional(),
        ownerId: z.string().nullable().optional()
      })
      .safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid lead update' });
    await prisma.lead.updateMany({
      where: { id, workspaceId: agent.workspaceId },
      data: parsed.data
    });
    const lead = await prisma.lead.findFirst({ where: { id, workspaceId: agent.workspaceId } });
    return { lead };
  });

  app.get('/api/v1/leads/export', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const leads = await prisma.lead.findMany({
      where: { workspaceId: agent.workspaceId },
      orderBy: { createdAt: 'desc' }
    });
    const header = 'id,name,email,company,intentScore,intentLabel,status,createdAt\n';
    const rows = leads
      .map((l) =>
        [l.id, l.name ?? '', l.email, l.company ?? '', l.intentScore, l.intentLabel, l.status, l.createdAt.toISOString()]
          .map((v) => escapeCsvCell(v))
          .join(',')
      )
      .join('\n');
    reply.header('Content-Type', 'text/csv');
    return header + rows;
  });

  // Privacy-Preserving Customer & Operational Analytics (PINCUP Insights)
  app.get('/api/v1/insights/analytics', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const analytics = await computePrivacyPreservingAnalytics(agent.workspaceId);
    return { analytics };
  });

  // Product Intelligence
  app.get('/api/v1/insights', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const insights = await prisma.productInsight.findMany({
      where: { workspaceId: agent.workspaceId },
      orderBy: { mentionCount: 'desc' }
    });
    return {
      insights: insights.map((i) => ({
        ...i,
        conversationIds: JSON.parse(i.conversationIdsJson) as string[]
      }))
    };
  });

  app.post('/api/v1/insights/analyze', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const insights = await runProductIntelligenceAnalysis(agent.workspaceId);
    return {
      insights: insights.map((i) => ({
        ...i,
        conversationIds: JSON.parse(i.conversationIdsJson) as string[]
      }))
    };
  });

  // Automation Engine
  app.get('/api/v1/automations', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const rules = await prisma.automationRule.findMany({
      where: { workspaceId: agent.workspaceId },
      orderBy: { createdAt: 'desc' }
    });
    return { rules };
  });

  app.post('/api/v1/automations', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const workspace = await prisma.workspace.findUnique({ where: { id: agent.workspaceId } });
    if (!workspace) return reply.code(404).send({ error: 'Workspace not found' });
    const entitlements = getEntitlements(workspace.plan);
    if (!entitlements.hasAutomations) {
      return reply.code(402).send({ error: 'Automations require Growth or Agency plan' });
    }

    const parsed = z
      .object({
        name: z.string().min(1).max(120),
        triggerEvent: z.enum(['message.created', 'ai.uncertain', 'lead.intent_high', 'knowledge_gap.detected']),
        conditionField: z.string().default('body'),
        conditionValue: z.string().max(120).default(''),
        actionType: z.enum(['assign_team', 'escalate_human', 'create_lead', 'create_knowledge_gap', 'add_tag']),
        actionValue: z.string().max(120)
      })
      .safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid automation rule' });

    const rule = await prisma.automationRule.create({
      data: {
        workspaceId: agent.workspaceId,
        ...parsed.data
      }
    });
    return reply.code(201).send({ rule });
  });

  // Billing & Entitlements
  app.get('/api/v1/billing', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const workspace = await prisma.workspace.findUnique({ where: { id: agent.workspaceId } });
    if (!workspace) return reply.code(404).send({ error: 'Workspace not found' });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [websitesUsed, monthlyConversationsUsed, seatsUsed] = await Promise.all([
      prisma.website.count({ where: { workspaceId: agent.workspaceId } }),
      prisma.conversation.count({ where: { workspaceId: agent.workspaceId, createdAt: { gte: startOfMonth } } }),
      prisma.user.count({ where: { workspaceId: agent.workspaceId } })
    ]);

    return {
      plan: workspace.plan,
      entitlements: getEntitlements(workspace.plan),
      catalog: Object.values(PLAN_CATALOG),
      usage: {
        websitesUsed,
        monthlyConversationsUsed,
        seatsUsed,
        aiCreditsUsed: workspace.aiCreditsUsed
      }
    };
  });

  app.post('/api/v1/billing/change-plan', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    return reply.code(403).send({ error: 'Paid plans are unavailable during private beta.' });
  });

  // Security: Workspace Data Export
  app.get('/api/v1/export', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    return exportWorkspaceBundle(agent.workspaceId);
  });
}
