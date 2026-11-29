import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { createPersonalHomeStyles } from './PersonalHome.styles';

interface PersonalNextMasechetBannerProps {
  masechetHe: string;
  isFinished: boolean;
  remainingLabel: string;
  queuedNextMasechetHe: string | null;
  onPressChoose: () => void;
}

const PersonalNextMasechetBanner = React.memo(function PersonalNextMasechetBanner({
  masechetHe,
  isFinished,
  remainingLabel,
  queuedNextMasechetHe,
  onPressChoose,
}: PersonalNextMasechetBannerProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalHomeStyles(theme), [theme]);
  const hasQueued = queuedNextMasechetHe != null;

  return (
    <View style={styles.nextMasechetBanner}>
      <View style={styles.nextMasechetBannerHeader}>
        <View style={styles.nextMasechetBannerIcon}>
          <Ionicons
            name={hasQueued ? 'checkmark-circle-outline' : 'sparkles-outline'}
            size={20}
            color={theme.colors.accent}
          />
        </View>
        <View style={styles.nextMasechetBannerTitleWrap}>
          <Text style={styles.nextMasechetBannerEyebrow}>{remainingLabel}</Text>
          <Text style={styles.nextMasechetBannerTitle}>
            {isFinished ? `סיימת את מסכת ${masechetHe}` : `מסכת ${masechetHe} לקראת סיום`}
          </Text>
        </View>
      </View>
      <Text style={styles.nextMasechetBannerText}>
        {hasQueued
          ? `אחרי הסיום תעבור אוטומטית למסכת ${queuedNextMasechetHe}. אפשר להחליף עד אז.`
          : 'כדאי לבחור כבר עכשיו את המסכת הבאה. היא תתחיל רק אחרי שתסיים את המסכת הנוכחית.'}
      </Text>
      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={onPressChoose}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={hasQueued ? 'החלפת המסכת הבאה' : 'בחירת המסכת הבאה'}
      >
        <Ionicons name="library-outline" size={18} color={theme.colors.accent} />
        <Text style={styles.secondaryButtonText}>
          {hasQueued ? 'החלפת המסכת הבאה' : 'בחירת המסכת הבאה'}
        </Text>
      </TouchableOpacity>
    </View>
  );
});

export default PersonalNextMasechetBanner;
