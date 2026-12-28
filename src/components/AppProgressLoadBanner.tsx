import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { createAppProgressLoadBannerStyles } from './AppProgressLoadBanner.styles';

type AppProgressLoadBannerProps = {
  onRetry: () => void;
};

export default function AppProgressLoadBanner({ onRetry }: AppProgressLoadBannerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createAppProgressLoadBannerStyles(theme), [theme]);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { top: Math.max(insets.top, 8) }]}
    >
      <View style={styles.banner}>
        <Text style={styles.message}>לא הצלחנו לטעון את ההתקדמות. אפשר לנסות שוב.</Text>
        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          accessibilityRole="button"
          accessibilityLabel="נסה לטעון שוב את ההתקדמות"
        >
          <Text style={styles.buttonText}>נסה שוב</Text>
        </Pressable>
      </View>
    </View>
  );
}
