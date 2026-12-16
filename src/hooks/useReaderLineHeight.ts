import { useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import {
  normalizeReaderLineHeight,
  type ReaderLineHeight,
} from '../utils/readerLineHeight';

export function useReaderLineHeight() {
  const stored = useAppStore((state) => state.settings?.reader_line_height);
  const lineHeight = normalizeReaderLineHeight(stored);

  const setLineHeight = useCallback((next: ReaderLineHeight) => {
    useAppStore.getState().updateReaderLineHeight(next);
  }, []);

  return { lineHeight, setLineHeight };
}
