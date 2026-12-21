import {
  getShareDimensions,
  getSharePreviewMetrics,
  normalizeShareAspectRatio,
  SHARE_DIMENSIONS,
} from '../shareAspectRatio';

describe('shareAspectRatio', () => {
  it('defines 1:1 and 9:16 export dimensions', () => {
    expect(SHARE_DIMENSIONS['1:1']).toEqual({ width: 1080, height: 1080 });
    expect(SHARE_DIMENSIONS['9:16']).toEqual({ width: 1080, height: 1920 });
  });

  it('normalizes unknown values to 1:1', () => {
    expect(normalizeShareAspectRatio('9:16')).toBe('9:16');
    expect(normalizeShareAspectRatio('1:1')).toBe('1:1');
    expect(normalizeShareAspectRatio('4:5')).toBe('1:1');
    expect(normalizeShareAspectRatio(null)).toBe('1:1');
    expect(normalizeShareAspectRatio(undefined)).toBe('1:1');
  });

  it('returns matching dimensions for each aspect ratio', () => {
    expect(getShareDimensions('1:1')).toEqual({ width: 1080, height: 1080 });
    expect(getShareDimensions('9:16')).toEqual({ width: 1080, height: 1920 });
  });

  it('scales square preview to fit within bounds', () => {
    const metrics = getSharePreviewMetrics('1:1', 300, 280);
    expect(metrics.previewWidth).toBe(280);
    expect(metrics.previewHeight).toBe(280);
    expect(metrics.cardWidth).toBe(1080);
    expect(metrics.cardHeight).toBe(1080);
    expect(metrics.scale).toBeCloseTo(280 / 1080);
  });

  it('scales 9:16 preview to fit within height while preserving ratio', () => {
    const metrics = getSharePreviewMetrics('9:16', 310, 320);
    expect(metrics.previewHeight).toBe(320);
    expect(metrics.previewWidth).toBe(180);
    expect(metrics.cardWidth).toBe(1080);
    expect(metrics.cardHeight).toBe(1920);
    expect(metrics.scale).toBeCloseTo(320 / 1920);
  });
});
