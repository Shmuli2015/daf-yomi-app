import { useCallback, useEffect, useRef, useState } from 'react';
import type { AutoScrollSpeedLevel } from './useAutoScroll';
import type { ReaderSegmentActionTarget } from '../utils/readerSegmentShare';

interface UseTzuratHadafChromeParams {
  pageKey: string;
  headerMasechetHe?: string;
  dafNum: number;
  amud: 'a' | 'b';
}

export function useTzuratHadafChrome({
  pageKey,
  headerMasechetHe,
  dafNum,
  amud,
}: UseTzuratHadafChromeParams) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMarkMenu, setShowMarkMenu] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showSupportForm, setShowSupportForm] = useState(false);
  const [supportInitialMessage, setSupportInitialMessage] = useState('');
  const [showQuickJumpModal, setShowQuickJumpModal] = useState(false);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const [autoScrollLevel, setAutoScrollLevel] = useState<AutoScrollSpeedLevel>(3);
  const [autoScrollPaused, setAutoScrollPaused] = useState(false);
  const [stopPointToastDismissed, setStopPointToastDismissed] = useState(false);
  const [searchIncludeCommentaries, setSearchIncludeCommentaries] = useState(true);
  const [preferredCommentaryTab, setPreferredCommentaryTab] = useState<string | null>(null);
  const [activeSegmentAction, setActiveSegmentAction] =
    useState<ReaderSegmentActionTarget | null>(null);
  const [copiedToastVisible, setCopiedToastVisible] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setStopPointToastDismissed(false);
  }, [pageKey]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) {
        clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, []);

  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
  }, []);

  const toggleAutoScroll = useCallback(() => {
    setAutoScrollActive((prev) => !prev);
    setAutoScrollPaused(false);
  }, []);

  const pauseAutoScroll = useCallback(() => {
    setAutoScrollPaused(true);
  }, []);

  const toggleAutoScrollPause = useCallback(() => {
    setAutoScrollPaused((prev) => !prev);
  }, []);

  const closeAutoScroll = useCallback(() => {
    setAutoScrollActive(false);
    setAutoScrollPaused(false);
  }, []);

  const toggleSearchIncludeCommentaries = useCallback(() => {
    setSearchIncludeCommentaries((prev) => !prev);
  }, []);

  const openSegmentActions = useCallback((target: ReaderSegmentActionTarget) => {
    setActiveSegmentAction(target);
  }, []);

  const closeSegmentActions = useCallback(() => {
    setActiveSegmentAction(null);
  }, []);

  const showCopiedToast = useCallback(() => {
    if (copiedTimerRef.current) {
      clearTimeout(copiedTimerRef.current);
    }
    setCopiedToastVisible(true);
    copiedTimerRef.current = setTimeout(() => {
      setCopiedToastVisible(false);
      copiedTimerRef.current = null;
    }, 2200);
  }, []);

  const hideCopiedToast = useCallback(() => {
    if (copiedTimerRef.current) {
      clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = null;
    }
    setCopiedToastVisible(false);
  }, []);

  const openReaderErrorSupport = useCallback(
    (source: string, error: string | null) => {
      const location = `${headerMasechetHe ?? ''} דף ${dafNum} ${amud}`.trim();
      const errorDetails = error?.trim() ? `\nפרטי השגיאה: ${error.trim()}` : '';
      setSupportInitialMessage(
        `נתקלתי בבעיה בטעינת ${source}.\nמיקום: ${location}${errorDetails}`,
      );
      setShowSupportForm(true);
    },
    [amud, dafNum, headerMasechetHe],
  );

  return {
    isFullscreen,
    toggleFullscreen,
    exitFullscreen,
    showMarkMenu,
    setShowMarkMenu,
    showGuideModal,
    setShowGuideModal,
    showSupportForm,
    setShowSupportForm,
    supportInitialMessage,
    openReaderErrorSupport,
    showQuickJumpModal,
    setShowQuickJumpModal,
    autoScrollActive,
    autoScrollLevel,
    setAutoScrollLevel,
    autoScrollPaused,
    toggleAutoScroll,
    pauseAutoScroll,
    toggleAutoScrollPause,
    closeAutoScroll,
    stopPointToastDismissed,
    setStopPointToastDismissed,
    searchIncludeCommentaries,
    toggleSearchIncludeCommentaries,
    preferredCommentaryTab,
    setPreferredCommentaryTab,
    activeSegmentAction,
    openSegmentActions,
    closeSegmentActions,
    copiedToastVisible,
    showCopiedToast,
    hideCopiedToast,
  };
}
