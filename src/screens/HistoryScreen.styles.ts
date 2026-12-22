import { StyleSheet } from 'react-native';
import type { Theme } from '../theme';

export function createHistoryScreenStyles(theme: Theme) {
  return StyleSheet.create({
    outer: {
      flex: 1,
      position: 'relative',
      backgroundColor: theme.colors.background,
    },
    safeArea: { flex: 1, backgroundColor: 'transparent' },
    scroll: { flex: 1, backgroundColor: 'transparent' },
    content: { paddingTop: 24, paddingBottom: 12 },
    pageHeader: {
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    headerLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    headerTextGroup: {
      flex: 1,
      alignItems: 'flex-start',
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 4,
    },
    accentBar: {
      width: 4,
      height: 32,
      backgroundColor: theme.colors.accent,
      borderRadius: 2,
    },
    pageTitle: {
      fontSize: 30,
      fontWeight: '900',
      color: theme.colors.primary,
      letterSpacing: -0.5,
    },
    pageSubtitle: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    heroWrapper: {
      position: 'relative',
    },
    shareButtonRow: {
      position: 'absolute',
      top: 24,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      paddingEnd: 52,
      zIndex: 1,
    },
  });
}
