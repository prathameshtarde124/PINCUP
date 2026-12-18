import Link from 'next/link';
import { MarketingShell } from '@/components/MarketingShell';

export default function Page() {
  return <MarketingShell>
    <article className="mx-auto w-full max-w-4xl px-6 py-20 sm:py-28">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Choose how you run PINCUP</h1>
      <p className="mt-7 max-w-2xl text-xl leading-relaxed text-zinc-300">PINCUP Local runs on infrastructure you control. You manage installation, backups and updates. PINCUP Cloud is the hosted edition. Your team signs in online without installing a server.</p>
      <p className="mt-5 max-w-2xl leading-relaxed text-zinc-400">Both editions share the inbox, chat widget, Answer Receipts, Verify and workspace export.</p>
      <Link className="mt-8 inline-block text-[#ff896a] hover:underline" href="/self-hosting">See Local installation requirements →</Link>
    </article>
  </MarketingShell>;
}
