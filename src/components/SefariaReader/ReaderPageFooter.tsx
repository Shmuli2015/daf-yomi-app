import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LIGHT_THEME, useTheme } from '../../theme';
import type { Amud } from '../../utils/dafNavigation';
import type { ReaderThemePalette } from '../../utils/readerTheme';
import { createReaderPageFooterStyles } from './ReaderPageFooter.styles';

export interface ReaderPageFooterProps {
  amud: Amud;
  canNextAmud: boolean;
  canNextDaf: boolean;
  canMarkLearned: boolean;
  studyStatus: 'none' | 'partial' | 'learned';
  palette: ReaderThemePalette;
  onNextAmud: () => void;
  onNextDaf: () => void;
  onMarkLearned: () => void;
  onMarkHalfAmudA?: () => void;
}

export default function ReaderPageFooter({
  amud,
  canNextAmud,
  canNextDaf,
  canMarkLearned,
  studyStatus,
  palette,
  onNextAmud,
  onNextDaf,
  onMarkLearned,
  onMarkHalfAmudA,
}: ReaderPageFooterProps) {
  const theme = useTheme();
  const styles = useMemo(() => createReaderPageFooterStyles(theme), [theme]);
  const onAccent = LIGHT_THEME.colors.surface;
  const isLearned = studyStatus === 'learned';

  if (amud === 'a') {
    if (!canNextAmud && !canMarkLearned) return null;
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: palette.commentarySurfaceColor,
            borderColor: palette.borderColor,
          },
        ]}
      >
        {canNextAmud ? (
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: palette.accentColor }]}
            onPress={onNextAmud}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="המשך לעמוד ב׳"
          >
            <Text style={styles.primaryBtnText}>המשך לעמוד ב׳</Text>
            <Ionicons name="chevron-back" size={18} color={onAccent} />
          </TouchableOpacity>
        ) : null}

        {canMarkLearned && !isLearned && onMarkHalfAmudA ? (
          <TouchableOpacity
            style={[styles.secondaryBtn, { borderColor: palette.accentBorder }]}
            onPress={onMarkHalfAmudA}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="סמן עמוד א׳ כנלמד"
          >
            <Ionicons name="checkmark-circle-outline" size={16} color={palette.accentColor} />
            <Text style={[styles.secondaryBtnText, { color: palette.accentColor }]}>
              {studyStatus === 'partial' ? 'עמוד א׳ סומן (עדכן)' : 'סמן עמוד א׳ כנלמד'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }

  if (!canNextDaf && !canMarkLearned) return null;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: palette.commentarySurfaceColor,
          borderColor: palette.borderColor,
        },
      ]}
    >
      {canMarkLearned && isLearned ? (
        <View style={styles.statusRow}>
          <Ionicons name="checkmark-circle" size={18} color={theme.colors.success} />
          <Text style={[styles.statusText, { color: theme.colors.success }]}>
            הדף סומן כנלמד
          </Text>
        </View>
      ) : null}

      {canMarkLearned && !isLearned ? (
        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: palette.accentColor }]}
          onPress={onMarkLearned}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="סיימתי את הדף, סמן כנלמד"
        >
          <Ionicons name="checkmark-circle" size={18} color={onAccent} />
          <Text style={styles.primaryBtnText}>סיימתי את הדף! סמן כנלמד</Text>
        </TouchableOpacity>
      ) : null}

      {canNextDaf ? (
        <TouchableOpacity
          style={
            canMarkLearned && !isLearned
              ? [styles.secondaryBtn, { borderColor: palette.accentBorder }]
              : [styles.primaryBtn, { backgroundColor: palette.accentColor }]
          }
          onPress={onNextDaf}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="עבור לדף הבא"
        >
          <Text
            style={
              canMarkLearned && !isLearned
                ? [styles.secondaryBtnText, { color: palette.accentColor }]
                : styles.primaryBtnText
            }
          >
            לדף הבא
          </Text>
          <Ionicons
            name="chevron-back"
            size={18}
            color={canMarkLearned && !isLearned ? palette.accentColor : onAccent}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
