import React from 'react';
import Link from 'next/link';
import { MarketingShell } from './MarketingShell';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowRight, Check } from 'lucide-react';

export function FeatureLandingPage(props: {
  badge: string;
  title: string;
  description: string;
  bullets: string[];
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <MarketingShell>
      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-16">
        <Badge variant="ember">{props.badge}</Badge>
        <h1 className="mt-4 text-3xl sm:text-5xl font-semibold tracking-tight">{props.title}</h1>
        <p className="mt-4 text-base sm:text-lg text-[#A1A1AA] max-w-2xl leading-relaxed">
          {props.description}
        </p>

        <div className="mt-8 grid sm:grid-cols-2 gap-4">
          {props.bullets.map((b) => (
            <div key={b} className="rounded-xl border border-[#27272A] bg-[#111114] p-4 flex items-start gap-3">
              <Check size={16} className="text-[#A9C5A0] shrink-0 mt-0.5" />
              <span className="text-sm text-[#E4E4E7]">{b}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-3">
          <Link href={props.ctaHref ?? '/register'}>
            <Button size="lg">
              {props.ctaLabel ?? 'Start free workspace'}
              <ArrowRight size={16} />
            </Button>
          </Link>
          <Link href="/demo">
            <Button variant="outline" size="lg">
              Try interactive demo
            </Button>
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
