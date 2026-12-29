import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { ONBOARDING_BACK_LABEL } from './onboarding.constants';
import { createOnboardingFooterStyles } from './OnboardingFooter.styles';

type OnboardingFooterProps = {
  primaryLabel: string;
  primaryDisabled?: boolean;
  showBack: boolean;
  onPrimary: () => void;
  onBack: () => void;
};

export default function OnboardingFooter({
  primaryLabel,
  primaryDisabled = false,
  showBack,
  onPrimary,
  onBack,
}: OnboardingFooterProps) {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingFooterStyles(theme), [theme]);

  return (
    <View style={styles.row}>
      {showBack ? (
        <Pressable
          onPress={onBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel={ONBOARDING_BACK_LABEL}
        >
          <Text style={styles.backText}>{ONBOARDING_BACK_LABEL}</Text>
        </Pressable>
      ) : null}
      <Pressable
        onPress={onPrimary}
        disabled={primaryDisabled}
        style={[styles.primaryButton, primaryDisabled ? styles.primaryDisabled : null]}
        accessibilityRole="button"
        accessibilityLabel={primaryLabel}
      >
        <Text style={styles.primaryText}>{primaryLabel}</Text>
      </Pressable>
    </View>
  );
}
