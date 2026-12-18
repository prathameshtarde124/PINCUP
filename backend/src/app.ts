import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import websocket from '@fastify/websocket';
import fastifyStatic from '@fastify/static';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { env } from './lib/env.js';
import { prisma } from './lib/prisma.js';
import { verifyAgentToken, verifyVisitorToken } from './lib/auth.js';
import { realtimeHub } from './ws/hub.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerPublicRoutes } from './routes/public.js';
import { registerInboxRoutes } from './routes/inbox.js';
import { registerIntelligenceRoutes } from './routes/intelligence.js';
import { registerVerifyRoutes } from './routes/verify.js';
import { registerMoveRoutes } from './routes/move.js';
import { registerControlRoutes } from './routes/control.js';
import { registerFeedbackRoutes } from './routes/feedback.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function buildApp() {
  const app = Fastify({ disableRequestLogging: true, logger: env.nodeEnv !== 'test' });

  await app.register(cors, {
    delegator: (req, callback) => {
      const [path = ''] = req.url.split('?', 1);
      const isWidgetRequest = path.startsWith('/api/v1/public/') || path === '/pincup.js';
      const origin = req.headers.origin;
      callback(null, {
        origin: isWidgetRequest ? '*' : Boolean(origin && (
          env.nodeEnv !== 'production' || env.corsOrigins.includes(origin)
        ))
      });
    }
  });

  await app.register(rateLimit, {
    max: 180,
    timeWindow: '1 minute'
  });

  await app.register(websocket);

  // Serve compiled widget bundle if built
  const widgetDist = path.resolve(__dirname, '../../apps/widget/dist');
  if (fs.existsSync(widgetDist)) {
    await app.register(fastifyStatic, {
      root: widgetDist,
      prefix: '/widget/'
    });
  }

  app.get('/pincup.js', async (_req, reply) => {
    const bundlePath = path.resolve(__dirname, '../../apps/widget/dist/pincup.js');
    if (!fs.existsSync(bundlePath)) {
      return reply.code(404).send('// Pincup widget bundle not built yet');
    }
    const content = fs.readFileSync(bundlePath, 'utf8');
    reply.header('Content-Type', 'application/javascript; charset=utf-8');
    reply.header('Cache-Control', 'public, max-age=300');
    return reply.send(content);
  });

  app.get('/api/v1/health', async () => ({
    status: 'ok',
    service: 'pincup-backend',
    timestamp: new Date().toISOString()
  }));

  // Authenticated WebSocket endpoint
  app.get('/ws', { websocket: true }, async (socket, req) => {
    const url = new URL(req.url, 'http://localhost');
    const token = url.searchParams.get('token');
    const role = url.searchParams.get('role');
    const conversationId = url.searchParams.get('conversationId') ?? undefined;

    if (!token) {
      socket.close(4001, 'Authentication token required');
      return;
    }

    try {
      if (role === 'agent') {
        const claims = verifyAgentToken(token);
        const entry = { socket, workspaceId: claims.workspaceId, role: 'agent' as const };
        realtimeHub.register(entry);
        socket.on('close', () => realtimeHub.unregister(entry));
        socket.send(JSON.stringify({ event: 'connected', payload: { workspaceId: claims.workspaceId } }));
      } else {
        const claims = verifyVisitorToken(token);
        if (conversationId) {
          const owned = await prisma.conversation.findFirst({
            where: {
              id: conversationId,
              workspaceId: claims.workspaceId,
              visitorId: claims.visitorId
            },
            select: { id: true }
          });
          if (!owned) {
            socket.close(4003, 'Conversation access denied');
            return;
          }
        }
        const entry = {
          socket,
          workspaceId: claims.workspaceId,
          conversationId,
          role: 'visitor' as const
        };
        realtimeHub.register(entry);
        socket.on('close', () => {
          realtimeHub.unregister(entry);
          prisma.visitor
            .update({ where: { id: claims.visitorId }, data: { isOnline: false, lastSeenAt: new Date() } })
            .catch(() => {});
        });
        socket.send(JSON.stringify({ event: 'connected', payload: { visitorId: claims.visitorId } }));
      }
    } catch {
      socket.close(4003, 'Unauthorized WebSocket connection');
    }
  });

  await registerAuthRoutes(app);
  await registerPublicRoutes(app);
  await registerInboxRoutes(app);
  await registerIntelligenceRoutes(app);
  await registerVerifyRoutes(app);
  await registerMoveRoutes(app);
  await registerControlRoutes(app);
  await registerFeedbackRoutes(app);

  return app;
}
