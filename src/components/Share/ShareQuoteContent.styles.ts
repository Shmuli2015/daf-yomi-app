import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';
import { getShareCardPalette } from './shareCardTheme';
import type { QuoteTextMetrics } from '../../utils/shareQuoteLayout';

export function createShareQuoteContentStyles(
  theme: Theme,
  isDark: boolean,
  metrics: QuoteTextMetrics,
) {
  const palette = getShareCardPalette(theme, isDark);

  return StyleSheet.create({
    root: {
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      paddingHorizontal: 24,
    },
    iconRing: {
      width: 120,
      height: 120,
      borderRadius: 60,
      borderWidth: 2,
      borderColor: theme.colors.cardFrameBorder,
      backgroundColor: palette.chipBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 36,
    },
    quoteText: {
      width: '100%',
      fontSize: metrics.fontSize,
      lineHeight: metrics.lineHeight,
      fontWeight: '800',
      color: palette.textPrimary,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
    divider: {
      width: 120,
      height: 3,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.accent,
      marginVertical: 32,
    },
    sourcePill: {
      paddingVertical: 12,
      paddingHorizontal: 36,
      borderRadius: theme.radius.full,
      backgroundColor: palette.quoteBg,
      borderWidth: 1,
      borderColor: theme.colors.cardFrameBorderGlow,
    },
    sourceText: {
      fontSize: 28,
      fontWeight: '700',
      color: theme.colors.accent,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
  });
}
