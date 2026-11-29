import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createPersonalHomeStyles } from './PersonalHome.styles';

interface PersonalHomeHeaderProps {
  hebrewDateStr: string;
  weekdayStr: string;
  secularDateStr: string | null;
  paceLabel: string;
  onPressPace: () => void;
}

const PersonalHomeHeader = React.memo(function PersonalHomeHeader({
  hebrewDateStr,
  weekdayStr,
  secularDateStr,
  paceLabel,
  onPressPace,
}: PersonalHomeHeaderProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalHomeStyles(theme), [theme]);
  const cleanHebrewDate = hebrewDateStr.replace(/[\u0591-\u05C7]/g, '');
  const secondaryDate = secularDateStr ? `${weekdayStr} · ${secularDateStr}` : weekdayStr;

  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>הלימוד שלי</Text>
      <View style={styles.headerDates}>
        <Text style={styles.headerHebrewDate}>{cleanHebrewDate}</Text>
        <Text style={styles.headerSecondaryDate}>{secondaryDate}</Text>
      </View>
      <TouchableOpacity
        style={styles.headerPaceChip}
        onPress={onPressPace}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`הקצב שלי: ${paceLabel}. לחיצה לשינוי בהגדרות`}
      >
        <Ionicons name="speedometer-outline" size={14} color={theme.colors.accent} />
        <Text style={styles.headerPaceText}>{paceLabel}</Text>
      </TouchableOpacity>
    </View>
  );
});

export default PersonalHomeHeader;
