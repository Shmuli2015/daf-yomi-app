import { useCallback, useEffect, useRef, type MutableRefObject } from 'react';
import { AppState, type ScrollViewInstance } from 'react-native';
import { clearReaderPosition, getReaderPosition, saveReaderPosition } from '../db/database';
import { captureException } from '../services/sentry';
import { RESTORE_TOP_PADDING_PX, findTopAnchorIndex } from '../utils/readerPositionAnchors';
import { scrollReaderTo } from '../utils/readerScroll';

interface UseReaderPositionOptions {
  positionKey?: string;
  scrollViewRef: { current: Pick<ScrollViewInstance, 'scrollTo'> | null };
  scrollYRef: MutableRefObject<number>;
  skipRestore?: boolean;
  scrollToIndex?: (index: number) => void;
  itemCount?: number;
}

export function useReaderPosition({
  positionKey,
  scrollViewRef,
  scrollYRef,
  skipRestore = false,
  scrollToIndex,
  itemCount,
}: UseReaderPositionOptions) {
  const anchorsRef = useRef(new Map<number, number>());
  const visibleIndexRef = useRef<number | null>(null);
  const pendingRestoreRef = useRef<number | null>(null);
  const positionKeyRef = useRef(positionKey);
  const skipRestoreRef = useRef(skipRestore);
  const scrollToIndexRef = useRef(scrollToIndex);
  const itemCountRef = useRef(itemCount);

  skipRestoreRef.current = skipRestore;
  scrollToIndexRef.current = scrollToIndex;
  itemCountRef.current = itemCount;

  const persist = useCallback(
    (key: string | undefined) => {
      if (!key) return;
      try {
        if (visibleIndexRef.current != null) {
          if (visibleIndexRef.current <= 0) {
            clearReaderPosition(key);
          } else {
            saveReaderPosition(key, visibleIndexRef.current);
          }
          return;
        }
        if (anchorsRef.current.size === 0) return;
        const topIndex = findTopAnchorIndex(anchorsRef.current, scrollYRef.current);
        if (topIndex === null) {
          clearReaderPosition(key);
        } else {
          saveReaderPosition(key, topIndex);
        }
      } catch (error) {
        captureException(error);
      }
    },
    [scrollYRef],
  );

  useEffect(() => {
    positionKeyRef.current = positionKey;
    anchorsRef.current = new Map();
    visibleIndexRef.current = null;
    pendingRestoreRef.current = null;
    let restoreTimer: ReturnType<typeof setTimeout> | null = null;
    if (positionKey && !skipRestoreRef.current) {
      try {
        const saved = getReaderPosition(positionKey);
        pendingRestoreRef.current = saved;
        if (saved != null && saved > 0 && scrollToIndexRef.current) {
          const count = itemCountRef.current;
          if (count != null && count > 0) {
            if (saved >= count) {
              clearReaderPosition(positionKey);
              pendingRestoreRef.current = null;
            } else {
              restoreTimer = setTimeout(() => {
                if (pendingRestoreRef.current !== saved) {
                  return;
                }
                try {
                  const currentCount = itemCountRef.current;
                  if (currentCount != null && currentCount > 0 && saved >= currentCount) {
                    clearReaderPosition(positionKey);
                    return;
                  }
                  scrollToIndexRef.current?.(saved);
                } catch (error) {
                  captureException(error);
                } finally {
                  pendingRestoreRef.current = null;
                }
              }, 0);
            }
          }
        }
      } catch (error) {
        captureException(error);
      }
    }
    return () => {
      if (restoreTimer) {
        clearTimeout(restoreTimer);
      }
      persist(positionKey);
    };
  }, [positionKey, persist]);

  useEffect(() => {
    if (itemCount == null || itemCount <= 0) {
      return;
    }
    const target = pendingRestoreRef.current;
    if (target == null || target <= 0) {
      return;
    }
    if (target >= itemCount) {
      if (positionKeyRef.current) {
        clearReaderPosition(positionKeyRef.current);
      }
      pendingRestoreRef.current = null;
      return;
    }
    const timer = setTimeout(() => {
      if (pendingRestoreRef.current !== target) {
        return;
      }
      try {
        const count = itemCountRef.current;
        if (count != null && count > 0 && target >= count) {
          if (positionKeyRef.current) {
            clearReaderPosition(positionKeyRef.current);
          }
          return;
        }
        scrollToIndexRef.current?.(target);
      } catch (error) {
        captureException(error);
      } finally {
        pendingRestoreRef.current = null;
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [itemCount]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        persist(positionKeyRef.current);
      }
    });
    return () => subscription.remove();
  }, [persist]);

  const registerAnchor = useCallback(
    (index: number, y: number) => {
      anchorsRef.current.set(index, y);
      if (pendingRestoreRef.current === index) {
        pendingRestoreRef.current = null;
        scrollReaderTo(
          scrollViewRef.current,
          Math.max(0, y - RESTORE_TOP_PADDING_PX),
          false,
        );
      }
    },
    [scrollViewRef],
  );

  const reportVisibleIndex = useCallback((index: number) => {
    visibleIndexRef.current = index;
  }, []);

  const clearSavedPosition = useCallback(() => {
    pendingRestoreRef.current = null;
    const key = positionKeyRef.current;
    if (!key) return;
    try {
      clearReaderPosition(key);
    } catch (error) {
      captureException(error);
    }
  }, []);

  return { registerAnchor, clearSavedPosition, reportVisibleIndex };
}
