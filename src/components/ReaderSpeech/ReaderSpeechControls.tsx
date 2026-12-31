import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { triggerSelection } from '../../utils/haptics';
import { formatReaderSpeechRate } from '../../utils/readerSpeechRate';
import type { ReaderSpeechStyles } from './ReaderSpeech.styles';

interface ReaderSpeechControlsProps {
  styles: ReaderSpeechStyles;
  preparing: boolean;
  paused: boolean;
  rate: number;
  optionsOpen: boolean;
  onPrevious: () => void;
  onPause: () => void;
  onResume: () => void;
  onNext: () => void;
  onToggleOptions: () => void;
  onClose: () => void;
}

export default function ReaderSpeechControls({
  styles,
  preparing,
  paused,
  rate,
  optionsOpen,
  onPrevious,
  onPause,
  onResume,
  onNext,
  onToggleOptions,
  onClose,
}: ReaderSpeechControlsProps) {
  const theme = useTheme();

  const withHaptic = (action: () => void) => () => {
    void triggerSelection();
    action();
  };

  return (
    <View style={styles.pill}>
      <TouchableOpacity
        style={styles.iconBtn}
        onPress={withHaptic(onPrevious)}
        disabled={preparing}
        accessibilityRole="button"
        accessibilityLabel="קטע קודם"
      >
        <Ionicons name="play-skip-forward" size={15} color={theme.colors.accent} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.primaryBtn}
        onPress={withHaptic(paused ? onResume : onPause)}
        disabled={preparing}
        accessibilityRole="button"
        accessibilityLabel={paused ? 'המשך הקראה' : 'השהה הקראה'}
      >
        {preparing ? (
          <ActivityIndicator size="small" color={theme.colors.onAccent} />
        ) : (
          <>
            <Ionicons name={paused ? 'play' : 'pause'} size={14} color={theme.colors.onAccent} />
            <Text style={styles.primaryBtnText}>{paused ? 'המשך' : 'השהה'}</Text>
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.iconBtn}
        onPress={withHaptic(onNext)}
        disabled={preparing}
        accessibilityRole="button"
        accessibilityLabel="קטע הבא"
      >
        <Ionicons name="play-skip-back" size={15} color={theme.colors.accent} />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.rateBtn, optionsOpen && styles.rateBtnOpen]}
        onPress={withHaptic(onToggleOptions)}
        accessibilityRole="button"
        accessibilityLabel={`מהירות וקול, מהירות נוכחית ${rate}`}
        accessibilityState={{ expanded: optionsOpen }}
      >
        <Text style={styles.chipText}>{formatReaderSpeechRate(rate)}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.iconBtn}
        onPress={withHaptic(onClose)}
        accessibilityRole="button"
        accessibilityLabel="סגור הקראה"
      >
        <Ionicons name="close" size={16} color={theme.colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}
