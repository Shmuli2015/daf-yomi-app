import { useEffect, useRef } from 'react';
import {
  findBestMatchingBlockByText,
  findNearestBlockIndexForSegment,
  resolveBlockIndexForProgress,
  type SyncTarget,
} from '../utils/readerModeSync';

interface UseModeSyncScrollParams {
  active: boolean;
  syncTarget: SyncTarget | null;
  blockCount: number;
  segmentIndexByBlock?: ReadonlyArray<number | null>;
  blockTexts?: ReadonlyArray<string | null>;
  scrollToIndex: (index: number, viewOffset?: number, animated?: boolean) => void;
}

export function useModeSyncScroll({
  active,
  syncTarget,
  blockCount,
  segmentIndexByBlock,
  blockTexts,
  scrollToIndex,
}: UseModeSyncScrollParams) {
  const prevActiveRef = useRef(false);
  const pendingTargetRef = useRef<SyncTarget | null>(null);
  const syncTargetRef = useRef(syncTarget);
  syncTargetRef.current = syncTarget;

  useEffect(() => {
    const becameActive = active && !prevActiveRef.current;
    prevActiveRef.current = active;
    if (becameActive) {
      pendingTargetRef.current = syncTargetRef.current;
    } else if (!active) {
      pendingTargetRef.current = null;
    }
  }, [active]);

  useEffect(() => {
    if (!active || blockCount === 0) return;
    const target = pendingTargetRef.current;
    if (!target) return;

    let targetBlockIndex: number | null = null;

    if (target.segmentIndex != null && segmentIndexByBlock) {
      targetBlockIndex = findNearestBlockIndexForSegment(
        segmentIndexByBlock,
        target.segmentIndex,
      );
    }

    if (targetBlockIndex == null && target.anchorText && blockTexts) {
      targetBlockIndex = findBestMatchingBlockByText(
        blockTexts,
        target.anchorText,
        target.progress,
      );
    }

    if (targetBlockIndex == null && target.progress != null) {
      targetBlockIndex = resolveBlockIndexForProgress(blockCount, target.progress);
    }

    if (targetBlockIndex == null || targetBlockIndex <= 0) {
      pendingTargetRef.current = null;
      return;
    }

    const indexToScroll = targetBlockIndex;
    const timer = setTimeout(() => {
      pendingTargetRef.current = null;
      scrollToIndex(indexToScroll, 24, false);
    }, 30);

    return () => clearTimeout(timer);
  }, [active, blockCount, blockTexts, scrollToIndex, segmentIndexByBlock]);
}
