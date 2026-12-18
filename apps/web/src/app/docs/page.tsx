import { WIDGET_URL } from '@/lib/api';
import React from 'react';
import { MarketingShell } from '@/components/MarketingShell';
import { Badge } from '@/components/ui/badge';

export default function DocsPage() {
  const widgetUrl = WIDGET_URL ?? 'https://YOUR_API_HOST/pincup.js';
  return (
    <MarketingShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 space-y-10">
        <div>
          <Badge variant="sage">Documentation</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">Install Pincup</h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Add a single script tag to your HTML, React, Next.js, WordPress, or Shopify site.
          </p>
        </div>

        <div className="rounded-xl border border-[#27272A] bg-[#111114] p-5 space-y-3">
          <h2 className="text-base font-semibold">1. HTML / WordPress / Shopify</h2>
          <pre className="rounded-lg bg-[#09090B] border border-[#27272A] p-4 text-xs font-mono text-[#F8F6F0] overflow-x-auto">
{`<script
  src="${widgetUrl}"
  data-account-id="YOUR_WORKSPACE_ID"
  async
></script>`}
          </pre>
        </div>

        <div className="rounded-xl border border-[#27272A] bg-[#111114] p-5 space-y-3">
          <h2 className="text-base font-semibold">2. Next.js (App Router)</h2>
          <pre className="rounded-lg bg-[#09090B] border border-[#27272A] p-4 text-xs font-mono text-[#F8F6F0] overflow-x-auto">
{`import Script from 'next/script';

export default function Layout({ children }) {
  return (
    <>
      {children}
      <Script
        src="${widgetUrl}"
        data-account-id="YOUR_WORKSPACE_ID"
        strategy="afterInteractive"
      />
    </>
  );
}`}
          </pre>
        </div>
      </div>
    </MarketingShell>
  );
}
