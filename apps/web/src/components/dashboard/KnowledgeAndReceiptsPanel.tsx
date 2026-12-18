'use client';

import React, { useState } from 'react';
import type { AnswerReceipt, KnowledgeGap, KnowledgeSource } from '@pincup/types';
import { apiFetch } from '@/lib/api';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { CheckCircle2, Globe, Plus, Trash2 } from 'lucide-react';

export function KnowledgeAndReceiptsPanel({
  sources,
  gaps,
  receipts,
  onRefresh
}: {
  sources: KnowledgeSource[];
  gaps: KnowledgeGap[];
  receipts: AnswerReceipt[];
  onRefresh: () => void;
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [gapDrafts, setGapDrafts] = useState<Record<string, { title: string; answer: string }>>({});

  async function addText(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/api/v1/knowledge', {
        method: 'POST',
        body: JSON.stringify({ type: 'faq', title, content })
      });
      setTitle('');
      setContent('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add source');
    }
  }

  async function ingestUrl(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/api/v1/knowledge/ingest-url', {
        method: 'POST',
        body: JSON.stringify({ url })
      });
      setUrl('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'URL ingestion failed');
    }
  }

  async function approveGap(gap: KnowledgeGap) {
    const draft = gapDrafts[gap.id] ?? { title: gap.suggestedTitle, answer: gap.suggestedAnswer };
    await apiFetch(`/api/v1/knowledge-gaps/${gap.id}/approve`, {
      method: 'POST',
      body: JSON.stringify(draft)
    });
    onRefresh();
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        <form onSubmit={addText} className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-3">
          <h3 className="text-sm font-semibold">Add FAQ / Documentation</h3>
          <Input placeholder="Title (e.g. Refund Policy)" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <textarea
            rows={3}
            placeholder="Paste verified documentation or FAQ answer..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            className="w-full rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] px-3 py-2 text-sm"
          />
          <Button type="submit" size="sm">
            <Plus size={14} /> Add Knowledge Source
          </Button>
        </form>

        <form onSubmit={ingestUrl} className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-3">
          <h3 className="text-sm font-semibold">Ingest Public Website URL (SSRF-Protected)</h3>
          <p className="text-xs text-[var(--pc-muted)]">
            Private IPs, localhost, and internal network ranges are automatically blocked.
          </p>
          <Input type="url" placeholder="https://example.com/docs" value={url} onChange={(e) => setUrl(e.target.value)} required />
          <Button type="submit" size="sm" variant="secondary">
            <Globe size={14} /> Fetch &amp; Index URL
          </Button>
        </form>
      </div>

      {/* Knowledge Gaps */}
      <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Knowledge Gaps ({gaps.length})</h3>
          <Badge variant="amber">Requires Human Approval</Badge>
        </div>
        {gaps.length === 0 ? (
          <p className="text-xs text-[var(--pc-muted)]">No unanswered question clusters detected yet.</p>
        ) : (
          <div className="space-y-3">
            {gaps.map((g) => {
              const draft = gapDrafts[g.id] ?? { title: g.suggestedTitle, answer: g.suggestedAnswer };
              return (
                <div key={g.id} className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{g.questionCluster}</p>
                    <Badge variant={g.status === 'approved' ? 'sage' : 'amber'}>
                      {g.occurrenceCount}x · {g.status}
                    </Badge>
                  </div>
                  {g.status === 'open' && (
                    <div className="space-y-2 pt-2">
                      <Input
                        value={draft.title}
                        onChange={(e) =>
                          setGapDrafts({ ...gapDrafts, [g.id]: { ...draft, title: e.target.value } })
                        }
                      />
                      <textarea
                        rows={2}
                        value={draft.answer}
                        onChange={(e) =>
                          setGapDrafts({ ...gapDrafts, [g.id]: { ...draft, answer: e.target.value } })
                        }
                        className="w-full rounded-lg border border-[var(--pc-border)] bg-[var(--pc-surface)] px-3 py-2 text-xs"
                      />
                      <Button size="sm" onClick={() => approveGap(g)}>
                        <CheckCircle2 size={14} /> Approve &amp; Publish to Knowledge Base
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Indexed Sources */}
      <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-3">
        <h3 className="text-sm font-semibold">Approved Knowledge Sources ({sources.length})</h3>
        <div className="space-y-2">
          {sources.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3 text-xs">
              <div>
                <p className="font-medium text-sm">{s.title}</p>
                <p className="text-[var(--pc-muted)] line-clamp-1">{s.content}</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={async () => {
                  await apiFetch(`/api/v1/knowledge/${s.id}`, { method: 'DELETE' });
                  onRefresh();
                }}
              >
                <Trash2 size={14} />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Answer Receipts */}
      <div className="rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5 space-y-3">
        <h3 className="text-sm font-semibold">Recent AI Answer Receipts ({receipts.length})</h3>
        {receipts.length === 0 ? (
          <p className="text-xs text-[var(--pc-muted)]">No AI replies generated yet.</p>
        ) : (
          <div className="space-y-2">
            {receipts.slice(0, 10).map((r) => (
              <div key={r.id} className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3 text-xs flex items-center justify-between">
                <div>
                  <span className="font-mono">{r.model}</span> · {Math.round(r.confidence * 100)}% confidence ·{' '}
                  {r.sources.length} source(s)
                </div>
                <Badge variant="sage">{r.resolutionStatus}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
