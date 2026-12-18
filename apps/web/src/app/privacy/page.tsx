import { MarketingShell } from '@/components/MarketingShell';
import Link from 'next/link';

export default function Page() {
  return <MarketingShell>
    <article className="mx-auto max-w-3xl px-6 py-24">
      <h1 className="text-4xl sm:text-6xl tracking-tight font-semibold">Privacy</h1>
      <p className="my-8 text-lg leading-8 text-zinc-300">PINCUP stores account and visitor details, page context, messages and support activity. The widget uses browser storage to resume chats. When external AI is configured, relevant questions and knowledge may be sent to the provider. Contact the workspace operator for access or deletion requests.</p>
      <Link className="text-[#ff896a] hover:underline" href="/docs">Read installation docs →</Link>
    </article>
  </MarketingShell>;
}
