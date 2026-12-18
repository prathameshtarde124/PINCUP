import { MarketingShell } from '@/components/MarketingShell';
import Link from 'next/link';

export default function Page() {
  return <MarketingShell>
    <article className="mx-auto max-w-3xl px-6 py-24">
      <h1 className="text-4xl sm:text-6xl tracking-tight font-semibold">Bring your conversations</h1>
      <p className="my-8 text-lg leading-8 text-zinc-300">Export JSON from the source workspace. In Control, select your PINCUP bundle and preview the records. Check the counts before importing into a fresh workspace. Keep the original backup until you verify the result.</p>
      <Link className="text-[#ff896a] hover:underline" href="/docs">Read installation docs →</Link>
    </article>
  </MarketingShell>;
}
