import { StyleSheet, Platform } from 'react-native';
import type { Theme } from '../../theme';

export function createGuideScreenshotPreviewStyles(theme: Theme) {
  return StyleSheet.create({
    card: {
      marginTop: 10,
      marginBottom: 8,
      borderRadius: 14,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      overflow: 'hidden',
      direction: 'rtl',
    },
    imageFrame: {
      width: '100%',
      height: 215,
      backgroundColor: theme.colors.background,
      overflow: 'hidden',
    },
    image: {
      position: 'absolute',
      top: -28,
      left: 0,
    },
    expandBadge: {
      position: 'absolute',
      bottom: 10,
      left: 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.overlayStrong,
    },
    expandText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: theme.colors.white,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      direction: 'rtl',
    },
    iconWrap: {
      width: 24,
      height: 24,
      borderRadius: 7,
      backgroundColor: theme.colors.accentLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    caption: {
      flex: 1,
      fontSize: 12,
      lineHeight: 17,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
  });
}
