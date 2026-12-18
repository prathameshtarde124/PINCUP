import type { FastifyInstance } from 'fastify';
import { createHash, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAgentAuth, signAgentToken } from '../lib/auth.js';
import { PLAN_CATALOG } from '../lib/entitlements.js';
import { sanitizeWorkspace } from '../lib/crypto.js';

const registerSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  workspaceName: z.string().min(1).max(100).optional(),
  inviteCode: z.string().max(256).optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export async function registerAuthRoutes(app: FastifyInstance) {
  app.post('/api/v1/auth/register', async (req, reply) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid input', details: parsed.error.flatten() });
    }
    const { name, email, password, workspaceName } = parsed.data;
    const invites = (process.env.BETA_EMAILS ?? '').toLowerCase().split(',').map(x=>x.trim());
    if (process.env.NODE_ENV === 'production') {
      const expectedCode = process.env.PINCUP_INVITE_CODE;
      const hash = (code: string) => createHash('sha256').update(code).digest();
      const validCode = expectedCode && timingSafeEqual(hash(expectedCode), hash(parsed.data.inviteCode ?? ''));
      const localEdition = process.env.PINCUP_EDITION === 'local';
      if (!validCode || (!localEdition && !invites.includes(email.toLowerCase()))) {
        return reply.code(403).send({ error: 'Use a valid setup or invite code and an approved email address.' });
      }
    }
    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return reply.code(409).send({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const wsName = workspaceName ?? `${name.split(' ')[0]}'s Workspace`;
    const slugBase = wsName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'workspace';
    const slug = `${slugBase}-${Math.random().toString(36).slice(2, 7)}`;

    const workspace = await prisma.workspace.create({
      data: {
        name: wsName,
        slug,
        plan: 'community',
        aiMode: 'auto',
        aiMonthlyCredits: PLAN_CATALOG.community.aiMonthlyCredits,
        widgetConfig: {
          create: {
            title: wsName,
            subtitle: 'Ask us anything — powered by Pincup',
            welcomeMessage: 'Hi there! How can we help you today?',
            primaryColor: '#EF623E',
            showBranding: true
          }
        }
      }
    });

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        passwordHash,
        role: 'owner',
        workspaceId: workspace.id
      }
    });

    const token = signAgentToken({
      sub: user.id,
      email: user.email,
      workspaceId: workspace.id,
      role: 'owner'
    });

    return reply.code(201).send({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role, workspaceId: workspace.id },
      workspace: sanitizeWorkspace(workspace)
    });
  });

  app.post('/api/v1/auth/login', async (req, reply) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid credentials payload' });
    }
    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { workspace: true }
    });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return reply.code(401).send({ error: 'Invalid email or password' });
    }
    const token = signAgentToken({
      sub: user.id,
      email: user.email,
      workspaceId: user.workspaceId,
      role: user.role as 'owner' | 'admin' | 'agent'
    });
    return {
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role, workspaceId: user.workspaceId },
      workspace: sanitizeWorkspace(user.workspace)
    };
  });

  app.get('/api/v1/auth/me', async (req, reply) => {
    const agent = await requireAgentAuth(req, reply);
    if (!agent) return;
    const user = await prisma.user.findUnique({
      where: { id: agent.sub },
      include: { workspace: true }
    });
    if (!user) return reply.code(404).send({ error: 'User not found' });
    return {
      user: { id: user.id, email: user.email, name: user.name, role: user.role, workspaceId: user.workspaceId },
      workspace: sanitizeWorkspace(user.workspace)
    };
  });
}
