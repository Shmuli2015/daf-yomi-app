import {
  buildSpeechQueue,
  findSpeechPosition,
  nextSegmentPosition,
  previousSegmentPosition,
  splitSpeechSentences,
  type SpeechUnit,
} from '../readerSpeechQueue';

const QUEUE: SpeechUnit[] = [
  { segmentIndex: 0, text: 'א' },
  { segmentIndex: 0, text: 'ב' },
  { segmentIndex: 2, text: 'ג' },
  { segmentIndex: 2, text: 'ד' },
  { segmentIndex: 3, text: 'ה' },
];

describe('readerSpeechQueue', () => {
  it('splits long text into sentences within the limit', () => {
    expect(splitSpeechSentences('אמר רבא. אמר אביי? תא שמע:', 12)).toEqual([
      'אמר רבא.',
      'אמר אביי?',
      'תא שמע:',
    ]);
  });

  it('splits an oversized sentence by clauses and words', () => {
    const units = splitSpeechSentences('אלף בית גימל, דלת הא וו זין חית טית', 12);
    expect(units.every((unit) => unit.length <= 12)).toBe(true);
    expect(units.join(' ')).toBe('אלף בית גימל, דלת הא וו זין חית טית');
  });

  it('keeps the segment index on every unit and skips empty segments', () => {
    const queue = buildSpeechQueue([
      { index: 4, he: 'אָמַר רָבָא.' },
      { index: 5, he: ' : ' },
      { index: 6, he: 'תָּא שְׁמַע.' },
    ]);
    expect(queue.map((unit) => unit.segmentIndex)).toEqual([4, 6]);
  });

  it('finds the first unit at or after a segment', () => {
    expect(findSpeechPosition(QUEUE, 2)).toBe(2);
    expect(findSpeechPosition(QUEUE, 1)).toBe(2);
    expect(findSpeechPosition(QUEUE, 9)).toBe(0);
  });

  it('jumps between segments', () => {
    expect(nextSegmentPosition(QUEUE, 0)).toBe(2);
    expect(nextSegmentPosition(QUEUE, 4)).toBe(QUEUE.length);
    expect(previousSegmentPosition(QUEUE, 3)).toBe(2);
    expect(previousSegmentPosition(QUEUE, 2)).toBe(0);
    expect(previousSegmentPosition(QUEUE, 0)).toBe(0);
  });
});
