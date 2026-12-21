import React, { useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { formatProgressCount } from '../../utils/dafStatus';
import ShasRing from './ShasRing';
import StatPill from './StatPill';

interface ShasProgressHeroProps {
  progress: number;
  percentage: string;
  learnedDafim: number;
  completedMasechtot: number;
  totalDafim: number;
  completedCyclesCount?: number;
}

export default function ShasProgressHero({
  progress,
  percentage,
  learnedDafim,
  completedMasechtot,
  totalDafim,
  completedCyclesCount = 0,
}: ShasProgressHeroProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, { toValue: 1, duration: 450, delay: 50, useNativeDriver: true }),
      Animated.timing(cardTranslateY, { toValue: 0, duration: 450, delay: 50, useNativeDriver: true }),
    ]).start();
  }, [cardOpacity, cardTranslateY]);

  return (
    <Animated.View style={[styles.heroCard, { opacity: cardOpacity, transform: [{ translateY: cardTranslateY }] }]}>
      <View style={styles.ringSection}>
        <ShasRing progress={progress} percentage={percentage} />
      </View>

      <View style={styles.statsRow}>
        <StatPill label="דפים נלמדו" value={formatProgressCount(learnedDafim)} delay={200} />
        <View style={styles.statDivider} />
        <StatPill label="מסכתות הושלמו" value={completedMasechtot.toString()} delay={300} />
        <View style={styles.statDivider} />
        <StatPill label="דפים בש״ס" value={totalDafim.toString()} delay={400} />
      </View>

      {completedCyclesCount > 0 && (
        <View style={styles.completedBadge}>
          <Ionicons name="trophy" size={14} color={theme.colors.accent} />
          <Text style={styles.completedBadgeText}>
            {completedCyclesCount === 1
              ? 'הושלם מחזור ש״ס אחד'
              : `הושלמו ${completedCyclesCount} מחזורי ש״ס`}
          </Text>
        </View>
      )}
    </Animated.View>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    heroCard: {
      backgroundColor: theme.colors.surface,
      marginHorizontal: 20,
      borderRadius: 28,
      paddingVertical: 24,
      paddingHorizontal: 20,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...theme.shadow.card,
      elevation: 4,
    },
    ringSection: { alignItems: 'center', marginBottom: 20 },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    statDivider: { width: 1, height: 32, backgroundColor: theme.colors.border },
    completedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      marginTop: 16,
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.accentLight,
      borderWidth: 1,
      borderColor: theme.colors.accentBorder,
      gap: 6,
    },
    completedBadgeText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.accent,
      writingDirection: 'rtl',
    },
  });
