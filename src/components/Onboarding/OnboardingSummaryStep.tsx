import React from 'react';
import { View } from 'react-native';
import type { OnboardingSummary } from '../../utils/onboardingFlow';
import { ONBOARDING_SUMMARY_COPY } from './onboarding.constants';
import OnboardingSummaryRow from './OnboardingSummaryRow';

type OnboardingSummaryStepProps = {
  summary: OnboardingSummary;
};

export default function OnboardingSummaryStep({ summary }: OnboardingSummaryStepProps) {
  return (
    <View>
      <OnboardingSummaryRow
        icon="book-outline"
        label={ONBOARDING_SUMMARY_COPY.studyLabel}
        value={summary.study}
      />
      <OnboardingSummaryRow
        icon="notifications-outline"
        label={ONBOARDING_SUMMARY_COPY.reminderLabel}
        value={summary.reminder}
        note={summary.reminderNote}
      />
    </View>
  );
}
