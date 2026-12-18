import { FeatureLandingPage } from '@/components/FeatureLandingPage';

export default function IntegrationsPage() {
  return (
    <FeatureLandingPage
      badge="Integrations & SDK"
      title="Connect Pincup to your stack with clean REST APIs and webhooks."
      description="We only advertise integrations that work end-to-end: embeddable widget, versioned REST API, authenticated WebSockets, and signed webhooks."
      bullets={[
        'Versioned /api/v1 REST endpoints with Bearer JWT auth',
        'Authenticated WebSocket /ws channel for real-time updates',
        'TypeScript @pincup/sdk for custom web apps',
        'CSV/JSON data export for leads and workspace records'
      ]}
    />
  );
}
