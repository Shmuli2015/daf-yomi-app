import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { createAppErrorFallbackStyles } from './AppErrorFallback.styles';

type AppInitErrorScreenProps = {
  onRetry: () => void;
};

export default function AppInitErrorScreen({ onRetry }: AppInitErrorScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createAppErrorFallbackStyles(theme), [theme]);

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(insets.top, 24),
          paddingBottom: Math.max(insets.bottom, 24),
        },
      ]}
    >
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Ionicons name="alert-circle-outline" size={28} color={theme.colors.accent} />
        </View>
        <Text style={styles.title}>לא הצלחנו לפתוח את נתוני הלימוד</Text>
        <Text style={styles.message}>
          אפשר לנסות שוב. אם התקלה חוזרת, סגור את האפליקציה ופתח אותה מחדש. הלימוד שלך נשמר במכשיר.
        </Text>
        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          accessibilityRole="button"
          accessibilityLabel="נסה שוב"
        >
          <Text style={styles.buttonText}>נסה שוב</Text>
          <Ionicons name="refresh" size={18} color={theme.colors.white} />
        </Pressable>
      </View>
    </View>
  );
}
