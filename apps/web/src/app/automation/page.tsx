import { FeatureLandingPage } from '@/components/FeatureLandingPage';

export default function AutomationPage() {
  return (
    <FeatureLandingPage
      badge="Automation Engine"
      title="Event-condition-action workflows without brittle glue code."
      description="Route billing inquiries, escalate low-confidence AI threads, tag VIP buyers, and track execution counts safely."
      bullets={[
        'Trigger on message.created, ai.uncertain, or lead.intent_high',
        'Automatic escalation to human & priority elevation',
        'Execution counters and last-run timestamps',
        'Server-side permission & plan entitlement checks'
      ]}
    />
  );
}
