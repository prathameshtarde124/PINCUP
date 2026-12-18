export type PlanTier = 'community' | 'managed' | 'professional' | 'agency' | 'enterprise';

export type SenderType = 'visitor' | 'ai' | 'agent';

export type ConversationStatus = 'open' | 'pending' | 'resolved';

export type ConversationPriority = 'low' | 'normal' | 'high' | 'urgent';

export type AiMode = 'disabled' | 'suggested' | 'auto' | 'supervised';

export type UserRole = 'owner' | 'admin' | 'agent';

export type ResolutionCategory =
  | 'customer_confirmed'
  | 'business_action_verified'
  | 'human_confirmed'
  | 'unverified_ai_response'
  | 'customer_abandoned'
  | 'escalated'
  | 'reopened'
  | 'unknown';

export type FeedbackStatus =
  | 'received'
  | 'investigating'
  | 'accepted'
  | 'planned'
  | 'in_development'
  | 'released'
  | 'declined'
  | 'duplicate'
  | 'insufficient_information';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: PlanTier;
  aiMode: AiMode;
  aiMonthlyCredits: number;
  aiCreditsUsed: number;
  aiBaseUrl?: string | null;
  aiModel?: string | null;
  aiMonthlySpendLimitCents?: number;
  aiSpendCents?: number;
  hasByokKey?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  workspaceId: string;
  avatarUrl?: string | null;
  createdAt: string;
}

export interface Website {
  id: string;
  workspaceId: string;
  name: string;
  domain: string;
  verifiedAt?: string | null;
  widgetLastPingAt?: string | null;
  createdAt: string;
}

export interface Visitor {
  id: string;
  workspaceId: string;
  externalId?: string | null;
  name?: string | null;
  email?: string | null;
  company?: string | null;
  currentUrl?: string | null;
  os?: string | null;
  browser?: string | null;
  country?: string | null;
  isOnline?: boolean;
  lastSeenAt: string;
  createdAt: string;
}

export interface WidgetConfig {
  id: string;
  workspaceId: string;
  title: string;
  subtitle: string;
  welcomeMessage: string;
  awayMessage: string;
  primaryColor: string;
  position: 'bottom-right' | 'bottom-left';
  launcherLabel?: string | null;
  requireEmailUpfront: boolean;
  showBranding: boolean;
  businessHoursEnabled: boolean;
  businessHoursText: string;
  locale: string;
  aiEnabled: boolean;
  leadCaptureEnabled: boolean;
  helpSearchEnabled: boolean;
}

export interface AnswerReceiptSource {
  sourceId: string;
  title: string;
  url?: string | null;
  excerpt: string;
  score: number;
}

export interface AnswerReceipt {
  id: string;
  messageId: string;
  conversationId: string;
  workspaceId: string;
  model: string;
  confidence: number;
  estimatedCostUsd: number;
  promptTokens: number;
  completionTokens: number;
  sources: AnswerReceiptSource[];
  humanCorrection?: string | null;
  resolutionStatus: 'pending' | 'resolved' | 'reopened' | 'corrected';
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  workspaceId: string;
  senderType: SenderType;
  senderId?: string | null;
  senderName?: string | null;
  body: string;
  isInternalNote?: boolean;
  attachmentUrl?: string | null;
  seenAt?: string | null;
  createdAt: string;
  answerReceipt?: AnswerReceipt | null;
}

