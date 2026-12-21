import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import Constants from 'expo-constants';
import { useAppStore } from '../store/useAppStore';
import { getSettings, touchLastUpdateCheckAt, setDismissedUpdateVersion } from '../db/database';
import {
  compareSemver,
  isUpdateCheckConfigured,
  resolveUpdateOfferIfAny,
  type LatestReleaseOffer,
} from '../services/appUpdate';

const AUTO_CHECK_MIN_GAP_MS = 5000;

function shouldSkipDueToDismissed(remote: string, dismissed: string | null | undefined): boolean {
  if (!dismissed) return false;
  return compareSemver(remote, dismissed) <= 0;
}

export type UpdateCheckRunResult = 'opened' | 'none' | 'dismissed';

export function useAppUpdateCheck(options?: { pauseAutoCheck?: boolean }) {
  const isAppReady = useAppStore(s => s.isAppReady);
  const refreshSettings = useAppStore(s => s.refreshSettings);
  const pauseAutoCheck = options?.pauseAutoCheck ?? false;

  const [visible, setVisible] = useState(false);
  const [offer, setOffer] = useState<LatestReleaseOffer | null>(null);
  const lastAutoRunAtRef = useRef(0);

  const installedVersion = Constants.expoConfig?.version ?? '0.0.0';

  const closeModal = useCallback(() => {
    setVisible(false);
    setOffer(null);
  }, []);

  const onDismissLater = useCallback(() => {
    if (offer?.latestVersion) {
      setDismissedUpdateVersion(offer.latestVersion);
      refreshSettings();
    }
    closeModal();
  }, [offer, refreshSettings, closeModal]);

  const checkingRef = useRef(false);

  const runRemoteCheck = useCallback(
    async (force: boolean): Promise<UpdateCheckRunResult> => {
      if (!isUpdateCheckConfigured() || checkingRef.current) return 'none';

      const row = getSettings();

      if (!force && (row.update_auto_prompt_enabled ?? 1) !== 1) {
        return 'none';
      }

      checkingRef.current = true;
      try {
        const next = await resolveUpdateOfferIfAny(installedVersion);
        touchLastUpdateCheckAt();
        refreshSettings();
        if (!next) return 'none';

        if (!force && shouldSkipDueToDismissed(next.latestVersion, row.dismissed_update_version)) {
          return 'dismissed';
        }

        setOffer(next);
        setVisible(true);
        return 'opened';
      } finally {
        checkingRef.current = false;
      }
    },
    [installedVersion, refreshSettings],
  );

  const kickAutoRemoteCheck = useCallback(() => {
    if (!isAppReady || pauseAutoCheck || !isUpdateCheckConfigured()) return;
    if ((getSettings().update_auto_prompt_enabled ?? 1) !== 1) return;
    const now = Date.now();
    if (now - lastAutoRunAtRef.current < AUTO_CHECK_MIN_GAP_MS) return;
    lastAutoRunAtRef.current = now;
    void runRemoteCheck(false);
  }, [isAppReady, pauseAutoCheck, runRemoteCheck]);

  useEffect(() => {
    if (!isAppReady || pauseAutoCheck) return;
    kickAutoRemoteCheck();
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (next === 'active') kickAutoRemoteCheck();
    });
    return () => sub.remove();
  }, [isAppReady, pauseAutoCheck, kickAutoRemoteCheck]);

  const checkManualAsync = useCallback(() => runRemoteCheck(true), [runRemoteCheck]);

  return {
    visible,
    offer,
    installedVersion,
    onDismissLater,
    checkManualAsync,
    closeModal,
  };
}
