import { useEffect, useState, useCallback } from 'react';
import { initDB } from '../db/database';
import { captureException } from '../services/sentry';
import { useAppStore } from '../store/useAppStore';
import { cleanupAllApkDownloads } from '../services/apkInstall';
import {
  deleteLegacyTzuratHadafCache,
  pruneStorageCacheIfNeeded,
} from '../services/storageManager';
import { scheduleIdleSequence } from '../utils/scheduleIdleTask';

const MIN_SPLASH_MS = 300;
const SPLASH_HARD_MAX_MS = 6000;

export function useAppInitialization() {
  const [isReady, setIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [initError, setInitError] = useState(false);
  const [progressLoadFailed, setProgressLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const loadInitialData = useAppStore(state => state.loadInitialData);
  const loadProgressData = useAppStore(state => state.loadProgressData);

  const loadProgressSafely = useCallback(() => {
    try {
      loadProgressData();
      setProgressLoadFailed(false);
      return true;
    } catch (error) {
      captureException(error);
      setProgressLoadFailed(true);
      return false;
    }
  }, [loadProgressData]);

  useEffect(() => {
    const startTime = Date.now();
    let initialized = false;
    try {
      initDB();
      loadInitialData();
      initialized = true;
      setInitError(false);
    } catch (error) {
      captureException(error);
      setInitError(true);
    }
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, MIN_SPLASH_MS - elapsed);
    const readyTimer = setTimeout(() => setIsReady(true), remaining);
    const maxTimer = setTimeout(() => setIsReady(true), SPLASH_HARD_MAX_MS);

    const deferred = initialized
      ? scheduleIdleSequence([
          () => {
            loadProgressSafely();
          },
          () => {
            void cleanupAllApkDownloads();
          },
          () => {
            void deleteLegacyTzuratHadafCache();
          },
          () => {
            const state = useAppStore.getState();
            const protectedPrefixes = [
              state.todayMasechetEn,
              state.settings?.active_personal_masechet ?? '',
            ].filter(Boolean);
            void pruneStorageCacheIfNeeded({ protectedPrefixes });
          },
        ])
      : null;

    return () => {
      clearTimeout(readyTimer);
      clearTimeout(maxTimer);
      deferred?.cancel();
    };
  }, [attempt, loadInitialData, loadProgressSafely]);

  const onSplashFinish = useCallback(() => {
    setShowSplash(false);
    if (initError) {
      return;
    }
    useAppStore.getState().setAppReady(true);
    loadProgressSafely();
  }, [initError, loadProgressSafely]);

  const retryInitialization = useCallback(() => {
    setShowSplash(true);
    setIsReady(false);
    setInitError(false);
    setProgressLoadFailed(false);
    useAppStore.getState().setAppReady(false);
    setAttempt(current => current + 1);
  }, []);

  const retryProgressLoad = useCallback(() => {
    loadProgressSafely();
  }, [loadProgressSafely]);

  return {
    isReady,
    showSplash,
    initError,
    progressLoadFailed,
    onSplashFinish,
    retryInitialization,
    retryProgressLoad,
  };
}
