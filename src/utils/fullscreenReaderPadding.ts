const FULLSCREEN_EXIT_MIN_INSET = 20;
const FULLSCREEN_EXIT_BOTTOM_GAP = 14;
const FULLSCREEN_EXIT_CHIP_HEIGHT = 48;
const FULLSCREEN_AUTO_SCROLL_OFFSET = 68;

export function getFullscreenReaderBottomPadding(params: {
  insetBottom: number;
  autoScrollActive: boolean;
}): number {
  const exitBottom =
    Math.max(params.insetBottom, FULLSCREEN_EXIT_MIN_INSET) +
    FULLSCREEN_EXIT_BOTTOM_GAP +
    (params.autoScrollActive ? FULLSCREEN_AUTO_SCROLL_OFFSET : 0);
  return exitBottom + FULLSCREEN_EXIT_CHIP_HEIGHT;
}
