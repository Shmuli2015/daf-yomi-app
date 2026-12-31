import { Platform } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Speech from 'expo-speech';
import type { SpeechVoiceInfo } from '../utils/readerSpeechVoices';
import { captureException } from './sentry';

const SPEECH_LANGUAGE = 'he';
const ANDROID_TTS_SETTINGS_ACTION = 'com.android.settings.TTS_SETTINGS';

export interface SpeechUtterance {
  text: string;
  voice: string;
  rate: number;
  onDone: () => void;
  onStopped: () => void;
  onError: () => void;
}

export interface SpeechEngine {
  speak: (utterance: SpeechUtterance) => void;
  stop: () => Promise<void>;
}

export const isReaderSpeechSupported = Platform.OS === 'android';

export const speechEngine: SpeechEngine = {
  speak: ({ text, voice, rate, onDone, onStopped, onError }) => {
    try {
      Speech.speak(text, {
        language: SPEECH_LANGUAGE,
        voice,
        rate,
        onDone: () => onDone(),
        onStopped: () => onStopped(),
        onError: () => onError(),
      });
    } catch (error) {
      captureException(error);
      onError();
    }
  },
  stop: async () => {
    try {
      await Speech.stop();
    } catch (error) {
      captureException(error);
    }
  },
};

export async function listSpeechVoices(): Promise<SpeechVoiceInfo[]> {
  try {
    return await Speech.getAvailableVoicesAsync();
  } catch (error) {
    captureException(error);
    return [];
  }
}

export async function openSpeechSettings(): Promise<boolean> {
  try {
    await IntentLauncher.startActivityAsync(ANDROID_TTS_SETTINGS_ACTION);
    return true;
  } catch (error) {
    captureException(error);
    return false;
  }
}
