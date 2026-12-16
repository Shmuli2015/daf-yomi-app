export type SwipeDirection = 'next' | 'prev';

export interface SwipeEligibility {
  enabled: boolean;
  canSwipeNext: boolean;
  canSwipePrev: boolean;
}

export const SWIPE_CAPTURE_DX = 14;
export const SWIPE_CAPTURE_RATIO = 1.35;
export const SWIPE_COMMIT_DX = 48;
export const SWIPE_FLICK_MIN_DX = 24;
export const SWIPE_FLICK_MIN_VX = 0.35;
export const SWIPE_MAX_DRAG_OFFSET = 72;
export const SWIPE_DRAG_DAMPING = 0.45;

export function canSwipeInDirection(
  dx: number,
  eligibility: SwipeEligibility,
): boolean {
  if (!eligibility.enabled) return false;
  if (dx > 0) return eligibility.canSwipeNext;
  if (dx < 0) return eligibility.canSwipePrev;
  return false;
}

export function shouldCaptureHorizontalSwipe(
  dx: number,
  dy: number,
  eligibility: SwipeEligibility,
): boolean {
  if (!canSwipeInDirection(dx, eligibility)) return false;
  return Math.abs(dx) > SWIPE_CAPTURE_DX && Math.abs(dx) > Math.abs(dy) * SWIPE_CAPTURE_RATIO;
}

export function computeSwipeDragOffset(
  dx: number,
  eligibility: SwipeEligibility,
): number {
  if (!eligibility.enabled || dx === 0) return 0;
  const allowed = canSwipeInDirection(dx, eligibility);
  const damping = allowed ? SWIPE_DRAG_DAMPING : SWIPE_DRAG_DAMPING * 0.25;
  const maxOffset = allowed ? SWIPE_MAX_DRAG_OFFSET : SWIPE_MAX_DRAG_OFFSET * 0.25;
  const raw = Math.abs(dx) * damping;
  return Math.sign(dx) * Math.min(raw, maxOffset);
}

export function resolveSwipeCommit(
  dx: number,
  dy: number,
  vx: number,
  eligibility: SwipeEligibility,
): SwipeDirection | null {
  if (!canSwipeInDirection(dx, eligibility)) return null;
  if (dx * vx < 0 && Math.abs(vx) > 0.15) return null;

  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  const absVx = Math.abs(vx);

  const isDistanceCommit = absDx >= SWIPE_COMMIT_DX && absDx > absDy * 1.1;
  const isVelocityCommit =
    absDx >= SWIPE_FLICK_MIN_DX && absVx >= SWIPE_FLICK_MIN_VX && absDx > absDy * 1.1;

  if (!isDistanceCommit && !isVelocityCommit) return null;
  return dx > 0 ? 'next' : 'prev';
}
