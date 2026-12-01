import React from 'react';
import BottomSheetModalContent, { type BottomSheetModalProps } from './BottomSheetModalContent';

export default function BottomSheetModal(props: BottomSheetModalProps) {
  if (!props.visible) {
    return null;
  }
  return <BottomSheetModalContent {...props} />;
}
