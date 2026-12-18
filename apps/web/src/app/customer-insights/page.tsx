import { FeatureLandingPage } from '@/components/FeatureLandingPage';

export default function CustomerInsightsPage() {
  return (
    <FeatureLandingPage
      badge="Product Intelligence & Revenue Inbox"
      title="Know what customers want to buy — and what to build next."
      description="Analyze real customer conversations to surface feature requests, bugs, pricing objections, and qualified sales leads."
      bullets={[
        'Voluntary lead capture & purchase-intent scoring',
        'CSV export of qualified leads from Revenue Inbox',
        'Automatic clustering of bugs, feature requests, and doc gaps',
        'Every insight linked back to real supporting conversations'
      ]}
    />
  );
}
