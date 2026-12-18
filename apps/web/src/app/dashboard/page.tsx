'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PincupWordmark } from '@pincup/ui';
import type {
  AnswerReceipt,
  AutomationRule,
  Conversation,
  KnowledgeGap,
  KnowledgeSource,
  Lead,
  PlanEntitlements,
  ProductInsight,
  UsageMetrics,
  User,
  Visitor,
  Website,
  WidgetConfig,
  Workspace
} from '@pincup/types';
import { API_URL, apiFetch, clearStoredToken, getStoredToken, WORKSPACE_UNAVAILABLE, WS_URL } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { WidgetStudioPanel } from '@/components/dashboard/WidgetStudioPanel';
import { KnowledgeAndReceiptsPanel } from '@/components/dashboard/KnowledgeAndReceiptsPanel';
import {
  AutomationsPanel,
  BillingAndSettingsPanel,
  InsightsPanel,
  LeadsPanel
} from '@/components/dashboard/GrowthAndOpsPanel';
import {
  Bot,
  CreditCard,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Moon,
  Palette,
  Search,
  Send,
  ShieldCheck,
  Sun,
  TrendingUp,
  Users,
  Zap
} from 'lucide-react';

import { ControlPanel } from '@/components/dashboard/ControlPanel';
type TabId =
  | 'control'
  | 'overview'
  | 'inbox'
  | 'contacts'
  | 'leads'
  | 'knowledge'
  | 'automations'
  | 'insights'
  | 'widget'
  | 'billing';

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'inbox', label: 'Shared Inbox', icon: Inbox },
  { id: 'contacts', label: 'Live Visitors', icon: Users },
  { id: 'leads', label: 'Revenue Inbox', icon: TrendingUp },
  { id: 'knowledge', label: 'AI & Knowledge', icon: Bot },
  { id: 'automations', label: 'Automations', icon: Zap },
  { id: 'insights', label: 'Insights', icon: Lightbulb },
  { id: 'widget', label: 'Widget Studio', icon: Palette },
  { id: 'control', label: 'Verify & Control', icon: Bot },
  { id: 'billing', label: 'Usage & Sites', icon: CreditCard }
];

