import type { StoreReviewCardStatus } from '../db/types';

export type StoreReviewReason = 'siyum' | 'streak7' | 'learned5';

export const STORE_REVIEW_COOLDOWN_MS = 90 * 24 * 60 * 60 * 1000;
export const STORE_REVIEW_STREAK_THRESHOLD = 7;
export const STORE_REVIEW_LEARNED_THRESHOLD = 5;
export const STORE_REVIEW_CARD_LEARNED_THRESHOLD = 10;
export const STORE_REVIEW_CARD_SNOOZE_MS = 30 * 24 * 60 * 60 * 1000;

export function shouldRequestStoreReview(
  reason: StoreReviewReason,
  options: {
    lastPromptAt: string | null;
    streak7Prompted: boolean;
    learned5Prompted?: boolean;
    cardStatus?: StoreReviewCardStatus | null;
    now?: number;
  },
): boolean {
  if (options.cardStatus === 'rated') {
    return false;
  }
  const now = options.now ?? Date.now();
  if (options.lastPromptAt) {
    const last = Date.parse(options.lastPromptAt);
    if (Number.isFinite(last) && now - last < STORE_REVIEW_COOLDOWN_MS) {
      return false;
    }
  }
  if (reason === 'streak7' && options.streak7Prompted) {
    return false;
  }
  if (reason === 'learned5' && options.learned5Prompted) {
    return false;
  }
  return true;
}

export function shouldShowHomeReviewCard(options: {
  cardStatus: StoreReviewCardStatus | null;
  snoozedUntil: string | null;
  totalLearnedDapim: number;
  streak: number;
  now?: number;
}): boolean {
  if (options.cardStatus === 'rated' || options.cardStatus === 'dismissed') {
    return false;
  }
  const now = options.now ?? Date.now();
  if (options.snoozedUntil) {
    const snoozedTs = Date.parse(options.snoozedUntil);
    if (Number.isFinite(snoozedTs) && now < snoozedTs) {
      return false;
    }
  }
  return (
    options.totalLearnedDapim >= STORE_REVIEW_CARD_LEARNED_THRESHOLD ||
    options.streak >= STORE_REVIEW_STREAK_THRESHOLD
  );
}
