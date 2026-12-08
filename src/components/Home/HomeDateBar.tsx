import React, { useMemo } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import HomeDateDisplay from './HomeDateDisplay';
import { createHomeDateBarStyles } from './HomeDateBar.styles';

interface HomeDateBarProps {
  hebrewDateStr: string;
  gregorianDateStr: string;
  eventName?: string;
  showSecularDate?: boolean;
  isToday?: boolean;
  onPrevDay?: () => void;
  onNextDay?: () => void;
  onTodayPress?: () => void;
}

const HomeDateBar = React.memo(function HomeDateBar({
  hebrewDateStr,
  gregorianDateStr,
  eventName,
  showSecularDate = true,
  isToday = true,
  onPrevDay,
  onNextDay,
  onTodayPress,
}: HomeDateBarProps) {
  const theme = useTheme();
  const styles = useMemo(() => createHomeDateBarStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.navBtn}
          onPress={onPrevDay}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="יום קודם"
        >
          <Ionicons name="chevron-forward" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.datesContainer}
          onPress={onTodayPress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={isToday ? 'התאריך של היום' : 'חזור להיום'}
        >
          <HomeDateDisplay
            hebrewDateStr={hebrewDateStr}
            gregorianDateStr={gregorianDateStr}
            eventName={eventName}
            showSecularDate={showSecularDate}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navBtn}
          onPress={onNextDay}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="יום הבא"
        >
          <Ionicons name="chevron-back" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default HomeDateBar;
