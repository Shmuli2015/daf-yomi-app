import React, { useMemo } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createOnboardingDoneMarkStyles } from './OnboardingDoneMark.styles';

export default function OnboardingDoneMark() {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingDoneMarkStyles(theme), [theme]);

  return (
    <View style={styles.circle}>
      <Ionicons name="checkmark" size={68} color={theme.colors.onAccent} />
    </View>
  );
}
