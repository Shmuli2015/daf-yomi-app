import { StyleSheet, Platform } from 'react-native';
import type { Theme } from '../../theme';

let cachedTheme: Theme | null = null;
let cachedStyles: ReturnType<typeof createSegmentCardStylesInner> | null = null;

function createSegmentCardStylesInner(theme: Theme) {
  const textAlignment = Platform.OS === 'web' ? 'right' : 'left';

  return StyleSheet.create({
    card: {
      paddingVertical: 6,
      paddingStart: 8,
      paddingEnd: 4,
      borderRadius: theme.radius.sm,
      backgroundColor: 'transparent',
      alignItems: 'stretch',
      alignSelf: 'stretch',
      width: '100%',
    },
    cardMain: {
      gap: 6,
      alignItems: 'stretch',
    },
    cardExpanded: {},
    speakingBar: {
      position: 'absolute',
      top: 6,
      bottom: 6,
      start: 1,
      width: 3.5,
      borderRadius: 2,
    },
    speakingBarInset: {
      start: 3,
    },
    mishnahLabel: {
      fontSize: 16,
      fontWeight: '800',
      textAlign: textAlignment,
      writingDirection: 'rtl',
      alignSelf: 'stretch',
      width: '100%',
      marginBottom: 2,
    },
    text: {
      textAlign: textAlignment,
      writingDirection: 'rtl',
      alignSelf: 'stretch',
      width: '100%',
    },
    commentaryBadgeRow: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      marginTop: 4,
    },
    commBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: theme.radius.sm,
      gap: 5,
    },
    commBadgeText: {
      fontSize: 12,
      fontWeight: '600',
      textAlign: textAlignment,
      writingDirection: 'rtl',
    },
    chevronIcon: {
      opacity: 0.8,
      marginRight: -2,
    },
  });
}

export function createSegmentCardStyles(theme: Theme) {
  if (cachedTheme === theme && cachedStyles) {
    return cachedStyles;
  }
  cachedTheme = theme;
  cachedStyles = createSegmentCardStylesInner(theme);
  return cachedStyles;
}
