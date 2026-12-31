import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import type { ReaderSpeechStyles } from './ReaderSpeech.styles';

interface ReaderSpeechFinishedBarProps {
  styles: ReaderSpeechStyles;
  canContinue: boolean;
  onContinue: () => void;
  onClose: () => void;
}

export default function ReaderSpeechFinishedBar({
  styles,
  canContinue,
  onContinue,
  onClose,
}: ReaderSpeechFinishedBarProps) {
  const theme = useTheme();

  return (
    <View style={styles.pill}>
      <Text style={styles.finishedText}>סוף העמוד</Text>
      {canContinue ? (
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={onContinue}
          accessibilityRole="button"
          accessibilityLabel="המשך לעמוד הבא"
        >
          <Text style={styles.primaryBtnText}>המשך לעמוד הבא</Text>
        </TouchableOpacity>
      ) : null}
      <TouchableOpacity
        style={styles.iconBtn}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="סגור הקראה"
      >
        <Ionicons name="close" size={16} color={theme.colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}
