import { resolveSpeechVoice, selectMaleHebrewVoices } from '../readerSpeechVoices';
import {
  formatReaderSpeechRate,
  normalizeReaderSpeechRate,
  READER_SPEECH_RATE_DEFAULT,
} from '../readerSpeechRate';

describe('readerSpeechVoices', () => {
  it('returns only local male Hebrew voices in a stable order', () => {
    const voices = [
      { identifier: 'he-il-x-hed-local', language: 'iw-IL' },
      { identifier: 'he-il-x-hec-local', language: 'he-IL' },
      { identifier: 'he-il-x-heb-network', language: 'he-IL' },
      { identifier: 'he-il-x-heb-local', language: 'he-IL' },
      { identifier: 'he-il-language', language: 'he-IL' },
    ];
    expect(selectMaleHebrewVoices(voices)).toEqual(['he-il-x-heb-local', 'he-il-x-hed-local']);
  });

  it('matches legacy iw-il local male voice identifiers without duplicates', () => {
    const voices = [
      { identifier: 'iw-il-x-hed-local', language: 'iw-IL' },
      { identifier: 'iw-il-x-heb-local', language: 'iw-IL' },
      { identifier: 'he-il-x-heb-local', language: 'he-IL' },
    ];
    expect(selectMaleHebrewVoices(voices)).toEqual(['he-il-x-heb-local', 'iw-il-x-hed-local']);
  });

  it('returns nothing when there is no male Hebrew voice', () => {
    expect(
      selectMaleHebrewVoices([
        { identifier: 'com.apple.voice.compact.he-IL.Carmit', language: 'he-IL' },
      ]),
    ).toEqual([]);
  });

  it('prefers the saved voice and falls back to the first available', () => {
    expect(resolveSpeechVoice('b', ['a', 'b'])).toBe('b');
    expect(resolveSpeechVoice('z', ['a', 'b'])).toBe('a');
    expect(resolveSpeechVoice(null, [])).toBeNull();
  });
});

describe('readerSpeechRate', () => {
  it('accepts only the offered rates', () => {
    expect(normalizeReaderSpeechRate(1.5)).toBe(1.5);
    expect(normalizeReaderSpeechRate(0.75)).toBe(0.75);
    expect(normalizeReaderSpeechRate(2)).toBe(READER_SPEECH_RATE_DEFAULT);
    expect(normalizeReaderSpeechRate(0.85)).toBe(READER_SPEECH_RATE_DEFAULT);
    expect(normalizeReaderSpeechRate(null)).toBe(READER_SPEECH_RATE_DEFAULT);
  });

  it('formats the rate left to right', () => {
    expect(formatReaderSpeechRate(1.25)).toBe('\u200E×1.25');
  });
});
