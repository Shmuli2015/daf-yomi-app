import { useRef } from 'react';
import { PanResponder, type GestureResponderHandlers } from 'react-native';
import {
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { triggerImpact } from '../utils/haptics';
import {
  computeSwipeDragOffset,
  resolveSwipeCommit,
  shouldCaptureHorizontalSwipe,
} from '../utils/dafSwipeMath';

interface UseDafSwipeGestureParams {
  onSwipeNext: () => void;
  onSwipePrev: () => void;
  canSwipeNext: boolean;
  canSwipePrev: boolean;
  enabled?: boolean;
}

export interface UseDafSwipeGestureResult {
  panHandlers: GestureResponderHandlers;
  dragTranslateX: SharedValue<number>;
}

const RESET_SPRING_CONFIG = {
  damping: 22,
  stiffness: 260,
  mass: 0.8,
};

export function useDafSwipeGesture({
  onSwipeNext,
  onSwipePrev,
  canSwipeNext,
  canSwipePrev,
  enabled = true,
}: UseDafSwipeGestureParams): UseDafSwipeGestureResult {
  const dragTranslateX = useSharedValue(0);
  const paramsRef = useRef({
    onSwipeNext,
    onSwipePrev,
    canSwipeNext,
    canSwipePrev,
    enabled,
  });

  paramsRef.current = {
    onSwipeNext,
    onSwipePrev,
    canSwipeNext,
    canSwipePrev,
    enabled,
  };

  const resetDrag = () => {
    dragTranslateX.value = withSpring(0, RESET_SPRING_CONFIG);
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, gestureState) => {
        const current = paramsRef.current;
        return shouldCaptureHorizontalSwipe(gestureState.dx, gestureState.dy, {
          enabled: current.enabled,
          canSwipeNext: current.canSwipeNext,
          canSwipePrev: current.canSwipePrev,
        });
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, gestureState) => {
        const current = paramsRef.current;
        dragTranslateX.value = computeSwipeDragOffset(gestureState.dx, {
          enabled: current.enabled,
          canSwipeNext: current.canSwipeNext,
          canSwipePrev: current.canSwipePrev,
        });
      },
      onPanResponderRelease: (_, gestureState) => {
        const current = paramsRef.current;
        const direction = resolveSwipeCommit(
          gestureState.dx,
          gestureState.dy,
          gestureState.vx,
          {
            enabled: current.enabled,
            canSwipeNext: current.canSwipeNext,
            canSwipePrev: current.canSwipePrev,
          },
        );
        if (direction === 'next') {
          dragTranslateX.value = 0;
          void triggerImpact('light');
          current.onSwipeNext();
          return;
        }
        if (direction === 'prev') {
          dragTranslateX.value = 0;
          void triggerImpact('light');
          current.onSwipePrev();
          return;
        }
        resetDrag();
      },
      onPanResponderTerminate: () => {
        resetDrag();
      },
    }),
  ).current;

  return {
    panHandlers: panResponder.panHandlers,
    dragTranslateX,
  };
}
