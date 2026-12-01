import { StyleSheet, Platform } from 'react-native';
import type { Theme } from '../../theme';

export function createGuideScreenshotLightboxStyles(theme: Theme) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.colors.cardDarkSurface,
      direction: 'rtl',
    },
    safe: {
      flex: 1,
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      direction: 'rtl',
    },
    headerTextWrap: {
      flex: 1,
    },
    title: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.colors.white,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    caption: {
      fontSize: 12.5,
      lineHeight: 18,
      color: theme.colors.goldLight,
      marginTop: 2,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    closeButton: {
      width: 38,
      height: 38,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    imageWrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
    },
    imageFrame: {
      height: '100%',
      aspectRatio: 9 / 20,
      maxWidth: '100%',
      borderRadius: 20,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.colors.cardFrameBorder,
      backgroundColor: theme.colors.cardDarkSurfaceSecondary,
    },
    image: {
      width: '100%',
      height: '100%',
    },
    footerHint: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.white,
      textAlign: 'center',
      writingDirection: 'rtl',
      paddingBottom: 4,
    },
  });
}
