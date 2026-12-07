import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { getQuoteTextMetrics } from '../../utils/shareQuoteLayout';
import { createShareQuoteContentStyles } from './ShareQuoteContent.styles';
import type { ShareCardThemeMode } from './ShareFrame';

interface ShareQuoteContentProps {
  text: string;
  sourceLabel?: string;
  cardTheme?: ShareCardThemeMode;
}

export default function ShareQuoteContent({
  text,
  sourceLabel,
  cardTheme = 'dark',
}: ShareQuoteContentProps) {
  const theme = useTheme();
  const isDark = cardTheme === 'dark';
  const metrics = useMemo(() => getQuoteTextMetrics(text.length), [text]);
  const styles = useMemo(
    () => createShareQuoteContentStyles(theme, isDark, metrics),
    [theme, isDark, metrics],
  );

  return (
    <View style={styles.root}>
      <View style={styles.iconRing}>
        <Ionicons name="sparkles" size={56} color={theme.colors.accent} />
      </View>
      <Text style={styles.quoteText}>{text}</Text>
      {sourceLabel ? (
        <>
          <View style={styles.divider} />
          <View style={styles.sourcePill}>
            <Text style={styles.sourceText}>{sourceLabel}</Text>
          </View>
        </>
      ) : null}
    </View>
  );
}
