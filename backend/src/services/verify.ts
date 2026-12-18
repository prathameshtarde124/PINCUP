import type { ResolutionCategory } from '@pincup/types';
import { prisma } from '../lib/prisma.js';
import { computeLedgerHash } from '../lib/crypto.js';

const VERIFIED_CATEGORIES: ReadonlySet<ResolutionCategory> = new Set([
  'customer_confirmed',
  'business_action_verified',
  'human_confirmed'
]);

export async function recordResolutionEvent(input: {
  workspaceId: string;
  conversationId: string;
  messageId?: string | null;
  category: ResolutionCategory;
  reason: string;
  actorType: 'customer' | 'human' | 'ai' | 'system';
  actorId?: string | null;
  aiModel?: string | null;
  estimatedCostUsd?: number;
}) {
  const last = await prisma.resolutionEvent.findFirst({
    where: { workspaceId: input.workspaceId },
    orderBy: { createdAt: 'desc' },
    select: { entryHash: true }
  });
  const prevHash = last?.entryHash ?? 'GENESIS';
  const payload = {
    workspaceId: input.workspaceId,
    conversationId: input.conversationId,
    messageId: input.messageId ?? null,
    category: input.category,
    reason: input.reason,
    actorType: input.actorType,
    actorId: input.actorId ?? null,
    aiModel: input.aiModel ?? null,
    estimatedCostUsd: input.estimatedCostUsd ?? 0
  };
  const entryHash = computeLedgerHash(prevHash, payload);

  const event = await prisma.resolutionEvent.create({
    data: {
      ...payload,
      prevHash,
      entryHash
    }
  });

  const isVerified = VERIFIED_CATEGORIES.has(input.category);
  await prisma.conversation.update({
    where: { id: input.conversationId },
    data: {
      resolutionCategory: input.category,
      ...(isVerified ? { status: 'resolved', resolvedAt: new Date() } : {}),
      ...(input.category === 'reopened' ? { status: 'open', resolvedAt: null } : {})
    }
  });

  return event;
}

export async function verifyResolutionLedger(workspaceId: string) {
  const events = await prisma.resolutionEvent.findMany({
    where: { workspaceId },
    orderBy: { createdAt: 'asc' }
  });

  let expectedPrev = 'GENESIS';
  for (const ev of events) {
    if (ev.prevHash !== expectedPrev) {
      return { valid: false, checkedCount: events.length, brokenAtId: ev.id };
    }
    const recomputed = computeLedgerHash(ev.prevHash, {
      workspaceId: ev.workspaceId,
      conversationId: ev.conversationId,
      messageId: ev.messageId ?? null,
      category: ev.category,
      reason: ev.reason,
      actorType: ev.actorType,
      actorId: ev.actorId ?? null,
      aiModel: ev.aiModel ?? null,
      estimatedCostUsd: ev.estimatedCostUsd
    });
    if (recomputed !== ev.entryHash) {
      return { valid: false, checkedCount: events.length, brokenAtId: ev.id };
    }
    expectedPrev = ev.entryHash;
  }
  return { valid: true, checkedCount: events.length };
}

export async function recordAuditEvent(input: {
  workspaceId: string;
  actorId?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  const last = await prisma.auditLog.findFirst({
    where: { workspaceId: input.workspaceId },
    orderBy: { createdAt: 'desc' },
    select: { entryHash: true }
  });
  const prevHash = last?.entryHash ?? 'GENESIS';
  const metaStr = JSON.stringify(input.metadata ?? {});
  const entryHash = computeLedgerHash(prevHash, {
    workspaceId: input.workspaceId,
    actorId: input.actorId ?? null,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId ?? null,
    metadata: metaStr
  });
  return prisma.auditLog.create({
    data: {
      workspaceId: input.workspaceId,
      actorId: input.actorId ?? null,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId ?? null,
      metadata: metaStr,
      prevHash,
      entryHash
    }
  });
}
