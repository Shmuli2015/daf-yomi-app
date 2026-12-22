import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { createToastStyles } from './Toast.styles';

export type ToastIconName = keyof typeof Ionicons.glyphMap;

interface ToastProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  iconName?: ToastIconName;
  extraBottom?: number;
}

export default function Toast({
  visible,
  onClose,
  title,
  message,
  iconName = 'information-circle',
  extraBottom = 0,
}: ToastProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createToastStyles(theme), [theme]);

  if (!visible) return null;

  const accessibilityLabel = message
    ? `${title}: ${message}. לחץ לסגירה`
    : `${title}. לחץ לסגירה`;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { bottom: Math.max(insets.bottom, 8) + extraBottom }]}
    >
      <Pressable
        onPress={onClose}
        style={styles.card}
        accessibilityRole="button"
        accessibilityLiveRegion="polite"
        accessibilityLabel={accessibilityLabel}
      >
        <View style={styles.iconBox}>
          <Ionicons name={iconName} size={18} color={theme.colors.accent} />
        </View>
        <View style={styles.textBlock}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
        </View>
      </Pressable>
    </View>
  );
}
