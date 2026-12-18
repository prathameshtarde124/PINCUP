import crypto from 'node:crypto';
import { env } from './env.js';

function deriveKey(): Buffer {
  return crypto.scryptSync(env.jwtSecret, 'pincup-byok-at-rest-v1', 32);
}

export function encryptSecret(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:v1:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptSecret(stored: string | null | undefined): string | null {
  if (!stored) return null;
  if (!stored.startsWith('enc:v1:')) return stored;
  const parts = stored.split(':');
  if (parts.length !== 5) return null;
  const ivHex = parts[2];
  const tagHex = parts[3];
  const dataHex = parts[4];
  if (!ivHex || !tagHex || !dataHex) return null;
  const decipher = crypto.createDecipheriv('aes-256-gcm', deriveKey(), Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final()
  ]);
  return decrypted.toString('utf8');
}

export function sanitizeWorkspace<T extends { byokOpenAiKey?: string | null }>(ws: T) {
  const { byokOpenAiKey, ...rest } = ws;
  return {
    ...rest,
    hasByokKey: Boolean(byokOpenAiKey)
  };
}

export function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function computeLedgerHash(prevHash: string, payload: unknown): string {
  const canonical = JSON.stringify(payload);
  return crypto.createHash('sha256').update(`${prevHash}|${canonical}`).digest('hex');
}
