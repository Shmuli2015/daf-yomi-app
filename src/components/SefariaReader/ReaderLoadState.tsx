import React, { useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import type { ReaderThemePalette } from '../../utils/readerTheme';
import { createReaderLoadStateStyles } from './ReaderLoadState.styles';

type ReaderLoadStateProps = {
  iconName: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  palette: ReaderThemePalette;
  onRetry?: () => void;
  onReportError?: () => void;
};

export default function ReaderLoadState({
  iconName,
  title,
  subtitle,
  palette,
  onRetry,
  onReportError,
}: ReaderLoadStateProps) {
  const theme = useTheme();
  const styles = useMemo(() => createReaderLoadStateStyles(theme), [theme]);

  return (
    <View style={[styles.centerContainer, { backgroundColor: palette.backgroundColor }]}>
      <Ionicons name={iconName} size={48} color={palette.subTextColor} />
      <Text style={[styles.title, { color: palette.textColor }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: palette.subTextColor }]}>{subtitle}</Text>
      {onRetry ? (
        <TouchableOpacity
          style={[styles.retryBtn, { backgroundColor: palette.accentColor }]}
          onPress={onRetry}
          activeOpacity={0.8}
        >
          <Text style={styles.retryBtnText}>נסה שוב</Text>
        </TouchableOpacity>
      ) : null}
      {onReportError ? (
        <TouchableOpacity
          style={[styles.reportBtn, { borderColor: palette.accentColor }]}
          onPress={onReportError}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="דיווח על התקלה"
        >
          <Text style={[styles.reportBtnText, { color: palette.accentColor }]}>
            דיווח על התקלה
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
