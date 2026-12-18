const onVercel = process.env.NEXT_PUBLIC_PINCUP_ON_VERCEL === '1';

function endpoint(value: string | undefined, secureProtocol: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    const localProtocol = secureProtocol === 'https:' ? 'http:' : 'ws:';
    if (url.protocol !== secureProtocol && (onVercel || url.protocol !== localProtocol)) return null;
    if (url.username || url.password || url.search || url.hash) return null;
    return url.href.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export const API_URL = endpoint(process.env.NEXT_PUBLIC_API_URL, 'https:') ??
  (onVercel ? null : 'http://localhost:4000');
export const WS_URL = endpoint(process.env.NEXT_PUBLIC_WS_URL, 'wss:') ??
  API_URL?.replace(/^http/, 'ws') ?? null;
export const WIDGET_URL = endpoint(process.env.NEXT_PUBLIC_WIDGET_URL, 'https:') ??
  (API_URL ? `${API_URL}/pincup.js` : null);
export const WORKSPACE_UNAVAILABLE = 'Workspaces are temporarily unavailable.';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('pincup_token');
}

export function setStoredToken(token: string) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('pincup_token', token);
  }
}

export function clearStoredToken() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('pincup_token');
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_URL) throw new Error(WORKSPACE_UNAVAILABLE);
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw Object.assign(new Error(err.error || `Request failed (${res.status})`), {status:res.status});
  }
  return res.json() as Promise<T>;
}
