import { useCallback, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

export function useFitScale() {
  const [availableHeight, setAvailableHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);

  const onContainerLayout = useCallback((event: LayoutChangeEvent) => {
    setAvailableHeight(event.nativeEvent.layout.height);
  }, []);

  const onContentLayout = useCallback((event: LayoutChangeEvent) => {
    setContentHeight(event.nativeEvent.layout.height);
  }, []);

  const scale =
    availableHeight > 0 && contentHeight > availableHeight ? availableHeight / contentHeight : 1;

  return { scale, onContainerLayout, onContentLayout };
}
