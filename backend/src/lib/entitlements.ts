import type { PlanEntitlements, PlanTier } from '@pincup/types';

export const PLAN_CATALOG: Record<
  PlanTier,
  PlanEntitlements & { priceMonthlyUsd: number; label: string; billingUnit: string }
> = {
  community: {
    plan: 'community',
    label: 'Community (Self-Hosted)',
    billingUnit: 'Free self-hosted core',
    priceMonthlyUsd: 0,
    maxWebsites: 1,
    maxMonthlyConversations: 100000,
    maxSeats: 1000,
    canRemoveBranding: false,
    aiMonthlyCredits: 50,
    hasAnswerReceipts: true,
    hasKnowledgeGaps: true,
    hasRevenueInbox: true,
    hasProductIntelligence: true,
    hasAutomations: false
  },
  managed: {
    plan: 'managed',
    label: 'Managed Cloud',
    billingUnit: 'Per workspace / month',
    priceMonthlyUsd: 29,
    maxWebsites: 3,
    maxMonthlyConversations: 2500,
    maxSeats: 5,
    canRemoveBranding: true,
    aiMonthlyCredits: 500,
    hasAnswerReceipts: true,
    hasKnowledgeGaps: true,
    hasRevenueInbox: true,
    hasProductIntelligence: true,
    hasAutomations: true
  },
  professional: {
    plan: 'professional',
    label: 'Professional (Self-Hosted)',
    billingUnit: 'Per self-hosted instance / month',
    priceMonthlyUsd: 49,
    maxWebsites: 10,
    maxMonthlyConversations: 100000,
    maxSeats: 1000,
    canRemoveBranding: true,
    aiMonthlyCredits: 2500,
    hasAnswerReceipts: true,
    hasKnowledgeGaps: true,
    hasRevenueInbox: true,
    hasProductIntelligence: true,
    hasAutomations: true
  },
  agency: {
    plan: 'agency',
    label: 'Agency',
    billingUnit: 'Multi-client / month',
    priceMonthlyUsd: 99,
    maxWebsites: 25,
    maxMonthlyConversations: 15000,
    maxSeats: 1000,
    canRemoveBranding: true,
    aiMonthlyCredits: 10000,
    hasAnswerReceipts: true,
    hasKnowledgeGaps: true,
    hasRevenueInbox: true,
    hasProductIntelligence: true,
    hasAutomations: true
  },
  enterprise: {
    plan: 'enterprise',
    label: 'Enterprise',
    billingUnit: 'Dedicated / Custom',
    priceMonthlyUsd: 299,
    maxWebsites: 1000,
    maxMonthlyConversations: 1000000,
    maxSeats: 10000,
    canRemoveBranding: true,
    aiMonthlyCredits: 100000,
    hasAnswerReceipts: true,
    hasKnowledgeGaps: true,
    hasRevenueInbox: true,
    hasProductIntelligence: true,
    hasAutomations: true
  }
};

const PLAN_ALIASES: Record<string, PlanTier> = {
  free: 'community',
  starter: 'managed',
  growth: 'professional'
};

export function normalizePlan(plan: string): PlanTier {
  if (plan in PLAN_CATALOG) return plan as PlanTier;
  return PLAN_ALIASES[plan] ?? 'community';
}

export function getEntitlements(plan: string): PlanEntitlements {
  return PLAN_CATALOG[normalizePlan(plan)];
}
