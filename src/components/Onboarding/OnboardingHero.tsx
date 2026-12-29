import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFitScale } from '../../hooks/useFitScale';
import { useTheme } from '../../theme';
import type { OnboardingStep } from '../../utils/onboardingFlow';
import { ONBOARDING_SKIP_LABEL } from './onboarding.constants';
import OnboardingProgress from './OnboardingProgress';
import { createOnboardingHeroStyles } from './OnboardingHero.styles';

type OnboardingHeroProps = {
  step: OnboardingStep;
  showSkip: boolean;
  onSkip: () => void;
  children: React.ReactNode;
};

export default function OnboardingHero({ step, showSkip, onSkip, children }: OnboardingHeroProps) {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingHeroStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
  const { scale, onContainerLayout, onContentLayout } = useFitScale();

  return (
    <LinearGradient
      colors={[theme.colors.cardDarkSurfaceSecondary, theme.colors.cardDarkSurface]}
      style={[styles.hero, { paddingTop: insets.top + 8 }]}
    >
      <View style={styles.headerRow}>
        <OnboardingProgress step={step} />
        {showSkip ? (
          <Pressable
            onPress={onSkip}
            style={styles.skipButton}
            accessibilityRole="button"
            accessibilityLabel={ONBOARDING_SKIP_LABEL}
          >
            <Text style={styles.skipText}>{ONBOARDING_SKIP_LABEL}</Text>
          </Pressable>
        ) : null}
      </View>
      <View
        style={[styles.artArea, step === 'reminder' ? styles.artAreaNearSheet : null]}
        onLayout={onContainerLayout}
      >
        <View style={[styles.art, { transform: [{ scale }] }]} onLayout={onContentLayout}>
          {children}
        </View>
      </View>
    </LinearGradient>
  );
}
