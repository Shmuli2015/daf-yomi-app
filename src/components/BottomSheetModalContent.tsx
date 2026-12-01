import React, { useMemo } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View, Animated, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { useSheetDismissGesture } from '../hooks/useSheetDismissGesture';
import { useKeyboardHeight } from '../hooks/useKeyboardHeight';
import { createBottomSheetModalStyles } from './BottomSheetModal.styles';
import SheetDragHandle from './SheetDragHandle';

export interface BottomSheetModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  showHandle?: boolean;
  dismissible?: boolean;
  contentBottomGap?: number;
  avoidKeyboard?: boolean;
}

const SHEET_MIN_BOTTOM_INSET = 12;
const SHEET_CONTENT_BOTTOM_GAP = 24;

export default function BottomSheetModalContent({
  visible,
  onClose,
  children,
  showHandle = true,
  dismissible = true,
  contentBottomGap = SHEET_CONTENT_BOTTOM_GAP,
  avoidKeyboard = false,
}: BottomSheetModalProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createBottomSheetModalStyles(theme), [theme]);
  const keyboardHeight = useKeyboardHeight(visible && avoidKeyboard);
  const sheetBottomPadding = Math.max(insets.bottom, SHEET_MIN_BOTTOM_INSET) + contentBottomGap;
  const { panHandlers, sheetAnimatedStyle, overlayAnimatedStyle, animationType, dismiss } =
    useSheetDismissGesture({
      visible,
      enabled: dismissible && showHandle,
      onClose,
    });
  const handleClose = dismissible ? dismiss : undefined;

  return (
    <Modal
      transparent
      visible={visible}
      animationType={animationType}
      onRequestClose={handleClose}
      statusBarTranslucent={Platform.OS === 'android'}
    >
      <View style={styles.overlayRoot}>
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.overlayDim, overlayAnimatedStyle]}
        />
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
        <KeyboardAvoidingView
          style={[
            styles.sheetLayer,
            avoidKeyboard && Platform.OS === 'android' && keyboardHeight > 0
              ? { bottom: keyboardHeight }
              : null,
          ]}
          behavior={avoidKeyboard && Platform.OS === 'ios' ? 'padding' : undefined}
          pointerEvents="box-none"
        >
          <Animated.View
            pointerEvents="auto"
            style={[styles.sheet, sheetAnimatedStyle, { paddingBottom: sheetBottomPadding }]}
          >
            {showHandle ? <SheetDragHandle panHandlers={panHandlers} /> : null}
            {children}
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
