import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { triggerImpact, triggerSuccess } from '../utils/haptics';
import { DafYomiQuote, formatQuote } from '../utils/quotes';
import type { ShareProgressData } from '../utils/shareProgressImage';

const COPIED_FEEDBACK_MS = 2000;
const TEXT_SHARE_SIGNATURE = 'נשלח מתוך מסע דף - אפליקציית הדף היומי';

function normalizeQuoteAuthor(value: string): string {
  return value.trim().replace(/^ה(?=[\u05D0-\u05EA])/, '');
}

export function getQuoteSourceLabel(quote: DafYomiQuote): string | null {
  if (quote.author && quote.source) {
    const normalizedAuthor = normalizeQuoteAuthor(quote.author);
    const normalizedSource = normalizeQuoteAuthor(quote.source);
    if (normalizedAuthor.length > 0 && normalizedSource.startsWith(normalizedAuthor)) {
      return quote.source;
    }
    return `${quote.author} · ${quote.source}`;
  }
  return quote.source || quote.author || null;
}

export function useQuoteActions(quote: DafYomiQuote) {
  const [copied, setCopied] = useState(false);
  const [imageShareVisible, setImageShareVisible] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    },
    [],
  );

  const sourceLabel = useMemo(() => getQuoteSourceLabel(quote), [quote]);

  const imageShareData = useMemo<ShareProgressData>(
    () => ({
      variant: 'quote',
      text: quote.text,
      sourceLabel: sourceLabel ?? undefined,
    }),
    [quote.text, sourceLabel],
  );

  const handleCopy = useCallback(async () => {
    try {
      await Clipboard.setStringAsync(formatQuote(quote));
    } catch {
      return;
    }
    void triggerSuccess();
    setCopied(true);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
  }, [quote]);

  const openImageShare = useCallback(() => {
    void triggerImpact('light');
    setImageShareVisible(true);
  }, []);

  const closeImageShare = useCallback(() => {
    setImageShareVisible(false);
  }, []);

  const shareAsText = useCallback(async () => {
    setImageShareVisible(false);
    try {
      await Share.share({ message: `${formatQuote(quote)}\n\n${TEXT_SHARE_SIGNATURE}` });
    } catch {
      return;
    }
  }, [quote]);

  return {
    copied,
    sourceLabel,
    imageShareData,
    imageShareVisible,
    handleCopy,
    openImageShare,
    closeImageShare,
    shareAsText,
  };
}
