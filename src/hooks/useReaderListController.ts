import { useCallback, useEffect, useRef } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { useScrollProgress } from './useScrollProgress';
import { useReaderPosition } from './useReaderPosition';
import { useModeSyncScroll } from './useModeSyncScroll';
import type { AutoScrollSpeedLevel } from './useAutoScroll';
import { scrollReaderTo } from '../utils/readerScroll';
import type { SyncTarget } from '../utils/readerModeSync';

export interface UseReaderListControllerOptions {
  resetKey: string;
  positionKey?: string;
  blockCount: number;
  segmentIndexByBlock: ReadonlyArray<number | null>;
  blockTexts: ReadonlyArray<string | null>;
  initialScrollOffset: number;
  scrollProgress?: SharedValue<number>;
  onScrollOffset?: (offset: number, progress?: number) => void;
  onVisibleAnchorChange?: (segmentIndex: number | null, anchorText: string | null) => void;
  syncTarget: SyncTarget | null;
  autoScrollActive?: boolean;
  autoScrollLevel?: AutoScrollSpeedLevel;
  autoScrollPaused?: boolean;
  onAutoScrollPause?: () => void;
  active: boolean;
}

export function useReaderListController({
  resetKey,
  positionKey,
  blockCount,
  segmentIndexByBlock,
  blockTexts,
  initialScrollOffset,
  scrollProgress,
  onScrollOffset,
  onVisibleAnchorChange,
  syncTarget,
  autoScrollActive,
  autoScrollLevel,
  autoScrollPaused,
  onAutoScrollPause,
  active,
}: UseReaderListControllerOptions) {
  const {
    scrollViewRef,
    scrollYRef,
    showFab,
    handleScroll,
    handleScrollBeginDrag,
    handleContentSizeChange,
    scrollToTop,
    scrollToIndex,
  } = useScrollProgress({
    progressShared: scrollProgress,
    resetKey,
    initialOffset: initialScrollOffset,
    onOffsetChange: onScrollOffset,
    autoScrollActive,
    autoScrollLevel,
    autoScrollPaused,
    onAutoScrollPause,
    isActive: active,
  });

  const { clearSavedPosition, reportVisibleIndex } = useReaderPosition({
    positionKey,
    scrollViewRef,
    scrollYRef,
    skipRestore: initialScrollOffset > 1 || Boolean(syncTarget),
    scrollToIndex,
    itemCount: blockCount,
  });

  const handleScrollToTop = useCallback(() => {
    clearSavedPosition();
    scrollToTop();
  }, [clearSavedPosition, scrollToTop]);

  useModeSyncScroll({
    active,
    syncTarget,
    blockCount,
    segmentIndexByBlock,
    blockTexts,
    scrollToIndex,
  });

  const reportVisibleIndexRef = useRef(reportVisibleIndex);
  reportVisibleIndexRef.current = reportVisibleIndex;
  const onVisibleAnchorChangeRef = useRef(onVisibleAnchorChange);
  onVisibleAnchorChangeRef.current = onVisibleAnchorChange;
  const segmentIndexByBlockRef = useRef(segmentIndexByBlock);
  segmentIndexByBlockRef.current = segmentIndexByBlock;
  const blockTextsRef = useRef(blockTexts);
  blockTextsRef.current = blockTexts;
  const activeRef = useRef(active);
  activeRef.current = active;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 35 }).current;
  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ index?: number | null; isViewable: boolean }> }) => {
      const top = viewableItems.find((item) => item.isViewable && typeof item.index === 'number');
      if (top && typeof top.index === 'number') {
        reportVisibleIndexRef.current(top.index);
        if (activeRef.current) {
          const segIdx = segmentIndexByBlockRef.current[top.index] ?? null;
          const anchorText = blockTextsRef.current[top.index] ?? null;
          if (segIdx != null || anchorText) {
            onVisibleAnchorChangeRef.current?.(segIdx, anchorText);
          }
        }
      }
    },
  ).current;

  const scrollRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (scrollRetryTimerRef.current) {
        clearTimeout(scrollRetryTimerRef.current);
        scrollRetryTimerRef.current = null;
      }
    };
  }, []);

  const handleScrollToIndexFailed = useCallback(
    (info: { index: number; averageItemLength: number }) => {
      scrollReaderTo(scrollViewRef.current, info.averageItemLength * info.index, false);
      if (scrollRetryTimerRef.current) {
        clearTimeout(scrollRetryTimerRef.current);
      }
      scrollRetryTimerRef.current = setTimeout(() => {
        scrollRetryTimerRef.current = null;
        scrollToIndex(info.index, 24, false);
      }, 60);
    },
    [scrollToIndex, scrollViewRef],
  );

  return {
    scrollViewRef,
    scrollYRef,
    showFab,
    handleScroll,
    handleScrollBeginDrag,
    handleContentSizeChange,
    scrollToIndex,
    handleScrollToTop,
    viewabilityConfig,
    onViewableItemsChanged,
    handleScrollToIndexFailed,
  };
}
