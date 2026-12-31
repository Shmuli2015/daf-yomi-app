import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useModeSwitcherIndicator } from '../../hooks/useModeSwitcherIndicator';
import { triggerImpact } from '../../utils/haptics';
import type { ReaderLineHeight } from '../../utils/readerLineHeight';
import ReaderDisplaySheet from './ReaderDisplaySheet';
import { createReaderToolbarStyles } from './ReaderToolbar.styles';

export type ReaderTheme = 'light' | 'dark' | 'sepia';
export type ViewMode = 'classic' | 'steinsaltz' | 'chavruta';

interface ReaderToolbarProps {
  viewMode: ViewMode;
  onToggleViewMode: (mode: ViewMode) => void;
  fontSize: number;
  onIncreaseFontSize: () => void;
  onDecreaseFontSize: () => void;
  onResetFontSize?: () => void;
  lineHeight?: ReaderLineHeight;
  onChangeLineHeight?: (lineHeight: ReaderLineHeight) => void;
  readerTheme?: ReaderTheme;
  onChangeReaderTheme?: (theme: ReaderTheme) => void;
  accentColor: string;
  showNotes?: boolean;
  onToggleNotes?: () => void;
  gemaraNikud?: boolean;
  onToggleGemaraNikud?: () => void;
  nikudAvailable?: boolean;
  chavrutaAvailable?: boolean;
  steinsaltzAvailable?: boolean;
  classicTabLabel?: string;
  onOpenGuide?: () => void;
  autoScrollActive?: boolean;
  onToggleAutoScroll?: () => void;
  searchActive?: boolean;
  onToggleSearch?: () => void;
  speechActive?: boolean;
  speechDisabled?: boolean;
  onToggleSpeech?: () => void;
  onOpenDisplaySheet?: () => void;
}

const MODES: Array<{ id: ViewMode; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { id: 'chavruta', label: 'חברותא', icon: 'people-outline' },
  { id: 'steinsaltz', label: 'שטיינזלץ', icon: 'reader-outline' },
  { id: 'classic', label: 'גמרא', icon: 'book-outline' },
];

