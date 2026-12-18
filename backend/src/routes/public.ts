import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { signVisitorToken, verifyVisitorToken } from '../lib/auth.js';
import { getEntitlements } from '../lib/entitlements.js';
import { generateGroundedReply } from '../ai/rag.js';
import {
  evaluateAutomations,
  recordKnowledgeGapIfNeeded,
  scorePurchaseIntent
} from '../services/intelligence.js';
import { recordResolutionEvent } from '../services/verify.js';
import { realtimeHub } from '../ws/hub.js';

const sessionSchema = z.object({
  workspaceId: z.string().min(1),
  visitorToken: z.string().optional(),
  name: z.string().max(100).optional(),
  email: z.string().email().optional(),
  currentUrl: z.string().max(500).optional(),
  os: z.string().max(80).optional(),
  browser: z.string().max(80).optional()
});

const publicMessageSchema = z.object({
  workspaceId: z.string().min(1),
  conversationId: z.string().optional(),
  clientMessageId: z.string().max(120).optional(),
  body: z.string().min(1).max(4000)
});

const publicLeadSchema = z.object({
  workspaceId: z.string().min(1),
  conversationId: z.string().optional(),
  name: z.string().max(100).optional(),
  email: z.string().email(),
  company: z.string().max(120).optional(),
  requirements: z.string().max(1500).optional()
});

