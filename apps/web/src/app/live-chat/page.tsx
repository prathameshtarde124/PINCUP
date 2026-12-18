import { FeatureLandingPage } from '@/components/FeatureLandingPage';

export default function LiveChatPage() {
  return (
    <FeatureLandingPage
      badge="Live Chat"
      title="An ultra-lightweight Shadow DOM chat widget that never breaks your CSS."
      description="Install with one script tag. Includes welcome messages, business hours, offline lead capture, and integrated help center search."
      bullets={[
        'True Shadow DOM encapsulation with zero host-page style conflicts',
        'Real-time bi-directional WebSocket messaging & typing indicators',
        'Business hours & offline contact form fallback',
        'HTML, React, Next.js, WordPress, and Shopify install guides'
      ]}
    />
  );
}
