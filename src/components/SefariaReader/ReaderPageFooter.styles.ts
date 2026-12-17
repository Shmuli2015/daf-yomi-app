import { Platform, StyleSheet } from 'react-native';
import { LIGHT_THEME, type Theme } from '../../theme';

export function createReaderPageFooterStyles(theme: Theme) {
  const onAccent = LIGHT_THEME.colors.surface;

  return StyleSheet.create({
    container: {
      marginTop: 20,
      marginBottom: 12,
      padding: 14,
      borderRadius: theme.radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      gap: 6,
      direction: 'rtl',
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    statusText: {
      fontSize: 13,
      fontWeight: '700',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: theme.radius.md,
      gap: 8,
    },
    primaryBtnText: {
      fontSize: 15,
      fontWeight: '700',
      color: onAccent,
      writingDirection: 'rtl',
    },
    secondaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: theme.radius.sm,
      gap: 6,
    },
    secondaryBtnText: {
      fontSize: 14,
      fontWeight: '600',
      writingDirection: 'rtl',
    },
  });
}
