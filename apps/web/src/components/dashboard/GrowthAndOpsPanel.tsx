'use client';

import React, { useState } from 'react';
import type { AutomationRule, Lead, PlanEntitlements, ProductInsight, UsageMetrics, Website, Workspace } from '@pincup/types';
import { apiFetch, API_URL, getStoredToken } from '@/lib/api';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Download, Plus, RefreshCw } from 'lucide-react';

export function LeadsPanel({ leads, onRefresh }: { leads: Lead[]; onRefresh: () => void }) {
  return (
    <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Revenue Inbox ({leads.length})</h2>
        <a
          href={`${API_URL}/api/v1/leads/export`}
          onClick={async (e) => {
            e.preventDefault();
            const res = await fetch(`${API_URL}/api/v1/leads/export`, {
              headers: { Authorization: `Bearer ${getStoredToken()}` }
            });
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'pincup-leads.csv';
            a.click();
          }}
        >
          <Button size="sm" variant="outline">
            <Download size={14} /> Export CSV
          </Button>
        </a>
      </div>
      {leads.length === 0 ? (
        <p className="text-xs text-[var(--pc-muted)]">No voluntary leads captured yet.</p>
      ) : (
        <div className="space-y-2">
          {leads.map((l) => (
            <div key={l.id} className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3 flex items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-medium text-sm">{l.email} {l.name ? `(${l.name})` : ''}</p>
                <p className="text-[var(--pc-muted)]">{l.requirements || 'No requirements specified'}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={l.intentLabel === 'high' ? 'ember' : 'default'}>
                  Intent {l.intentScore}%
                </Badge>
                <select
                  value={l.status}
                  onChange={async (e) => {
                    await apiFetch(`/api/v1/leads/${l.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ status: e.target.value })
                    });
                    onRefresh();
                  }}
                  className="rounded border border-[var(--pc-border)] bg-[var(--pc-surface)] px-2 py-1 text-xs"
                >
                  <option value="new">New</option>
                  <option value="qualified">Qualified</option>
                  <option value="contacted">Contacted</option>
                  <option value="converted">Converted</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function InsightsPanel({ insights, onRefresh }: { insights: ProductInsight[]; onRefresh: () => void }) {
  const [running, setRunning] = useState(false);
  return (
    <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Product Intelligence</h2>
          <p className="text-xs text-[var(--pc-muted)]">Clustered themes extracted from real visitor conversations.</p>
        </div>
        <Button
          size="sm"
          disabled={running}
          onClick={async () => {
            setRunning(true);
            await apiFetch('/api/v1/insights/analyze', { method: 'POST' });
            setRunning(false);
            onRefresh();
          }}
        >
          <RefreshCw size={14} /> {running ? 'Analyzing...' : 'Analyze Conversations'}
        </Button>
      </div>
      {insights.length === 0 ? (
        <p className="text-xs text-[var(--pc-muted)]">Click Analyze Conversations after collecting visitor messages.</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {insights.map((ins) => (
            <div key={ins.id} className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <Badge variant="ember">{ins.category.replace('_', ' ')}</Badge>
                <span className="text-xs text-[var(--pc-muted)]">{ins.mentionCount} mention(s)</span>
              </div>
              <p className="text-sm font-medium">{ins.title}</p>
              <p className="text-xs text-[var(--pc-muted)]">{ins.summary}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AutomationsPanel({ rules, onRefresh }: { rules: AutomationRule[]; onRefresh: () => void }) {
  const [name, setName] = useState('');
  const [conditionValue, setConditionValue] = useState('billing');
  const [actionValue, setActionValue] = useState('billing-team');
  const [error, setError] = useState('');

  return (
    <div className="space-y-4">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setError('');
          try {
            await apiFetch('/api/v1/automations', {
              method: 'POST',
              body: JSON.stringify({
                name,
                triggerEvent: 'message.created',
                conditionField: 'body',
                conditionValue,
                actionType: 'add_tag',
                actionValue
              })
            });
            setName('');
            onRefresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create rule');
          }
        }}
        className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-3"
      >
        <h2 className="text-base font-semibold">Create Automation Rule</h2>
        {error && <p className="text-xs text-red-400">{error}</p>}
        <div className="grid sm:grid-cols-3 gap-2">
          <Input placeholder="Rule name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input placeholder="When body contains..." value={conditionValue} onChange={(e) => setConditionValue(e.target.value)} />
          <Input placeholder="Add tag..." value={actionValue} onChange={(e) => setActionValue(e.target.value)} />
        </div>
        <Button size="sm" type="submit"><Plus size={14} /> Add Rule</Button>
      </form>

      <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-2">
        <h3 className="text-sm font-semibold">Active Rules ({rules.length})</h3>
        {rules.map((r) => (
          <div key={r.id} className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3 flex items-center justify-between text-xs">
            <span>{r.name} · WHEN {r.triggerEvent} CONTAINS &quot;{r.conditionValue}&quot; → {r.actionType} ({r.actionValue})</span>
            <Badge variant="sage">{r.executionCount} runs</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BillingAndSettingsPanel({
  workspace,
  entitlements,
  usage,
  websites,
  onRefresh
}: {
  workspace: Workspace;
  entitlements: PlanEntitlements | null;
  usage: UsageMetrics | null;
  websites: Website[];
  onRefresh: () => void;
}) {
  const [siteName, setSiteName] = useState('');
  const [siteDomain, setSiteDomain] = useState('');
  const [err, setErr] = useState('');

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Plan &amp; Usage Meters</h2>
            <p className="text-xs text-[var(--pc-muted)]">All limits are enforced server-side.</p>
          </div>
          <Badge variant="ember">{workspace.plan.toUpperCase()}</Badge>
        </div>

        {usage && entitlements && (
          <div className="grid sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3">
              <p className="text-[var(--pc-muted)]">Websites</p>
              <p className="mt-1 text-base font-semibold">{usage.websitesUsed} / {entitlements.maxWebsites}</p>
            </div>
            <div className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3">
              <p className="text-[var(--pc-muted)]">Monthly Conversations</p>
              <p className="mt-1 text-base font-semibold">{usage.monthlyConversationsUsed} / {entitlements.maxMonthlyConversations}</p>
            </div>
            <div className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3">
              <p className="text-[var(--pc-muted)]">AI Credits Used</p>
              <p className="mt-1 text-base font-semibold">{usage.aiCreditsUsed} / {entitlements.aiMonthlyCredits}</p>
            </div>
            <div className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3">
              <p className="text-[var(--pc-muted)]">Team Seats</p>
              <p className="mt-1 text-base font-semibold">{usage.seatsUsed} / {entitlements.maxSeats}</p>
            </div>
          </div>
        )}

        <p>Private beta · Paid upgrades are unavailable.</p>
      </div>

      <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-3">
        <h3 className="text-sm font-semibold">Websites ({websites.length})</h3>
        {err && <p className="text-xs text-red-400">{err}</p>}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setErr('');
            try {
              await apiFetch('/api/v1/websites', {
                method: 'POST',
                body: JSON.stringify({ name: siteName, domain: siteDomain })
              });
              setSiteName('');
              setSiteDomain('');
              onRefresh();
            } catch (e2) {
              setErr(e2 instanceof Error ? e2.message : 'Failed to add website');
            }
          }}
          className="flex flex-wrap gap-2"
        >
          <Input placeholder="Site name" value={siteName} onChange={(e) => setSiteName(e.target.value)} className="sm:w-48" required />
          <Input placeholder="example.com" value={siteDomain} onChange={(e) => setSiteDomain(e.target.value)} className="sm:w-64" required />
          <Button size="sm" type="submit">Add Website</Button>
        </form>
        <div className="space-y-2">
          {websites.map((w) => (
            <div key={w.id} className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3 text-xs flex justify-between">
              <span>{w.name} ({w.domain})</span>
              <Badge variant={w.verifiedAt ? 'sage' : 'outline'}>{w.verifiedAt ? 'Verified' : 'Pending'}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
