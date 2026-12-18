import { prisma } from '../lib/prisma.js';
import { escapeCsvCell, sanitizeWorkspace } from '../lib/crypto.js';

export type SupportedPlatform =
  | 'pincup'
  | 'papercups'
  | 'chatwoot'
  | 'intercom'
  | 'crisp'
  | 'zendesk'
  | 'tidio';

interface NormalizedVisitor {
  externalId: string;
  name?: string;
  email?: string;
  company?: string;
}

interface NormalizedMessage {
  senderType: 'visitor' | 'agent' | 'ai';
  senderName?: string;
  body: string;
  isInternalNote?: boolean;
  createdAt?: string;
}

interface NormalizedConversation {
  externalId: string;
  visitorExternalId?: string;
  subject?: string;
  status?: 'open' | 'pending' | 'resolved';
  tags?: string[];
  messages: NormalizedMessage[];
}

interface NormalizedKnowledge {
  title: string;
  content: string;
  sourceUrl?: string;
  type?: 'text' | 'faq' | 'url' | 'doc';
}

interface NormalizedBundle {
  visitors: NormalizedVisitor[];
  conversations: NormalizedConversation[];
  knowledgeSources: NormalizedKnowledge[];
  warnings: string[];
  fieldMappings: Array<{ source: string; target: string }>;
}

function normalizePlatformPayload(platform: SupportedPlatform, raw: any): NormalizedBundle {
  const warnings: string[] = [];
  const fieldMappings: Array<{ source: string; target: string }> = [];

  if (platform === 'pincup') {
    fieldMappings.push(
      { source: 'visitors[]', target: 'Visitor' },
      { source: 'conversations[].messages[]', target: 'Conversation + Message' },
      { source: 'knowledgeSources[]', target: 'KnowledgeSource' }
    );
    const visitors: NormalizedVisitor[] = (raw.visitors ?? []).map((v: any, idx: number) => ({
      externalId: String(v.externalId ?? v.id ?? `v-${idx}`),
      name: v.name ?? undefined,
      email: v.email ?? undefined,
      company: v.company ?? undefined
    }));
    const conversations: NormalizedConversation[] = (raw.conversations ?? []).map((c: any, idx: number) => ({
      externalId: String(c.externalId ?? c.id ?? `c-${idx}`),
      visitorExternalId: c.visitorId ? String(c.visitorId) : visitors[0]?.externalId,
      subject: c.subject ?? undefined,
      status: c.status === 'resolved' || c.status === 'pending' ? c.status : 'open',
      tags: Array.isArray(c.tags) ? c.tags : [],
      messages: (c.messages ?? []).map((m: any) => ({
        senderType: m.senderType === 'agent' || m.senderType === 'ai' ? m.senderType : 'visitor',
        senderName: m.senderName ?? undefined,
        body: String(m.body ?? ''),
        isInternalNote: Boolean(m.isInternalNote),
        createdAt: m.createdAt
      }))
    }));
    const knowledgeSources: NormalizedKnowledge[] = (raw.knowledgeSources ?? raw.knowledge ?? []).map((k: any) => ({
      title: String(k.title ?? 'Imported Knowledge'),
      content: String(k.content ?? ''),
      sourceUrl: k.sourceUrl ?? undefined,
      type: k.type === 'faq' || k.type === 'url' || k.type === 'doc' ? k.type : 'text'
    }));
    if (raw.workspace?.hasByokKey) {
      warnings.push('BYOK API keys are redacted on export and must be re-entered in PINCUP Control.');
    }
    return { visitors, conversations, knowledgeSources, warnings, fieldMappings };
  }

  // Generic adapter for Papercups, Chatwoot, Intercom, Crisp, Zendesk, Tidio JSON exports
  fieldMappings.push(
    { source: `${platform}.contacts / customers / users`, target: 'Visitor' },
    { source: `${platform}.conversations / tickets`, target: 'Conversation' },
    { source: `${platform}.messages / comments / parts`, target: 'Message' }
  );

  const rawContacts = raw.customers ?? raw.contacts ?? raw.users ?? [];
  const visitors: NormalizedVisitor[] = rawContacts.map((c: any, idx: number) => ({
    externalId: String(c.id ?? c.email ?? `${platform}-v-${idx}`),
    name: c.name ?? c.full_name ?? undefined,
    email: c.email ?? undefined,
    company: c.company ?? c.organization ?? undefined
  }));

  const rawConvs = raw.conversations ?? raw.tickets ?? raw.chats ?? [];
  const conversations: NormalizedConversation[] = rawConvs.map((c: any, idx: number) => {
    const rawMsgs = c.messages ?? c.comments ?? c.conversation_parts ?? [];
    return {
      externalId: String(c.id ?? `${platform}-c-${idx}`),
      visitorExternalId: String(c.customer_id ?? c.contact_id ?? c.requester_id ?? visitors[0]?.externalId ?? `${platform}-v-0`),
      subject: c.subject ?? c.title ?? undefined,
      status: c.status === 'closed' || c.status === 'resolved' || c.status === 'solved' ? 'resolved' : 'open',
      tags: Array.isArray(c.tags) ? c.tags.map(String) : Array.isArray(c.labels) ? c.labels.map(String) : [],
      messages: rawMsgs.map((m: any) => ({
        senderType:
          m.sender_type === 'agent' || m.user_id || m.message_type === 'outgoing' || m.author_role === 'agent'
            ? 'agent'
            : 'visitor',
        senderName: m.sender_name ?? m.author_name ?? undefined,
        body: String(m.body ?? m.content ?? m.text ?? ''),
        isInternalNote: Boolean(m.private ?? m.internal ?? m.public === false),
        createdAt: m.created_at ?? m.createdAt
      }))
    };
  });

  const rawKb = raw.articles ?? raw.knowledge ?? raw.faqs ?? [];
  const knowledgeSources: NormalizedKnowledge[] = rawKb.map((a: any) => ({
    title: String(a.title ?? a.question ?? 'Imported Article'),
    content: String(a.body ?? a.content ?? a.answer ?? ''),
    sourceUrl: a.url ?? undefined,
    type: 'doc'
  }));

  if (platform === 'zendesk') {
    warnings.push('Zendesk UI exports may exclude AI-agent tickets and truncate comments >1MB (ZD-002).');
  } else if (platform === 'crisp') {
    warnings.push('Crisp UI exports contacts only; full transcripts require Crisp REST API JSON (CR-002).');
  } else if (platform === 'tidio') {
    warnings.push('Tidio UI exports single transcripts; use JSON transcript bundle for bulk import (TD-001).');
  } else if (platform === 'intercom') {
    warnings.push('Intercom CSV exports are capped at 2 years unless API JSON is supplied (IC-002).');
  }

  return { visitors, conversations, knowledgeSources, warnings, fieldMappings };
}

