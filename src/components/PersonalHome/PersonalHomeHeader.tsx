import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import HomeDateDisplay from '../Home/HomeDateDisplay';
import { createPersonalHomeStyles } from './PersonalHome.styles';

interface PersonalHomeHeaderProps {
  hebrewDateStr: string;
  gregorianDateStr: string;
  eventName?: string;
  showSecularDate?: boolean;
  paceLabel: string;
  onPressPace: () => void;
}

const PersonalHomeHeader = React.memo(function PersonalHomeHeader({
  hebrewDateStr,
  gregorianDateStr,
  eventName,
  showSecularDate = true,
  paceLabel,
  onPressPace,
}: PersonalHomeHeaderProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalHomeStyles(theme), [theme]);

  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>הלימוד שלי</Text>
      <HomeDateDisplay
        hebrewDateStr={hebrewDateStr}
        gregorianDateStr={gregorianDateStr}
        eventName={eventName}
        showSecularDate={showSecularDate}
      />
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
