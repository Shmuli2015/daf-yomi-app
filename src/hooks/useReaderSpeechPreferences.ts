import { useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { normalizeReaderSpeechRate } from '../utils/readerSpeechRate';

export function useReaderSpeechPreferences() {
  const storedRate = useAppStore((state) => state.settings?.reader_speech_rate);
  const preferredVoice = useAppStore((state) => state.settings?.reader_speech_voice ?? null);
  const rate = normalizeReaderSpeechRate(storedRate);

  const setRate = useCallback((next: number) => {
    useAppStore.getState().updateReaderSpeechRate(next);
  }, []);

  const setPreferredVoice = useCallback((next: string) => {
    useAppStore.getState().updateReaderSpeechVoice(next);
  }, []);

  return { rate, preferredVoice, setRate, setPreferredVoice };
}