export async function previewMigration(workspaceId: string, platform: SupportedPlatform, raw: any) {
  const normalized = normalizePlatformPayload(platform, raw);
  const existingConvs = await prisma.conversation.findMany({
    where: {
      workspaceId,
      externalId: { in: normalized.conversations.map((c) => c.externalId) }
    },
    select: { externalId: true }
  });
  const existingSet = new Set(existingConvs.map((c) => c.externalId));
  const duplicateCount = normalized.conversations.filter((c) => existingSet.has(c.externalId)).length;

  return {
    sourcePlatform: platform,
    detectedCounts: {
      visitors: normalized.visitors.length,
      conversations: normalized.conversations.length,
      messages: normalized.conversations.reduce((acc, c) => acc + c.messages.length, 0),
      knowledgeSources: normalized.knowledgeSources.length,
      leads: 0
    },
    duplicateCount,
    fieldMappings: normalized.fieldMappings,
    unsupportedFieldWarnings: normalized.warnings
  };
}

export async function executeMigration(workspaceId: string, platform: SupportedPlatform, raw: any) {
  const normalized = normalizePlatformPayload(platform, raw);
  let createdVisitors = 0;
  let createdConvs = 0;
  let createdMsgs = 0;
  let createdKb = 0;
  let skippedDuplicates = 0;

  const visitorMap = new Map<string, string>();
  for (const v of normalized.visitors) {
    const existing = await prisma.visitor.findFirst({
      where: { workspaceId, externalId: v.externalId, sourcePlatform: platform }
    });
    if (existing) {
      visitorMap.set(v.externalId, existing.id);
    } else {
      const created = await prisma.visitor.create({
        data: {
          workspaceId,
          externalId: v.externalId,
          sourcePlatform: platform,
          name: v.name ?? null,
          email: v.email ?? null,
          company: v.company ?? null
        }
      });
      visitorMap.set(v.externalId, created.id);
      createdVisitors += 1;
    }
  }

  for (const c of normalized.conversations) {
    const existingConv = await prisma.conversation.findFirst({
      where: { workspaceId, externalId: c.externalId, sourcePlatform: platform }
    });
    if (existingConv) {
      skippedDuplicates += 1;
      continue;
    }

    let visitorId = c.visitorExternalId ? visitorMap.get(c.visitorExternalId) : undefined;
    if (!visitorId) {
      const fallbackVisitor = await prisma.visitor.create({
        data: {
          workspaceId,
          externalId: c.visitorExternalId ?? `${platform}-anon-${Date.now()}`,
          sourcePlatform: platform,
          name: 'Imported Visitor'
        }
      });
      visitorId = fallbackVisitor.id;
      createdVisitors += 1;
    }

    const lastMsg = c.messages[c.messages.length - 1];
    const conv = await prisma.conversation.create({
      data: {
        workspaceId,
        visitorId,
        externalId: c.externalId,
        sourcePlatform: platform,
        subject: c.subject ?? null,
        status: c.status ?? 'open',
        tagsJson: JSON.stringify(c.tags ?? []),
        lastMessagePreview: lastMsg ? lastMsg.body.slice(0, 140) : null
      }
    });
    createdConvs += 1;

    for (const m of c.messages) {
      if (!m.body.trim()) continue;
      await prisma.message.create({
        data: {
          workspaceId,
          conversationId: conv.id,
          senderType: m.senderType,
          senderName: m.senderName ?? null,
          body: m.body,
          isInternalNote: Boolean(m.isInternalNote),
          createdAt: m.createdAt ? new Date(m.createdAt) : new Date()
        }
      });
      createdMsgs += 1;
    }
  }

  for (const k of normalized.knowledgeSources) {
    if (!k.content.trim()) continue;
    await prisma.knowledgeSource.create({
      data: {
        workspaceId,
        type: k.type ?? 'doc',
        title: k.title,
        sourceUrl: k.sourceUrl ?? null,
        content: k.content,
        status: 'indexed',
        approved: true
      }
    });
    createdKb += 1;
  }

  return {
    sourcePlatform: platform,
    created: {
      visitors: createdVisitors,
      conversations: createdConvs,
      messages: createdMsgs,
      knowledgeSources: createdKb,
      leads: 0
    },
    skippedDuplicates,
    warnings: normalized.warnings
  };
}

