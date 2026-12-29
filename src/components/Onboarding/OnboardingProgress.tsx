import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme';
import { ONBOARDING_STEPS, type OnboardingStep } from '../../utils/onboardingFlow';
import { createOnboardingProgressStyles } from './OnboardingProgress.styles';

type OnboardingProgressProps = {
  step: OnboardingStep;
};

export default function OnboardingProgress({ step }: OnboardingProgressProps) {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingProgressStyles(theme), [theme]);
  const currentIndex = ONBOARDING_STEPS.indexOf(step);

  return (
    <View style={styles.row} accessibilityRole="progressbar">
      {ONBOARDING_STEPS.map((item, index) => (
        <View
          key={item}
          style={[
            styles.dot,
            index <= currentIndex ? styles.dotReached : null,
            index === currentIndex ? styles.dotCurrent : null,
          ]}
        />
      ))}
    </View>
  );
}
