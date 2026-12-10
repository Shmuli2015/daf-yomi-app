import * as StoreReview from 'expo-store-review';
import { Linking, Platform } from 'react-native';
import {
  getSettings,
  markStoreReviewPrompted,
} from '../db/database';
import { PLAY_STORE_APP_URL } from '../utils/shareDownloadLink';
import { isPlayProductionTrack } from './playTrack';
import {
  shouldRequestStoreReview,
  STORE_REVIEW_LEARNED_THRESHOLD,
  STORE_REVIEW_STREAK_THRESHOLD,
  type StoreReviewReason,
} from './storeReviewPolicy';

export {
  shouldRequestStoreReview,
  shouldShowHomeReviewCard,
  STORE_REVIEW_CARD_LEARNED_THRESHOLD,
  STORE_REVIEW_CARD_SNOOZE_MS,
  STORE_REVIEW_COOLDOWN_MS,
  STORE_REVIEW_LEARNED_THRESHOLD,
  STORE_REVIEW_STREAK_THRESHOLD,
  type StoreReviewReason,
} from './storeReviewPolicy';

export const PLAY_STORE_MARKET_URL = 'market://details?id=com.masadaf.app';

export async function openPlayStoreReviewPage(): Promise<void> {
  if (Platform.OS === 'android') {
    try {
      const canOpenMarket = await Linking.canOpenURL(PLAY_STORE_MARKET_URL);
      if (canOpenMarket) {
        await Linking.openURL(PLAY_STORE_MARKET_URL);
        return;
      }
    } catch {
    }
  }
  await Linking.openURL(PLAY_STORE_APP_URL);
}

export async function maybeRequestStoreReview(reason: StoreReviewReason): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (!isPlayProductionTrack()) return false;

  try {
    const settings = getSettings();
    if (
      !shouldRequestStoreReview(reason, {
        lastPromptAt: settings.last_store_review_prompt_at,
        streak7Prompted: settings.store_review_streak7_prompted === 1,
        learned5Prompted: settings.store_review_learned5_prompted === 1,
        cardStatus: settings.store_review_card_status ?? null,
      })
    ) {
      return false;
    }

    const available = await StoreReview.isAvailableAsync();
    if (!available) return false;

    await StoreReview.requestReview();
    markStoreReviewPrompted(reason);
    return true;
  } catch {
    return false;
  }
}

export function maybeRequestStoreReviewForStreak(streak: number): void {
  if (streak < STORE_REVIEW_STREAK_THRESHOLD) return;
  void maybeRequestStoreReview('streak7');
}

export function maybeRequestStoreReviewForProgress(
  streak: number,
  totalLearned: number,
): void {
  void (async () => {
    if (streak >= STORE_REVIEW_STREAK_THRESHOLD) {
      const prompted = await maybeRequestStoreReview('streak7');
      if (prompted) return;
    }
    if (totalLearned >= STORE_REVIEW_LEARNED_THRESHOLD) {
      await maybeRequestStoreReview('learned5');
    }
  })();
}
