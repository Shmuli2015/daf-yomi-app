import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

const rtlTextAlign = Platform.OS === 'web' ? 'right' : 'left';

export function createHomeStoreReviewCardStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      marginHorizontal: 16,
      marginTop: 14,
      marginBottom: 4,
      padding: 16,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.accentBorder,
      ...theme.shadow.card,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    titleGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
    },
    iconBox: {
      width: 34,
      height: 34,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.accentLight,
      borderWidth: 1,
      borderColor: theme.colors.accentBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textAlign: rtlTextAlign,
      writingDirection: 'rtl',
      flexShrink: 1,
    },
    closeButton: {
      padding: 6,
      borderRadius: theme.radius.full,
    },
    body: {
      fontSize: 14,
      lineHeight: 21,
      color: theme.colors.textSecondary,
      textAlign: rtlTextAlign,
      writingDirection: 'rtl',
      width: '100%',
      marginBottom: 14,
    },
    primaryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: theme.colors.accent,
      paddingVertical: 11,
      paddingHorizontal: 16,
      borderRadius: theme.radius.lg,
      marginBottom: 10,
    },
    primaryButtonText: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.white,
    },
    secondaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      marginBottom: 10,
    },
    secondaryButton: {
      paddingVertical: 4,
      paddingHorizontal: 8,
    },
    secondaryButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    dividerDot: {
      fontSize: 13,
      color: theme.colors.textMuted,
    },
    supportLinkButton: {
      alignSelf: 'center',
      paddingVertical: 4,
      paddingHorizontal: 8,
    },
    supportLinkText: {
      fontSize: 12.5,
      color: theme.colors.textMuted,
      textDecorationLine: 'underline',
    },
  });
}
