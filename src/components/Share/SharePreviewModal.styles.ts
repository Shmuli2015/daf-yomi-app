import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export const SHARE_PREVIEW_MAX_WIDTH = 310;
export const SHARE_PREVIEW_MAX_HEIGHT = 280;

export function createSharePreviewModalStyles(theme: Theme) {
  return StyleSheet.create({
    scrollContent: {
      alignItems: 'center',
      paddingTop: 12,
      paddingBottom: 4,
      direction: 'rtl',
    },
    closeBtn: {
      position: 'absolute',
      top: 0,
      left: 0,
      padding: 4,
      zIndex: 2,
    },
    title: {
      color: theme.colors.textPrimary,
      fontSize: 20,
      fontWeight: '900',
      marginBottom: 14,
      textAlign: 'center',
    },
    segmentedControl: {
      flexDirection: 'row',
      backgroundColor: theme.colors.background,
      borderRadius: theme.radius.full,
      padding: 3,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: 10,
      position: 'relative',
      direction: 'ltr',
      width: 280,
    },
    indicator: {
      position: 'absolute',
      top: 3,
      bottom: 3,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surface,
      ...theme.shadow.card,
    },
    segmentBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 7,
      borderRadius: theme.radius.full,
      zIndex: 1,
    },
    segmentBtnActiveFallback: {
      backgroundColor: theme.colors.surface,
    },
    segmentText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textMuted,
    },
    segmentTextActive: {
      color: theme.colors.accent,
      fontWeight: '800',
    },
    previewContainer: {
      height: SHARE_PREVIEW_MAX_HEIGHT,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 4,
      marginBottom: 14,
    },
    previewWrapper: {
      overflow: 'hidden',
      borderRadius: theme.radius.lg,
      borderWidth: 1.5,
      borderColor: theme.colors.cardFrameBorder,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
      ...theme.shadow.cardMedium,
    },
    togglesGroup: {
      width: '100%',
      gap: 8,
      marginBottom: 16,
    },
    shareButton: {
      minWidth: 220,
      paddingHorizontal: 36,
      paddingVertical: 14,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      ...theme.shadow.gold,
    },
    shareButtonDisabled: {
      opacity: 0.85,
    },
    shareText: {
      color: theme.colors.white,
      fontSize: 16,
      fontWeight: '800',
    },
    secondaryButton: {
      alignSelf: 'center',
      paddingVertical: 12,
      paddingHorizontal: 24,
      marginTop: 6,
    },
    secondaryText: {
      color: theme.colors.accent,
      fontSize: 15,
      fontWeight: '700',
    },
    captureHost: {
      position: 'absolute',
      left: -10000,
      top: 0,
      opacity: 1,
    },
  });
}
