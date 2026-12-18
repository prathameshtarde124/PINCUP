import { FeatureLandingPage } from '@/components/FeatureLandingPage';

export default function SharedInboxPage() {
  return (
    <FeatureLandingPage
      badge="Shared Inbox"
      title="Built for fast human takeover and zero duplicate replies."
      description="A 3-pane Linear-style inbox with open/pending/resolved states, internal notes, priority, tags, and automatic AI pause when a human replies."
      bullets={[
        'Instant human takeover suspends AI auto-replies immediately',
        'Internal team notes isolated from visitor view',
        'Visitor OS, browser, and current page URL context sidebar',
        'Keyboard-friendly search, status filtering, and command palette'
      ]}
    />
  );
}
