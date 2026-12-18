import { MarketingShell } from '@/components/MarketingShell';
import Link from 'next/link';

export default function Page() {
  return <MarketingShell>
    <article className="mx-auto max-w-3xl px-6 py-24">
      <h1 className="text-4xl sm:text-6xl tracking-tight font-semibold">Security</h1>
      <p className="my-8 text-lg leading-8 text-zinc-300">Workspace access uses signed tokens. PINCUP hashes account passwords and encrypts stored AI keys. Restrict access to exports and backups, which can include customer messages. Use HTTPS and secure WebSockets in production.</p>
      <Link className="text-[#ff896a] hover:underline" href="/docs">Read installation docs →</Link>
    </article>
  </MarketingShell>;
}
