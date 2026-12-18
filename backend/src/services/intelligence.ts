import { prisma } from '../lib/prisma.js';
import { getEntitlements } from '../lib/entitlements.js';

export async function recordKnowledgeGapIfNeeded(params: {
  workspaceId: string;
  conversationId: string;
  question: string;
}) {
  const { workspaceId, conversationId, question } = params;
  const normalized = question.trim().slice(0, 140);
  if (!normalized) return null;

  const openGaps = await prisma.knowledgeGap.findMany({
    where: {
      workspaceId,
      status: 'open'
    },
    orderBy: { updatedAt: 'desc' },
    take: 100
  });

  // Simple keyword overlap clustering across all open gaps
  const words = new Set(
    normalized
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3)
  );

  for (const existing of openGaps) {
    const existingWords = new Set(
      existing.questionCluster
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 3)
    );
    let overlap = 0;
    for (const w of words) {
      if (existingWords.has(w)) overlap += 1;
    }
    if (overlap >= 2) {
      const samples = JSON.parse(existing.sampleQuestionsJson) as string[];
      const convIds = JSON.parse(existing.conversationIdsJson) as string[];
      if (!samples.includes(normalized)) samples.push(normalized);
      if (!convIds.includes(conversationId)) convIds.push(conversationId);

      return prisma.knowledgeGap.update({
        where: { id: existing.id },
        data: {
          occurrenceCount: { increment: 1 },
          sampleQuestionsJson: JSON.stringify(samples.slice(-5)),
          conversationIdsJson: JSON.stringify(convIds)
        }
      });
    }
  }

  return prisma.knowledgeGap.create({
    data: {
      workspaceId,
      questionCluster: normalized,
      occurrenceCount: 1,
      sampleQuestionsJson: JSON.stringify([normalized]),
      conversationIdsJson: JSON.stringify([conversationId]),
      suggestedTitle: `FAQ: ${normalized.replace(/\?+$/, '')}`,
      suggestedAnswer:
        'Add a verified, concise answer here before publishing to your Pincup Knowledge Base.',
      status: 'open'
    }
  });
}

export function scorePurchaseIntent(text: string): { score: number; label: 'low' | 'medium' | 'high' } {
  const lower = text.toLowerCase();
  let score = 20;
  const highSignals = ['pricing', 'enterprise', 'annual', 'buy', 'upgrade', 'demo', 'seat', 'contract', 'invoice'];
  const medSignals = ['plan', 'trial', 'team', 'integrate', 'api', 'shopify', 'wordpress'];

  for (const k of highSignals) {
    if (lower.includes(k)) score += 22;
  }
  for (const k of medSignals) {
    if (lower.includes(k)) score += 12;
  }
  score = Math.min(98, score);
  const label = score >= 65 ? 'high' : score >= 40 ? 'medium' : 'low';
  return { score, label };
}

export async function evaluateAutomations(params: {
  workspaceId: string;
  triggerEvent: 'message.created' | 'ai.uncertain' | 'lead.intent_high' | 'knowledge_gap.detected';
  conversationId?: string;
  text?: string;
}) {
  const workspace = await prisma.workspace.findUnique({ where: { id: params.workspaceId } });
  if (!workspace) return;
  const entitlements = getEntitlements(workspace.plan);
  if (!entitlements.hasAutomations) return;

  const rules = await prisma.automationRule.findMany({
    where: {
      workspaceId: params.workspaceId,
      triggerEvent: params.triggerEvent,
      enabled: true
    }
  });

  for (const rule of rules) {
    const text = (params.text ?? '').toLowerCase();
    const cond = rule.conditionValue.toLowerCase();
    const matches = !cond || text.includes(cond);
    if (!matches) continue;

    if (params.conversationId) {
      if (rule.actionType === 'escalate_human') {
        await prisma.conversation.update({
          where: { id: params.conversationId },
          data: { needsHuman: true, aiPaused: true, priority: 'high' }
        });
      } else if (rule.actionType === 'add_tag') {
        const conv = await prisma.conversation.findUnique({ where: { id: params.conversationId } });
        if (conv) {
          const tags = JSON.parse(conv.tagsJson) as string[];
          if (!tags.includes(rule.actionValue)) {
            tags.push(rule.actionValue);
            await prisma.conversation.update({
              where: { id: conv.id },
              data: { tagsJson: JSON.stringify(tags) }
            });
          }
        }
      }
    }

    await prisma.automationRule.update({
      where: { id: rule.id },
      data: {
        executionCount: { increment: 1 },
        lastExecutedAt: new Date()
      }
    });
  }
}

