import { useState } from 'react';
import { Alert } from '@aseguragonzalez/ui';

// Not dismissible: a state the page is in.
export function ServiceDegradedAlert() {
  return (
    <Alert variant="warning" title="Degraded service">
      Some reports may show stale data. We are working on it.
    </Alert>
  );
}

// Dismissible: the parent removes it in onDismiss.
export function DismissibleErrorAlert() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <Alert variant="error" title="Could not save" onDismiss={() => setVisible(false)} dismissLabel="Dismiss error">
      Check your connection and try again.
    </Alert>
  );
}

export function InvitationSentAlert() {
  return (
    <Alert variant="success" title="Invitation sent">
      The user will get an email in the next few minutes.
    </Alert>
  );
}

// No title.
export function TrialEndingAlert() {
  return (
    <Alert variant="info">
      Your free plan ends in 7 days. <a href="/plans">See renewal options</a>.
    </Alert>
  );
}
