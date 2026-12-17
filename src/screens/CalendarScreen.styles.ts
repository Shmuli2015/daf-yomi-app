import { StyleSheet } from 'react-native';
import type { Theme } from '../theme';

export function createCalendarScreenStyles(theme: Theme) {
  return StyleSheet.create({
    outer: {
      flex: 1,
      position: 'relative',
      backgroundColor: theme.colors.background,
    },
    safeArea: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    scroll: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    content: {
      paddingTop: 8,
      paddingHorizontal: 12,
      paddingBottom: 20,
      flexGrow: 1,
    },
  });
}
