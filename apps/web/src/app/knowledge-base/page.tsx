import { FeatureLandingPage } from '@/components/FeatureLandingPage';

export default function KnowledgeBasePage() {
  return (
    <FeatureLandingPage
      badge="Knowledge & Gaps"
      title="Turn unanswered questions into approved documentation."
      description="Pincup detects recurring questions the AI cannot answer reliably, clusters them into Knowledge Gaps, and drafts FAQs for human approval."
      bullets={[
        'Automatic clustering of low-confidence & escalated questions',
        'Supporting conversation evidence linked to each gap',
        '1-click human review and publishing to the live knowledge index',
        'Instant help-center search inside the customer widget'
      ]}
    />
  );
}
