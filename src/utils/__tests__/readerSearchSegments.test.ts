import {
  buildCommentarySearchSegmentId,
  buildReaderSearchSegments,
  parseCommentarySearchSegmentId,
} from '../readerSearchSegments';
import type { ChavrutaPageData } from '../../services/chavrutaApi';
import type { SefariaPageData } from '../../services/sefariaTextApi';

const sefariaData = {
  segments: [
    { index: 0, he: 'שלום עולם' },
    { index: 1, he: 'דף יומי' },
  ],
  commentaries: {},
} as unknown as SefariaPageData;

const chavrutaFromBlocks = {
  blocks: [
    { kind: 'paragraph', text: 'פסקה ראשונה' },
    { kind: 'heading', text: 'כותרת' },
    { kind: 'paragraph', text: 'פסקה שלישית' },
  ],
  paragraphs: [],
} as unknown as ChavrutaPageData;

const chavrutaFromParagraphs = {
  blocks: [],
  paragraphs: [{ text: 'פסקה אחת' }, { text: 'פסקה שתיים' }],
} as unknown as ChavrutaPageData;

describe('buildReaderSearchSegments', () => {
  it('builds classic segments by index', () => {
    const segments = buildReaderSearchSegments('classic', sefariaData, null);
    expect(segments.map((segment) => segment.id)).toEqual(['0', '1']);
    expect(segments[0].text).toContain('שלום עולם');
  });

  it('returns nothing for classic mode without data', () => {
    expect(buildReaderSearchSegments('classic', null, null)).toEqual([]);
  });

  it('returns nothing for steinsaltz mode without data', () => {
    expect(buildReaderSearchSegments('steinsaltz', null, chavrutaFromBlocks)).toEqual([]);
  });

  it('keeps only paragraph blocks for chavruta and numbers them by block position', () => {
    const segments = buildReaderSearchSegments('chavruta' as never, null, chavrutaFromBlocks);
    expect(segments.map((segment) => segment.id)).toEqual(['p-0', 'p-2']);
  });

  it('falls back to paragraphs when there are no blocks', () => {
    const segments = buildReaderSearchSegments('chavruta' as never, null, chavrutaFromParagraphs);
    expect(segments.map((segment) => segment.id)).toEqual(['p-0', 'p-1']);
  });

  it('returns nothing for chavruta without data', () => {
    expect(buildReaderSearchSegments('chavruta' as never, null, null)).toEqual([]);
  });

  it('includes classic commentaries when includeCommentaries is enabled', () => {
    const dataWithCommentaries = {
      tref: 'Berakhot.2a',
      segments: [{ index: 0, he: 'מאימתי קורין' }],
      commentaries: {
        0: [
          { commentator: 'rashi', titleHe: 'רש״י', ref: 'Rashi.2a:1', he: 'תנא היכא קאי' },
          { commentator: 'tosafot', titleHe: 'תוספות', ref: 'Tosafot.2a:1', he: 'מאימתי' },
        ],
      },
    } as unknown as SefariaPageData;

    const segments = buildReaderSearchSegments('classic', dataWithCommentaries, null, {
      includeCommentaries: true,
    });
    expect(segments.map((s) => s.id)).toEqual([
      '0',
      buildCommentarySearchSegmentId(0, 'rashi'),
      buildCommentarySearchSegmentId(0, 'tosafot'),
    ]);
    expect(parseCommentarySearchSegmentId(segments[1].id)).toEqual({
      segmentIndex: 0,
      commentator: 'rashi',
    });
    expect(parseCommentarySearchSegmentId('0')).toBeNull();
  });
});
