export const MALE_HEBREW_VOICE_SLOTS: ReadonlyArray<ReadonlyArray<string>> = [
  ['he-il-x-heb-local', 'iw-il-x-heb-local'],
  ['he-il-x-hed-local', 'iw-il-x-hed-local'],
];

export const MALE_HEBREW_VOICE_IDS: ReadonlyArray<string> = MALE_HEBREW_VOICE_SLOTS.flat();

export interface SpeechVoiceInfo {
  identifier: string;
  language: string;
}

const HEBREW_LANGUAGE = /^(he|iw)([-_]|$)/i;

export function selectMaleHebrewVoices(voices: ReadonlyArray<SpeechVoiceInfo>): string[] {
  const hebrew = voices.filter((voice) => HEBREW_LANGUAGE.test(voice.language));
  return MALE_HEBREW_VOICE_SLOTS.flatMap((candidates) => {
    for (const id of candidates) {
      const match = hebrew.find((voice) => voice.identifier.toLowerCase() === id);
      if (match) return [match.identifier];
    }
    return [];
  });
}

export function resolveSpeechVoice(
  preferred: string | null | undefined,
  available: ReadonlyArray<string>,
): string | null {
  if (preferred && available.includes(preferred)) return preferred;
  return available[0] ?? null;
}
