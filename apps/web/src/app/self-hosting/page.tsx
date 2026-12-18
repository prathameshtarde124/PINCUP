import { MarketingShell } from '@/components/MarketingShell';
import Link from 'next/link';

export default function Page() {
  return <MarketingShell>
    <article className="mx-auto max-w-3xl px-6 py-24">
      <h1 className="text-4xl sm:text-6xl tracking-tight font-semibold">Host PINCUP yourself</h1>
      <p className="my-8 text-lg leading-8 text-zinc-300">Use Node.js 20.19 or later and pnpm 10. Copy .env.example to backend/.env and follow the README setup commands. Use SQLite for development. For production, run the API on a persistent WebSocket host with PostgreSQL and serve Next.js over HTTPS.</p>
      <Link className="text-[#ff896a] hover:underline" href="/docs">Read installation docs →</Link>
    </article>
  </MarketingShell>;
}
