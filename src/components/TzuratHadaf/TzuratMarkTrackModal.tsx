import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import BottomSheetModal from '../BottomSheetModal';
import DafMarkMenuContent, { type DafMarkMenuContentProps } from '../DafMarkMenuContent';
import { useTheme } from '../../theme';
import type { AmudSide } from '../../utils/dafStatus';
import type { TrackPickerMode } from '../../hooks/useTzuratLearnedMark';
import TzuratMarkTrackOption from './TzuratMarkTrackOption';
import { createTzuratMarkTrackModalStyles } from './TzuratMarkTrackModal.styles';

interface TzuratMarkTrackModalProps {
  visible: boolean;
  mode?: TrackPickerMode;
  dafYomiStatus: 'none' | 'partial' | 'learned';
  personalStatus: 'none' | 'partial' | 'learned';
  dafYomiPartialAmud?: AmudSide | null;
  personalPartialAmud?: AmudSide | null;
  canMarkDafYomi: boolean;
  onSelectDafYomi: () => void;
  onSelectPersonal: () => void;
  onLongPressDafYomi: () => void;
  onLongPressPersonal: () => void;
  onCancel: () => void;
  halfMenu?: DafMarkMenuContentProps | null;
}

export default function TzuratMarkTrackModal({
  visible,
  mode = 'full',
  dafYomiStatus,
  personalStatus,
  dafYomiPartialAmud = null,
  personalPartialAmud = null,
  canMarkDafYomi,
  onSelectDafYomi,
  onSelectPersonal,
  onLongPressDafYomi,
  onLongPressPersonal,
  onCancel,
  halfMenu = null,
}: TzuratMarkTrackModalProps) {
  const theme = useTheme();
  const styles = useMemo(() => createTzuratMarkTrackModalStyles(theme), [theme]);

  const isHalfA = mode === 'halfA';

  return (
    <BottomSheetModal visible={visible} onClose={onCancel}>
      {halfMenu ? <DafMarkMenuContent {...halfMenu} /> : null}
      <View
        style={[styles.content, halfMenu ? styles.hiddenContent : null]}
        pointerEvents={halfMenu ? 'none' : 'auto'}
      >
          <Text style={styles.title}>סימון לימוד</Text>
          <Text style={styles.subtitle}>
            {isHalfA ? 'באיזה מסלול לסמן את עמוד א׳?' : 'באיזה מסלול לסמן את הדף?'}
          </Text>

          {canMarkDafYomi && (
            <TzuratMarkTrackOption
              icon="calendar-outline"
              title="דף יומי"
              status={dafYomiStatus}
              partialAmud={dafYomiPartialAmud}
              mode={mode}
              onPress={onSelectDafYomi}
              onLongPress={onLongPressDafYomi}
              styles={styles}
            />
          )}

          <TzuratMarkTrackOption
            icon="bookmark-outline"
            title="לימוד אישי"
            status={personalStatus}
            partialAmud={personalPartialAmud}
            mode={mode}
            onPress={onSelectPersonal}
            onLongPress={onLongPressPersonal}
            styles={styles}
          />

          <Text style={styles.hint}>
            {isHalfA
              ? 'לחיצה קצרה מסמנת עמוד א׳ · לחיצה ארוכה לעוד אפשרויות'
              : 'לחיצה ארוכה על מסלול תפתח סימון חצי דף'}
          </Text>

          <TouchableOpacity style={styles.cancelButton} onPress={onCancel} activeOpacity={0.7}>
            <Text style={styles.cancelText}>סגור</Text>
          </TouchableOpacity>
      </View>
    </BottomSheetModal>
  );
}
