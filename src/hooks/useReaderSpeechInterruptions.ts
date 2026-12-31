import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

const SPEECH_KEEP_AWAKE_TAG = 'daf-yomi-speech';

interface UseReaderSpeechInterruptionsParams {
  speaking: boolean;
  interrupted: boolean;
  searchActive: boolean;
  autoScrollActive: boolean;
  pause: () => void;
  stop: () => void;
  breakFollow: () => void;
}

export function useReaderSpeechInterruptions({
  speaking,
  interrupted,
  searchActive,
  autoScrollActive,
  pause,
  stop,
  breakFollow,
}: UseReaderSpeechInterruptionsParams) {
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') pause();
    });
    return () => subscription.remove();
  }, [pause]);

  useFocusEffect(useCallback(() => stop, [stop]));

  useEffect(() => {
    if (interrupted) pause();
  }, [interrupted, pause]);

  useEffect(() => {
    if (searchActive) breakFollow();
  }, [searchActive, breakFollow]);

  useEffect(() => {
    if (autoScrollActive) stop();
  }, [autoScrollActive, stop]);

  useEffect(() => {
    if (!speaking) return;
    activateKeepAwakeAsync(SPEECH_KEEP_AWAKE_TAG).catch(() => {});
    return () => {
      deactivateKeepAwake(SPEECH_KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [speaking]);
}
