import React from 'react';
import Link from 'next/link';
import { MarketingShell } from '@/components/MarketingShell';
import { InteractiveWidgetDemo } from '@/components/InteractiveWidgetDemo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Check, FileCheck2, Lightbulb, MessageSquare, TrendingUp } from 'lucide-react';

export default function HomePage() {
  return (
    <MarketingShell>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-16 pb-14">
        <div className="max-w-3xl">
          <Badge variant="ember" className="mb-4">
            Private beta
          </Badge>
          <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-[#F8F6F0] leading-[1.08]">
            See what AI answered. Know what got solved.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#A1A1AA] leading-relaxed max-w-2xl">
            Reply to visitors from one inbox. Trace AI answers to your documentation and see which issues customers confirm are solved.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/register">
              <Button size="lg">
                Join with an invite
                <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="lg">
                Open inbox
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-12">
          <InteractiveWidgetDemo />
        </div>
      </section>

      {/* Four Signature Capabilities */}
      <section className="border-t border-[#27272A] py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Built for founders who want clarity, not black-box bots
          </h2>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: FileCheck2,
                title: 'Answer Receipts',
                desc: 'Inspect the exact docs, confidence score, model, and cost behind every AI reply.'
              },
              {
                icon: Lightbulb,
                title: 'Knowledge Gaps',
                desc: 'Automatically group unanswered questions and draft new FAQs for 1-click approval.'
              },
              {
                icon: TrendingUp,
                title: 'Revenue Inbox',
                desc: 'Capture voluntary buyer intent, score leads, and export qualified opportunities.'
              },
              {
                icon: MessageSquare,
                title: 'Product Intelligence',
                desc: 'Turn real customer chats into clustered feature requests, bugs, and pricing signals.'
              }
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-[#27272A] bg-[#111114] p-5">
                <item.icon size={20} className="text-[#EF623E]" />
                <h3 className="mt-3 text-base font-semibold text-[#F8F6F0]">{item.title}</h3>
                <p className="mt-1.5 text-sm text-[#A1A1AA] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
