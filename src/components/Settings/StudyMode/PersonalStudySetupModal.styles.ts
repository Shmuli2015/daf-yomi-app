import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../../theme';

export const createPersonalStudySetupStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      direction: 'rtl',
      gap: 14,
    },
    title: {
      fontSize: 20,
      fontWeight: '900',
      color: theme.colors.textPrimary,
      alignSelf: 'stretch',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    subtitle: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      alignSelf: 'stretch',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    fieldLabel: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.colors.textMuted,
      alignSelf: 'stretch',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
      marginBottom: 6,
    },
    masechetButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
    masechetButtonText: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    chipsRow: {
      flexDirection: 'row',
      gap: 8,
    },
    chip: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
      alignItems: 'center',
    },
    chipSelected: {
      borderColor: theme.colors.accent,
      backgroundColor: theme.colors.accentLight,
    },
    chipText: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    chipTextSelected: {
      color: theme.colors.accent,
      fontWeight: '800',
    },
    actions: {
      gap: 10,
      marginTop: 4,
    },
    confirmButton: {
      height: 52,
      borderRadius: 18,
      backgroundColor: theme.colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirmButtonDisabled: {
      opacity: 0.4,
    },
    confirmButtonText: {
      color: theme.colors.white,
      fontSize: 16,
      fontWeight: '800',
    },
    cancelButton: {
      paddingVertical: 12,
      alignItems: 'center',
    },
    cancelButtonText: {
      color: theme.colors.textSecondary,
      fontSize: 15,
      fontWeight: '700',
    },
  });

export type PersonalStudySetupStyles = ReturnType<typeof createPersonalStudySetupStyles>;
