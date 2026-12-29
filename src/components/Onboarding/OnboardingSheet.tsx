import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { createOnboardingSheetStyles } from './OnboardingSheet.styles';

type OnboardingSheetProps = {
  title: string;
  subtitle: string;
  footer: React.ReactNode;
  children: React.ReactNode;
};

export default function OnboardingSheet({ title, subtitle, footer, children }: OnboardingSheetProps) {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingSheetStyles(theme), [theme]);
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {children}
      </ScrollView>
      {footer}
    </View>
  );
}
