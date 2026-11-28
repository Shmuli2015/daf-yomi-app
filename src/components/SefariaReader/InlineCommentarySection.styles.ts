import { StyleSheet, Platform } from 'react-native';
import type { Theme } from '../../theme';

let cachedTheme: Theme | null = null;
let cachedStyles: ReturnType<typeof createStyles> | null = null;

function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      direction: 'rtl',
      marginTop: 8,
      marginBottom: 6,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 12,
      alignSelf: 'stretch',
      width: '100%',
      borderRadius: theme.radius.sm,
      borderWidth: StyleSheet.hairlineWidth,
    },
    emptyContainer: {
      paddingVertical: 12,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    emptyText: {
      fontSize: 13,
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
      color: theme.colors.textMuted,
    },
    commentaryList: {
      gap: 14,
      alignSelf: 'stretch',
      width: '100%',
    },
  });
}

export function createInlineCommentarySectionStyles(theme: Theme) {
  if (cachedTheme === theme && cachedStyles) {
    return cachedStyles;
  }
  cachedTheme = theme;
  cachedStyles = createStyles(theme);
  return cachedStyles;
}
