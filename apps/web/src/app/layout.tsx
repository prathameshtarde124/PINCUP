import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PINCUP — Conversations that move business forward',
  description:
    'Live chat, shared inbox, knowledge-grounded AI with Answer Receipts, Knowledge Gaps, Revenue Inbox, and Product Intelligence.',
  icons: {
    icon: '/brand/pincup-icon-dark.svg'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