export async function exportWorkspaceBundle(workspaceId: string) {
  const [
    workspace,
    users,
    websites,
    widgetConfig,
    visitors,
    conversations,
    answerReceipts,
    resolutionEvents,
    knowledgeSources,
    knowledgeGaps,
    leads,
    productInsights,
    automations,
    feedbackItems,
    auditLogs
  ] = await Promise.all([
    prisma.workspace.findUnique({ where: { id: workspaceId } }),
    prisma.user.findMany({
      where: { workspaceId },
      select: { id: true, email: true, name: true, role: true, createdAt: true }
    }),
    prisma.website.findMany({ where: { workspaceId } }),
    prisma.widgetConfig.findUnique({ where: { workspaceId } }),
    prisma.visitor.findMany({ where: { workspaceId } }),
    prisma.conversation.findMany({
      where: { workspaceId },
      include: { messages: { orderBy: { createdAt: 'asc' } } }
    }),
    prisma.answerReceipt.findMany({ where: { workspaceId } }),
    prisma.resolutionEvent.findMany({ where: { workspaceId }, orderBy: { createdAt: 'asc' } }),
    prisma.knowledgeSource.findMany({ where: { workspaceId } }),
    prisma.knowledgeGap.findMany({ where: { workspaceId } }),
    prisma.lead.findMany({ where: { workspaceId } }),
    prisma.productInsight.findMany({ where: { workspaceId } }),
    prisma.automationRule.findMany({ where: { workspaceId } }),
    prisma.feedbackItem.findMany({ where: { workspaceId } }),
    prisma.auditLog.findMany({ where: { workspaceId }, orderBy: { createdAt: 'asc' } })
  ]);

  return {
    format: 'pincup.portability.v1',
    exportedAt: new Date().toISOString(),
    workspace: workspace ? sanitizeWorkspace(workspace) : null,
    users,
    websites,
    widgetConfig,
    visitors,
    conversations: conversations.map((c) => ({
      ...c,
      tags: JSON.parse(c.tagsJson || '[]')
    })),
    answerReceipts,
    resolutionEvents,
    knowledgeSources,
    knowledgeGaps,
    leads,
    productInsights,
    automations,
    feedbackItems,
    auditLogs
  };
}

export async function exportConversationsCsv(workspaceId: string): Promise<string> {
  const messages = await prisma.message.findMany({
    where: { workspaceId },
    orderBy: { createdAt: 'asc' },
    include: { conversation: { select: { status: true, resolutionCategory: true } } }
  });
  const header = ['messageId', 'conversationId', 'status', 'resolutionCategory', 'senderType', 'isInternalNote', 'body', 'createdAt'].join(',');
  const rows = messages.map((m) =>
    [
      escapeCsvCell(m.id),
      escapeCsvCell(m.conversationId),
      escapeCsvCell(m.conversation.status),
      escapeCsvCell(m.conversation.resolutionCategory),
      escapeCsvCell(m.senderType),
      escapeCsvCell(m.isInternalNote),
      escapeCsvCell(m.body),
      escapeCsvCell(m.createdAt.toISOString())
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

export async function exportConversationsMarkdown(workspaceId: string): Promise<string> {
  const convs = await prisma.conversation.findMany({
    where: { workspaceId },
    orderBy: { createdAt: 'asc' },
    include: { messages: { orderBy: { createdAt: 'asc' } } }
  });
  return convs
    .map((c) => {
      const lines = [
        `## Conversation ${c.id} (${c.status} / ${c.resolutionCategory})`,
        ...c.messages.map((m) => `- **${m.senderType}**${m.isInternalNote ? ' *(internal note)*' : ''}: ${m.body}`)
      ];
      return lines.join('\n');
    })
    .join('\n\n---\n\n');
}
