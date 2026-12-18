'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MarketingShell } from '@/components/MarketingShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { API_URL, apiFetch, setStoredToken, WORKSPACE_UNAVAILABLE } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string }>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setStoredToken(res.token);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <MarketingShell>
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="rounded-2xl border border-[#27272A] bg-[#111114] p-6">
          <h1 className="text-xl font-semibold">Sign in to Pincup</h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Access your shared inbox, AI Answer Receipts, and Widget Studio.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
              {error}
            </div>
          )}

          {API_URL ? <form onSubmit={submit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Work email</label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Password</label>
              <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form> : <p role="status" className="mt-5 text-sm text-[#A1A1AA]">{WORKSPACE_UNAVAILABLE}</p>}



          <p className="mt-4 text-center text-xs text-[#A1A1AA]">
            New to Pincup?{' '}
            <Link href="/register" className="text-[#EF623E] hover:underline">
              Create workspace
            </Link>
          </p>
        </div>
      </div>
    </MarketingShell>
  );
}
