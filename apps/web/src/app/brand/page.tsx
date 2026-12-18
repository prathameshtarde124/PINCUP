'use client';

import React, { useState } from 'react';
import { MarketingShell } from '@/components/MarketingShell';
import { LOGO_CONCEPTS, PincupWordmark } from '@pincup/ui';
import { Badge } from '@/components/ui/badge';

export default function BrandPage() {
  const [selectedId, setSelectedId] = useState('pinned-cup');
  const active = LOGO_CONCEPTS.find((c) => c.id === selectedId) ?? LOGO_CONCEPTS[0]!;
  const ActiveIcon = active.Component;

  return (
    <MarketingShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 space-y-12">
        <div>
          <Badge variant="ember">Brand Identity System</Badge>
          <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight">
            PINCUP Logo Concepts &amp; Visual Language
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA] max-w-2xl">
            Ten genuinely distinct vector concepts exploring conversations, connection, a pinned message, negative space,
            and the warmth of a cup — tested from 16px favicon and chat launcher scale up to hero surfaces.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {LOGO_CONCEPTS.map((c) => {
            const Icon = c.Component;
            const isSelected = c.id === selectedId;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#EF623E] bg-[#181313]'
                    : 'border-[#27272A] bg-[#111114] hover:border-[#3F3F46]'
                }`}
              >
                <div className="h-14 flex items-center justify-center rounded-lg bg-[#09090B] border border-[#27272A]">
                  <Icon size={36} />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#F8F6F0]">{c.name}</p>
                <p className="mt-1 text-[11px] text-[#A1A1AA] leading-relaxed">{c.rationale}</p>
              </button>
            );
          })}
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-6">
            <p className="text-xs text-[#A1A1AA] mb-4">Obsidian Dark (#09090B)</p>
            <div className="flex items-center gap-5">
              <ActiveIcon size={16} variant="light" />
              <ActiveIcon size={32} variant="light" />
              <ActiveIcon size={56} variant="light" />
            </div>
            <div className="mt-6">
              <PincupWordmark size={28} variant="light" />
            </div>
          </div>

          <div className="rounded-xl border border-[#E4E2DC] bg-[#F8F6F0] p-6 text-[#212321]">
            <p className="text-xs text-[#5C5F5C] mb-4">Warm Paper (#F8F6F0)</p>
            <div className="flex items-center gap-5">
              <ActiveIcon size={16} variant="dark" />
              <ActiveIcon size={32} variant="dark" />
              <ActiveIcon size={56} variant="dark" />
            </div>
            <div className="mt-6">
              <PincupWordmark size={28} variant="dark" />
            </div>
          </div>

          <div className="rounded-xl border border-[#27272A] bg-white p-6 text-[#212321]">
            <p className="text-xs text-[#5C5F5C] mb-4">Monochrome Ink (#212321)</p>
            <div className="flex items-center gap-5">
              <ActiveIcon size={16} variant="monochrome" />
              <ActiveIcon size={32} variant="monochrome" />
              <ActiveIcon size={56} variant="monochrome" />
            </div>
            <div className="mt-6">
              <PincupWordmark size={28} variant="monochrome" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { name: 'Ember', hex: '#EF623E', role: 'Primary action & pin signal' },
            { name: 'Ink', hex: '#212321', role: 'Light-mode primary typography' },
            { name: 'Paper', hex: '#F8F6F0', role: 'Warm editorial canvas' },
            { name: 'Sage', hex: '#A9C5A0', role: 'Verified AI Answer Receipts' }
          ].map((sw) => (
            <div key={sw.name} className="rounded-xl border border-[#27272A] bg-[#111114] p-4">
              <div className="h-12 rounded-lg border border-white/10" style={{ backgroundColor: sw.hex }} />
              <p className="mt-3 text-sm font-semibold">{sw.name}</p>
              <p className="text-xs font-mono text-[#A1A1AA]">{sw.hex}</p>
              <p className="mt-1 text-xs text-[#71717A]">{sw.role}</p>
            </div>
          ))}
        </div>
      </div>
    </MarketingShell>
  );
}