export async function registerPublicRoutes(app: FastifyInstance) {
  app.get('/api/v1/public/widget-config/:workspaceId', async (req, reply) => {
    const { workspaceId } = req.params as { workspaceId: string };
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { widgetConfig: true }
    });
    if (!workspace || !workspace.widgetConfig) {
      return reply.code(404).send({ error: 'Widget configuration not found' });
    }
    const entitlements = getEntitlements(workspace.plan);
    const cfg = workspace.widgetConfig;
    return {
      ...cfg,
      showBranding: entitlements.canRemoveBranding ? cfg.showBranding : true
    };
  });

  app.post('/api/v1/public/widget-ping', async (req, reply) => {
    const body = z.object({ workspaceId: z.string().min(1), host: z.string().max(255).optional() }).safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: 'Invalid ping payload' });
    const { workspaceId, host } = body.data;
    const website = await prisma.website.findFirst({
      where: { workspaceId, ...(host ? { domain: host } : {}) }
    });
    if (website) {
      await prisma.website.update({
        where: { id: website.id },
        data: { widgetLastPingAt: new Date(), verifiedAt: website.verifiedAt ?? new Date() }
      });
    }
    return { ok: true, pingedAt: new Date().toISOString() };
  });

  app.get('/api/v1/public/help-search/:workspaceId', async (req) => {
    const { workspaceId } = req.params as { workspaceId: string };
    const { q = '' } = req.query as { q?: string };
    const sources = await prisma.knowledgeSource.findMany({
      where: { workspaceId, approved: true, status: 'indexed' },
      take: 20
    });
    const term = q.trim().toLowerCase();
    const filtered = term
      ? sources.filter(
          (s) => s.title.toLowerCase().includes(term) || s.content.toLowerCase().includes(term)
        )
      : sources;
    return {
      results: filtered.slice(0, 6).map((s) => ({
        id: s.id,
        title: s.title,
        excerpt: s.content.slice(0, 180),
        url: s.sourceUrl
      }))
    };
  });

  app.post('/api/v1/public/sessions', async (req, reply) => {
    const parsed = sessionSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid session payload' });
    }
    const data = parsed.data;
    const workspace = await prisma.workspace.findUnique({ where: { id: data.workspaceId } });
    if (!workspace) return reply.code(404).send({ error: 'Workspace not found' });

    let visitor = null;
    if (data.visitorToken) {
      try {
        const claims = verifyVisitorToken(data.visitorToken);
        if (claims.workspaceId === data.workspaceId) {
          visitor = await prisma.visitor.findUnique({ where: { id: claims.visitorId } });
        }
      } catch {
        visitor = null;
      }
    }

    if (!visitor) {
      visitor = await prisma.visitor.create({
        data: {
          workspaceId: data.workspaceId,
          name: data.name ?? 'Website Visitor',
          email: data.email,
          currentUrl: data.currentUrl,
          os: data.os,
          browser: data.browser,
          isOnline: true,
          lastSeenAt: new Date()
        }
      });
    } else {
      visitor = await prisma.visitor.update({
        where: { id: visitor.id },
        data: {
          ...(data.name ? { name: data.name } : {}),
          ...(data.email ? { email: data.email } : {}),
          ...(data.currentUrl ? { currentUrl: data.currentUrl } : {}),
          isOnline: true,
          lastSeenAt: new Date()
        }
      });
    }

    const conversationRaw = await prisma.conversation.findFirst({
      where: { workspaceId: data.workspaceId, visitorId: visitor.id, status: { not: 'resolved' } },
      include: {
        messages: {
          where: { isInternalNote: false },
          orderBy: { createdAt: 'asc' },
          include: { answerReceipt: true }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    const conversation = conversationRaw
      ? {
          ...conversationRaw,
          tags: JSON.parse(conversationRaw.tagsJson || '[]'),
          messages: conversationRaw.messages.map((m) => ({
            ...m,
            answerReceipt: m.answerReceipt
              ? {
                  ...m.answerReceipt,
                  sources: JSON.parse(m.answerReceipt.sourcesJson || '[]')
                }
              : null
          }))
        }
      : null;

    const visitorToken = signVisitorToken({
      visitorId: visitor.id,
      workspaceId: data.workspaceId
    });

    return { visitor, visitorToken, conversation };
  });

  app.post('/api/v1/public/messages', async (req, reply) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.code(401).send({ error: 'Visitor session token required' });
    }
    let claims;
    try {
      claims = verifyVisitorToken(authHeader.slice(7));
    } catch {
      return reply.code(401).send({ error: 'Invalid visitor token' });
    }

    const parsed = publicMessageSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid message payload' });
    const { workspaceId, conversationId, clientMessageId, body } = parsed.data;
    if (claims.workspaceId !== workspaceId) {
      return reply.code(403).send({ error: 'Cross-tenant access denied' });
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { widgetConfig: true }
    });
    if (!workspace) return reply.code(404).send({ error: 'Workspace not found' });

    const entitlements = getEntitlements(workspace.plan);

    let conversation = conversationId
      ? await prisma.conversation.findFirst({
          where: { id: conversationId, workspaceId, visitorId: claims.visitorId }
        })
      : null;

    if (!conversation) {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const monthlyCount = await prisma.conversation.count({
        where: { workspaceId, createdAt: { gte: startOfMonth } }
      });
      if (monthlyCount >= entitlements.maxMonthlyConversations) {
        return reply.code(402).send({ error: 'Monthly conversation limit reached for current plan' });
      }
      conversation = await prisma.conversation.create({
        data: {
          workspaceId,
          visitorId: claims.visitorId,
          status: 'open',
          lastMessagePreview: body.slice(0, 120),
          unreadCount: 1
        }
      });
    } else if (clientMessageId) {
      const duplicate = await prisma.message.findFirst({
        where: { conversationId: conversation.id, clientMessageId }
      });
      if (duplicate) {
        return {
          conversation: { ...conversation, tags: JSON.parse(conversation.tagsJson || '[]') },
          visitorMessage: duplicate,
          aiMessage: null,
          deduplicated: true
        };
      }
    }

    const wasResolved = conversation.status === 'resolved';
    const visitorMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        workspaceId,
        clientMessageId: clientMessageId ?? null,
        senderType: 'visitor',
        senderId: claims.visitorId,
        senderName: 'Visitor',
        body
      }
    });

    if (wasResolved) {
      await recordResolutionEvent({
        workspaceId,
        conversationId: conversation.id,
        messageId: visitorMessage.id,
        category: 'reopened',
        reason: 'Visitor sent a new message on a previously resolved conversation',
        actorType: 'customer',
        actorId: claims.visitorId
      });
    }

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        status: 'open',
        lastMessageAt: new Date(),
        lastMessagePreview: body.slice(0, 120),
        unreadCount: { increment: 1 }
      }
    });

    realtimeHub.broadcastToConversation(workspaceId, conversation.id, 'message:created', visitorMessage);
    realtimeHub.broadcastToWorkspace(workspaceId, 'conversation:updated', { conversationId: conversation.id });

    await evaluateAutomations({
      workspaceId,
      triggerEvent: 'message.created',
      conversationId: conversation.id,
      text: body
    });

    let aiMessage = null;
    const withinSpendLimit =
      workspace.aiMonthlySpendLimitCents === 0 ||
      workspace.aiSpendCents < workspace.aiMonthlySpendLimitCents;
    const widgetAiEnabled = workspace.widgetConfig ? workspace.widgetConfig.aiEnabled : true;
    const canRunAi =
      !conversation.aiPaused &&
      widgetAiEnabled &&
      workspace.aiMode !== 'disabled' &&
      withinSpendLimit &&
      (workspace.aiCreditsUsed < entitlements.aiMonthlyCredits || Boolean(workspace.byokOpenAiKey));

    if (canRunAi) {
      const rag = await generateGroundedReply(workspaceId, body, {
        byokOpenAiKey: workspace.byokOpenAiKey,
        aiBaseUrl: workspace.aiBaseUrl,
        aiModel: workspace.aiModel
      });

      const isDraftOnly = workspace.aiMode === 'suggested' || workspace.aiMode === 'supervised';

      aiMessage = await prisma.message.create({
        data: {
          conversationId: conversation.id,
          workspaceId,
          senderType: 'ai',
          senderName: isDraftOnly ? 'Pincup AI (Draft)' : 'Pincup AI',
          body: rag.answer,
          isInternalNote: isDraftOnly
        }
      });

      const receipt = await prisma.answerReceipt.create({
        data: {
          messageId: aiMessage.id,
          conversationId: conversation.id,
          workspaceId,
          model: rag.model,
          confidence: rag.confidence,
          estimatedCostUsd: rag.estimatedCostUsd,
          promptTokens: rag.promptTokens,
          completionTokens: rag.completionTokens,
          sourcesJson: JSON.stringify(rag.sources),
          resolutionStatus: rag.needsHuman ? 'pending' : 'resolved'
        }
      });

      const addedCents = Math.round(rag.estimatedCostUsd * 100);
      await prisma.workspace.update({
        where: { id: workspaceId },
        data: {
          aiCreditsUsed: { increment: 1 },
          ...(addedCents > 0 ? { aiSpendCents: { increment: addedCents } } : {})
        }
      });

      await prisma.conversation.update({
        where: { id: conversation.id },
        data: {
          needsHuman: rag.needsHuman || isDraftOnly,
          aiConfidence: rag.confidence,
          ...(!isDraftOnly && !conversation.firstResponseAt ? { firstResponseAt: new Date() } : {}),
          ...(!isDraftOnly
            ? { lastMessageAt: new Date(), lastMessagePreview: rag.answer.slice(0, 120) }
            : {})
        }
      });

      // PINCUP Verify: AI reply is NEVER marked verified success without customer/human confirmation
      await recordResolutionEvent({
        workspaceId,
        conversationId: conversation.id,
        messageId: aiMessage.id,
        category: rag.needsHuman ? 'escalated' : 'unverified_ai_response',
        reason: rag.needsHuman
          ? 'AI lacked sufficient grounded sources or visitor requested human'
          : isDraftOnly
            ? 'AI drafted internal suggestion awaiting human approval'
            : 'AI replied with grounded sources; awaiting customer or human confirmation',
        actorType: 'ai',
        aiModel: rag.model,
        estimatedCostUsd: rag.estimatedCostUsd
      });

      if (rag.needsHuman) {
        await recordKnowledgeGapIfNeeded({
          workspaceId,
          conversationId: conversation.id,
          question: body
        });
        await evaluateAutomations({
          workspaceId,
          triggerEvent: 'ai.uncertain',
          conversationId: conversation.id,
          text: body
        });
      }

      const fullAiMessage = {
        ...aiMessage,
        answerReceipt: {
          ...receipt,
          sources: rag.sources
        }
      };
      if (!isDraftOnly) {
        realtimeHub.broadcastToConversation(workspaceId, conversation.id, 'message:created', fullAiMessage);
      } else {
        realtimeHub.broadcastToWorkspace(workspaceId, 'conversation:updated', { conversationId: conversation.id });
      }
      aiMessage = isDraftOnly ? null : fullAiMessage;
    }

    const updatedConvRaw = await prisma.conversation.findUnique({ where: { id: conversation.id } });
    const updatedConv = updatedConvRaw
      ? { ...updatedConvRaw, tags: JSON.parse(updatedConvRaw.tagsJson || '[]') }
      : null;
    return {
      conversation: updatedConv,
      visitorMessage,
      aiMessage
    };
  });

  app.post('/api/v1/public/leads', async (req, reply) => {
    const parsed = publicLeadSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid lead payload' });
    const data = parsed.data;

    const workspace = await prisma.workspace.findUnique({
      where: { id: data.workspaceId },
      select: { id: true }
    });
    if (!workspace) return reply.code(404).send({ error: 'Workspace not found' });

    if (data.conversationId) {
      const conv = await prisma.conversation.findFirst({
        where: { id: data.conversationId, workspaceId: data.workspaceId },
        select: { id: true }
      });
      if (!conv) return reply.code(404).send({ error: 'Conversation not found in workspace' });
    }

    const intent = scorePurchaseIntent(data.requirements ?? '');
    const lead = await prisma.lead.create({
      data: {
        workspaceId: data.workspaceId,
        conversationId: data.conversationId,
        name: data.name,
        email: data.email,
        company: data.company,
        requirements: data.requirements,
        intentScore: intent.score,
        intentLabel: intent.label,
        status: intent.label === 'high' ? 'qualified' : 'new'
      }
    });
    realtimeHub.broadcastToWorkspace(data.workspaceId, 'lead:created', lead);
    return reply.code(201).send({ lead });
  });
}
