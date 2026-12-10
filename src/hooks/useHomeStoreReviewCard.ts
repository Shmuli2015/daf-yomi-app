import { useCallback, useMemo, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { isPlayProductionTrack } from '../services/playTrack';
import {
  openPlayStoreReviewPage,
  shouldShowHomeReviewCard,
  STORE_REVIEW_CARD_SNOOZE_MS,
} from '../services/storeReview';
import { useAppStore } from '../store/useAppStore';
import { triggerImpact, triggerSelection } from '../utils/haptics';

export function useHomeStoreReviewCard(streakOverride?: number) {
  const cardStatus = useAppStore((s) => s.settings?.store_review_card_status ?? null);
  const snoozedUntil = useAppStore((s) => s.settings?.store_review_card_snoozed_until ?? null);
  const storeStreak = useAppStore((s) => s.streak);
  const totalLearnedDapim = useAppStore(
    (s) => s.progressCache?.totalShasProgress.learnedCount ?? 0,
  );
  const setStoreReviewCardStatus = useAppStore((s) => s.setStoreReviewCardStatus);
  const snoozeStoreReviewCard = useAppStore((s) => s.snoozeStoreReviewCard);

  const [supportFormVisible, setSupportFormVisible] = useState(false);

  const effectiveStreak = Math.max(storeStreak, streakOverride ?? 0);

  const visible = useMemo(() => {
    if (Platform.OS === 'web') return false;
    if (!isPlayProductionTrack()) return false;
    return shouldShowHomeReviewCard({
      cardStatus,
      snoozedUntil,
      totalLearnedDapim,
      streak: effectiveStreak,
    });
  }, [cardStatus, snoozedUntil, totalLearnedDapim, effectiveStreak]);

  const handleRatePress = useCallback(async () => {
    void triggerImpact('light');
    try {
      await openPlayStoreReviewPage();
      setStoreReviewCardStatus('rated');
    } catch {
      Alert.alert(
        'לא ניתן לפתוח את החנות',
        'נסו שוב בעוד רגע, או חפשו מסע דף בגוגל פליי.',
      );
    }
  }, [setStoreReviewCardStatus]);

  const handleSnoozePress = useCallback(() => {
    void triggerSelection();
    const untilIso = new Date(Date.now() + STORE_REVIEW_CARD_SNOOZE_MS).toISOString();
    snoozeStoreReviewCard(untilIso);
  }, [snoozeStoreReviewCard]);

  const handleDismissPress = useCallback(() => {
    void triggerSelection();
    setStoreReviewCardStatus('dismissed');
  }, [setStoreReviewCardStatus]);

  const openSupportForm = useCallback(() => {
    void triggerSelection();
    setSupportFormVisible(true);
  }, []);

  const closeSupportForm = useCallback(() => {
    setSupportFormVisible(false);
  }, []);

  const handleMailOpenFailed = useCallback(() => {
    Alert.alert(
      'אפליקציית הדוא״ל לא נפתחה',
      'אפשר לשלוח את הפנייה ישירות מהטופס.',
    );
  }, []);

  return {
    visible,
    supportFormVisible,
    handleRatePress,
    handleSnoozePress,
    handleDismissPress,
    openSupportForm,
    closeSupportForm,
    handleMailOpenFailed,
  };
}
