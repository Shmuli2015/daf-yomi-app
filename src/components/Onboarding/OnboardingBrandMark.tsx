import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { ONBOARDING_BRAND_COPY } from './onboarding.constants';
import OnboardingAppIcon from './OnboardingAppIcon';
import { createOnboardingBrandMarkStyles } from './OnboardingBrandMark.styles';

export default function OnboardingBrandMark() {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingBrandMarkStyles(theme), [theme]);

  return (
    <View style={styles.wrap}>
      <OnboardingAppIcon size={168} />
      <Text style={styles.name}>{ONBOARDING_BRAND_COPY.name}</Text>
      <Text style={styles.tagline}>{ONBOARDING_BRAND_COPY.tagline}</Text>
    </View>
  );
}
