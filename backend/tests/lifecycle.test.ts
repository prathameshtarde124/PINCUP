import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import type { FastifyInstance } from 'fastify';

describe('PINCUP Full Customer Lifecycle & Security Tests', () => {
  let app: FastifyInstance;
  let ownerToken = '';
  let workspaceId = '';
  let otherToken = '';
  let visitorToken = '';
  let conversationId = '';

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });

  it('1. Registers a founder, creates workspace, and checks empty knowledge before adding a fixture', async () => {
    const email = `founder-${Date.now()}@pincup.test`;
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { name: 'Test Founder', email, password: 'strongpassword123', workspaceName: 'TestCo' }
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    ownerToken = body.token;
    workspaceId = body.workspace.id;
    expect(await prisma.knowledgeSource.count({where:{workspaceId}})).toBe(0);
    await prisma.knowledgeSource.create({data:{workspaceId,type:'faq',title:'Pricing plans',content:'Our pricing plans include Community and Professional.',status:'indexed',chunkCount:1,approved:true}});
    expect(body.workspace.plan).toBe('community');

    // Register second tenant for cross-tenant isolation test
    const res2 = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        name: 'Other Founder',
        email: `other-${Date.now()}@pincup.test`,
        password: 'strongpassword123',
        workspaceName: 'OtherCo'
      }
    });
    otherToken = res2.json().token;
  });

  it('2. Enforces Free plan website limit & branding lock on backend', async () => {
    const site1 = await app.inject({
      method: 'POST',
      url: '/api/v1/websites',
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: { name: 'Main Site', domain: 'testco.example' }
    });
    expect(site1.statusCode).toBe(201);

    // Second website on Free plan must be rejected with 402
    const site2 = await app.inject({
      method: 'POST',
      url: '/api/v1/websites',
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: { name: 'Second Site', domain: 'second.example' }
    });
    expect(site2.statusCode).toBe(402);

    // Attempt to disable branding on Free plan: backend forces showBranding = true
    const wRes = await app.inject({
      method: 'PUT',
      url: '/api/v1/widget-config',
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: { showBranding: false, title: 'TestCo Support' }
    });
    expect(wRes.statusCode).toBe(200);
    expect(wRes.json().config.showBranding).toBe(true);
  });

  it('3. Visitor starts session, receives grounded AI reply + Answer Receipt', async () => {
    const sess = await app.inject({
      method: 'POST',
      url: '/api/v1/public/sessions',
      payload: { workspaceId, name: 'Jane Visitor', currentUrl: 'https://testco.example/pricing' }
    });
    expect(sess.statusCode).toBe(200);
    visitorToken = sess.json().visitorToken;

    const msg = await app.inject({
      method: 'POST',
      url: '/api/v1/public/messages',
      headers: { Authorization: `Bearer ${visitorToken}` },
      payload: { workspaceId, body: 'What are your pricing plans?' }
    });
    expect(msg.statusCode).toBe(200);
    const data = msg.json();
    conversationId = data.conversation.id;
    expect(data.aiMessage).toBeTruthy();
    expect(data.aiMessage.answerReceipt).toBeTruthy();
    expect(data.aiMessage.answerReceipt.sources.length).toBeGreaterThan(0);
  });

  it('4. Unknown question flags needsHuman and creates Knowledge Gap, then 1-click approve fixes it', async () => {
    const msg = await app.inject({
      method: 'POST',
      url: '/api/v1/public/messages',
      headers: { Authorization: `Bearer ${visitorToken}` },
      payload: { workspaceId, conversationId, body: 'Do you support SOC2 Type II custom enterprise retention?' }
    });
    expect(msg.statusCode).toBe(200);
    expect(msg.json().conversation.needsHuman).toBe(true);

    const gapsRes = await app.inject({
      method: 'GET',
      url: '/api/v1/knowledge-gaps',
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    expect(gapsRes.statusCode).toBe(200);
    const gaps = gapsRes.json().gaps;
    expect(gaps.length).toBeGreaterThan(0);

    const approve = await app.inject({
      method: 'POST',
      url: `/api/v1/knowledge-gaps/${gaps[0].id}/approve`,
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: {
        title: 'Enterprise Retention Policy',
        answer: 'Growth and Agency workspaces support configurable retention windows.'
      }
    });
    expect(approve.statusCode).toBe(200);
    expect(approve.json().publishedSource.approved).toBe(true);
  });

  it('5. Human takeover immediately suspends AI replies & enforces tenant isolation', async () => {
    // Cross-tenant read must return 404
    const cross = await app.inject({
      method: 'GET',
      url: `/api/v1/conversations/${conversationId}`,
      headers: { Authorization: `Bearer ${otherToken}` }
    });
    expect(cross.statusCode).toBe(404);

    // Owner replies -> aiPaused becomes true
    const reply = await app.inject({
      method: 'POST',
      url: `/api/v1/conversations/${conversationId}/messages`,
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: { body: 'Hi Jane, Alex here — happy to help directly!' }
    });
    expect(reply.statusCode).toBe(201);

    // Subsequent visitor message must NOT trigger AI reply
    const nextMsg = await app.inject({
      method: 'POST',
      url: '/api/v1/public/messages',
      headers: { Authorization: `Bearer ${visitorToken}` },
      payload: { workspaceId, conversationId, body: 'Thanks Alex!' }
    });
    expect(nextMsg.statusCode).toBe(200);
    expect(nextMsg.json().aiMessage).toBeNull();
  });

  it('6. Blocks SSRF internal URLs, captures leads, analyzes insights, and rejects unpaid upgrades', async () => {
    const ssrf = await app.inject({
      method: 'POST',
      url: '/api/v1/knowledge/ingest-url',
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: { url: 'http://127.0.0.1:4000/api/v1/health' }
    });
    expect(ssrf.statusCode).toBe(400);

    const lead = await app.inject({
      method: 'POST',
      url: '/api/v1/public/leads',
      payload: {
        workspaceId,
        conversationId,
        email: 'buyer@acme.example',
        requirements: 'Looking for annual pricing for 10 seats'
      }
    });
    expect(lead.statusCode).toBe(201);
    expect(lead.json().lead.intentLabel).toBe('high');

    const insights = await app.inject({
      method: 'POST',
      url: '/api/v1/insights/analyze',
      headers: { Authorization: `Bearer ${ownerToken}` }
    });
    expect(insights.statusCode).toBe(200);

    const upgrade = await app.inject({
      method: 'POST',
      url: '/api/v1/billing/change-plan',
      headers: { Authorization: `Bearer ${ownerToken}` },
      payload: { plan: 'growth' }
    });
    expect(upgrade.statusCode).toBe(403);
  });
});
