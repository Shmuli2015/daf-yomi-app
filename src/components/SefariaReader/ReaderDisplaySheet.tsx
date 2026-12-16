import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BottomSheetModal from '../BottomSheetModal';
import { useTheme } from '../../theme';
import { triggerImpact } from '../../utils/haptics';
import { getReaderThemePalette } from '../../utils/readerTheme';
import {
  READER_FONT_SIZE_DEFAULT,
  READER_FONT_SIZE_MAX,
  READER_FONT_SIZE_MIN,
} from '../../utils/readerFontSize';
import {
  getReaderLineHeightPx,
  READER_LINE_HEIGHT_OPTIONS,
  type ReaderLineHeight,
} from '../../utils/readerLineHeight';
import type { ReaderTheme } from './ReaderToolbar';
import { createReaderDisplaySheetStyles } from './ReaderDisplaySheet.styles';

interface ReaderDisplaySheetProps {
  visible: boolean;
  onClose: () => void;
  currentTheme: ReaderTheme;
  onSelectTheme: (theme: ReaderTheme) => void;
  fontSize: number;
  onIncreaseFontSize: () => void;
  onDecreaseFontSize: () => void;
  onResetFontSize?: () => void;
  lineHeight: ReaderLineHeight;
  onSelectLineHeight: (lineHeight: ReaderLineHeight) => void;
  accentColor?: string;
}

const LIGHT_PALETTE = getReaderThemePalette('light');
const SEPIA_PALETTE = getReaderThemePalette('sepia');
const DARK_PALETTE = getReaderThemePalette('dark');

const THEME_OPTIONS: ReadonlyArray<{
  id: ReaderTheme;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  bg: string;
  border: string;
  text: string;
  iconColor: string;
}> = [
  {
    id: 'light',
    title: 'בהיר',
    icon: 'sunny',
    bg: LIGHT_PALETTE.backgroundColor,
    border: LIGHT_PALETTE.borderColor,
    text: LIGHT_PALETTE.textColor,
    iconColor: LIGHT_PALETTE.accentColor,
  },
  {
    id: 'sepia',
    title: 'ספיה',
    icon: 'book',
    bg: SEPIA_PALETTE.backgroundColor,
    border: SEPIA_PALETTE.borderColor,
    text: SEPIA_PALETTE.textColor,
    iconColor: SEPIA_PALETTE.accentColor,
  },
  {
    id: 'dark',
    title: 'כהה',
    icon: 'moon',
    bg: DARK_PALETTE.backgroundColor,
    border: DARK_PALETTE.borderColor,
    text: DARK_PALETTE.textColor,
    iconColor: DARK_PALETTE.accentColor,
  },
];

export default function ReaderDisplaySheet({
  visible,
  onClose,
  currentTheme,
  onSelectTheme,
  fontSize,
  onIncreaseFontSize,
  onDecreaseFontSize,
  onResetFontSize,
  lineHeight,
  onSelectLineHeight,
  accentColor,
}: ReaderDisplaySheetProps) {
  const theme = useTheme();
  const styles = useMemo(() => createReaderDisplaySheetStyles(theme), [theme]);
  const effectiveAccent = accentColor || theme.colors.accent;
  const previewPalette = useMemo(
    () => getReaderThemePalette(currentTheme, effectiveAccent),
    [currentTheme, effectiveAccent],
  );

  const handleDecrease = () => {
    if (fontSize <= READER_FONT_SIZE_MIN) return;
    triggerImpact('light');
    onDecreaseFontSize();
  };

  const handleIncrease = () => {
    if (fontSize >= READER_FONT_SIZE_MAX) return;
    triggerImpact('light');
    onIncreaseFontSize();
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>הגדרות תצוגה</Text>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="סגור"
          >
            <Ionicons name="close" size={18} color={theme.colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.previewCard,
            {
              backgroundColor: previewPalette.backgroundColor,
              borderColor: previewPalette.borderColor,
            },
          ]}
        >
          <Text
            style={[
              styles.previewText,
              {
                color: previewPalette.textColor,
                fontSize,
                lineHeight: getReaderLineHeightPx(fontSize, lineHeight),
              },
            ]}
          >
            מֵאֵימָתַי קוֹרִין אֶת שְׁמַע בְּעַרְבִין, מִשָּׁעָה שֶׁהַכֹּהֲנִים נִכְנָסִים לֶאֱכוֹל בִּתְרוּמָתָן.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ערכת צבעים</Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((option) => {
              const isSelected = currentTheme === option.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: option.bg,
                      borderColor: isSelected ? effectiveAccent : option.border,
                    },
                  ]}
                  onPress={() => {
                    triggerImpact('light');
                    onSelectTheme(option.id);
                  }}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={`ערכת קריאה ${option.title}`}
                  accessibilityState={{ selected: isSelected }}
                >
                  <Ionicons name={option.icon} size={18} color={option.iconColor} />
                  <Text style={[styles.themeOptionText, { color: option.text }]}>
                    {option.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionLabel}>גודל גופן</Text>
            {onResetFontSize && fontSize !== READER_FONT_SIZE_DEFAULT ? (
              <TouchableOpacity
                onPress={() => {
                  triggerImpact('light');
                  onResetFontSize();
                }}
                accessibilityRole="button"
                accessibilityLabel="איפוס גודל גופן"
              >
                <Text style={styles.resetBtnText}>איפוס</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.fontSizeRow}>
            <TouchableOpacity
              style={[
                styles.fontStepBtn,
                fontSize <= READER_FONT_SIZE_MIN && styles.btnDisabled,
              ]}
              onPress={handleDecrease}
              disabled={fontSize <= READER_FONT_SIZE_MIN}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="הקטן גופן"
            >
              <Text style={styles.fontStepBtnText}>א-</Text>
            </TouchableOpacity>
            <Text style={styles.fontSizeValue}>{fontSize}</Text>
            <TouchableOpacity
              style={[
                styles.fontStepBtn,
                fontSize >= READER_FONT_SIZE_MAX && styles.btnDisabled,
              ]}
              onPress={handleIncrease}
              disabled={fontSize >= READER_FONT_SIZE_MAX}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="הגדל גופן"
            >
              <Text style={styles.fontStepBtnText}>א+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ריווח שורות</Text>
          <View style={styles.segmentedRow}>
            {READER_LINE_HEIGHT_OPTIONS.map((option) => {
              const isSelected = lineHeight === option.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.segmentedOption,
                    isSelected && { backgroundColor: effectiveAccent },
                  ]}
                  onPress={() => {
                    triggerImpact('light');
                    onSelectLineHeight(option.id);
                  }}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={`ריווח שורות ${option.label}`}
                  accessibilityState={{ selected: isSelected }}
                >
                  <Text
                    style={[
                      styles.segmentedText,
                      isSelected && styles.segmentedTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </BottomSheetModal>
  );
}
