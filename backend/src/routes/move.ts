import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requireAgentAuth } from '../lib/auth.js';
import {
  executeMigration,
  exportConversationsCsv,
  exportConversationsMarkdown,
  exportWorkspaceBundle,
  previewMigration,
  type SupportedPlatform
} from '../services/move.js';
import { recordAuditEvent } from '../services/verify.js';

const platformEnum = z.enum([
  'pincup',
  'papercups',
  'chatwoot',
  'intercom',
  'crisp',
  'zendesk',
  'tidio'
]);

const migrationSchema = z.object({
  sourcePlatform: platformEnum,
  payload: z.record(z.any())
});

export async function registerMoveRoutes(app: FastifyInstance) {
  // Full authorized data portability on EVERY plan (including Community)
  app.get('/api/v1/move/export', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;

    const { format = 'json' } = req.query as { format?: string };

    if (format === 'csv') {
      const csv = await exportConversationsCsv(auth.workspaceId);
      reply.header('Content-Type', 'text/csv; charset=utf-8');
      reply.header('Content-Disposition', 'attachment; filename="pincup-conversations.csv"');
      return csv;
    }

    if (format === 'markdown' || format === 'md') {
      const md = await exportConversationsMarkdown(auth.workspaceId);
      reply.header('Content-Type', 'text/markdown; charset=utf-8');
      reply.header('Content-Disposition', 'attachment; filename="pincup-conversations.md"');
      return md;
    }

    const bundle = await exportWorkspaceBundle(auth.workspaceId);
    await recordAuditEvent({
      workspaceId: auth.workspaceId,
      actorId: auth.sub,
      action: 'move.export',
      targetType: 'workspace',
      targetId: auth.workspaceId,
      metadata: { format: 'json' }
    });
    return bundle;
  });

  app.post('/api/v1/move/preview', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;

    const parsed = migrationSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid migration payload', details: parsed.error.flatten() });
    }

    const preview = await previewMigration(
      auth.workspaceId,
      parsed.data.sourcePlatform as SupportedPlatform,
      parsed.data.payload
    );
    return preview;
  });

  app.post('/api/v1/move/import', async (req, reply) => {
    const auth = await requireAgentAuth(req, reply);
    if (!auth) return;
    if (auth.role !== 'owner' && auth.role !== 'admin') {
      return reply.code(403).send({ error: 'Only workspace owners or admins can run imports' });
    }

    const parsed = migrationSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid migration payload', details: parsed.error.flatten() });
    }

    const result = await executeMigration(
      auth.workspaceId,
      parsed.data.sourcePlatform as SupportedPlatform,
      parsed.data.payload
    );

    await recordAuditEvent({
      workspaceId: auth.workspaceId,
      actorId: auth.sub,
      action: 'move.import',
      targetType: 'workspace',
      targetId: auth.workspaceId,
      metadata: {
        sourcePlatform: parsed.data.sourcePlatform,
        created: result.created,
        skippedDuplicates: result.skippedDuplicates
      }
    });

    return result;
  });
}
