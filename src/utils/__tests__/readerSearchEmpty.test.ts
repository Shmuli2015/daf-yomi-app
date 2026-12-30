import {
  getReaderSearchCounterLabel,
  getReaderSearchEmptyMessage,
} from '../readerSearchEmpty';

describe('getReaderSearchEmptyMessage', () => {
  it('returns null for an empty query', () => {
    expect(
      getReaderSearchEmptyMessage({
        query: '   ',
        matchCount: 0,
        isContentReady: true,
        includeCommentaries: false,
      }),
    ).toBeNull();
  });

  it('returns null while the page text is still loading', () => {
    expect(
      getReaderSearchEmptyMessage({
        query: 'אמר',
        matchCount: 0,
        isContentReady: false,
        includeCommentaries: false,
      }),
    ).toBeNull();
  });

  it('returns a page-only empty message', () => {
    expect(
      getReaderSearchEmptyMessage({
        query: 'אמר',
        matchCount: 0,
        isContentReady: true,
        includeCommentaries: false,
      }),
    ).toBe('אין תוצאות בעמוד זה');
  });

  it('mentions commentaries when that search is on', () => {
    expect(
      getReaderSearchEmptyMessage({
        query: 'אמר',
        matchCount: 0,
        isContentReady: true,
        includeCommentaries: true,
      }),
    ).toBe('אין תוצאות בעמוד זה, כולל מפרשים');
  });
});

describe('getReaderSearchCounterLabel', () => {
  it('hides the counter when the query is empty', () => {
    expect(getReaderSearchCounterLabel(0, 0, '')).toBe('');
  });

  it('shows the active match position', () => {
    expect(getReaderSearchCounterLabel(4, 1, 'אמר')).toBe('2/4');
  });
});
