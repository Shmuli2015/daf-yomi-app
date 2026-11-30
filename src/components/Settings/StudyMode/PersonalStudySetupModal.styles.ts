import { Platform, StyleSheet } from 'react-native';
import type { Theme } from '../../../theme';

export const createPersonalStudySetupStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      direction: 'rtl',
    },
    scroll: {
      flexShrink: 1,
    },
    scrollContent: {
      paddingBottom: 8,
      gap: 10,
    },
    title: {
      fontSize: 18,
      fontWeight: '900',
      color: theme.colors.textPrimary,
      alignSelf: 'stretch',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      alignSelf: 'stretch',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    section: {
      gap: 4,
    },
    fieldLabel: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.colors.textMuted,
      alignSelf: 'stretch',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
    },
    masechetButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
    masechetButtonText: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    startDafHint: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.accent,
      alignSelf: 'stretch',
      textAlign: Platform.OS === 'web' ? 'right' : 'left',
      writingDirection: 'rtl',
      marginTop: 2,
    },
    chipsRow: {
      flexDirection: 'row',
      gap: 8,
    },
    chip: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 12,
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
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    chipTextSelected: {
      color: theme.colors.accent,
      fontWeight: '800',
    },
    actions: {
      gap: 6,
      marginTop: 8,
      paddingTop: 4,
    },
    confirmButton: {
      height: 46,
      borderRadius: 14,
      backgroundColor: theme.colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirmButtonDisabled: {
      opacity: 0.4,
    },
    confirmButtonText: {
      color: theme.colors.white,
      fontSize: 15,
      fontWeight: '800',
    },
    cancelButton: {
      paddingVertical: 8,
      alignItems: 'center',
    },
    cancelButtonText: {
      color: theme.colors.textSecondary,
      fontSize: 14,
      fontWeight: '700',
    },
  });

export type PersonalStudySetupStyles = ReturnType<typeof createPersonalStudySetupStyles>;
