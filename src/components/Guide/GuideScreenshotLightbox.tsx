import React, { useMemo } from 'react';
import { View, Text, Image, Modal, Pressable, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { GUIDE_SCREENSHOTS, type GuideScreenshotId } from './guideMedia';
import { createGuideScreenshotLightboxStyles } from './GuideScreenshotLightbox.styles';

interface GuideScreenshotLightboxProps {
  screenshotId: GuideScreenshotId | null;
  onClose: () => void;
}

export function GuideScreenshotLightbox({
  screenshotId,
  onClose,
}: GuideScreenshotLightboxProps) {
  const theme = useTheme();
  const styles = useMemo(() => createGuideScreenshotLightboxStyles(theme), [theme]);
  const meta = screenshotId ? GUIDE_SCREENSHOTS[screenshotId] : null;

  return (
    <Modal
      visible={meta !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent={Platform.OS === 'android'}
    >
      <View style={styles.root}>
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          {meta && (
            <>
              <View style={styles.header}>
                <View style={styles.headerTextWrap}>
                  <Text style={styles.title}>{meta.title}</Text>
                  <Text style={styles.caption}>{meta.caption}</Text>
                </View>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={onClose}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="סגירת תצוגה מוגדלת"
                >
                  <Ionicons name="close" size={20} color={theme.colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <Pressable style={styles.imageWrap} onPress={onClose}>
                <View style={[styles.imageFrame, { aspectRatio: meta.aspectRatio }]}>
                  <Image source={meta.source} style={styles.image} resizeMode="contain" />
                </View>
              </Pressable>

              <Text style={styles.footerHint}>לחצו על התמונה או על ✕ לסגירה</Text>
            </>
          )}
        </SafeAreaView>
      </View>
    </Modal>
  );
}

export default GuideScreenshotLightbox;
