import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { isPersonalOnlyMode } from '../../utils/studyFocusMode';
import GuideHelpButton from '../Guide/GuideHelpButton';

interface CalendarHeaderProps {
  onOpenGuide?: () => void;
}

const CalendarHeader = ({ onOpenGuide }: CalendarHeaderProps) => {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isPersonalOnly = useAppStore((state) => isPersonalOnlyMode(state.settings));

  return (
    <Animated.View entering={FadeIn.duration(450)} style={styles.container}>
      <View style={styles.headerLine}>
        <View style={styles.titleGroup}>
          <View style={styles.row}>
            <View style={styles.accentBar} />
            <Text style={styles.title}>לוח שנה</Text>
          </View>
          <Text style={styles.subtitle}>
            {isPersonalOnly ? 'הסדר האישי שלך לפי תאריך עברי' : 'מעקב למידה לפי תאריך עברי'}
          </Text>
        </View>
        {onOpenGuide ? (
          <GuideHelpButton
            onPress={onOpenGuide}
            accessibilityLabel="מדריך ללוח השנה"
          />
        ) : null}
      </View>
    </Animated.View>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      marginBottom: 10,
      paddingHorizontal: 4,
    },
    headerLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    titleGroup: {
      flex: 1,
      alignItems: 'flex-start',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 3,
    },
    accentBar: {
      width: 4,
      height: 24,
      backgroundColor: theme.colors.accent,
      borderRadius: 2,
    },
    title: {
      fontSize: 26,
      fontWeight: '900',
      color: theme.colors.primary,
      letterSpacing: -0.4,
    },
    subtitle: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
  });

export default CalendarHeader;
