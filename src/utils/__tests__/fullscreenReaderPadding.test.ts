import { getFullscreenReaderBottomPadding } from '../fullscreenReaderPadding';

describe('getFullscreenReaderBottomPadding', () => {
  it('clears the exit chip above the safe area', () => {
    expect(
      getFullscreenReaderBottomPadding({ insetBottom: 24, autoScrollActive: false }),
    ).toBe(24 + 14 + 48);
  });

  it('adds room for the auto-scroll bar', () => {
    expect(
      getFullscreenReaderBottomPadding({ insetBottom: 0, autoScrollActive: true }),
    ).toBe(20 + 14 + 68 + 48);
  });
});
