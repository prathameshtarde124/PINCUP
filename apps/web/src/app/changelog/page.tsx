import Link from 'next/link';
import { MarketingShell } from '@/components/MarketingShell';

export default function Page() {
  return <MarketingShell>
    <article className="mx-auto w-full max-w-4xl px-6 py-20 sm:py-28">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Changelog</h1>
      <p className="mt-7 max-w-2xl text-xl leading-relaxed text-zinc-300">0.1.0 · Private beta</p>
      <p className="mt-5 max-w-2xl leading-relaxed text-zinc-400">The initial beta includes live chat, a shared inbox, knowledge-grounded replies with Answer Receipts, customer resolution confirmation and workspace JSON export.</p>
      <Link className="mt-8 inline-block text-[#ff896a] hover:underline" href="/docs">Read the documentation →</Link>
    </article>
  </MarketingShell>;
}
