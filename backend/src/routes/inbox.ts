import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAgentAuth } from '../lib/auth.js';
import { getEntitlements } from '../lib/entitlements.js';
import { realtimeHub } from '../ws/hub.js';
import { recordResolutionEvent } from '../services/verify.js';

export async function registerInboxRoutes(app: FastifyInstance) {
  app.get('/api/v1/conversations', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;

    const { status, search, needsHuman } = req.query as {
      status?: string;
      search?: string;
      needsHuman?: string;
    };

    const conversations = await prisma.conversation.findMany({
      where: {
        workspaceId: agent.workspaceId,
        ...(status && status !== 'all' ? { status } : {}),
        ...(needsHuman === 'true' ? { needsHuman: true } : {}),
        ...(search
          ? {
              OR: [
                { lastMessagePreview: { contains: search } },
                { visitor: { name: { contains: search } } },
                { visitor: { email: { contains: search } } }
              ]
            }
          : {})
      },
      include: { visitor: true },
      orderBy: { lastMessageAt: 'desc' }
    });

    return {
      conversations: conversations.map((c) => ({
        ...c,
        tags: JSON.parse(c.tagsJson) as string[]
      }))
    };
  });

  app.get('/api/v1/conversations/:id', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const { id } = req.params as { id: string };

    const conversation = await prisma.conversation.findFirst({
      where: { id, workspaceId: agent.workspaceId },
      include: {
        visitor: true,
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { answerReceipt: true }
        }
      }
    });

    if (!conversation) return reply.code(404).send({ error: 'Conversation not found' });

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { unreadCount: 0 }
    });

    return {
      conversation: {
        ...conversation,
        tags: JSON.parse(conversation.tagsJson) as string[],
        messages: conversation.messages.map((m) => ({
          ...m,
          answerReceipt: m.answerReceipt
            ? {
                ...m.answerReceipt,
                sources: JSON.parse(m.answerReceipt.sourcesJson)
              }
            : null
        }))
      }
    };
  });

  app.patch('/api/v1/conversations/:id', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const { id } = req.params as { id: string };

    const schema = z.object({
      status: z.enum(['open', 'pending', 'resolved']).optional(),
      priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(),
      aiPaused: z.boolean().optional(),
      needsHuman: z.boolean().optional(),
      assigneeId: z.string().nullable().optional(),
      tags: z.array(z.string()).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid update payload' });

    const existing = await prisma.conversation.findFirst({
      where: { id, workspaceId: agent.workspaceId }
    });
    if (!existing) return reply.code(404).send({ error: 'Conversation not found' });

    const { tags, ...rest } = parsed.data;
    const updated = await prisma.conversation.update({
      where: { id },
      data: {
        ...rest,
        ...(tags ? { tagsJson: JSON.stringify(tags) } : {})
      },
      include: { visitor: true }
    });

    if (parsed.data.status === 'resolved' && existing.status !== 'resolved') {
      await recordResolutionEvent({
        workspaceId: agent.workspaceId,
        conversationId: id,
        category: 'human_confirmed',
        reason: 'Agent marked conversation resolved',
        actorType: 'human',
        actorId: agent.sub
      });
    }

    realtimeHub.broadcastToWorkspace(agent.workspaceId, 'conversation:updated', updated);
    return { conversation: { ...updated, tags: JSON.parse(updated.tagsJson) as string[] } };
  });

  app.post('/api/v1/conversations/:id/messages', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const { id } = req.params as { id: string };

    const schema = z.object({
      body: z.string().min(1).max(4000),
      isInternalNote: z.boolean().optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid message payload' });

    const conv = await prisma.conversation.findFirst({
      where: { id, workspaceId: agent.workspaceId }
    });
    if (!conv) return reply.code(404).send({ error: 'Conversation not found' });

    const user = await prisma.user.findUnique({ where: { id: agent.sub } });
    const message = await prisma.message.create({
      data: {
        conversationId: id,
        workspaceId: agent.workspaceId,
        senderType: 'agent',
        senderId: agent.sub,
        senderName: user?.name ?? 'Agent',
        body: parsed.data.body,
        isInternalNote: Boolean(parsed.data.isInternalNote)
      }
    });

    // Human takeover: immediately suspend automated AI replies when an agent replies
    if (!parsed.data.isInternalNote) {
      await prisma.conversation.update({
        where: { id },
        data: {
          aiPaused: true,
          needsHuman: false,
          ...(!conv.firstResponseAt ? { firstResponseAt: new Date() } : {}),
          lastMessageAt: new Date(),
          lastMessagePreview: parsed.data.body.slice(0, 120)
        }
      });
      realtimeHub.broadcastToConversation(agent.workspaceId, id, 'message:created', message);
    } else {
      realtimeHub.broadcastToWorkspace(agent.workspaceId, 'message:created', message);
    }

    return reply.code(201).send({ message });
  });

  app.get('/api/v1/visitors', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const visitors = await prisma.visitor.findMany({
      where: { workspaceId: agent.workspaceId },
      orderBy: { lastSeenAt: 'desc' },
      take: 100
    });
    return { visitors };
  });

  app.get('/api/v1/websites', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const websites = await prisma.website.findMany({
      where: { workspaceId: agent.workspaceId },
      orderBy: { createdAt: 'asc' }
    });
    return { websites };
  });

  app.post('/api/v1/websites', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;

    const parsed = z
      .object({
        name: z.string().min(1).max(100),
        domain: z.string().min(3).max(200)
      })
      .safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid website payload' });

    const workspace = await prisma.workspace.findUnique({ where: { id: agent.workspaceId } });
    if (!workspace) return reply.code(404).send({ error: 'Workspace not found' });

    const entitlements = getEntitlements(workspace.plan);
    const count = await prisma.website.count({ where: { workspaceId: agent.workspaceId } });
    if (count >= entitlements.maxWebsites) {
      return reply.code(402).send({
        error: `Your ${workspace.plan} plan allows up to ${entitlements.maxWebsites} website(s). Upgrade to add more.`
      });
    }

    const website = await prisma.website.create({
      data: {
        workspaceId: agent.workspaceId,
        name: parsed.data.name,
        domain: parsed.data.domain.toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '')
      }
    });
    return reply.code(201).send({ website });
  });

  app.get('/api/v1/widget-config', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const config = await prisma.widgetConfig.findUnique({
      where: { workspaceId: agent.workspaceId }
    });
    return { config };
  });

  app.put('/api/v1/widget-config', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;

    const schema = z.object({
      title: z.string().min(1).max(80).optional(),
      subtitle: z.string().max(160).optional(),
      welcomeMessage: z.string().min(1).max(300).optional(),
      awayMessage: z.string().max(300).optional(),
      primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
      position: z.enum(['bottom-right', 'bottom-left']).optional(),
      requireEmailUpfront: z.boolean().optional(),
      showBranding: z.boolean().optional(),
      businessHoursEnabled: z.boolean().optional(),
      businessHoursText: z.string().max(120).optional(),
      aiEnabled: z.boolean().optional(),
      leadCaptureEnabled: z.boolean().optional(),
      helpSearchEnabled: z.boolean().optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid widget config' });

    const workspace = await prisma.workspace.findUnique({ where: { id: agent.workspaceId } });
    if (!workspace) return reply.code(404).send({ error: 'Workspace not found' });

    const entitlements = getEntitlements(workspace.plan);
    const nextData = { ...parsed.data };
    if (!entitlements.canRemoveBranding) {
      nextData.showBranding = true;
    }

    const config = await prisma.widgetConfig.update({
      where: { workspaceId: agent.workspaceId },
      data: nextData
    });
    return { config };
  });
}
