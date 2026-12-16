import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import type { ViewMode } from './ReaderToolbar';
import type { NavDirection } from '../../hooks/useDafReader';

interface ReaderModePaneProps {
  viewMode: ViewMode;
  pageKey?: string;
  navDirection?: NavDirection;
  dragTranslateX?: SharedValue<number>;
  children: React.ReactNode;
}

export default function ReaderModePane({
  viewMode,
  pageKey,
  navDirection,
  dragTranslateX,
  children,
}: ReaderModePaneProps) {
  const skipEnter = useRef(true);
  const prevPageKeyRef = useRef(pageKey);
  const opacity = useSharedValue(1);
  const translateX = useSharedValue(0);

  useEffect(() => {
    if (skipEnter.current) {
      skipEnter.current = false;
      prevPageKeyRef.current = pageKey;
      return;
    }
    const pageChanged = prevPageKeyRef.current !== pageKey;
    prevPageKeyRef.current = pageKey;
    const fromX =
      pageChanged && navDirection === 'next'
        ? -28
        : pageChanged && navDirection === 'prev'
          ? 28
          : 0;
    translateX.value = fromX;
    opacity.value = fromX === 0 ? 0.8 : 1;
    translateX.value = withTiming(0, { duration: 190 });
    opacity.value = withTiming(1, { duration: 160 });
  }, [navDirection, opacity, pageKey, translateX, viewMode]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value + (dragTranslateX ? dragTranslateX.value : 0) }],
  }));

  return (
    <View style={styles.pane}>
      <Animated.View style={[styles.pane, animatedStyle]}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  pane: {
    flex: 1,
  },
});
