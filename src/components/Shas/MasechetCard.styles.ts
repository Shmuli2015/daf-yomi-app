import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

let cachedTheme: Theme | null = null;
let cachedStyles: ReturnType<typeof createMasechetCardStylesInner> | null = null;

function createMasechetCardStylesInner(theme: Theme) {
  return StyleSheet.create({
    cardWrapper: {
      width: '47.5%',
    },
    card: {
      borderRadius: 18,
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderWidth: 1.5,
      minHeight: 96,
      justifyContent: 'space-between',
    },
    cardDefault: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      ...theme.shadow.card,
    },
    cardCompleted: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.accentBorderStrong,
      shadowColor: theme.colors.accent,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.12,
      shadowRadius: 10,
      elevation: 3,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
      gap: 4,
    },
    masechetName: {
      fontSize: 17,
      fontWeight: '900',
      color: theme.colors.primary,
      flex: 1,
      textAlign: 'left',
      lineHeight: 21,
    },
    masechetNameCompleted: {
      color: theme.colors.primary,
    },
    completedBadgeHeader: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: theme.colors.accentLight,
      borderWidth: 1,
      borderColor: theme.colors.accentBorderStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    completedCheckHeader: {
      color: theme.colors.accent,
      fontSize: 11,
      fontWeight: '900',
    },
    percentPill: {
      backgroundColor: theme.colors.background,
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: 5,
      borderWidth: 0.5,
      borderColor: theme.colors.border,
    },
    percentPillText: {
      fontSize: 9.5,
      fontWeight: '800',
      color: theme.colors.textMuted,
    },
    percentPillCompleted: {
      backgroundColor: theme.colors.accentLight,
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: 5,
      borderWidth: 1,
      borderColor: theme.colors.accentBorder,
    },
    percentPillCompletedText: {
      fontSize: 9.5,
      fontWeight: '900',
      color: theme.colors.accent,
    },
    cardBody: {
      width: '100%',
    },
    progressText: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      fontWeight: '700',
      textAlign: 'left',
    },
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
      gap: 4,
    },
    progressTrack: {
      height: 5,
      backgroundColor: theme.colors.progressTrack,
      borderRadius: 3,
      overflow: 'hidden',
    },
    progressFill: {
      position: 'absolute',
      start: 0,
      height: '100%',
      borderRadius: 3,
    },
    progressFillDefault: {
      backgroundColor: theme.colors.accent,
    },
    progressFillCompleted: {
      backgroundColor: theme.colors.accent,
    },
  });
}

export function createMasechetCardStyles(theme: Theme) {
  if (cachedTheme === theme && cachedStyles) {
    return cachedStyles;
  }
  cachedTheme = theme;
  cachedStyles = createMasechetCardStylesInner(theme);
  return cachedStyles;
}
