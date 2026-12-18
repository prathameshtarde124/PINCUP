import Link from 'next/link';
import { MarketingShell } from '@/components/MarketingShell';

const DOWNLOAD_URL = 'https://github.com/prathameshtarde124/PINCUP/releases/download/v0.1.0/pincup-local-0.1.0.zip';

export default function LocalPage() {
  return <MarketingShell>
    <article className="mx-auto w-full max-w-4xl px-6 py-20 sm:py-28">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">PINCUP Local</h1>
      <p className="mt-7 max-w-2xl text-xl leading-relaxed text-zinc-300">
        Run the inbox, widget and PostgreSQL on infrastructure you control. You manage access, updates and backups.
      </p>
      <a className="mt-8 inline-block rounded-lg bg-[#EF623E] px-5 py-3 font-semibold text-[#09090B] hover:bg-[#ff896a]" href={DOWNLOAD_URL}>
        Download PINCUP Local 0.1.0
      </a>
      <h2 className="mt-10 text-xl font-semibold">Install on Windows</h2>
      <ol className="mt-4 list-decimal space-y-3 pl-6 text-zinc-300">
        <li>Start Docker Desktop with Linux containers and Docker Compose.</li>
        <li>Extract the release package and open PowerShell in its folder.</li>
        <li>Run <code>./start-local.ps1</code> and wait for both services.</li>
        <li>Open <code>http://localhost:3000/register</code> and use the setup code from <code>.env.local</code>.</li>
      </ol>
      <p className="mt-6 text-zinc-400">The default install is accessible on this computer. To install the widget on a public website, host the API on a reachable HTTPS endpoint.</p>
      <Link href="/docs" className="mt-4 block text-[#ff896a] hover:underline">Widget installation →</Link>
    </article>
  </MarketingShell>;
}
