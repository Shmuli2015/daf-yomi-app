import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createOnboardingSummaryRowStyles } from './OnboardingSummaryRow.styles';

type OnboardingSummaryRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  note?: string | null;
};

export default function OnboardingSummaryRow({ icon, label, value, note }: OnboardingSummaryRowProps) {
  const theme = useTheme();
  const styles = useMemo(() => createOnboardingSummaryRowStyles(theme), [theme]);

  return (
    <View style={styles.card}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={22} color={theme.colors.accent} />
      </View>
      <View style={styles.textWrap}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
    </View>
  );
}
