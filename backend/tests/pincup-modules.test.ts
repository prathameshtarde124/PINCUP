import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import type { FastifyInstance } from 'fastify';

describe('PINCUP Verify, Move, Control, Insights, Feedback & Security Tests', () => {
  let app: FastifyInstance;
  let ownerToken = '';
  let workspaceId = '';
  let workspaceSlug = '';
  let visitorToken = '';
  let conversationId = '';

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();

    const reg = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        name: 'Verify Founder',
        email: `verify-${Date.now()}@pincup.test`,
        password: 'strongpassword123',
        workspaceName: 'VerifyCo'
      }
    });
    expect(reg.statusCode).toBe(201);
    ownerToken = reg.json().token;
    workspaceId = reg.json().workspace.id;
    expect(await prisma.knowledgeSource.count({where:{workspaceId}})).toBe(0);
    await prisma.knowledgeSource.create({data:{workspaceId,type:'faq',title:'Pricing plans',content:'Our pricing plans include Community and Professional.',status:'indexed',chunkCount:1,approved:true}});
    workspaceSlug = reg.json().workspace.slug;

    const sess = await app.inject({
      method: 'POST',
      url: '/api/v1/public/sessions',
      payload: { workspaceId, name: 'Alex Customer' }
    });
    expect(sess.statusCode).toBe(200);
    visitorToken = sess.json().visitorToken;
  });

  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });

  it('1. PINCUP Verify: AI reply is unverified until customer confirms, and silence never counts as verified', async () => {
    const msg = await app.inject({
      method: 'POST',
      url: '/api/v1/public/messages',
      headers: { Authorization: `Bearer ${visitorToken}` },
      payload: {
        workspaceId,
        clientMessageId: 'retry-key-1',
        body: 'What pricing plans do you offer?'
      }
    });
    expect(msg.statusCode).toBe(200);
    conversationId = msg.json().conversation.id;
    expect(msg.json().conversation.resolutionCategory).toBe('unverified_ai_response');

    // Duplicate retry with same clientMessageId must deduplicate
    const retry = await app.inject({
      method: 'POST',
      url: '/api/v1/public/messages',
      headers: { Authorization: `Bearer ${visitorToken}` },
      payload: {
        workspaceId,
        conversationId,
        clientMessageId: 'retry-key-1',
        body: 'What pricing plans do you offer?'
      }
    });
    expect(retry.statusCode).toBe(200);
    expect(retry.json().deduplicated).toBe(true);

    // Customer explicitly confirms resolution
    const confirm = await app.inject({
      method: 'POST',
      url: '/api/v1/public/verify-confirm',
      headers: { Authorization: `Bearer ${visitorToken}` },
      payload: { conversationId, outcome: 'solved' }
    });
    expect(confirm.statusCode).toBe(200);
    expect(confirm.json().event.category).toBe('customer_confirmed');

    // Ledger integrity check passes
    const ledger = await app.inject({
      method: 'GET',
      url: '/api/v1/verify/ledger',
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    expect(ledger.statusCode).toBe(200);
    expect(ledger.json().integrity.valid).toBe(true);
    expect(ledger.json().breakdown.customer_confirmed).toBe(1);
  });

  it('2. PINCUP Control: encrypts BYOK key at rest, supports suggested AI draft mode, and exposes audit logs on Community', async () => {
    const upd = await app.inject({
      method: 'PUT',
      url: '/api/v1/control/ai-settings',
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: {
        aiMode: 'suggested',
        byokOpenAiKey: 'sk-test-secret-key-9999',
        aiMonthlySpendLimitCents: 2500
      }
    });
    expect(upd.statusCode).toBe(200);
    expect(upd.json().workspace.hasByokKey).toBe(true);
    expect(upd.json().workspace.byokOpenAiKey).toBeUndefined();

    // Verify DB stores encrypted ciphertext, not plaintext
    const dbWs = await prisma.workspace.findUnique({ where: { id: workspaceId } });
    expect(dbWs?.byokOpenAiKey?.startsWith('enc:v1:')).toBe(true);

    // Suggested mode drafts internal note instead of replying to visitor
    const msg = await app.inject({
      method: 'POST',
      url: '/api/v1/public/messages',
      headers: { Authorization: `Bearer ${visitorToken}` },
      payload: { workspaceId, conversationId, body: 'Tell me about Shadow DOM widget' }
    });
    expect(msg.statusCode).toBe(200);
    expect(msg.json().aiMessage).toBeNull();
    expect(await prisma.message.count({where:{conversationId, isInternalNote:true, senderType:'ai'}})).toBeGreaterThan(0);

    // Audit logs available on Community plan
    const logs = await app.inject({
      method: 'GET',
      url: '/api/v1/control/audit-logs',
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    expect(logs.statusCode).toBe(200);
    expect(logs.json().logs.length).toBeGreaterThan(0);
  });

  it('3. PINCUP Move: exports portable JSON (redacted), escapes CSV injection, and restores into fresh workspace', async () => {
    // Inject a formula-injection message
    await app.inject({
      method: 'POST',
      url: '/api/v1/public/messages',
      headers: { Authorization: `Bearer ${visitorToken}` },
      payload: { workspaceId, conversationId, body: '=cmd|"/C calc"!A0' }
    });

    const csvRes = await app.inject({
      method: 'GET',
      url: '/api/v1/move/export?format=csv',
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    expect(csvRes.statusCode).toBe(200);
    expect(csvRes.body).toContain(`"'=cmd|`);

    const jsonRes = await app.inject({
      method: 'GET',
      url: '/api/v1/move/export?format=json',
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    expect(jsonRes.statusCode).toBe(200);
    const bundle = jsonRes.json();
    expect(bundle.format).toBe('pincup.portability.v1');
    expect(bundle.workspace.byokOpenAiKey).toBeUndefined();

    // Create fresh destination workspace and preview + restore
    const destReg = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        name: 'Dest Founder',
        email: `dest-${Date.now()}@pincup.test`,
        password: 'strongpassword123',
        workspaceName: 'DestCo'
      }
    });
    const destToken = destReg.json().token;

    const preview = await app.inject({
      method: 'POST',
      url: '/api/v1/move/preview',
      headers: { Authorization: `Bearer ${destToken}` },
      payload: { sourcePlatform: 'pincup', payload: bundle }
    });
    expect(preview.statusCode).toBe(200);
    expect(preview.json().detectedCounts.conversations).toBe(1);

    const imp = await app.inject({
      method: 'POST',
      url: '/api/v1/move/import',
      headers: { Authorization: `Bearer ${destToken}` },
      payload: { sourcePlatform: 'pincup', payload: bundle }
    });
    expect(imp.statusCode).toBe(200);
    expect(imp.json().created.conversations).toBe(1);

    // Re-importing same bundle skips duplicates
    const imp2 = await app.inject({
      method: 'POST',
      url: '/api/v1/move/import',
      headers: { Authorization: `Bearer ${destToken}` },
      payload: { sourcePlatform: 'pincup', payload: bundle }
    });
    expect(imp2.statusCode).toBe(200);
    expect(imp2.json().skippedDuplicates).toBe(1);
  });

  it('4. PINCUP Insights & Feedback: returns privacy-preserving analytics and enforces decline explanation', async () => {
    const analytics = await app.inject({
      method: 'GET',
      url: '/api/v1/insights/analytics',
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    expect(analytics.statusCode).toBe(200);
    expect(analytics.json().analytics.uniqueCustomers).toBe(1);

    const fb = await app.inject({
      method: 'POST',
      url: '/api/v1/feedback',
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: { title: 'Export to Markdown', description: 'Allow Markdown export', category: 'feature' }
    });
    expect(fb.statusCode).toBe(201);
    const fbId = fb.json().item.id;

    // Declining without explanation must fail with 400
    const badDecline = await app.inject({
      method: 'PATCH',
      url: `/api/v1/feedback/${fbId}`,
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: { status: 'declined' }
    });
    expect(badDecline.statusCode).toBe(400);

    const goodDecline = await app.inject({
      method: 'PATCH',
      url: `/api/v1/feedback/${fbId}`,
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: { status: 'declined', explanation: 'Already shipped in PINCUP Move.' }
    });
    expect(goodDecline.statusCode).toBe(200);

    // Cleanup workspace deletion check
    const del = await app.inject({
      method: 'DELETE',
      url: '/api/v1/control/workspace',
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: { confirmSlug: workspaceSlug }
    });
    expect(del.statusCode).toBe(200);
    expect(del.json().deleted).toBe(true);
  });
});
