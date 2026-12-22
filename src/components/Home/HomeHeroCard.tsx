import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';
import { createHomeHeroCardStyles } from './HomeHeroCard.styles';
import HomeHeroSwipeHint from './HomeHeroSwipeHint';
import { formatPartialAmudLabel } from '../../utils/dafStatus';
import QuickJumpButton from '../QuickJump/QuickJumpButton';

interface HomeHeroCardProps {
  todayMasechet: string;
  todayDafNum: string;
  sharedSubtitle?: string;
  isToday?: boolean;
  isFuture?: boolean;
  studyStatus?: 'none' | 'partial' | 'learned';
  partialAmud?: 'a' | 'b' | null;
  hasAmudB?: boolean;
  stopPoint?: string | null;
  showHalfDafTip?: boolean;
  masechetProgressPct?: number;
  masechetLearnedCountLabel?: string;
  masechetTotalCount?: number;
  masechetEndLabel?: string;
  animatedProgressStyle: any;
  animatedContentStyle?: any;
  animatedTodayContentStyle?: any;
  animatedTodayBtnStyle?: any;
  onTodayPress?: () => void;
  panHandlers?: any;
  onOpenTzuratHadaf?: () => void;
  onPressMasechet?: () => void;
  onOpenQuickJump?: () => void;
  onOpenMarkMenu: () => void;
  onOpenUnmarkConfirm: () => void;
  handleToggle?: () => void;
  onMarkFull?: () => void;
  onDismissHalfDafTip?: () => void;
  onOpenGuide?: () => void;
}

