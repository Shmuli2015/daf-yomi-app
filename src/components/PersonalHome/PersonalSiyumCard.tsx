import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';
import { createPersonalSiyumCardStyles } from './PersonalSiyumCard.styles';

interface PersonalSiyumCardProps {
  masechetHe: string;
  queuedNextMasechetHe?: string | null;
  onPressChoose: () => void;
}

const PersonalSiyumCard = React.memo(function PersonalSiyumCard({
  masechetHe,
  queuedNextMasechetHe,
  onPressChoose,
}: PersonalSiyumCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalSiyumCardStyles(theme), [theme]);
  const hasQueued = queuedNextMasechetHe != null;

  return (
    <View style={styles.card}>
      <View style={styles.topBand}>
        <LinearGradient
          colors={[theme.colors.accent + '22', 'transparent']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.iconRing}>
          <Ionicons name="ribbon" size={34} color={theme.colors.accent} />
        </View>
        <Text style={styles.mazalTov}>מזל טוב!</Text>
        <Text style={styles.masechetTitle}>{`סיימת את מסכת ${masechetHe}`}</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.subtitle}>
          {hasQueued
            ? `המסכת הבאה שנבחרה היא מסכת ${queuedNextMasechetHe}. היא תתחיל באופן אוטומטי ביום הלימוד הבא.`
            : 'בחר את המסכת הבאה והאפליקציה תמשיך לתת לך יעד יומי בקצב שלך.'}
        </Text>
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={onPressChoose}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={hasQueued ? 'החלפת המסכת הבאה' : 'בחירת המסכת הבאה'}
        >
          <Ionicons name="library-outline" size={20} color={theme.colors.white} />
          <Text style={styles.ctaButtonText}>
            {hasQueued ? 'החלפת המסכת הבאה' : 'בחירת המסכת הבאה'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default PersonalSiyumCard;
