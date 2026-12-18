import jwt from 'jsonwebtoken';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { env } from './env.js';
import type { UserRole } from '@pincup/types';

export interface AgentTokenPayload {
  sub: string;
  email: string;
  workspaceId: string;
  role: UserRole;
  kind: 'agent';
}

export interface VisitorTokenPayload {
  visitorId: string;
  workspaceId: string;
  kind: 'visitor';
}

export function signAgentToken(payload: Omit<AgentTokenPayload, 'kind'>): string {
  return jwt.sign({ ...payload, kind: 'agent' }, env.jwtSecret, { expiresIn: '7d' });
}

export function signVisitorToken(payload: Omit<VisitorTokenPayload, 'kind'>): string {
  return jwt.sign({ ...payload, kind: 'visitor' }, env.jwtSecret, { expiresIn: '30d' });
}

export function verifyAgentToken(token: string): AgentTokenPayload {
  const decoded = jwt.verify(token, env.jwtSecret) as AgentTokenPayload;
  if (decoded.kind !== 'agent') throw new Error('Invalid agent token');
  return decoded;
}

export function verifyVisitorToken(token: string): VisitorTokenPayload {
  const decoded = jwt.verify(token, env.jwtSecret) as VisitorTokenPayload;
  if (decoded.kind !== 'visitor') throw new Error('Invalid visitor token');
  return decoded;
}

export async function requireAgentAuth(
  req: FastifyRequest,
  reply: FastifyReply
): Promise<AgentTokenPayload | null> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    await reply.code(401).send({ error: 'Authentication required' });
    return null;
  }
  try {
    const payload = verifyAgentToken(header.slice(7));
    (req as FastifyRequest & { agent: AgentTokenPayload }).agent = payload;
    return payload;
  } catch {
    await reply.code(401).send({ error: 'Invalid or expired token' });
    return null;
  }
}
