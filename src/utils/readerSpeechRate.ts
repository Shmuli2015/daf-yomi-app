export const READER_SPEECH_RATES: ReadonlyArray<number> = [0.75, 1, 1.25, 1.5];

export const READER_SPEECH_RATE_DEFAULT = 1;

export function normalizeReaderSpeechRate(value: unknown): number {
  return READER_SPEECH_RATES.includes(value as number)
    ? (value as number)
    : READER_SPEECH_RATE_DEFAULT;
}

export function formatReaderSpeechRate(rate: number): string {
  return `\u200E×${rate}`;
}
