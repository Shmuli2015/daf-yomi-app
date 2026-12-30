import React, { useMemo } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LIGHT_THEME, useTheme } from '../../theme';
import {
  getReaderSearchCounterLabel,
  getReaderSearchEmptyMessage,
} from '../../utils/readerSearchEmpty';
import { createReaderSearchBarStyles } from './ReaderSearchBar.styles';

interface ReaderSearchBarProps {
  query: string;
  onChangeQuery: (value: string) => void;
  matchCount: number;
  activeMatchIndex: number;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
  showCommentariesToggle?: boolean;
  includeCommentaries?: boolean;
  onToggleIncludeCommentaries?: () => void;
  isContentReady?: boolean;
}

export default function ReaderSearchBar({
  query,
  onChangeQuery,
  matchCount,
  activeMatchIndex,
  onNext,
  onPrev,
  onClose,
  showCommentariesToggle = false,
  includeCommentaries = true,
  onToggleIncludeCommentaries,
  isContentReady = true,
}: ReaderSearchBarProps) {
  const theme = useTheme();
  const styles = useMemo(() => createReaderSearchBarStyles(theme), [theme]);
  const onAccent = LIGHT_THEME.colors.surface;
  const counterLabel = getReaderSearchCounterLabel(matchCount, activeMatchIndex, query);
  const emptyMessage = getReaderSearchEmptyMessage({
    query,
    matchCount,
    isContentReady,
    includeCommentaries: showCommentariesToggle && includeCommentaries,
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <View style={styles.inputWrap}>
          <Ionicons name="search-outline" size={16} color={theme.colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={onChangeQuery}
            placeholder="חיפוש בעמוד..."
            placeholderTextColor={theme.colors.textMuted}
            style={styles.input}
            textAlign="right"
            autoFocus
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            accessibilityLabel="חיפוש בתוך העמוד"
          />
        </View>

        {counterLabel ? (
          <Text
            style={styles.counter}
            accessibilityLabel={
              matchCount === 0 ? 'אין תוצאות' : `תוצאה ${activeMatchIndex + 1} מתוך ${matchCount}`
            }
          >
            {counterLabel}
          </Text>
        ) : (
          <View style={styles.counter} />
        )}

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={onPrev}
          disabled={matchCount === 0}
          accessibilityRole="button"
          accessibilityLabel="תוצאה קודמת"
        >
          <Ionicons
            name="chevron-up"
            size={18}
            color={matchCount === 0 ? theme.colors.textMuted : theme.colors.accent}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={onNext}
          disabled={matchCount === 0}
          accessibilityRole="button"
          accessibilityLabel="תוצאה הבאה"
        >
          <Ionicons
            name="chevron-down"
            size={18}
            color={matchCount === 0 ? theme.colors.textMuted : theme.colors.accent}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="סגור חיפוש"
        >
          <Ionicons name="close" size={18} color={theme.colors.accent} />
        </TouchableOpacity>
      </View>

      {emptyMessage ? (
        <Text style={styles.emptyText} accessibilityLiveRegion="polite">
          {emptyMessage}
        </Text>
      ) : null}

      {showCommentariesToggle && onToggleIncludeCommentaries ? (
        <View style={styles.optionsRow}>
          <TouchableOpacity
            style={[
              styles.toggleChip,
              includeCommentaries && styles.toggleChipActive,
            ]}
            onPress={onToggleIncludeCommentaries}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="חיפוש כולל מפרשים"
            accessibilityState={{ selected: includeCommentaries }}
          >
            <Ionicons
              name={includeCommentaries ? 'checkmark-circle' : 'ellipse-outline'}
              size={14}
              color={includeCommentaries ? onAccent : theme.colors.textMuted}
            />
            <Text
              style={[
                styles.toggleChipText,
                includeCommentaries && styles.toggleChipTextActive,
              ]}
            >
              כולל מפרשים
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}
