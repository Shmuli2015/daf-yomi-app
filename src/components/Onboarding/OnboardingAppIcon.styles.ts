import { StyleSheet } from 'react-native';

const ICON_CANVAS_TO_TILE_RATIO = 1024 / 812;

export function createOnboardingAppIconStyles(size: number) {
  const imageSize = size * ICON_CANVAS_TO_TILE_RATIO;
  const imageOffset = (size - imageSize) / 2;

  return StyleSheet.create({
    frame: {
      width: size,
      height: size,
      borderRadius: size * 0.2,
      overflow: 'hidden',
      direction: 'ltr',
    },
    image: {
      position: 'absolute',
      top: imageOffset,
      left: imageOffset,
      width: imageSize,
      height: imageSize,
    },
  });
}