export async function runProductIntelligenceAnalysis(workspaceId: string) {
  const messages = await prisma.message.findMany({
    where: { workspaceId, senderType: 'visitor' },
    orderBy: { createdAt: 'desc' },
    take: 200
  });

  const buckets: Array<{
    category: 'feature_request' | 'bug' | 'complaint' | 'doc_gap' | 'pricing_objection';
    title: string;
    keywords: string[];
    sentiment: 'negative' | 'neutral' | 'positive';
  }> = [
    {
      category: 'feature_request',
      title: 'Slack & webhook automation requests',
      keywords: ['feature', 'request', 'wish', 'could you add', 'slack', 'zapier', 'export'],
      sentiment: 'neutral'
    },
    {
      category: 'bug',
      title: 'Widget layout & loading issues reported',
      keywords: ['bug', 'broken', 'error', 'not working', 'crash', 'fail'],
      sentiment: 'negative'
    },
    {
      category: 'pricing_objection',
      title: 'Questions on plan limits & AI credits',
      keywords: ['expensive', 'price', 'pricing', 'cost', 'credit', 'discount'],
      sentiment: 'neutral'
    },
    {
      category: 'doc_gap',
      title: 'Setup & installation documentation questions',
      keywords: ['how do i', 'docs', 'documentation', 'guide', 'install', 'setup'],
      sentiment: 'neutral'
    }
  ];

  const created = [];
  for (const b of buckets) {
    const matched = messages.filter((m) =>
      b.keywords.some((kw) => m.body.toLowerCase().includes(kw))
    );
    if (matched.length === 0) continue;

    const convIds = Array.from(new Set(matched.map((m) => m.conversationId)));
    const existing = await prisma.productInsight.findFirst({
      where: { workspaceId, category: b.category, title: b.title }
    });

    if (existing) {
      const updated = await prisma.productInsight.update({
        where: { id: existing.id },
        data: {
          mentionCount: matched.length,
          conversationIdsJson: JSON.stringify(convIds),
          summary: `Detected ${matched.length} visitor message(s) across ${convIds.length} conversation(s).`
        }
      });
      created.push(updated);
    } else {
      const row = await prisma.productInsight.create({
        data: {
          workspaceId,
          category: b.category,
          title: b.title,
          summary: `Detected ${matched.length} visitor message(s) across ${convIds.length} conversation(s).`,
          mentionCount: matched.length,
          conversationIdsJson: JSON.stringify(convIds),
          sentiment: b.sentiment
        }
      });
      created.push(row);
    }
  }
  return created;
}

export async function computePrivacyPreservingAnalytics(workspaceId: string) {
  const [conversations, receipts] = await Promise.all([
    prisma.conversation.findMany({
      where: { workspaceId },
      select: {
        id: true,
        visitorId: true,
        resolutionCategory: true,
        firstResponseAt: true,
        resolvedAt: true,
        createdAt: true
      }
    }),
    prisma.answerReceipt.findMany({
      where: { workspaceId },
      select: { estimatedCostUsd: true }
    })
  ]);

  const visitorCounts = new Map<string, number>();
  let verifiedResolutions = 0;
  let unverifiedAiResponses = 0;
  let escalatedCount = 0;
  let reopenedCount = 0;
  let abandonedCount = 0;
  const firstResponseSeconds: number[] = [];
  const resolutionSeconds: number[] = [];

  for (const c of conversations) {
    visitorCounts.set(c.visitorId, (visitorCounts.get(c.visitorId) ?? 0) + 1);
    if (
      c.resolutionCategory === 'customer_confirmed' ||
      c.resolutionCategory === 'business_action_verified' ||
      c.resolutionCategory === 'human_confirmed'
    ) {
      verifiedResolutions += 1;
    } else if (c.resolutionCategory === 'unverified_ai_response') {
      unverifiedAiResponses += 1;
    } else if (c.resolutionCategory === 'escalated') {
      escalatedCount += 1;
    } else if (c.resolutionCategory === 'reopened') {
      reopenedCount += 1;
    } else if (c.resolutionCategory === 'customer_abandoned') {
      abandonedCount += 1;
    }
    if (c.firstResponseAt) {
      firstResponseSeconds.push(Math.max(0, (c.firstResponseAt.getTime() - c.createdAt.getTime()) / 1000));
    }
    if (c.resolvedAt) {
      resolutionSeconds.push(Math.max(0, (c.resolvedAt.getTime() - c.createdAt.getTime()) / 1000));
    }
  }

  let firstTimeCustomers = 0;
  let repeatCustomers = 0;
  for (const count of visitorCounts.values()) {
    if (count === 1) firstTimeCustomers += 1;
    else if (count > 1) repeatCustomers += 1;
  }

  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;

  const totalConversations = conversations.length;
  const verifiedResolutionRate = totalConversations
    ? Number(((verifiedResolutions / totalConversations) * 100).toFixed(1))
    : 0;

  const totalAiCostUsd = Number(
    receipts.reduce((sum, r) => sum + (r.estimatedCostUsd ?? 0), 0).toFixed(6)
  );

  return {
    uniqueCustomers: visitorCounts.size,
    firstTimeCustomers,
    repeatCustomers,
    totalConversations,
    verifiedResolutions,
    unverifiedAiResponses,
    escalatedCount,
    reopenedCount,
    abandonedCount,
    verifiedResolutionRate,
    avgFirstResponseSeconds: avg(firstResponseSeconds),
    avgResolutionSeconds: avg(resolutionSeconds),
    totalAiCostUsd
  };
}
