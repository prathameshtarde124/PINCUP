'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MarketingShell } from '@/components/MarketingShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { API_URL, apiFetch, setStoredToken, WORKSPACE_UNAVAILABLE } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string }>('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, workspaceName, email, password, inviteCode })
      });
      setStoredToken(res.token);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <MarketingShell>
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="rounded-2xl border border-[#27272A] bg-[#111114] p-6">
          <h1 className="text-xl font-semibold">Create your Pincup workspace</h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Use the setup code from your Local installation or your Cloud beta invitation.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
              {error}
            </div>
          )}

          {API_URL ? <form onSubmit={submit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Your name</label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" />
            </div>
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Workspace name</label>
              <Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} placeholder="Acme Support" />
            </div>
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Work email</label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
            </div>
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Password (min 8 chars)</label>
              <Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <label className="block text-xs text-[#A1A1AA]">
              Setup or invite code
              <Input className="mt-1" type="password" value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)} autoComplete="off" />
            </label>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating workspace...' : 'Create workspace'}
            </Button>
          </form> : <p role="status" className="mt-5 text-sm text-[#A1A1AA]">{WORKSPACE_UNAVAILABLE}</p>}

          <p className="mt-4 text-center text-xs text-[#A1A1AA]">
            Already have an account?{' '}
            <Link href="/login" className="text-[#EF623E] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </MarketingShell>
  );
}
