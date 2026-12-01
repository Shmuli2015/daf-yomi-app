import React, { useMemo, useCallback, useState } from 'react';
import { View, Text, Image, TouchableOpacity, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { GUIDE_SCREENSHOTS, type GuideScreenshotId } from './guideMedia';
import { triggerImpact } from '../../utils/haptics';
import { createGuideScreenshotPreviewStyles } from './GuideScreenshotPreview.styles';

interface GuideScreenshotPreviewProps {
  screenshotId: GuideScreenshotId;
  onPress: (screenshotId: GuideScreenshotId) => void;
}

export const GuideScreenshotPreview = React.memo(function GuideScreenshotPreview({
  screenshotId,
  onPress,
}: GuideScreenshotPreviewProps) {
  const theme = useTheme();
  const styles = useMemo(() => createGuideScreenshotPreviewStyles(theme), [theme]);
  const meta = GUIDE_SCREENSHOTS[screenshotId];
  const [frameWidth, setFrameWidth] = useState(0);

  const handleFrameLayout = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = Math.round(event.nativeEvent.layout.width);
    if (nextWidth > 0) {
      setFrameWidth((prev) => (prev === nextWidth ? prev : nextWidth));
    }
  }, []);

  const handlePress = useCallback(() => {
    triggerImpact('light');
    onPress(screenshotId);
  }, [onPress, screenshotId]);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handlePress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`הגדל צילום מסך: ${meta.title}`}
    >
      <View style={styles.imageFrame} onLayout={handleFrameLayout}>
        {frameWidth > 0 && (
          <Image
            source={meta.source}
            style={[
              styles.image,
              {
                width: frameWidth,
                height: Math.round(frameWidth / meta.aspectRatio),
              },
            ]}
            resizeMode="stretch"
          />
        )}
        <View style={styles.expandBadge}>
          <Ionicons name="expand-outline" size={13} color={theme.colors.white} />
          <Text style={styles.expandText}>הגדל תמונה</Text>
        </View>
      </View>
      <View style={styles.footer}>
        <View style={styles.iconWrap}>
          <Ionicons name="image-outline" size={14} color={theme.colors.accent} />
        </View>
        <Text style={styles.caption} numberOfLines={2}>
          {meta.caption}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

export default GuideScreenshotPreview;
