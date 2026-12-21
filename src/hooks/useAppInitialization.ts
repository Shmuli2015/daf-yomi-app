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
  const loadInitialData = useAppStore(state => state.loadInitialData);
  const loadProgressData = useAppStore(state => state.loadProgressData);

  useEffect(() => {
    const startTime = Date.now();
    try {
      initDB();
      loadInitialData();
    } catch (e) {
      console.warn('DB init error:', e);
    }
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, MIN_SPLASH_MS - elapsed);
    const readyTimer = setTimeout(() => setIsReady(true), remaining);
    const maxTimer = setTimeout(() => setIsReady(true), SPLASH_HARD_MAX_MS);

    const deferred = scheduleIdleSequence([
      () => {
        try {
          loadProgressData();
        } catch (e) {
          console.warn('Progress load error:', e);
        }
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
    ]);

    return () => {
      clearTimeout(readyTimer);
      clearTimeout(maxTimer);
      deferred.cancel();
    };
  }, [loadInitialData, loadProgressData]);

  const onSplashFinish = useCallback(() => {
    setShowSplash(false);
    useAppStore.getState().setAppReady(true);
    try {
      useAppStore.getState().loadProgressData();
    } catch (error) {
      captureException(error);
    }
  }, []);

  return {
    isReady,
    showSplash,
    onSplashFinish,
  };
}
