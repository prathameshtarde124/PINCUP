import Link from 'next/link';
import { MarketingShell } from '@/components/MarketingShell';

export default function LocalPage() {
  const downloadUrl = process.env.NEXT_PUBLIC_PINCUP_LOCAL_DOWNLOAD_URL;
  return <MarketingShell>
    <article className="mx-auto w-full max-w-4xl px-6 py-20 sm:py-28">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">PINCUP Local</h1>
      <p className="mt-7 max-w-2xl text-xl leading-relaxed text-zinc-300">
        Run the inbox, widget and PostgreSQL on infrastructure you control. You manage access, updates and backups.
      </p>
      <h2 className="mt-10 text-xl font-semibold">Install on Windows</h2>
      <ol className="mt-4 list-decimal space-y-3 pl-6 text-zinc-300">
        <li>Start Docker Desktop with Linux containers and Docker Compose.</li>
        <li>Extract the release package and open PowerShell in its folder.</li>
        <li>Run <code>./start-local.ps1</code> and wait for both services.</li>
        <li>Open <code>http://localhost:3000/register</code> and use the setup code from <code>.env.local</code>.</li>
      </ol>
      <p className="mt-6 text-zinc-400">The default install is accessible on this computer. To install the widget on a public website, host the API on a reachable HTTPS endpoint.</p>
      {downloadUrl ? <a className="mt-8 inline-block text-[#ff896a] hover:underline" href={downloadUrl}>Download PINCUP Local</a> :
        <p className="mt-8 text-zinc-400">A verified PINCUP Local release is pending.</p>}
      <Link href="/docs" className="mt-4 block text-[#ff896a] hover:underline">Widget installation →</Link>
    </article>
  </MarketingShell>;
}
