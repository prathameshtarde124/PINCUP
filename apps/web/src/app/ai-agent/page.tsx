import { FeatureLandingPage } from '@/components/FeatureLandingPage';

export default function AiAgentPage() {
  return (
    <FeatureLandingPage
      badge="AI Agent & Answer Receipts"
      title="Grounded AI support with auditable Answer Receipts."
      description="Every AI response cites exact approved knowledge excerpts, model version, confidence score, and token cost — and escalates to a human when uncertain."
      bullets={[
        'Tenant-isolated retrieval across approved docs, FAQs, and public URLs',
        'SSRF-hardened URL ingestion blocking internal network ranges',
        'Answer Receipts with human correction & resolution tracking',
        'Bring-your-own API key (BYOK) or deterministic local fallback'
      ]}
    />
  );
}
