import bcrypt from 'bcryptjs';
import { prisma } from './lib/prisma.js';
import { PLAN_CATALOG } from './lib/entitlements.js';

async function main() {
  const existing = await prisma.workspace.findUnique({ where: { id: 'pincup-demo-ws' } });
  if (existing) {
    console.log('Demo workspace already seeded.');
    return;
  }

  const workspace = await prisma.workspace.create({
    data: {
      id: 'pincup-demo-ws',
      name: 'Pincup Demo Workspace',
      slug: 'pincup-demo',
      plan: 'professional',
      aiMode: 'auto',
      aiMonthlyCredits: PLAN_CATALOG.professional.aiMonthlyCredits,
      widgetConfig: {
        create: {
          title: 'Pincup Concierge',
          subtitle: 'Ask about pricing, Shadow DOM widget, or Answer Receipts',
          welcomeMessage: 'Welcome to Pincup! Try asking how Answer Receipts or our Shadow DOM widget work.',
          primaryColor: '#EF623E',
          position: 'bottom-right',
          showBranding: true,
          aiEnabled: true,
          leadCaptureEnabled: true,
          helpSearchEnabled: true
        }
      },
      websites: {
        create: {
          name: 'Pincup Marketing',
          domain: 'localhost',
          verifiedAt: new Date()
        }
      },
      knowledgeSources: {
        create: [
          {
            type: 'faq',
            title: 'Pricing & Plans',
            content:
              'Pincup offers four transparent plans: Free ($0/mo for 1 website and 200 conversations), Starter ($9/mo with branding removal), Growth ($29/mo with AI Answer Receipts, Knowledge Gaps, Revenue Inbox, and Automations), and Agency ($79/mo for multi-client workspaces).',
            status: 'indexed',
            chunkCount: 1,
            approved: true
          },
          {
            type: 'doc',
            title: 'AI Answer Receipts & Knowledge Gaps',
            content:
              'Every AI reply in Pincup generates an Answer Receipt showing exact source excerpts, model version, confidence score, and token cost. When the AI cannot answer reliably, Pincup logs a Knowledge Gap and drafts a new FAQ article for human approval.',
            status: 'indexed',
            chunkCount: 1,
            approved: true
          },
          {
            type: 'doc',
            title: 'Shadow DOM Widget Installation',
            content:
              'Install Pincup with a single script tag. The widget mounts inside an isolated Shadow DOM so your site CSS never breaks the chat UI, and compiles under 30KB gzipped.',
            status: 'indexed',
            chunkCount: 1,
            approved: true
          }
        ]
      }
    }
  });

  if (process.env.NODE_ENV === 'production') return;
  const passwordHash = await bcrypt.hash('demo12345', 10);
  await prisma.user.create({
    data: {
      email: 'founder@pincup.app',
      name: 'Alex Rivera',
      passwordHash,
      role: 'owner',
      workspaceId: workspace.id
    }
  });

  console.log('Seeded pincup-demo-ws (founder@pincup.app / demo12345)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