const HomeHeroCard = React.memo(function HomeHeroCard({
  todayMasechet,
  todayDafNum,
  sharedSubtitle,
  isToday = true,
  isFuture = false,
  studyStatus = 'none',
  partialAmud = null,
  hasAmudB = true,
  stopPoint = null,
  showHalfDafTip = false,
  masechetProgressPct = 0,
  masechetLearnedCountLabel = '0',
  masechetTotalCount = 0,
  masechetEndLabel,
  animatedProgressStyle,
  animatedContentStyle,
  animatedTodayContentStyle,
  animatedTodayBtnStyle,
  onTodayPress,
  panHandlers,
  onOpenTzuratHadaf,
  onPressMasechet,
  onOpenQuickJump,
  onOpenMarkMenu,
  onOpenUnmarkConfirm,
  handleToggle,
  onMarkFull,
  onDismissHalfDafTip,
  onOpenGuide,
}: HomeHeroCardProps) {
  const theme = useTheme();
  const styles = useMemo(() => createHomeHeroCardStyles(theme), [theme]);

  const isLearned = studyStatus === 'learned';
  const isPartial = studyStatus === 'partial';
  const canMark = !isLearned;
  const markLabel = isPartial
    ? 'סיימתי את הדף!'
    : isFuture
      ? 'למדתי מראש'
      : 'סמן כנלמד';

  const studyLabel =
    partialAmud === 'a' && hasAmudB ? 'המשך לימוד (עמוד ב׳)' : 'לימוד הדף';

  const markScale = useSharedValue(1);
  const triggerMarkAnim = () => {
    markScale.value = withSequence(
      withTiming(0.93, { duration: 90, easing: Easing.out(Easing.ease) }),
      withSpring(1, { damping: 10, stiffness: 220 }),
    );
  };

  const animatedMarkBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: markScale.value }],
  }));

  return (
    <View {...panHandlers}>
      <View
        style={[
          styles.dafCard,
          isLearned && { borderColor: theme.colors.success + '60' },
          isPartial && { borderColor: theme.colors.accent + '60' },
        ]}
      >
        <Animated.View style={animatedTodayContentStyle}>
          <Animated.View style={[styles.dafCardInner, animatedContentStyle]}>
        <LinearGradient
          colors={[theme.colors.white + '0D', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.cardHeader}>
          <View style={styles.badgeRow}>
            <View style={styles.dailyStudyBadge}>
              <Text style={styles.dailyStudyText}>{isToday ? 'הלימוד היומי' : 'דף יומי'}</Text>
            </View>
            {onOpenGuide ? (
              <TouchableOpacity
                onPress={onOpenGuide}
                style={styles.guideButton}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel="מדריך שימוש"
              >
                <Ionicons name="help-circle-outline" size={17} color={theme.colors.accent} />
              </TouchableOpacity>
            ) : null}
          </View>

          {onOpenQuickJump && (
            <QuickJumpButton onPress={onOpenQuickJump} />
          )}
        </View>

        <TouchableOpacity
          onPress={onPressMasechet}
          activeOpacity={0.85}
          style={styles.masechetPressable}
          disabled={!onPressMasechet}
          accessibilityRole="button"
          accessibilityLabel={`${todayMasechet} ${todayDafNum}, כל דפי המסכת`}
        >
          <View style={styles.masechetRow}>
            <View style={styles.masechetContent}>
              <Text style={styles.masechetName} numberOfLines={1} adjustsFontSizeToFit>
                {todayMasechet}
              </Text>
              <View style={styles.masechetSubRow}>
                <View style={styles.dafBadge}>
                  <Text style={styles.dafBadgeTextMain}>{todayDafNum}</Text>
                </View>
              </View>
              {sharedSubtitle ? <Text style={styles.sharedNote}>{sharedSubtitle}</Text> : null}
            </View>

            {onPressMasechet && (
              <View style={styles.masechetChevronRow}>
                <Text style={styles.masechetBrowseAll}>כל הדפים</Text>
                <Ionicons name="chevron-back" size={14} color={theme.colors.accent} />
              </View>
            )}
          </View>
        </TouchableOpacity>

        <View
          style={styles.progressSection}
          accessible={true}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: masechetProgressPct }}
          accessibilityLabel={`התקדמות במסכת: ${masechetLearnedCountLabel} מתוך ${masechetTotalCount} דפים, ${masechetProgressPct} אחוזים`}
        >
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>
              {masechetLearnedCountLabel} מתוך {masechetTotalCount} דפים
            </Text>
            <Text style={styles.progressValue}>{masechetProgressPct}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <Animated.View style={[styles.progressBarFill, animatedProgressStyle]} />
          </View>
          {masechetEndLabel ? (
            <Text style={styles.masechetEndLabel}>{masechetEndLabel}</Text>
          ) : null}
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            onPress={onOpenTzuratHadaf}
            style={styles.studyPrimaryBtn}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={studyLabel}
          >
            <Ionicons name="reader-outline" size={20} color={theme.colors.onAccent} />
            <Text style={styles.studyPrimaryText}>{studyLabel}</Text>
          </TouchableOpacity>

          <Animated.View style={animatedMarkBtnStyle}>
            {isLearned ? (
              <TouchableOpacity
                onPress={() => {
                  triggerMarkAnim();
                  onOpenUnmarkConfirm();
                }}
                style={styles.learnedSuccessBtn}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="הדף נלמד, לחיצה לביטול הסימון"
              >
                <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
                <Text style={styles.learnedSuccessText}>הדף נלמד (לחץ לביטול)</Text>
              </TouchableOpacity>
            ) : (
              <>
                {isPartial && (
                  <TouchableOpacity
                    onPress={onOpenMarkMenu}
                    activeOpacity={0.7}
                    style={styles.partialStatusBtn}
                    accessibilityRole="button"
                    accessibilityLabel={
                      stopPoint
                        ? `נקודת עצירה: ${stopPoint}, לחץ לעריכה`
                        : 'נלמד חלקית, לחץ לעריכה'
                    }
                  >
                    <Ionicons name="bookmark" size={14} color={theme.colors.accent} />
                    <Text style={styles.partialStatusText}>
                      {stopPoint ? `נקודת עצירה: ${stopPoint}` : formatPartialAmudLabel(partialAmud)}
                    </Text>
                    <Ionicons name="pencil" size={12} color={theme.colors.accent} />
                  </TouchableOpacity>
                )}

                {canMark && (
                  <TouchableOpacity
                    onPress={() => {
                      triggerMarkAnim();
                      if (isPartial) {
                        onMarkFull?.();
                      } else {
                        handleToggle?.();
                      }
                    }}
                    onLongPress={() => {
                      onOpenMarkMenu();
                      onDismissHalfDafTip?.();
                    }}
                    delayLongPress={400}
                    style={isPartial ? styles.markPartialBtn : styles.markSecondaryBtn}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel={markLabel}
                    accessibilityHint="לחיצה קצרה לסימון הדף כנלמד. לחיצה ארוכה לפתיחת תפריט סימון חצי דף."
                  >
                    <Ionicons
                      name={isPartial ? 'ellipse' : 'checkmark-circle-outline'}
                      size={20}
                      color={theme.colors.accent}
                    />
                    <Text style={isPartial ? styles.markPartialText : styles.markSecondaryText}>
                      {markLabel}
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </Animated.View>

          {!isLearned && (
            <>
              {showHalfDafTip && canMark && (
                <View style={styles.halfDafTip}>
                  <View style={styles.halfDafTipInner}>
                    <Text style={styles.halfDafTipText}>
                      <Text style={styles.halfDafTipBold}>טיפ: </Text>
                      לחיצה ארוכה על הכפתור מאפשרת סימון חצי דף (עמוד א׳ או עמוד ב׳) בנפרד.
                    </Text>
                    <TouchableOpacity
                      onPress={onDismissHalfDafTip}
                      style={styles.halfDafTipDismiss}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityRole="button"
                      accessibilityLabel="סגור טיפ"
                    >
                      <Ionicons name="close" size={16} color={theme.colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {canMark && !showHalfDafTip && (
                <TouchableOpacity
                  onPress={onOpenMarkMenu}
                  style={styles.halfDafPill}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="סימון חצי דף"
                >
                  <Ionicons name="options-outline" size={14} color={theme.colors.accent} />
                  <Text style={styles.halfDafPillText}>סימון חצי דף</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>

        <HomeHeroSwipeHint />
          </Animated.View>
        </Animated.View>

        {!isToday && (
          <Animated.View style={[styles.todayButtonWrapper, animatedTodayBtnStyle]} pointerEvents="box-none">
            <TouchableOpacity
              style={styles.todayButton}
              onPress={onTodayPress}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="חזור להיום"
            >
              <Ionicons name="calendar-outline" size={14} color={theme.colors.accent} />
              <Text style={styles.todayButtonText}>חזור להיום</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </View>
  );
});

export default HomeHeroCard;
