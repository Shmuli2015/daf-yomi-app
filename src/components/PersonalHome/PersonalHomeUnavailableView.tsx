import React, { useMemo } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenTopGradient from '../ScreenTopGradient';
import { useTheme } from '../../theme';
import { createPersonalHomeUnavailableViewStyles } from './PersonalHomeUnavailableView.styles';

export default function PersonalHomeUnavailableView() {
  const theme = useTheme();
  const styles = useMemo(() => createPersonalHomeUnavailableViewStyles(theme), [theme]);

  return (
    <View style={styles.root}>
      <ScreenTopGradient />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.content}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={styles.title}>טוען את ההתקדמות...</Text>
          <Text style={styles.body}>
            אם הטעינה נכשלה, אפשר לנסות שוב מההודעה בראש המסך.
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
