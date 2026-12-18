import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAgentAuth, verifyVisitorToken } from '../lib/auth.js';
import { recordAuditEvent, recordResolutionEvent, verifyResolutionLedger } from '../services/verify.js';

const agentConfirmSchema = z.object({
  category: z.enum(['human_confirmed', 'business_action_verified', 'escalated', 'reopened', 'customer_abandoned', 'unknown']),
  reason: z.string().min(2).max(500)
});

const visitorConfirmSchema = z.object({
  conversationId: z.string().min(1),
  outcome: z.enum(['solved', 'not_solved']),
  note: z.string().max(500).optional()
});

export async function registerVerifyRoutes(app: FastifyInstance) {
  app.get('/api/v1/verify/ledger', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;

    const [events, integrity, conversations] = await Promise.all([
      prisma.resolutionEvent.findMany({
        where: { workspaceId: auth.workspaceId },
        orderBy: { createdAt: 'desc' },
        take: 100
      }),
      verifyResolutionLedger(auth.workspaceId),
      prisma.conversation.findMany({
        where: { workspaceId: auth.workspaceId },
        select: { resolutionCategory: true }
      })
    ]);

    const breakdown: Record<string, number> = {};
    for (const c of conversations) {
      breakdown[c.resolutionCategory] = (breakdown[c.resolutionCategory] ?? 0) + 1;
    }

    return {
      integrity,
      breakdown,
      events
    };
  });

  app.post('/api/v1/verify/conversations/:id/confirm', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;

    const { id } = req.params as { id: string };
    const parsed = agentConfirmSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid input', details: parsed.error.flatten() });
    }

    const conv = await prisma.conversation.findFirst({
      where: { id, workspaceId: auth.workspaceId }
    });
    if (!conv) return reply.code(404).send({ error: 'Conversation not found' });

    const event = await recordResolutionEvent({
      workspaceId: auth.workspaceId,
      conversationId: conv.id,
      category: parsed.data.category,
      reason: parsed.data.reason,
      actorType: 'human',
      actorId: auth.sub
    });

    await recordAuditEvent({
      workspaceId: auth.workspaceId,
      actorId: auth.sub,
      action: 'verify.resolution_classified',
      targetType: 'conversation',
      targetId: conv.id,
      metadata: { category: parsed.data.category }
    });

    return { event };
  });

  app.post('/api/v1/public/verify-confirm', async (req, reply) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!token) return reply.code(401).send({ error: 'Visitor token required' });

    let claims;
    try {
      claims = verifyVisitorToken(token);
    } catch {
      return reply.code(401).send({ error: 'Invalid visitor token' });
    }

    const parsed = visitorConfirmSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid input', details: parsed.error.flatten() });
    }

    const conv = await prisma.conversation.findFirst({
      where: {
        id: parsed.data.conversationId,
        workspaceId: claims.workspaceId,
        visitorId: claims.visitorId
      }
    });
    if (!conv) return reply.code(404).send({ error: 'Conversation not found' });

    const isSolved = parsed.data.outcome === 'solved';
    const category = isSolved ? 'customer_confirmed' : 'escalated';
    const event = await recordResolutionEvent({
      workspaceId: claims.workspaceId,
      conversationId: conv.id,
      category,
      reason: parsed.data.note || (isSolved ? 'Customer explicitly confirmed issue resolved in widget' : 'Customer indicated issue not solved; escalated to human'),
      actorType: 'customer',
      actorId: claims.visitorId
    });

    if (!isSolved) {
      await prisma.conversation.update({
        where: { id: conv.id },
        data: { needsHuman: true, aiPaused: true, status: 'open' }
      });
    }

    return { ok: true, event };
  });
}
