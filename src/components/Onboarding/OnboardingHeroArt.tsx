import React from 'react';
import type { OnboardingStep } from '../../utils/onboardingFlow';
import { formatNotificationTime } from '../../utils/settingsScreen';
import OnboardingBrandMark from './OnboardingBrandMark';
import OnboardingDoneMark from './OnboardingDoneMark';
import OnboardingNotificationPreview from './OnboardingNotificationPreview';

type OnboardingHeroArtProps = {
  step: OnboardingStep;
  preview: { title: string; body: string } | null;
  hour: number;
  minute: number;
  reminderEnabled: boolean;
};

export default function OnboardingHeroArt({
  step,
  preview,
  hour,
  minute,
  reminderEnabled,
}: OnboardingHeroArtProps) {
  if (step === 'studyMode') {
    return <OnboardingBrandMark />;
  }
  if (step === 'reminder' && preview) {
    return (
      <OnboardingNotificationPreview
        title={preview.title}
        body={preview.body}
        time={formatNotificationTime(hour, minute)}
        enabled={reminderEnabled}
      />
    );
  }
  return <OnboardingDoneMark />;
}
