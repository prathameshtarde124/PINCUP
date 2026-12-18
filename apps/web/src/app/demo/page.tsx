import React from 'react';
import { MarketingShell } from '@/components/MarketingShell';
import { InteractiveWidgetDemo } from '@/components/InteractiveWidgetDemo';
import { Badge } from '@/components/ui/badge';

export default function DemoPage() {
  return (
    <MarketingShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-8">
        <div>
          <Badge variant="ember">Interactive Demo</Badge>
          <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight">
            Test Pincup live with real Answer Receipts
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA] max-w-2xl">
            Ask a question covered by the demo knowledge base, or ask something unknown (or request a human) to see
            automatic escalation and Knowledge Gap logging in action.
          </p>
        </div>
        <InteractiveWidgetDemo />
      </div>
    </MarketingShell>
  );
}
