'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PincupWordmark } from '@pincup/ui';
import { Button } from './ui/button';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '/product', label: 'Product' },
  { href: '/editions', label: 'Local vs Cloud' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/docs', label: 'Docs' },
  { href: '/demo', label: 'Demo' },
  { href: '/changelog', label: 'Changelog' }
];

export function MarketingShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-[#F8F6F0]">
      <header className="sticky top-0 z-40 border-b border-[#27272A] bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <PincupWordmark size={28} />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#A1A1AA]">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-[#F8F6F0] transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="sm">
                Join beta
              </Button>
            </Link>
          </div>

          <button
            className="md:hidden p-2 text-[#A1A1AA] hover:text-[#F8F6F0]"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#27272A] bg-[#09090B] px-4 py-4 flex flex-col gap-3">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm text-[#A1A1AA] hover:text-[#F8F6F0]"
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-2 flex gap-2">
              <Link href="/login" className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  Sign in
                </Button>
              </Link>
              <Link href="/register" className="flex-1">
                <Button variant="primary" size="sm" className="w-full">
                  Join beta
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#27272A] bg-[#09090B] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div>
            <PincupWordmark size={24} />
            <p className="mt-3 text-xs text-[#A1A1AA] leading-relaxed">
              Customer communication, grounded AI support, and product intelligence for modern teams.
            </p>
          </div>
          <div>
            <p className="font-medium text-[#F8F6F0] mb-3">Platform</p>
            <ul className="space-y-2 text-xs text-[#A1A1AA]">
              <li><Link href="/live-chat" className="hover:text-[#F8F6F0]">Live Chat</Link></li>
              <li><Link href="/shared-inbox" className="hover:text-[#F8F6F0]">Shared Inbox</Link></li>
              <li><Link href="/ai-agent" className="hover:text-[#F8F6F0]">AI Agent & Receipts</Link></li>
              <li><Link href="/knowledge-base" className="hover:text-[#F8F6F0]">Knowledge Base</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-[#F8F6F0] mb-3">Intelligence</p>
            <ul className="space-y-2 text-xs text-[#A1A1AA]">
              <li><Link href="/automation" className="hover:text-[#F8F6F0]">Automation Engine</Link></li>
              <li><Link href="/customer-insights" className="hover:text-[#F8F6F0]">Customer Insights</Link></li>
              <li><Link href="/integrations" className="hover:text-[#F8F6F0]">Integrations</Link></li>
              <li><Link href="/pricing" className="hover:text-[#F8F6F0]">Pricing</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-medium text-[#F8F6F0] mb-3">Resources</p>
            <ul className="space-y-2 text-xs text-[#A1A1AA]">
              <li><Link href="/docs" className="hover:text-[#F8F6F0]">Documentation</Link></li>
              <li><Link href="/demo" className="hover:text-[#F8F6F0]">Interactive Demo</Link></li>
              <li><Link href="/migration" className="hover:text-[#F8F6F0]">Migration</Link></li>
              <li><Link className="capitalize" href="/security">security</Link></li>
              <li><Link className="capitalize" href="/privacy">privacy</Link></li>
              <li><Link className="capitalize" href="/self-hosting">self-hosting</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#F8F6F0]">Founder Dashboard</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