export default function ReaderToolbar({
  viewMode,
  onToggleViewMode,
  fontSize,
  onIncreaseFontSize,
  onDecreaseFontSize,
  onResetFontSize,
  lineHeight = 'normal',
  onChangeLineHeight,
  readerTheme = 'light',
  onChangeReaderTheme,
  accentColor,
  showNotes = false,
  onToggleNotes,
  gemaraNikud = true,
  onToggleGemaraNikud,
  nikudAvailable = false,
  chavrutaAvailable = true,
  steinsaltzAvailable = true,
  classicTabLabel = 'גמרא',
  onOpenGuide,
  autoScrollActive = false,
  onToggleAutoScroll,
  searchActive = false,
  onToggleSearch,
  speechActive = false,
  speechDisabled = false,
  onToggleSpeech,
  onOpenDisplaySheet,
}: ReaderToolbarProps) {
  const theme = useTheme();
  const styles = useMemo(() => createReaderToolbarStyles(theme), [theme]);
  const onAccent = theme.colors.onAccent;
  const toolbarButtonHitSlop = { top: 6, bottom: 6, left: 6, right: 6 };
  const showNotesToggle = viewMode === 'chavruta' && chavrutaAvailable && onToggleNotes != null;
  const showNikudToggle = viewMode === 'classic' && nikudAvailable && onToggleGemaraNikud != null;

  const [showDisplaySheet, setShowDisplaySheet] = useState(false);
  const visibleModes = useMemo(
    () =>
      MODES.filter((mode) => {
        if (mode.id === 'steinsaltz') return steinsaltzAvailable;
        return true;
      }),
    [steinsaltzAvailable],
  );
  const modeIds = useMemo(() => visibleModes.map((mode) => mode.id), [visibleModes]);
  const { onSwitcherLayout, indicatorStyle, isReady } = useModeSwitcherIndicator(viewMode, modeIds);

  return (
    <View style={styles.container}>
      <View style={styles.modeSwitcher} onLayout={onSwitcherLayout}>
        <Animated.View
          pointerEvents="none"
          style={[styles.modeIndicator, { backgroundColor: accentColor }, indicatorStyle]}
        />
        {visibleModes.map((mode) => {
          const isActive = viewMode === mode.id;
          const label = mode.id === 'classic' ? classicTabLabel : mode.label;
          return (
            <TouchableOpacity
              key={mode.id}
              style={[
                styles.modeButton,
                isActive && !isReady && { backgroundColor: accentColor },
              ]}
              onPress={() => onToggleViewMode(mode.id)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: isActive }}
            >
              <Ionicons
                name={mode.icon}
                size={14}
                color={isActive ? onAccent : theme.colors.textSecondary}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.modeText,
                  isActive ? styles.modeTextActive : styles.modeTextInactive,
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.controlsRow}>
        {showNotesToggle ? (
          <TouchableOpacity
            style={[styles.notesBtn, showNotes && styles.notesBtnActive]}
            onPress={onToggleNotes}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="הצגת הערות"
            accessibilityState={{ selected: showNotes }}
          >
            <Ionicons
              name="document-text-outline"
              size={14}
              color={showNotes ? onAccent : theme.colors.textSecondary}
            />
            <Text style={[styles.notesBtnText, showNotes && styles.notesBtnTextActive]}>
              הערות
            </Text>
          </TouchableOpacity>
        ) : showNikudToggle ? (
          <TouchableOpacity
            style={[styles.notesBtn, gemaraNikud && styles.notesBtnActive]}
            onPress={onToggleGemaraNikud}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="ניקוד בגמרא"
            accessibilityState={{ selected: gemaraNikud }}
          >
            <Ionicons
              name={gemaraNikud ? 'eye-outline' : 'eye-off-outline'}
              size={14}
              color={gemaraNikud ? onAccent : theme.colors.textSecondary}
            />
            <Text style={[styles.notesBtnText, gemaraNikud && styles.notesBtnTextActive]}>
              ניקוד
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.controlsSpacer} />
        )}

        <View style={styles.actionsRow}>
          {onToggleSearch && (
            <TouchableOpacity
              style={[
                styles.themeBtn,
                searchActive && { backgroundColor: theme.colors.accentLight },
              ]}
              onPress={() => {
                triggerImpact('light');
                onToggleSearch();
              }}
              activeOpacity={0.7}
              hitSlop={toolbarButtonHitSlop}
              accessibilityRole="button"
              accessibilityLabel="חיפוש בעמוד"
              accessibilityState={{ selected: searchActive }}
            >
              <Ionicons
                name="search-outline"
                size={17}
                color={theme.colors.accent}
              />
            </TouchableOpacity>
          )}

          {onToggleSpeech && (
            <TouchableOpacity
              style={[
                styles.themeBtn,
                speechActive && { backgroundColor: theme.colors.accentLight },
                speechDisabled && !speechActive && styles.btnDisabled,
              ]}
              onPress={() => {
                triggerImpact('light');
                onToggleSpeech();
              }}
              disabled={speechDisabled && !speechActive}
              activeOpacity={0.7}
              hitSlop={toolbarButtonHitSlop}
              accessibilityRole="button"
              accessibilityLabel={speechActive ? 'עצירת ההקראה' : 'הקראת הגמרא'}
              accessibilityState={{ selected: speechActive, disabled: speechDisabled && !speechActive }}
            >
              <Ionicons name="volume-high-outline" size={17} color={theme.colors.accent} />
            </TouchableOpacity>
          )}

          {onToggleAutoScroll && (
            <TouchableOpacity
              style={[
                styles.themeBtn,
                autoScrollActive && { backgroundColor: theme.colors.accentLight },
              ]}
              onPress={() => {
                triggerImpact('light');
                onToggleAutoScroll();
              }}
              activeOpacity={0.7}
              hitSlop={toolbarButtonHitSlop}
              accessibilityRole="button"
              accessibilityLabel="גלילה אוטומטית"
              accessibilityState={{ selected: autoScrollActive }}
            >
              <Ionicons
                name="swap-vertical-outline"
                size={17}
                color={theme.colors.accent}
              />
            </TouchableOpacity>
          )}

          {onOpenGuide && (
            <TouchableOpacity
              style={styles.helpBtn}
              onPress={onOpenGuide}
              activeOpacity={0.7}
              hitSlop={toolbarButtonHitSlop}
              accessibilityRole="button"
              accessibilityLabel="מדריך ושאלות נפוצות לקורא"
            >
              <Ionicons
                name="help-circle-outline"
                size={18}
                color={theme.colors.accent}
              />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.themeBtn}
            onPress={() => {
              triggerImpact('light');
              onOpenDisplaySheet?.();
              setShowDisplaySheet(true);
            }}
            activeOpacity={0.7}
            hitSlop={toolbarButtonHitSlop}
            accessibilityRole="button"
            accessibilityLabel="הגדרות תצוגה וגופן"
          >
            <Ionicons name="options-outline" size={18} color={theme.colors.accent} />
          </TouchableOpacity>
        </View>
      </View>

      <ReaderDisplaySheet
        visible={showDisplaySheet}
        onClose={() => setShowDisplaySheet(false)}
        currentTheme={readerTheme}
        onSelectTheme={(nextTheme) => onChangeReaderTheme?.(nextTheme)}
        fontSize={fontSize}
        onIncreaseFontSize={onIncreaseFontSize}
        onDecreaseFontSize={onDecreaseFontSize}
        onResetFontSize={onResetFontSize}
        lineHeight={lineHeight}
        onSelectLineHeight={(nextLineHeight) => onChangeLineHeight?.(nextLineHeight)}
        accentColor={accentColor}
      />
    </View>
  );
}
