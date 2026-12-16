import { useCallback, useRef } from 'react';
import type { ViewMode } from '../components/SefariaReader/ReaderToolbar';
import {
  clampProgress,
  resolveSyncTargetForMode,
  type ModeScrollSnapshot,
  type SyncTarget,
} from '../utils/readerModeSync';

export function useReaderScrollMemory(pageKey: string) {
  const snapshotsRef = useRef<Partial<Record<ViewMode, ModeScrollSnapshot>>>({});
  const lastActiveModeRef = useRef<ViewMode | null>(null);
  const clockRef = useRef(0);
  const pageKeyRef = useRef(pageKey);

  if (pageKeyRef.current !== pageKey) {
    snapshotsRef.current = {};
    lastActiveModeRef.current = null;
    clockRef.current = 0;
    pageKeyRef.current = pageKey;
  }

  const getOffset = useCallback((mode: ViewMode) => snapshotsRef.current[mode]?.offset ?? 0, []);

  const setOffset = useCallback((mode: ViewMode, offset: number, progress?: number) => {
    const existing = snapshotsRef.current[mode];
    clockRef.current += 1;
    snapshotsRef.current[mode] = {
      offset,
      segmentIndex: existing?.segmentIndex ?? null,
      anchorText: existing?.anchorText ?? null,
      progress: progress != null ? clampProgress(progress) : (existing?.progress ?? 0),
      updatedAt: clockRef.current,
    };
    lastActiveModeRef.current = mode;
  }, []);

  const setVisibleAnchor = useCallback(
    (mode: ViewMode, segmentIndex: number | null, anchorText: string | null) => {
      const existing = snapshotsRef.current[mode];
      clockRef.current += 1;
      snapshotsRef.current[mode] = {
        offset: existing?.offset ?? 0,
        segmentIndex,
        anchorText,
        progress: existing?.progress ?? 0,
        updatedAt: clockRef.current,
      };
      lastActiveModeRef.current = mode;
    },
    [],
  );

  const getSyncTarget = useCallback((targetMode: ViewMode): SyncTarget | null => {
    return resolveSyncTargetForMode(
      targetMode,
      snapshotsRef.current,
      lastActiveModeRef.current,
    );
  }, []);

  return { getOffset, setOffset, setVisibleAnchor, getSyncTarget };
}
