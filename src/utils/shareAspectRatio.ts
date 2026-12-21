export type ShareAspectRatio = '1:1' | '9:16';

export const DEFAULT_SHARE_ASPECT_RATIO: ShareAspectRatio = '1:1';

export interface ShareCardDimensions {
  width: number;
  height: number;
}

export const SHARE_DIMENSIONS: Record<ShareAspectRatio, ShareCardDimensions> = {
  '1:1': { width: 1080, height: 1080 },
  '9:16': { width: 1080, height: 1920 },
};

export interface SharePreviewMetrics {
  previewWidth: number;
  previewHeight: number;
  cardWidth: number;
  cardHeight: number;
  scale: number;
}

export function normalizeShareAspectRatio(value: unknown): ShareAspectRatio {
  return value === '9:16' ? '9:16' : '1:1';
}

export function getShareDimensions(aspectRatio: ShareAspectRatio): ShareCardDimensions {
  return SHARE_DIMENSIONS[aspectRatio];
}

export function getSharePreviewMetrics(
  aspectRatio: ShareAspectRatio,
  maxWidth: number,
  maxHeight: number,
): SharePreviewMetrics {
  const { width: cardWidth, height: cardHeight } = getShareDimensions(aspectRatio);
  const safeMaxWidth = Math.max(1, maxWidth);
  const safeMaxHeight = Math.max(1, maxHeight);
  const scale = Math.min(safeMaxWidth / cardWidth, safeMaxHeight / cardHeight);
  return {
    previewWidth: Math.round(cardWidth * scale),
    previewHeight: Math.round(cardHeight * scale),
    cardWidth,
    cardHeight,
    scale,
  };
}
