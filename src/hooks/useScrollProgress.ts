import { useState, useCallback, useRef, useEffect } from 'react';
import type { NativeSyntheticEvent, NativeScrollEvent, ScrollViewInstance } from 'react-native';
import { useAnimatedRef, type SharedValue } from 'react-native-reanimated';
import { useAutoScroll, type AutoScrollSpeedLevel } from './useAutoScroll';
import { scrollReaderTo, scrollReaderToIndex } from '../utils/readerScroll';

interface UseScrollProgressOptions {
  progressShared?: SharedValue<number>;
  fabThreshold?: number;
  resetKey?: string;
  initialOffset?: number;
  onOffsetChange?: (offset: number) => void;
  autoScrollActive?: boolean;
  autoScrollLevel?: AutoScrollSpeedLevel;
  autoScrollPaused?: boolean;
  onAutoScrollPause?: () => void;
  isActive?: boolean;
}

export function useScrollProgress({
  progressShared,
  fabThreshold = 350,
  resetKey,
  initialOffset = 0,
  onOffsetChange,
  autoScrollActive = false,
  autoScrollLevel = 3,
  autoScrollPaused = false,
  onAutoScrollPause,
  isActive = true,
}: UseScrollProgressOptions = {}) {
  const [showFab, setShowFab] = useState(false);
  const scrollViewRef = useAnimatedRef<ScrollViewInstance>();
  const scrollYRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const maxScrollRef = useRef(0);
  const isScrollingToTopRef = useRef(false);
  const pendingRestoreRef = useRef(false);
  const restoredOffsetRef = useRef(0);
  const progressSharedRef = useRef(progressShared);
  const initialOffsetRef = useRef(initialOffset);
  const onOffsetChangeRef = useRef(onOffsetChange);
  const onAutoScrollPauseRef = useRef(onAutoScrollPause);
  const isActiveRef = useRef(isActive);
  progressSharedRef.current = progressShared;
  initialOffsetRef.current = initialOffset;
  onOffsetChangeRef.current = onOffsetChange;
  onAutoScrollPauseRef.current = onAutoScrollPause;
  isActiveRef.current = isActive;

  useAutoScroll({
    scrollViewRef,
    scrollYRef,
    active: autoScrollActive,
    level: autoScrollLevel,
    isPaused: autoScrollPaused,
    maxScrollRef,
    onReachEnd: onAutoScrollPause,
  });

  const applyOffset = useCallback((offset: number) => {
    scrollReaderTo(scrollViewRef.current, offset, false);
  }, [scrollViewRef]);

  useEffect(() => {
    const offset = Math.max(0, initialOffsetRef.current);
    restoredOffsetRef.current = offset;
    pendingRestoreRef.current = offset > 1;
    scrollYRef.current = offset;
    lastScrollYRef.current = offset;
    isScrollingToTopRef.current = false;
    applyOffset(offset);
    setShowFab(false);
    if (isActiveRef.current && progressSharedRef.current && offset <= 1) {
      progressSharedRef.current.value = 0;
    }
  }, [resetKey, applyOffset]);

  useEffect(() => {
    if (!isActive) return;
    const scrollY = scrollYRef.current;
    if (scrollY > 1) {
      applyOffset(scrollY);
    }
    if (!progressSharedRef.current) return;
    const maxScroll = maxScrollRef.current;
    if (maxScroll > 0) {
      progressSharedRef.current.value = Math.min(1, Math.max(0, scrollY / maxScroll));
      return;
    }
    if (scrollY <= 1) {
      progressSharedRef.current.value = 0;
    }
  }, [applyOffset, isActive]);

  const handleContentSizeChange = useCallback((_width: number, height: number) => {
    if (!pendingRestoreRef.current) return;
    const offset = restoredOffsetRef.current;
    if (offset > 0 && height > offset) {
      applyOffset(offset);
    }
  }, [applyOffset]);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!isActiveRef.current) return;
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      const scrollY = contentOffset.y;
      if (pendingRestoreRef.current && scrollY < 1 && restoredOffsetRef.current > 1) {
        return;
      }
      pendingRestoreRef.current = false;
      onOffsetChangeRef.current?.(scrollY);
      const deltaY = scrollY - lastScrollYRef.current;
      scrollYRef.current = scrollY;
      lastScrollYRef.current = scrollY;
      const maxScroll = contentSize.height - layoutMeasurement.height;

      maxScrollRef.current = maxScroll;

      if (isActiveRef.current && progressSharedRef.current) {
        if (maxScroll > 0) {
          progressSharedRef.current.value = Math.min(1, Math.max(0, scrollY / maxScroll));
        } else {
          progressSharedRef.current.value = 0;
        }
      }

      if (scrollY <= fabThreshold) {
        isScrollingToTopRef.current = false;
        setShowFab(false);
      } else if (isScrollingToTopRef.current) {
        setShowFab(false);
      } else if (deltaY > 6) {
        setShowFab(false);
      } else if (deltaY < -6) {
        setShowFab(true);
      }
    },
    [fabThreshold],
  );

  const handleScrollBeginDrag = useCallback(() => {
    if (autoScrollActive && !autoScrollPaused) {
      onAutoScrollPauseRef.current?.();
    }
  }, [autoScrollActive, autoScrollPaused]);

  const scrollToTop = useCallback(() => {
    isScrollingToTopRef.current = true;
    setShowFab(false);
    scrollReaderTo(scrollViewRef.current, 0, true);
  }, [scrollViewRef]);

  const scrollToY = useCallback((y: number, animated = true) => {
    scrollReaderTo(scrollViewRef.current, Math.max(0, y), animated);
  }, [scrollViewRef]);

  const scrollToIndex = useCallback((index: number, viewOffset = 24, animated = true) => {
    scrollReaderToIndex(scrollViewRef.current, index, viewOffset, animated);
  }, [scrollViewRef]);

  return {
    scrollViewRef,
    scrollYRef,
    showFab,
    handleScroll,
    handleScrollBeginDrag,
    handleContentSizeChange,
    scrollToTop,
    scrollToY,
    scrollToIndex,
  };
}
