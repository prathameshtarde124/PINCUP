'use client';

import React, { useEffect, useState } from 'react';
import type { WidgetConfig, Workspace } from '@pincup/types';
import { apiFetch, WIDGET_URL } from '@/lib/api';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Check, Copy, Globe } from 'lucide-react';

export function WidgetStudioPanel({
  workspace,
  config,
  onSaved
}: {
  workspace: Workspace;
  config: WidgetConfig | null;
  onSaved: (cfg: WidgetConfig) => void;
}) {
  const [form, setForm] = useState({
    title: config?.title ?? 'Pincup Support',
    subtitle: config?.subtitle ?? 'Ask us anything — usually replies in seconds',
    welcomeMessage: config?.welcomeMessage ?? 'Hi! How can we help you today?',
    primaryColor: config?.primaryColor ?? '#EF623E',
    position: (config?.position ?? 'bottom-right') as 'bottom-right' | 'bottom-left',
    showBranding: config?.showBranding ?? true,
    aiEnabled: config?.aiEnabled ?? true,
    leadCaptureEnabled: config?.leadCaptureEnabled ?? true,
    helpSearchEnabled: config?.helpSearchEnabled ?? true
  });
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [guideTab, setGuideTab] = useState<'html' | 'react' | 'nextjs' | 'wordpress'>('html');
  const [verifyStatus, setVerifyStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!config) return;
    setForm({
      title: config.title,
      subtitle: config.subtitle,
      welcomeMessage: config.welcomeMessage,
      primaryColor: config.primaryColor,
      position: config.position,
      showBranding: config.showBranding,
      aiEnabled: config.aiEnabled,
      leadCaptureEnabled: config.leadCaptureEnabled,
      helpSearchEnabled: config.helpSearchEnabled
    });
  }, [config]);

  const snippet = `<script src="${WIDGET_URL}" data-account-id="${workspace.id}" async></script>`;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<{ config: WidgetConfig }>('/api/v1/widget-config', {
        method: 'PUT',
        body: JSON.stringify(form)
      });
      onSaved(res.config);
    } finally {
      setSaving(false);
    }
  }

  async function verifyInstall() {
    setVerifyStatus('Checking recent activity…');
    try {
      const { websites } = await apiFetch<{websites:{domain:string, widgetLastPingAt?:string}[]}>('/api/v1/websites');
      const seen = websites.filter(site=>site.widgetLastPingAt);
      setVerifyStatus(seen.map(site=>site.domain+' · last seen '+new Date(site.widgetLastPingAt!).toLocaleString()).join(', ') ||
        'No widget activity yet. Add your domain in Usage & Sites, install the script and visit your site.');
    } catch {
      setVerifyStatus('Unable to check installation. Please retry.');
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <form onSubmit={save} className="lg:col-span-6 space-y-4 rounded-xl border border-[var(--pc-border)] bg-[var(--pc-surface)] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Widget Studio</h2>
          <Badge variant="ember">{workspace.plan.toUpperCase()}</Badge>
        </div>

        <div>
          <label className="block text-xs text-[var(--pc-muted)] mb-1">Title</label>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--pc-muted)] mb-1">Subtitle</label>
          <Input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-[var(--pc-muted)] mb-1">Welcome Message</label>
          <Input value={form.welcomeMessage} onChange={(e) => setForm({ ...form, welcomeMessage: e.target.value })} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[var(--pc-muted)] mb-1">Accent Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                className="h-9 w-12 rounded border border-[var(--pc-border)] bg-transparent cursor-pointer"
              />
              <Input value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[var(--pc-muted)] mb-1">Position</label>
            <select
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value as 'bottom-right' | 'bottom-left' })}
              className="w-full h-9 rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] px-3 text-sm"
            >
              <option value="bottom-right">Bottom Right</option>
              <option value="bottom-left">Bottom Left</option>
            </select>
          </div>
        </div>

        <div className="space-y-2 pt-2 text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.aiEnabled}
              onChange={(e) => setForm({ ...form, aiEnabled: e.target.checked })}
            />
            Enable AI grounded replies
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.helpSearchEnabled}
              onChange={(e) => setForm({ ...form, helpSearchEnabled: e.target.checked })}
            />
            Enable Help Center search tab
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.leadCaptureEnabled}
              onChange={(e) => setForm({ ...form, leadCaptureEnabled: e.target.checked })}
            />
            Enable Lead Capture tab
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              disabled={workspace.plan === 'community'}
              checked={workspace.plan === 'community' ? true : form.showBranding}
              onChange={(e) => setForm({ ...form, showBranding: e.target.checked })}
            />
            Show &quot;⚡ Powered by Pincup&quot; badge {workspace.plan === 'community' && '(Required on Community plan)'}
          </label>
        </div>

        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Widget Settings'}
        </Button>

        <div className="pt-4 border-t border-[var(--pc-border)] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">Installation Snippet</span>
            <div className="flex gap-1">
              {(['html', 'react', 'nextjs', 'wordpress'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setGuideTab(t)}
                  className={`px-2 py-0.5 text-[11px] rounded border cursor-pointer ${
                    guideTab === t
                      ? 'border-[#EF623E] text-[#EF623E]'
                      : 'border-[var(--pc-border)] text-[var(--pc-muted)]'
                  }`}
                >
                  {t.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--pc-border)] bg-[var(--pc-bg)] p-3 font-mono text-xs break-all">
            {guideTab === 'nextjs'
              ? `<Script src="${WIDGET_URL}" data-account-id="${workspace.id}" strategy="afterInteractive" />`
              : snippet}
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(snippet);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy script'}
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={verifyInstall}>
              <Globe size={14} />
              Verify install
            </Button>
          </div>
          {verifyStatus && <p className="text-xs text-[#A9C5A0]">{verifyStatus}</p>}
        </div>
      </form>

      {/* Live Preview */}
      <div className="lg:col-span-6 rounded-xl border border-[var(--pc-border)] bg-[#09090B] p-6 flex flex-col justify-end min-h-[520px] relative">
        <p className="absolute top-4 left-4 text-xs text-[#71717A]">
          Live Shadow DOM Preview ({form.position})
        </p>

        <div className={`flex flex-col ${form.position === 'bottom-left' ? 'items-start' : 'items-end'} gap-3`}>
          <div className="w-80 rounded-2xl border border-[#27272A] bg-[#111114] shadow-2xl overflow-hidden text-[#F8F6F0]">
            <div className="p-4 border-b border-[#27272A] bg-[#18181B]">
              <p className="text-sm font-semibold">{form.title}</p>
              <p className="text-xs text-[#A1A1AA]">{form.subtitle}</p>
            </div>
            <div className="p-4 space-y-3 h-52">
              <div className="rounded-xl rounded-bl-sm border border-[#27272A] bg-[#18181B] p-3 text-xs">
                {form.welcomeMessage}
              </div>
              <div
                className="ml-auto max-w-[80%] rounded-xl rounded-br-sm p-3 text-xs text-white"
                style={{ backgroundColor: form.primaryColor }}
              >
                How do Answer Receipts work?
              </div>
            </div>
            {(workspace.plan === 'community' || form.showBranding) && (
              <div className="text-center py-2 text-[11px] text-[#71717A] border-t border-[#27272A]">
                ⚡ Powered by Pincup
              </div>
            )}
          </div>

          <div
            className="h-12 w-12 rounded-full flex items-center justify-center text-white shadow-lg"
            style={{ backgroundColor: form.primaryColor }}
          >
            ●
          </div>
        </div>
      </div>
    </div>
  );
}
