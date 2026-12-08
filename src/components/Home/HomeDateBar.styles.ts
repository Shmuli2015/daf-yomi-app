import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export const createHomeDateBarStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 20,
      marginBottom: 16,
    },
    topBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    navBtn: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: theme.colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...theme.shadow.card,
    },
    datesContainer: {
      alignItems: 'center',
      flex: 1,
      paddingHorizontal: 8,
    },
  });

export type HomeDateBarStyles = ReturnType<typeof createHomeDateBarStyles>;
