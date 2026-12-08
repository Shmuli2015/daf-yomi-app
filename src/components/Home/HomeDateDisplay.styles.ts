import { StyleSheet } from 'react-native';
import type { Theme } from '../../theme';

export const createHomeDateDisplayStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
    },
    hebrewDate: {
      color: theme.colors.textPrimary,
      fontSize: 17,
      fontWeight: '800',
      textAlign: 'center',
      writingDirection: 'rtl',
    },
    gregorianDate: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      fontWeight: '500',
      marginTop: 2,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
    eventName: {
      color: theme.colors.accent,
      fontSize: 12,
      fontWeight: '700',
      marginTop: 4,
      textAlign: 'center',
      writingDirection: 'rtl',
    },
  });

export type HomeDateDisplayStyles = ReturnType<typeof createHomeDateDisplayStyles>;
