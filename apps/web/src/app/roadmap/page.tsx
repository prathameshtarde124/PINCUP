import React from 'react';
import { MarketingShell } from '@/components/MarketingShell';
import { Badge } from '@/components/ui/badge';

const ROADMAP_ITEMS = [
  {
    status: 'Released',
    title: 'PINCUP Verify — Hash-Chained Resolution Ledger',
    detail: 'Separates customer-confirmed, human-confirmed, and unverified AI responses. Silence never bills.'
  },
  {
    status: 'Released',
    title: 'PINCUP Move — Open Portability Format v1.0 & Importers',
    detail: 'Full JSON/CSV/Markdown export & restore plus read-only migration preview for 6 platforms.'
  },
  {
    status: 'Released',
    title: 'PINCUP Control — Instance Pricing, Encrypted BYOK & Spend Caps',
    detail: 'AES-256-GCM BYOK encryption, custom OpenAI-compatible endpoints, and audit logs on every tier.'
  },
  {
    status: 'Planned',
    title: 'PINCUP Connect — Community Webhook & Extension SDK',
    detail: 'Signed outbound webhooks and lightweight extension adapters for Slack and Linear.'
  }
];

export default function RoadmapPage() {
  return (
    <MarketingShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16 space-y-10">
        <div>
          <Badge variant="sage">PINCUP Feedback</Badge>
          <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight">
            Public Roadmap &amp; Accountability Ledger
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#A1A1AA] max-w-2xl">
            Every customer request receives an explicit state (`received`, `investigating`, `accepted`, `planned`,
            `in_development`, `released`, or `declined` with a written explanation).
          </p>
        </div>

        <div className="space-y-3">
          {ROADMAP_ITEMS.map((item) => (
            <div key={item.title} className="rounded-xl border border-[#27272A] bg-[#111114] p-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold text-[#F8F6F0]">{item.title}</h2>
                <p className="mt-1 text-xs text-[#A1A1AA]">{item.detail}</p>
              </div>
              <Badge variant={item.status === 'Released' ? 'sage' : 'ember'}>{item.status}</Badge>
            </div>
          ))}
        </div>
      </div>
    </MarketingShell>
  );
}
