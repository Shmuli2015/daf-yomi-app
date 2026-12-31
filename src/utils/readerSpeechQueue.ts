import { normalizeSpeechText } from './readerSpeechText';

export const MAX_SPEECH_UNIT_LENGTH = 160;

export interface SpeechSourceSegment {
  index: number;
  he: string;
}

export interface SpeechUnit {
  segmentIndex: number;
  text: string;
}

const HEBREW_LETTER = /[\u05D0-\u05EA]/;
const SENTENCES = /[^.?!:]+[.?!:]*/g;
const CLAUSES = /[^,;]+[,;]*/g;

function packParts(parts: string[], maxLength: number): string[] {
  const packed: string[] = [];
  for (const part of parts) {
    const previous = packed[packed.length - 1];
    if (previous && previous.length + part.length + 1 <= maxLength) {
      packed[packed.length - 1] = `${previous} ${part}`;
    } else {
      packed.push(part);
    }
  }
  return packed;
}

function splitParts(text: string, pattern: RegExp): string[] {
  return (text.match(pattern) ?? []).map((part) => part.trim()).filter(Boolean);
}

function shortenSentence(sentence: string, maxLength: number): string[] {
  if (sentence.length <= maxLength) return [sentence];
  return splitParts(sentence, CLAUSES).flatMap((clause) =>
    clause.length <= maxLength ? [clause] : packParts(clause.split(' '), maxLength),
  );
}

export function splitSpeechSentences(text: string, maxLength = MAX_SPEECH_UNIT_LENGTH): string[] {
  const parts = splitParts(text, SENTENCES).flatMap((sentence) =>
    shortenSentence(sentence, maxLength),
  );
  return packParts(parts, maxLength).filter((part) => HEBREW_LETTER.test(part));
}

export function buildSpeechQueue(segments: ReadonlyArray<SpeechSourceSegment>): SpeechUnit[] {
  return segments.flatMap((segment) =>
    splitSpeechSentences(normalizeSpeechText(segment.he)).map((text) => ({
      segmentIndex: segment.index,
      text,
    })),
  );
}

export function findSpeechPosition(queue: ReadonlyArray<SpeechUnit>, segmentIndex: number): number {
  const position = queue.findIndex((unit) => unit.segmentIndex >= segmentIndex);
  return position < 0 ? 0 : position;
}

function segmentStart(queue: ReadonlyArray<SpeechUnit>, position: number): number {
  let start = position;
  while (start > 0 && queue[start - 1].segmentIndex === queue[position].segmentIndex) {
    start -= 1;
  }
  return start;
}

export function nextSegmentPosition(queue: ReadonlyArray<SpeechUnit>, position: number): number {
  const current = queue[position]?.segmentIndex;
  const next = queue.findIndex(
    (unit, index) => index > position && unit.segmentIndex !== current,
  );
  return next < 0 ? queue.length : next;
}

export function previousSegmentPosition(
  queue: ReadonlyArray<SpeechUnit>,
  position: number,
): number {
  if (!queue[position]) return 0;
  const start = segmentStart(queue, position);
  if (start !== position || start === 0) return start;
  return segmentStart(queue, start - 1);
}
