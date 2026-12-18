import Link from 'next/link';
import { MarketingShell } from '@/components/MarketingShell';
import { API_URL } from '@/lib/api';

export default function Page() {
  return <MarketingShell>
    <article className="mx-auto w-full max-w-4xl px-6 py-20 sm:py-28">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">PINCUP Cloud</h1>
      <p className="mt-7 max-w-2xl text-xl leading-relaxed text-zinc-300">Hosted live chat and a shared inbox. Create a workspace with a beta invitation, then install PINCUP on your website.</p>
      <p className="mt-5 max-w-2xl leading-relaxed text-zinc-400">Cloud is invite-only. Paid subscriptions will open when billing is available.</p>
      {API_URL ? <Link className="mt-8 inline-block text-[#ff896a] hover:underline" href="/register">Create an invited workspace →</Link> :
        <p className="mt-8 text-zinc-400">Cloud registration opens after the hosted workspace service is ready.</p>}
    </article>
  </MarketingShell>;
}