export default function DashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>('inbox');
  const [lightMode, setLightMode] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  const [user, setUser] = useState<User | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [convFilter, setConvFilter] = useState<'all' | 'open' | 'pending' | 'resolved' | 'needs_human'>('all');
  const [search, setSearch] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [isNote, setIsNote] = useState(false);

  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [sources, setSources] = useState<KnowledgeSource[]>([]);
  const [gaps, setGaps] = useState<KnowledgeGap[]>([]);
  const [receipts, setReceipts] = useState<AnswerReceipt[]>([]);
  const [insights, setInsights] = useState<ProductInsight[]>([]);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [widgetConfig, setWidgetConfig] = useState<WidgetConfig | null>(null);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [entitlements, setEntitlements] = useState<PlanEntitlements | null>(null);
  const [usage, setUsage] = useState<UsageMetrics | null>(null);
  const activeConvIdRef = React.useRef<string | null>(null);
  activeConvIdRef.current = activeConv?.id ?? null;

  const [loadFailed,setLoadFailed] = useState(false);
  const loadAll = useCallback(async () => {
    if (!API_URL) return;
    setLoadFailed(false);
    const token = getStoredToken();
    if (!token) {
      router.push('/login');
      return;
    }
    try {
      const me = await apiFetch<{ user: User; workspace: Workspace }>('/api/v1/auth/me');
      setUser(me.user);
      setWorkspace(me.workspace);

      const [cRes, vRes, lRes, kRes, gRes, rRes, iRes, aRes, wRes, bRes, sitesRes] = await Promise.all([
        apiFetch<{ conversations: Conversation[] }>('/api/v1/conversations'),
        apiFetch<{ visitors: Visitor[] }>('/api/v1/visitors'),
        apiFetch<{ leads: Lead[] }>('/api/v1/leads'),
        apiFetch<{ sources: KnowledgeSource[] }>('/api/v1/knowledge'),
        apiFetch<{ gaps: KnowledgeGap[] }>('/api/v1/knowledge-gaps'),
        apiFetch<{ receipts: AnswerReceipt[] }>('/api/v1/answer-receipts'),
        apiFetch<{ insights: ProductInsight[] }>('/api/v1/insights'),
        apiFetch<{ rules: AutomationRule[] }>('/api/v1/automations'),
        apiFetch<{ config: WidgetConfig }>('/api/v1/widget-config'),
        apiFetch<{ entitlements: PlanEntitlements; usage: UsageMetrics }>('/api/v1/billing'),
        apiFetch<{ websites: Website[] }>('/api/v1/websites')
      ]);

      setConversations(cRes.conversations);
      setVisitors(vRes.visitors);
      setLeads(lRes.leads);
      setSources(kRes.sources);
      setGaps(gRes.gaps);
      setReceipts(rRes.receipts);
      setInsights(iRes.insights);
      setRules(aRes.rules);
      setWidgetConfig(wRes.config);
      setEntitlements(bRes.entitlements);
      setUsage(bRes.usage);
      setWebsites(sitesRes.websites);

      if (cRes.conversations[0] && !activeConvIdRef.current) {
        const detail = await apiFetch<{ conversation: Conversation }>(
          `/api/v1/conversations/${cRes.conversations[0].id}`
        );
        setActiveConv(detail.conversation);
      }
    } catch (error) {
      if ((error as {status?:number}).status !== 401) {
        setLoadFailed(true);
        return;
      }
      clearStoredToken();
      router.push('/login');
    }
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Real-time WebSocket updates
  useEffect(() => {
    const token = getStoredToken();
    if (!token || !workspace?.id || !WS_URL) return;
    const ws = new WebSocket(`${WS_URL}/ws?token=${encodeURIComponent(token)}&role=agent`);
    ws.onmessage = () => {
      apiFetch<{ conversations: Conversation[] }>('/api/v1/conversations')
        .then((r) => setConversations(r.conversations))
        .catch(() => {});
      const currentId = activeConvIdRef.current;
      if (currentId) {
        apiFetch<{ conversation: Conversation }>(`/api/v1/conversations/${currentId}`)
          .then((r) => setActiveConv(r.conversation))
          .catch(() => {});
      }
    };
    return () => ws.close();
  }, [workspace?.id]);

  async function selectConversation(id: string) {
    const detail = await apiFetch<{ conversation: Conversation }>(`/api/v1/conversations/${id}`);
    setActiveConv(detail.conversation);
  }

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeConv || !replyBody.trim()) return;
    await apiFetch(`/api/v1/conversations/${activeConv.id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ body: replyBody.trim(), isInternalNote: isNote })
    });
    setReplyBody('');
    await selectConversation(activeConv.id);
    const cRes = await apiFetch<{ conversations: Conversation[] }>('/api/v1/conversations');
    setConversations(cRes.conversations);
  }

  const filteredConversations = conversations.filter((c) => {
    if (convFilter === 'needs_human' && !c.needsHuman) return false;
    if (convFilter !== 'all' && convFilter !== 'needs_human' && c.status !== convFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        (c.lastMessagePreview ?? '').toLowerCase().includes(q) ||
        (c.visitor?.name ?? '').toLowerCase().includes(q) ||
        (c.visitor?.email ?? '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (!API_URL) return <p role="status" className="p-10">{WORKSPACE_UNAVAILABLE}</p>;
  if (loadFailed) return <div className="p-10">Unable to load your workspace. <button className="underline" onClick={loadAll}>Try again</button></div>;
  if (!workspace || !user) {
    return (
      <div className="min-h-screen bg-[#09090B] text-[#F8F6F0] flex items-center justify-center text-sm">
        Loading Pincup workspace...
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col md:flex-row ${lightMode ? 'theme-light' : ''} bg-[var(--pc-bg)] text-[var(--pc-fg)]`}>
      {/* Left Navigation Sidebar */}
      <aside className="md:w-60 shrink-0 border-r border-[var(--pc-border)] bg-[var(--pc-surface)] flex flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Link href="/">
              <PincupWordmark size={24} variant={lightMode ? 'dark' : 'light'} />
            </Link>
            <button
              onClick={() => setLightMode((v) => !v)}
              className="p-1.5 rounded-lg border border-[var(--pc-border)] text-[var(--pc-muted)] hover:text-[var(--pc-fg)] cursor-pointer"
              title="Toggle light/dark mode"
            >
              {lightMode ? <Moon size={14} /> : <Sun size={14} />}
            </button>
          </div>

          <button
            onClick={() => setCmdOpen(true)}
            className="w-full flex items-center justify-between rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] px-3 py-2 text-xs text-[var(--pc-muted)] cursor-pointer"
          >
            <span className="flex items-center gap-2"><Search size={13} /> Jump to...</span>
            <kbd className="font-mono text-[10px]">⌘K</kbd>
          </button>

          <nav className="flex overflow-x-auto whitespace-nowrap md:block md:space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EF623E]/15 text-[#EF623E]'
                      : 'text-[var(--pc-muted)] hover:text-[var(--pc-fg)] hover:bg-[#27272A]/20'
                  }`}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-[var(--pc-border)] space-y-2">
          <div className="text-xs">
            <p className="font-medium truncate">{workspace.name}</p>
            <p className="text-[var(--pc-muted)] truncate">{user.email}</p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="w-full justify-start px-2"
            onClick={() => {
              clearStoredToken();
              router.push('/login');
            }}
          >
            <LogOut size={14} /> Sign out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 overflow-y-auto">
        {tab === 'overview' && (
          <div className="space-y-6">
            <h1 className="text-xl font-semibold">Workspace Overview</h1>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-4">
                <p className="text-xs text-[var(--pc-muted)]">Open Conversations</p>
                <p className="mt-2 text-2xl font-semibold">{conversations.filter((c) => c.status === 'open').length}</p>
              </div>
              <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-4">
                <p className="text-xs text-[var(--pc-muted)]">Needs Human Escalation</p>
                <p className="mt-2 text-2xl font-semibold text-[#EF623E]">{conversations.filter((c) => c.needsHuman).length}</p>
              </div>
              <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-4">
                <p className="text-xs text-[var(--pc-muted)]">Open Knowledge Gaps</p>
                <p className="mt-2 text-2xl font-semibold">{gaps.filter((g) => g.status === 'open').length}</p>
              </div>
              <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-4">
                <p className="text-xs text-[var(--pc-muted)]">Captured Leads</p>
                <p className="mt-2 text-2xl font-semibold">{leads.length}</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'inbox' && (
          <div className="grid lg:grid-cols-12 gap-4 lg:h-[calc(100vh-48px)]">
            {/* Conversation List */}
            <div className="min-h-80 lg:col-span-4 rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] flex flex-col overflow-hidden">
              <div className="p-3 border-b border-[var(--pc-border)] space-y-2">
                <Input
                  placeholder="Search conversations..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <div className="flex flex-wrap gap-1">
                  {(['all', 'open', 'needs_human', 'resolved'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setConvFilter(f)}
                      className={`px-2 py-1 rounded text-[11px] cursor-pointer ${
                        convFilter === f
                          ? 'bg-[#EF623E] text-white'
                          : 'bg-[var(--pc-bg)] text-[var(--pc-muted)]'
                      }`}
                    >
                      {f.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-[var(--pc-border)]">
                {filteredConversations.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => selectConversation(c.id)}
                    className={`w-full text-left p-3.5 hover:bg-[#27272A]/20 cursor-pointer ${
                      activeConv?.id === c.id ? 'bg-[#EF623E]/10' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">
                        {c.visitor?.name || c.visitor?.email || 'Website Visitor'}
                      </span>
                      {c.needsHuman && <Badge variant="ember">Needs Human</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-[var(--pc-muted)] line-clamp-1">
                      {c.lastMessagePreview || 'No messages yet'}
                    </p>
                  </button>
                ))}
                {filteredConversations.length === 0 && (
                  <p className="p-6 text-xs text-[var(--pc-muted)] text-center">
                    No matching conversations. Install your chat script in Widget Studio to start receiving messages.
                  </p>
                )}
              </div>
            </div>

            {/* Active Thread */}
            <div className="min-h-80 lg:col-span-5 rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] flex flex-col overflow-hidden">
              {activeConv ? (
                <>
                  <div className="p-3.5 border-b border-[var(--pc-border)] flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">
                        {activeConv.visitor?.name || 'Website Visitor'}
                      </p>
                      <p className="text-[11px] text-[var(--pc-muted)]">
                        AI {activeConv.aiPaused ? 'Paused (Human Takeover)' : 'Active'}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant={activeConv.aiPaused ? 'primary' : 'outline'}
                        onClick={async () => {
                          await apiFetch(`/api/v1/conversations/${activeConv.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ aiPaused: !activeConv.aiPaused })
                          });
                          selectConversation(activeConv.id);
                        }}
                      >
                        {activeConv.aiPaused ? 'Resume AI' : 'Take Over'}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          const next = activeConv.status === 'resolved' ? 'open' : 'resolved';
                          await apiFetch(`/api/v1/conversations/${activeConv.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: next })
                          });
                          selectConversation(activeConv.id);
                        }}
                      >
                        {activeConv.status === 'resolved' ? 'Reopen' : 'Resolve'}
                      </Button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {(activeConv.messages ?? []).map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-xl p-3 text-xs max-w-[88%] ${
                          m.isInternalNote
                            ? 'mx-auto bg-amber-500/15 border border-amber-500/30 text-amber-200'
                            : m.senderType === 'visitor'
                              ? 'bg-[var(--pc-bg)] border border-[var(--pc-border)]'
                              : 'ml-auto bg-[#EF623E] text-white'
                        }`}
                      >
                        <p className="text-[10px] opacity-75 mb-1">
                          {m.isInternalNote ? 'Internal Note' : m.senderName || m.senderType}
                        </p>
                        <p className="leading-relaxed">{m.body}</p>
                        {m.answerReceipt && (
                          <div className="mt-2 pt-2 border-t border-white/20 text-[10px] flex items-center gap-1.5">
                            <ShieldCheck size={12} />
                            <span>
                              Receipt: {m.answerReceipt.model} · {Math.round(m.answerReceipt.confidence * 100)}% ·{' '}
                              {m.answerReceipt.sources?.length ?? 0} source(s)
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <form onSubmit={sendReply} className="p-3 border-t border-[var(--pc-border)] space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <label className="flex items-center gap-1.5 cursor-pointer text-[var(--pc-muted)]">
                        <input type="checkbox" checked={isNote} onChange={(e) => setIsNote(e.target.checked)} />
                        Internal team note
                      </label>
                      <button
                        type="button"
                        onClick={() => setReplyBody('Thanks for reaching out! Checking this for you right now.')}
                        className="text-[#EF623E] hover:underline cursor-pointer"
                      >
                        Insert saved reply
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder={isNote ? 'Write an internal note...' : 'Reply as human (auto-pauses AI)...'}
                      />
                      <Button type="submit" size="sm">
                        <Send size={14} />
                      </Button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs text-[var(--pc-muted)]">
                  Select a conversation to view messages and Answer Receipts.
                </div>
              )}
            </div>

            {/* Visitor Context Sidebar */}
            <div className="min-h-80 lg:col-span-3 rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-4 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--pc-muted)]">
                Visitor Context
              </h3>
              {activeConv?.visitor ? (
                <div className="space-y-2 text-xs">
                  <div>
                    <p className="text-[var(--pc-muted)]">Name</p>
                    <p className="font-medium">{activeConv.visitor.name || 'Anonymous'}</p>
                  </div>
                  <div>
                    <p className="text-[var(--pc-muted)]">Email</p>
                    <p className="font-medium">{activeConv.visitor.email || 'Not provided'}</p>
                  </div>
                  <div>
                    <p className="text-[var(--pc-muted)]">Page URL</p>
                    <p className="font-mono text-[11px] break-all">{activeConv.visitor.currentUrl || '—'}</p>
                  </div>
                  <div>
                    <p className="text-[var(--pc-muted)]">Browser</p>
                    <p className="text-[11px] break-all">{activeConv.visitor.browser || '—'}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[var(--pc-muted)]">No visitor selected.</p>
              )}
            </div>
          </div>
        )}

        {tab === 'contacts' && (
          <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-3">
            <h2 className="text-base font-semibold">Live Visitors ({visitors.length})</h2>
            <div className="space-y-2">
              {visitors.map((v) => (
                <div key={v.id} className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3 text-xs flex justify-between">
                  <div>
                    <p className="font-medium">{v.name || 'Visitor'} {v.email ? `(${v.email})` : ''}</p>
                    <p className="text-[var(--pc-muted)]">{v.currentUrl || 'No page recorded'}</p>
                  </div>
                  <Badge variant={v.isOnline ? 'sage' : 'outline'}>{v.isOnline ? 'Online' : 'Offline'}</Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'leads' && <LeadsPanel leads={leads} onRefresh={loadAll} />}
        {tab === 'knowledge' && (
          <KnowledgeAndReceiptsPanel sources={sources} gaps={gaps} receipts={receipts} onRefresh={loadAll} />
        )}
        {tab === 'automations' && <AutomationsPanel rules={rules} onRefresh={loadAll} />}
        {tab === 'insights' && <InsightsPanel insights={insights} onRefresh={loadAll} />}
        {tab === 'widget' && (
          <WidgetStudioPanel workspace={workspace} config={widgetConfig} onSaved={setWidgetConfig} />
        )}
        {tab === 'control' && <ControlPanel mode={workspace.aiMode} refresh={loadAll} />}
        {tab === 'billing' && (
          <BillingAndSettingsPanel
            workspace={workspace}
            entitlements={entitlements}
            usage={usage}
            websites={websites}
            onRefresh={loadAll}
          />
        )}
      </main>

      {/* Command Palette */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-start justify-center pt-24 px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#27272A] bg-[#111114] text-[#F8F6F0] p-3 space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <Input
              autoFocus
              placeholder="Jump to view..."
              value={cmdQuery}
              onChange={(e) => setCmdQuery(e.target.value)}
            />
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {NAV_ITEMS.filter((n) => n.label.toLowerCase().includes(cmdQuery.toLowerCase())).map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    setTab(n.id);
                    setCmdOpen(false);
                    setCmdQuery('');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-[#27272A] cursor-pointer"
                >
                  {n.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