export interface Conversation {
  id: string;
  workspaceId: string;
  websiteId?: string | null;
  visitorId: string;
  visitor?: Visitor;
  assigneeId?: string | null;
  status: ConversationStatus;
  priority: ConversationPriority;
  subject?: string | null;
  tags: string[];
  aiPaused: boolean;
  needsHuman: boolean;
  aiConfidence?: number | null;
  unreadCount: number;
  lastMessageAt: string;
  lastMessagePreview?: string | null;
  messages?: Message[];
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeSource {
  id: string;
  workspaceId: string;
  type: 'url' | 'faq' | 'text' | 'doc';
  title: string;
  sourceUrl?: string | null;
  content: string;
  status: 'indexed' | 'pending' | 'error';
  chunkCount: number;
  approved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeGap {
  id: string;
  workspaceId: string;
  questionCluster: string;
  occurrenceCount: number;
  sampleQuestions: string[];
  conversationIds: string[];
  suggestedTitle: string;
  suggestedAnswer: string;
  status: 'open' | 'approved' | 'dismissed';
  createdAt: string;
  updatedAt: string;
}

export interface Lead {
  id: string;
  workspaceId: string;
  conversationId?: string | null;
  visitorId?: string | null;
  name?: string | null;
  email: string;
  company?: string | null;
  intentScore: number;
  intentLabel: 'low' | 'medium' | 'high';
  requirements?: string | null;
  status: 'new' | 'qualified' | 'contacted' | 'converted' | 'archived';
  ownerId?: string | null;
  followUpAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInsight {
  id: string;
  workspaceId: string;
  category: 'feature_request' | 'bug' | 'complaint' | 'doc_gap' | 'pricing_objection';
  title: string;
  summary: string;
  mentionCount: number;
  conversationIds: string[];
  sentiment: 'negative' | 'neutral' | 'positive';
  createdAt: string;
  updatedAt: string;
}

export interface AutomationRule {
  id: string;
  workspaceId: string;
  name: string;
  triggerEvent: 'message.created' | 'ai.uncertain' | 'lead.intent_high' | 'knowledge_gap.detected';
  conditionField: string;
  conditionValue: string;
  actionType: 'assign_team' | 'escalate_human' | 'create_lead' | 'create_knowledge_gap' | 'add_tag';
  actionValue: string;
  enabled: boolean;
  executionCount: number;
  lastExecutedAt?: string | null;
  createdAt: string;
}

export interface PlanEntitlements {
  plan: PlanTier;
  maxWebsites: number;
  maxMonthlyConversations: number;
  maxSeats: number;
  canRemoveBranding: boolean;
  aiMonthlyCredits: number;
  hasAnswerReceipts: boolean;
  hasKnowledgeGaps: boolean;
  hasRevenueInbox: boolean;
  hasProductIntelligence: boolean;
  hasAutomations: boolean;
}

export interface UsageMetrics {
  websitesUsed: number;
  monthlyConversationsUsed: number;
  seatsUsed: number;
  aiCreditsUsed: number;
}

export interface ResolutionEvent {
  id: string;
  workspaceId: string;
  conversationId: string;
  messageId?: string | null;
  category: ResolutionCategory;
  reason: string;
  actorType: 'customer' | 'human' | 'ai' | 'system';
  actorId?: string | null;
  aiModel?: string | null;
  estimatedCostUsd: number;
  prevHash: string;
  entryHash: string;
  createdAt: string;
}

export interface FeedbackItem {
  id: string;
  workspaceId: string;
  title: string;
  description: string;
  status: FeedbackStatus;
  explanation?: string | null;
  category: 'feature' | 'bug' | 'known_issue' | 'changelog';
  upvotes: number;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PrivacyInsightsAnalytics {
  uniqueCustomers: number;
  firstTimeCustomers: number;
  repeatCustomers: number;
  totalConversations: number;
  verifiedResolutions: number;
  unverifiedAiResponses: number;
  escalatedCount: number;
  reopenedCount: number;
  abandonedCount: number;
  verifiedResolutionRate: number;
  avgFirstResponseSeconds: number | null;
  avgResolutionSeconds: number | null;
  totalAiCostUsd: number;
}

export interface MovePreviewResult {
  sourcePlatform: string;
  detectedCounts: {
    visitors: number;
    conversations: number;
    messages: number;
    knowledgeSources: number;
    leads: number;
  };
  duplicateCount: number;
  fieldMappings: Array<{ source: string; target: string }>;
  unsupportedFieldWarnings: string[];
}

export interface MoveImportResult {
  sourcePlatform: string;
  created: {
    visitors: number;
    conversations: number;
    messages: number;
    knowledgeSources: number;
    leads: number;
  };
  skippedDuplicates: number;
  warnings: string[];
}

export interface AuditLogEntry {
  id: string;
  workspaceId: string;
  actorId?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  metadata: string;
  prevHash: string;
  entryHash: string;
  createdAt: string;
}
