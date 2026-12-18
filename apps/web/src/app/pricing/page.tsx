import { MarketingShell } from '@/components/MarketingShell';
import Link from 'next/link';

export default function Page() {
  return <MarketingShell>
    <article className="mx-auto max-w-3xl px-6 py-24">
      <h1 className="text-4xl sm:text-6xl tracking-tight font-semibold">Private beta</h1>
      <p className="my-8 text-lg leading-8 text-zinc-300">Invited teams can use PINCUP without a payment method. Paid upgrades are unavailable. Self-hosting is available under the MIT license. You cover hosting and external AI provider costs.</p>
      <Link className="text-[#ff896a] hover:underline" href="/register">Create an invited workspace →</Link>
    </article>
  </MarketingShell>;
}
