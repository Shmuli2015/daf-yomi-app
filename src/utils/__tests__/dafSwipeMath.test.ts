import {
  computeSwipeDragOffset,
  resolveSwipeCommit,
  shouldCaptureHorizontalSwipe,
  SWIPE_MAX_DRAG_OFFSET,
} from '../dafSwipeMath';

describe('dafSwipeMath', () => {
  const allEnabled = { enabled: true, canSwipeNext: true, canSwipePrev: true };

  describe('shouldCaptureHorizontalSwipe', () => {
    it('captures early horizontal drag above 14px when clearly horizontal', () => {
      expect(shouldCaptureHorizontalSwipe(16, 4, allEnabled)).toBe(true);
      expect(shouldCaptureHorizontalSwipe(-18, 5, allEnabled)).toBe(true);
    });

    it('does not capture vertical scroll or tiny jitter', () => {
      expect(shouldCaptureHorizontalSwipe(10, 2, allEnabled)).toBe(false);
      expect(shouldCaptureHorizontalSwipe(20, 20, allEnabled)).toBe(false);
      expect(shouldCaptureHorizontalSwipe(18, 16, allEnabled)).toBe(false);
    });

    it('respects enabled and directional flags', () => {
      expect(
        shouldCaptureHorizontalSwipe(24, 2, {
          enabled: false,
          canSwipeNext: true,
          canSwipePrev: true,
        }),
      ).toBe(false);
      expect(
        shouldCaptureHorizontalSwipe(24, 2, {
          enabled: true,
          canSwipeNext: false,
          canSwipePrev: true,
        }),
      ).toBe(false);
      expect(
        shouldCaptureHorizontalSwipe(-24, 2, {
          enabled: true,
          canSwipeNext: true,
          canSwipePrev: false,
        }),
      ).toBe(false);
    });
  });

  describe('computeSwipeDragOffset', () => {
    it('caps damped offset at max drag offset', () => {
      expect(computeSwipeDragOffset(300, allEnabled)).toBe(SWIPE_MAX_DRAG_OFFSET);
      expect(computeSwipeDragOffset(-300, allEnabled)).toBe(-SWIPE_MAX_DRAG_OFFSET);
    });

    it('applies stronger resistance when direction is unavailable', () => {
      const blocked = computeSwipeDragOffset(100, {
        enabled: true,
        canSwipeNext: false,
        canSwipePrev: true,
      });
      const allowed = computeSwipeDragOffset(100, allEnabled);
      expect(blocked).toBeGreaterThan(0);
      expect(blocked).toBeLessThan(allowed);
    });
  });

  describe('resolveSwipeCommit', () => {
    it('commits on sufficient distance even with low velocity', () => {
      expect(resolveSwipeCommit(52, 10, 0.05, allEnabled)).toBe('next');
      expect(resolveSwipeCommit(-55, 8, -0.05, allEnabled)).toBe('prev');
    });

    it('commits on quick short flick with sufficient velocity', () => {
      expect(resolveSwipeCommit(28, 5, 0.45, allEnabled)).toBe('next');
      expect(resolveSwipeCommit(-30, 6, -0.5, allEnabled)).toBe('prev');
    });

    it('cancels when user flicks back in opposite direction', () => {
      expect(resolveSwipeCommit(60, 4, -0.3, allEnabled)).toBeNull();
      expect(resolveSwipeCommit(-60, 4, 0.3, allEnabled)).toBeNull();
    });

    it('does not commit when vertical movement dominates', () => {
      expect(resolveSwipeCommit(55, 55, 0.5, allEnabled)).toBeNull();
    });
  });
});
