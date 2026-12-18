import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAgentAuth } from '../lib/auth.js';
import { getEntitlements, PLAN_CATALOG } from '../lib/entitlements.js';
import { encryptSecret, sanitizeWorkspace } from '../lib/crypto.js';
import { recordAuditEvent } from '../services/verify.js';

const aiSettingsSchema = z.object({
  aiMode: z.enum(['disabled', 'suggested', 'auto', 'supervised']).optional(),
  byokOpenAiKey: z.string().max(300).optional().nullable(),
  aiBaseUrl: z.literal("https://api.openai.com/v1").optional().nullable().or(z.literal('')),
  aiModel: z.string().max(120).optional().nullable(),
  aiMonthlySpendLimitCents: z.number().int().min(0).max(10_000_000).optional()
});

const inviteMemberSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.enum(['admin', 'agent']).default('agent')
});

export async function registerControlRoutes(app: FastifyInstance) {
  app.get('/api/v1/control/entitlements', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;

    const workspace = await prisma.workspace.findUnique({ where: { id: auth.workspaceId } });
    if (!workspace) return reply.code(404).send({ error: 'Workspace not found' });

    const startOfMonth = new Date();
    startOfMonth.setUTCDate(1);
    startOfMonth.setUTCHours(0, 0, 0, 0);

    const [websitesUsed, monthlyConversationsUsed, seatsUsed] = await Promise.all([
      prisma.website.count({ where: { workspaceId: auth.workspaceId } }),
      prisma.conversation.count({
        where: { workspaceId: auth.workspaceId, createdAt: { gte: startOfMonth } }
      }),
      prisma.user.count({ where: { workspaceId: auth.workspaceId } })
    ]);

    return {
      workspace: sanitizeWorkspace(workspace),
      entitlements: getEntitlements(workspace.plan),
      usage: {
        websitesUsed,
        monthlyConversationsUsed,
        seatsUsed,
        aiCreditsUsed: workspace.aiCreditsUsed
      },
      catalog: Object.values(PLAN_CATALOG)
    };
  });

  app.put('/api/v1/control/ai-settings', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;
    if (auth.role !== 'owner' && auth.role !== 'admin') {
      return reply.code(403).send({ error: 'Only workspace owners or admins can update AI settings' });
    }

    const parsed = aiSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid AI settings', details: parsed.error.flatten() });
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.aiMode !== undefined) data.aiMode = parsed.data.aiMode;
    if (parsed.data.aiModel !== undefined) data.aiModel = parsed.data.aiModel || null;
    if (parsed.data.aiBaseUrl !== undefined) data.aiBaseUrl = parsed.data.aiBaseUrl || null;
    if (parsed.data.aiMonthlySpendLimitCents !== undefined) {
      data.aiMonthlySpendLimitCents = parsed.data.aiMonthlySpendLimitCents;
    }
    if (parsed.data.byokOpenAiKey !== undefined) {
      data.byokOpenAiKey = parsed.data.byokOpenAiKey
        ? encryptSecret(parsed.data.byokOpenAiKey)
        : null;
    }

    const updated = await prisma.workspace.update({
      where: { id: auth.workspaceId },
      data
    });

    await recordAuditEvent({
      workspaceId: auth.workspaceId,
      actorId: auth.sub,
      action: 'control.ai_settings_updated',
      targetType: 'workspace',
      targetId: auth.workspaceId,
      metadata: {
        aiMode: updated.aiMode,
        aiModel: updated.aiModel,
        hasByokKey: Boolean(updated.byokOpenAiKey),
        aiMonthlySpendLimitCents: updated.aiMonthlySpendLimitCents
      }
    });

    return { workspace: sanitizeWorkspace(updated) };
  });

  // Security & audit logs available on EVERY plan (no Enterprise paywall)
  app.get('/api/v1/control/audit-logs', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;

    const logs = await prisma.auditLog.findMany({
      where: { workspaceId: auth.workspaceId },
      orderBy: { createdAt: 'desc' },
      take: 100
    });
    return { logs };
  });

  app.get('/api/v1/control/members', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;

    const members = await prisma.user.findMany({
      where: { workspaceId: auth.workspaceId },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'asc' }
    });
    return { members };
  });

  app.post('/api/v1/control/members', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;
    if (auth.role !== 'owner' && auth.role !== 'admin') {
      return reply.code(403).send({ error: 'Only owners or admins can add team members' });
    }

    const parsed = inviteMemberSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid input', details: parsed.error.flatten() });
    }

    const workspace = await prisma.workspace.findUnique({ where: { id: auth.workspaceId } });
    if (!workspace) return reply.code(404).send({ error: 'Workspace not found' });

    const entitlements = getEntitlements(workspace.plan);
    const currentSeats = await prisma.user.count({ where: { workspaceId: auth.workspaceId } });
    if (currentSeats >= entitlements.maxSeats) {
      return reply.code(402).send({
        error: 'Seat limit reached for current plan',
        code: 'SEAT_LIMIT_REACHED',
        maxSeats: entitlements.maxSeats
      });
    }

    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
    if (existing) {
      return reply.code(409).send({ error: 'A user with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const member = await prisma.user.create({
      data: {
        workspaceId: auth.workspaceId,
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        passwordHash,
        role: parsed.data.role
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });

    await recordAuditEvent({
      workspaceId: auth.workspaceId,
      actorId: auth.sub,
      action: 'control.member_added',
      targetType: 'user',
      targetId: member.id,
      metadata: { role: member.role }
    });

    return reply.code(201).send({ member });
  });

  app.delete('/api/v1/control/members/:id', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;
    if (auth.role !== 'owner') {
      return reply.code(403).send({ error: 'Only workspace owners can remove members' });
    }

    const { id } = req.params as { id: string };
    if (id === auth.sub) {
      return reply.code(400).send({ error: 'Cannot remove yourself' });
    }

    const member = await prisma.user.findFirst({ where: { id, workspaceId: auth.workspaceId } });
    if (!member) return reply.code(404).send({ error: 'Member not found' });

    await prisma.user.delete({ where: { id: member.id } });
    await recordAuditEvent({
      workspaceId: auth.workspaceId,
      actorId: auth.sub,
      action: 'control.member_removed',
      targetType: 'user',
      targetId: member.id
    });

    return { ok: true };
  });

  app.delete('/api/v1/control/workspace', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;
    if (auth.role !== 'owner') {
      return reply.code(403).send({ error: 'Only the workspace owner can delete the workspace' });
    }

    const parsed = z.object({ confirmSlug: z.string().min(1) }).safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'confirmSlug is required' });
    }

    const workspace = await prisma.workspace.findUnique({ where: { id: auth.workspaceId } });
    if (!workspace) return reply.code(404).send({ error: 'Workspace not found' });
    if (workspace.slug !== parsed.data.confirmSlug) {
      return reply.code(400).send({ error: 'Confirmation slug does not match workspace slug' });
    }

    await prisma.workspace.delete({ where: { id: workspace.id } });
    return { deleted: true, workspaceId: workspace.id };
  });
}
