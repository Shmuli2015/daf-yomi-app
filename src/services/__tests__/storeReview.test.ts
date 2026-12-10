import {
  shouldRequestStoreReview,
  shouldShowHomeReviewCard,
  STORE_REVIEW_CARD_LEARNED_THRESHOLD,
  STORE_REVIEW_CARD_SNOOZE_MS,
  STORE_REVIEW_COOLDOWN_MS,
  STORE_REVIEW_STREAK_THRESHOLD,
} from '../storeReviewPolicy';

describe('shouldRequestStoreReview', () => {
  const now = Date.parse('2026-09-24T10:00:00.000Z');

  it('allows the first prompt', () => {
    expect(
      shouldRequestStoreReview('siyum', {
        lastPromptAt: null,
        streak7Prompted: false,
        now,
      }),
    ).toBe(true);
  });

  it('blocks during the cooldown window', () => {
    expect(
      shouldRequestStoreReview('siyum', {
        lastPromptAt: new Date(now - STORE_REVIEW_COOLDOWN_MS + 1000).toISOString(),
        streak7Prompted: false,
        now,
      }),
    ).toBe(false);
  });

  it('allows again after the cooldown', () => {
    expect(
      shouldRequestStoreReview('siyum', {
        lastPromptAt: new Date(now - STORE_REVIEW_COOLDOWN_MS - 1000).toISOString(),
        streak7Prompted: false,
        now,
      }),
    ).toBe(true);
  });

  it('asks for streak7 only once', () => {
    expect(
      shouldRequestStoreReview('streak7', {
        lastPromptAt: null,
        streak7Prompted: true,
        now,
      }),
    ).toBe(false);
  });

  it('asks for learned5 only once', () => {
    expect(
      shouldRequestStoreReview('learned5', {
        lastPromptAt: null,
        streak7Prompted: false,
        learned5Prompted: false,
        now,
      }),
    ).toBe(true);

    expect(
      shouldRequestStoreReview('learned5', {
        lastPromptAt: null,
        streak7Prompted: false,
        learned5Prompted: true,
        now,
      }),
    ).toBe(false);
  });

  it('blocks native prompts once the user rated from the home card', () => {
    expect(
      shouldRequestStoreReview('siyum', {
        lastPromptAt: null,
        streak7Prompted: false,
        learned5Prompted: false,
        cardStatus: 'rated',
        now,
      }),
    ).toBe(false);
  });

  it('still allows siyum after streak7 was prompted if cooldown passed', () => {
    expect(
      shouldRequestStoreReview('siyum', {
        lastPromptAt: new Date(now - STORE_REVIEW_COOLDOWN_MS - 1000).toISOString(),
        streak7Prompted: true,
        now,
      }),
    ).toBe(true);
  });
});

describe('shouldShowHomeReviewCard', () => {
  const now = Date.parse('2026-09-24T10:00:00.000Z');

  it('hides card when below both learned and streak thresholds', () => {
    expect(
      shouldShowHomeReviewCard({
        cardStatus: null,
        snoozedUntil: null,
        totalLearnedDapim: STORE_REVIEW_CARD_LEARNED_THRESHOLD - 1,
        streak: STORE_REVIEW_STREAK_THRESHOLD - 1,
        now,
      }),
    ).toBe(false);
  });

  it('shows card once learned threshold is reached', () => {
    expect(
      shouldShowHomeReviewCard({
        cardStatus: null,
        snoozedUntil: null,
        totalLearnedDapim: STORE_REVIEW_CARD_LEARNED_THRESHOLD,
        streak: 0,
        now,
      }),
    ).toBe(true);
  });

  it('shows card once streak threshold is reached', () => {
    expect(
      shouldShowHomeReviewCard({
        cardStatus: null,
        snoozedUntil: null,
        totalLearnedDapim: 0,
        streak: STORE_REVIEW_STREAK_THRESHOLD,
        now,
      }),
    ).toBe(true);
  });

  it('hides card permanently when rated or dismissed', () => {
    expect(
      shouldShowHomeReviewCard({
        cardStatus: 'rated',
        snoozedUntil: null,
        totalLearnedDapim: 50,
        streak: 14,
        now,
      }),
    ).toBe(false);

    expect(
      shouldShowHomeReviewCard({
        cardStatus: 'dismissed',
        snoozedUntil: null,
        totalLearnedDapim: 50,
        streak: 14,
        now,
      }),
    ).toBe(false);
  });

  it('respects snooze window and reappears after snooze expires', () => {
    expect(
      shouldShowHomeReviewCard({
        cardStatus: null,
        snoozedUntil: new Date(now + STORE_REVIEW_CARD_SNOOZE_MS).toISOString(),
        totalLearnedDapim: 20,
        streak: 10,
        now,
      }),
    ).toBe(false);

    expect(
      shouldShowHomeReviewCard({
        cardStatus: null,
        snoozedUntil: new Date(now - 1000).toISOString(),
        totalLearnedDapim: 20,
        streak: 10,
        now,
      }),
    ).toBe(true);
  });
});
