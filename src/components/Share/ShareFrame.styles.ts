import { StyleSheet, Platform } from 'react-native';
import type { Theme } from '../../theme';
import {
  DEFAULT_SHARE_ASPECT_RATIO,
  getShareDimensions,
  type ShareAspectRatio,
} from '../../utils/shareAspectRatio';
import { getShareCardPalette } from './shareCardTheme';

export function createShareFrameStyles(
  theme: Theme,
  isDark: boolean,
  aspectRatio: ShareAspectRatio = DEFAULT_SHARE_ASPECT_RATIO,
) {
  const dimensions = getShareDimensions(aspectRatio);
  const isStory = aspectRatio === '9:16';
  const frameInsetOuter = isStory ? 44 : 32;
  const frameInsetInner = isStory ? 56 : 44;
  const cornerOffset = frameInsetInner - 3;
  const palette = getShareCardPalette(theme, isDark);
  const textColor = palette.textPrimary;
  const mutedColor = palette.textSecondary;
  const chipBg = palette.chipBg;

  return StyleSheet.create({
    root: {
      width: dimensions.width,
      height: dimensions.height,
      direction: 'rtl',
      overflow: 'hidden',
      backgroundColor: isDark ? theme.colors.cardDarkSurface : theme.colors.cardWarmSurface,
      position: 'relative',
    },
    outerBorder: {
      position: 'absolute',
      top: frameInsetOuter,
      bottom: frameInsetOuter,
      left: 32,
      right: 32,
      borderWidth: 2,
      borderColor: theme.colors.cardFrameBorder,
      borderRadius: theme.radius.lg,
      pointerEvents: 'none',
    },
    innerBorder: {
      position: 'absolute',
      top: frameInsetInner,
      bottom: frameInsetInner,
      left: 44,
      right: 44,
      borderWidth: 1,
      borderColor: theme.colors.cardFrameBorderGlow,
      borderRadius: theme.radius.md,
      pointerEvents: 'none',
    },
    cornerTopLeft: {
      position: 'absolute',
      top: cornerOffset,
      left: 41,
      width: 9,
      height: 9,
      backgroundColor: theme.colors.accent,
      transform: [{ rotate: '45deg' }],
    },
    cornerTopRight: {
      position: 'absolute',
      top: cornerOffset,
      right: 41,
      width: 9,
      height: 9,
      backgroundColor: theme.colors.accent,
      transform: [{ rotate: '45deg' }],
    },
    cornerBottomLeft: {
      position: 'absolute',
      bottom: cornerOffset,
      left: 41,
      width: 9,
      height: 9,
      backgroundColor: theme.colors.accent,
      transform: [{ rotate: '45deg' }],
    },
    cornerBottomRight: {
      position: 'absolute',
      bottom: cornerOffset,
      right: 41,
      width: 9,
      height: 9,
      backgroundColor: theme.colors.accent,
      transform: [{ rotate: '45deg' }],
    },
    container: {
      flex: 1,
      paddingTop: isStory ? 180 : 68,
      paddingBottom: isStory ? 160 : 58,
      paddingHorizontal: 64,
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    header: {
      alignItems: 'center',
      width: '100%',
    },
    headerBrandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: isStory ? 20 : 16,
      marginBottom: isStory ? 22 : 14,
    },
    headerFlourishLine: {
      width: isStory ? 100 : 80,
      height: 2,
      backgroundColor: theme.colors.cardFrameBorder,
      borderRadius: theme.radius.full,
    },
    headerBrandText: {
      fontSize: isStory ? 28 : 22,
      fontWeight: '800',
      color: theme.colors.accent,
      letterSpacing: 2,
      textAlign: 'center',
    },
    categoryChip: {
      paddingVertical: isStory ? 12 : 8,
      paddingHorizontal: isStory ? 38 : 28,
      borderRadius: theme.radius.full,
      backgroundColor: chipBg,
      borderWidth: 1,
      borderColor: theme.colors.cardFrameBorder,
    },
    categoryChipText: {
      fontSize: isStory ? 26 : 20,
      fontWeight: '700',
      color: textColor,
      textAlign: 'center',
    },
    contentSlot: {
      flex: 1,
      width: '100%',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 12,
      transform: isStory ? [{ scale: 1.1 }] : undefined,
    },
    footer: {
      alignItems: 'center',
      width: '100%',
    },
    footerDivider: {
      height: 2,
      width: '75%',
      backgroundColor: theme.colors.cardFrameBorder,
      borderRadius: theme.radius.full,
      marginBottom: isStory ? 30 : 22,
    },
    brandingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: isStory ? 24 : 20,
    },
    logoBox: {
      width: isStory ? 80 : 64,
      height: isStory ? 80 : 64,
      borderRadius: isStory ? 20 : 16,
      backgroundColor: isDark ? theme.colors.surface : theme.colors.white,
      borderWidth: 1,
      borderColor: theme.colors.cardFrameBorder,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    logoImage: {
      width: isStory ? 74 : 60,
      height: isStory ? 74 : 60,
      borderRadius: isStory ? 17 : 14,
    },
    brandingTextBlock: {
      alignItems: Platform.OS === 'web' ? 'flex-end' : 'flex-start',
    },
    appName: {
      fontSize: isStory ? 38 : 30,
      fontWeight: '900',
      color: textColor,
      letterSpacing: -0.5,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    appTagline: {
      fontSize: isStory ? 24 : 19,
      fontWeight: '600',
      color: mutedColor,
      marginTop: 2,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
  });
}
