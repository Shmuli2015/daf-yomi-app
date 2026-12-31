import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { triggerSelection } from '../../utils/haptics';
import { formatReaderSpeechRate, READER_SPEECH_RATES } from '../../utils/readerSpeechRate';
import type { ReaderSpeechStyles } from './ReaderSpeech.styles';

interface ReaderSpeechOptionsPanelProps {
  styles: ReaderSpeechStyles;
  rate: number;
  voices: ReadonlyArray<string>;
  voice: string | null;
  onChangeRate: (rate: number) => void;
  onChangeVoice: (voice: string) => void;
}

export default function ReaderSpeechOptionsPanel({
  styles,
  rate,
  voices,
  voice,
  onChangeRate,
  onChangeVoice,
}: ReaderSpeechOptionsPanelProps) {
  return (
    <View style={styles.panel}>
      <View style={styles.panelSection}>
        <Text style={styles.panelTitle}>מהירות</Text>
        <View style={styles.chipRow}>
          {READER_SPEECH_RATES.map((option) => {
            const selected = option === rate;
            return (
              <TouchableOpacity
                key={option}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => {
                  void triggerSelection();
                  onChangeRate(option);
                }}
                accessibilityRole="button"
                accessibilityLabel={`מהירות ${option}`}
                accessibilityState={{ selected }}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {formatReaderSpeechRate(option)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {voices.length > 1 ? (
        <View style={styles.panelSection}>
          <Text style={styles.panelTitle}>קול</Text>
          <View style={styles.chipRow}>
            {voices.map((option, position) => {
              const selected = option === voice;
              return (
                <TouchableOpacity
                  key={option}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() => {
                    void triggerSelection();
                    onChangeVoice(option);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`קול ${position + 1}`}
                  accessibilityState={{ selected }}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {`קול ${position + 1}`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : null}
    </View>
  );
}
