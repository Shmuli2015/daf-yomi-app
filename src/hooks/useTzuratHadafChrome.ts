import { useCallback, useEffect, useState } from 'react';
import type { AutoScrollSpeedLevel } from './useAutoScroll';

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

  useEffect(() => {
    setStopPointToastDismissed(false);
  }, [pageKey]);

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
  };
}
