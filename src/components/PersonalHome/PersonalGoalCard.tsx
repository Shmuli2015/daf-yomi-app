import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';
import { createHomeHeroCardStyles } from '../Home/HomeHeroCard.styles';
import { createPersonalHomeStyles } from './PersonalHome.styles';
import type { PersonalDailyGoalStatus } from '../../db/types';

interface PersonalGoalCardProps {
  masechetHe: string;
  targetLabel: string;
  status: PersonalDailyGoalStatus;
  unit?: 'daf' | 'amud';
  stopPoint?: string | null;
  learnedLabel: string;
  totalPages: number;
  percentage: number;
  animatedProgressStyle: object;
  onOpenReader: () => void;
  onToggleDone: () => void;
  onOpenMasechet: () => void;
}

const PersonalGoalCard = React.memo(function PersonalGoalCard({
  masechetHe,
  targetLabel,
  status,
  unit = 'daf',
  stopPoint = null,
  learnedLabel,
  totalPages,
  percentage,
  animatedProgressStyle,
  onOpenReader,
  onToggleDone,
  onOpenMasechet,
}: PersonalGoalCardProps) {
  const theme = useTheme();
  const heroStyles = useMemo(() => createHomeHeroCardStyles(theme), [theme]);
  const styles = useMemo(() => createPersonalHomeStyles(theme), [theme]);
  const isDone = status === 'done';
  const isPartial = status === 'partial';
  const partialMarkLabel = unit === 'amud' ? 'סיימתי את העמוד!' : 'סיימתי את הדף!';
  const partialMarkA11yLabel = unit === 'amud' ? 'סיימתי את העמוד' : 'סיימתי את הדף';

  return (
    <View
      style={[
        heroStyles.dafCard,
        isDone && { borderColor: theme.colors.success + '60' },
        isPartial && { borderColor: theme.colors.accent + '60' },
      ]}
    >
      <View style={heroStyles.dafCardInner}>
        <LinearGradient
          colors={[theme.colors.white + '0D', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={heroStyles.cardHeader}>
          <View style={heroStyles.dailyStudyBadge}>
            <Text style={heroStyles.dailyStudyText}>היעד שלי להיום</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={onOpenMasechet}
          activeOpacity={0.85}
          style={heroStyles.masechetPressable}
          accessibilityRole="button"
          accessibilityLabel={`${masechetHe} ${targetLabel}, כל דפי המסכת`}
        >
          <View style={heroStyles.masechetRow}>
            <View style={heroStyles.masechetContent}>
              <Text style={heroStyles.masechetName} numberOfLines={1} adjustsFontSizeToFit>
                {masechetHe}
              </Text>
              <View style={heroStyles.masechetSubRow}>
                <View style={heroStyles.dafBadge}>
                  <Text style={heroStyles.dafBadgeTextMain}>{targetLabel}</Text>
                </View>
              </View>
            </View>
            <View style={heroStyles.masechetChevronRow}>
              <Text style={heroStyles.masechetBrowseAll}>כל הדפים</Text>
              <Ionicons name="chevron-back" size={14} color={theme.colors.accent} />
            </View>
          </View>
        </TouchableOpacity>

        <View
          style={heroStyles.progressSection}
          accessible
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: percentage }}
          accessibilityLabel={`התקדמות במסכת: ${learnedLabel} מתוך ${totalPages} דפים, ${percentage} אחוזים`}
        >
          <View style={heroStyles.progressHeader}>
            <Text style={heroStyles.progressTitle}>
              {learnedLabel} מתוך {totalPages} דפים
            </Text>
            <Text style={heroStyles.progressValue}>{percentage}%</Text>
          </View>
          <View style={heroStyles.progressBarBg}>
            <Animated.View style={[heroStyles.progressBarFill, animatedProgressStyle]} />
          </View>
        </View>

        <View style={heroStyles.actionsContainer}>
          <TouchableOpacity
            onPress={onOpenReader}
            style={heroStyles.studyPrimaryBtn}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`לימוד ${targetLabel}`}
          >
            <Ionicons name="reader-outline" size={20} color={theme.colors.white} />
            <Text style={heroStyles.studyPrimaryText}>פתח ללימוד</Text>
          </TouchableOpacity>

          {!isDone && (isPartial || Boolean(stopPoint)) ? (
            <View style={styles.goalPartialNote}>
              <Ionicons name="bookmark" size={14} color={theme.colors.accent} />
              <Text style={styles.goalPartialNoteText} numberOfLines={1}>
                {stopPoint ? `נקודת עצירה: ${stopPoint}` : 'נלמד חצי דף'}
              </Text>
            </View>
          ) : null}

          {isDone ? (
            <TouchableOpacity
              onPress={onToggleDone}
              style={heroStyles.learnedSuccessBtn}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="היעד נלמד, לחיצה לביטול הסימון"
            >
              <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
              <Text style={heroStyles.learnedSuccessText}>סיימת להיום (לחץ לביטול)</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={onToggleDone}
              style={isPartial ? heroStyles.markPartialBtn : heroStyles.markSecondaryBtn}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={isPartial ? partialMarkA11yLabel : 'סמן כנלמד'}
            >
              <Ionicons
                name={isPartial ? 'ellipse' : 'checkmark-circle-outline'}
                size={20}
                color={theme.colors.accent}
              />
              <Text style={isPartial ? heroStyles.markPartialText : heroStyles.markSecondaryText}>
                {isPartial ? partialMarkLabel : 'סמן כנלמד'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
});

export default PersonalGoalCard;
