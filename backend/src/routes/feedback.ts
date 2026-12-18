import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAgentAuth } from '../lib/auth.js';
import { recordAuditEvent } from '../services/verify.js';

const feedbackStatusEnum = z.enum([
  'received',
  'investigating',
  'accepted',
  'planned',
  'in_development',
  'released',
  'declined',
  'duplicate',
  'insufficient_information'
]);

const createFeedbackSchema = z.object({
  title: z.string().min(3).max(180),
  description: z.string().min(5).max(2000),
  category: z.enum(['feature', 'bug', 'known_issue', 'changelog']).default('feature'),
  isPublic: z.boolean().default(true)
});

const updateFeedbackSchema = z.object({
  status: feedbackStatusEnum,
  explanation: z.string().max(1000).optional()
});

export async function registerFeedbackRoutes(app: FastifyInstance) {
  app.get('/api/v1/public/feedback/:workspaceId', async (req) => {
    const { workspaceId } = req.params as { workspaceId: string };
    const items = await prisma.feedbackItem.findMany({
      where: { workspaceId, isPublic: true },
      orderBy: [{ upvotes: 'desc' }, { createdAt: 'desc' }]
    });
    return { items };
  });

  app.get('/api/v1/feedback', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;
    const items = await prisma.feedbackItem.findMany({
      where: { workspaceId: auth.workspaceId },
      orderBy: { createdAt: 'desc' }
    });
    return { items };
  });

  app.post('/api/v1/feedback', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;
    const parsed = createFeedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid input', details: parsed.error.flatten() });
    }
    const item = await prisma.feedbackItem.create({
      data: {
        workspaceId: auth.workspaceId,
        title: parsed.data.title,
        description: parsed.data.description,
        category: parsed.data.category,
        isPublic: parsed.data.isPublic,
        status: 'received'
      }
    });
    return reply.code(201).send({ item });
  });

  app.patch('/api/v1/feedback/:id', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;
    const { id } = req.params as { id: string };
    const parsed = updateFeedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid input', details: parsed.error.flatten() });
    }
    if (parsed.data.status === 'declined' && !parsed.data.explanation?.trim()) {
      return reply.code(400).send({ error: 'Declining a request requires a meaningful explanation' });
    }

    const existing = await prisma.feedbackItem.findFirst({
      where: { id, workspaceId: auth.workspaceId }
    });
    if (!existing) return reply.code(404).send({ error: 'Feedback item not found' });

    const item = await prisma.feedbackItem.update({
      where: { id: existing.id },
      data: {
        status: parsed.data.status,
        explanation: parsed.data.explanation ?? existing.explanation
      }
    });

    await recordAuditEvent({
      workspaceId: auth.workspaceId,
      actorId: auth.sub,
      action: 'feedback.status_updated',
      targetType: 'feedback',
      targetId: item.id,
      metadata: { status: item.status }
    });

    return { item };
  });
}
