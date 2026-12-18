import { FeatureLandingPage } from '@/components/FeatureLandingPage';

export default function ProductPage() {
  return (
    <FeatureLandingPage
      badge="Platform"
      title="One calm workspace for support, revenue, and product insight."
      description="Pincup unifies real-time website live chat, a Linear-style shared inbox, grounded AI with Answer Receipts, and automated Knowledge Gaps."
      bullets={[
        'Shadow DOM widget (<30KB gzipped) isolated from host CSS',
        'Real-time WebSocket inbox with instant human takeover',
        'Transparent Answer Receipts for every AI reply',
        'Closed-loop Knowledge Gaps & Product Intelligence'
      ]}
    />
  );
}
