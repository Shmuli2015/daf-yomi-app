import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { formatDafLabel } from '../../utils/dafNavigation';
import type { Amud } from '../../utils/dafNavigation';
import { createTzuratHeaderStyles } from './TzuratHeader.styles';

interface TzuratHeaderProps {
  masechetHe?: string;
  masechetEn: string;
  dafNum: number;
  amud: Amud;
  isLandscape?: boolean;
  studyStatus?: 'none' | 'partial' | 'learned';
  canMarkLearned?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onClose: () => void;
  onToggleLearned?: () => void;
  onLongPressLearned?: () => void;
  onPressTitle?: () => void;
}

export default function TzuratHeader({
  masechetHe,
  masechetEn,
  dafNum,
  amud,
  isLandscape = false,
  studyStatus = 'none',
  canMarkLearned = false,
  isFullscreen = false,
  onToggleFullscreen,
  onClose,
  onToggleLearned,
  onLongPressLearned,
  onPressTitle,
}: TzuratHeaderProps) {
  const isLearned = studyStatus === 'learned';
  const isPartial = studyStatus === 'partial';
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createTzuratHeaderStyles(theme, isLandscape), [theme, isLandscape]);

  const title = masechetHe || masechetEn;
  const btnSize = isLandscape ? 34 : 40;
  const iconSize = isLandscape ? 18 : 20;
  const markLabel = isLearned ? 'נלמד' : isPartial ? 'סיימתי!' : 'סמן כנלמד';
  const btnHitSlop = isLandscape ? { top: 7, bottom: 7, left: 7, right: 7 } : { top: 4, bottom: 4, left: 4, right: 4 };

  return (
    <View style={[styles.container, { paddingTop: insets.top + (isLandscape ? 4 : 8) }]}>
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.titleBlock}
          onPress={onPressTitle}
          disabled={!onPressTitle}
          activeOpacity={0.7}
          accessibilityRole={onPressTitle ? 'button' : undefined}
          accessibilityLabel={onPressTitle ? `קפיצה מהירה: ${title} ${formatDafLabel(dafNum, amud)}` : undefined}
        >
          <View style={styles.titleRow}>
            <Text
              style={styles.masechet}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {title}
            </Text>
            {onPressTitle ? (
              <Ionicons
                name="chevron-down"
                size={isLandscape ? 12 : 14}
                color={theme.colors.accent}
                style={styles.titleChevron}
              />
            ) : null}
          </View>
          <Text style={styles.daf} numberOfLines={1}>
            {formatDafLabel(dafNum, amud)}
          </Text>
        </TouchableOpacity>

        <View style={styles.row} pointerEvents="box-none">
          <TouchableOpacity
            onPress={onClose}
            style={[styles.iconBtn, { width: btnSize, height: btnSize }]}
            activeOpacity={0.7}
            hitSlop={btnHitSlop}
            accessibilityRole="button"
            accessibilityLabel="סגור"
          >
            <Ionicons name="close" size={iconSize + 2} color={theme.colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.actions}>
            {onToggleFullscreen ? (
              <TouchableOpacity
                onPress={onToggleFullscreen}
                style={[styles.iconBtn, { width: btnSize, height: btnSize }]}
                activeOpacity={0.7}
                hitSlop={btnHitSlop}
                accessibilityRole="button"
                accessibilityLabel={isFullscreen ? 'צא ממסך מלא' : 'מסך מלא'}
              >
                <Ionicons
                  name={isFullscreen ? 'contract-outline' : 'expand-outline'}
                  size={iconSize}
                  color={theme.colors.accent}
                />
              </TouchableOpacity>
            ) : null}

            {canMarkLearned ? (
              <TouchableOpacity
                onPress={onToggleLearned}
                onLongPress={studyStatus !== 'learned' ? onLongPressLearned : undefined}
                delayLongPress={400}
                style={[
                  styles.iconBtn,
                  { width: btnSize, height: btnSize },
                  isLearned ? styles.markBtnLearned : isPartial ? styles.markBtnPartial : styles.markBtnPending,
                ]}
                activeOpacity={0.7}
                hitSlop={btnHitSlop}
                accessibilityRole="button"
                accessibilityLabel={markLabel}
                accessibilityState={{ selected: isLearned }}
                accessibilityHint={!isLearned && onLongPressLearned ? 'לחיצה ארוכה לפתיחת תפריט סימון חצי דף' : undefined}
              >
                <Ionicons
                  name={isLearned ? 'checkmark-circle' : isPartial ? 'ellipse' : 'checkmark-circle-outline'}
                  size={iconSize}
                  color={isLearned ? theme.colors.success : theme.colors.accent}
                />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}
