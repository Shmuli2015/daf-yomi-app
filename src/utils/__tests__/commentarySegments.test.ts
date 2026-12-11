import { findAdjacentCommentedSegmentIndex } from '../commentarySegments';

describe('findAdjacentCommentedSegmentIndex', () => {
  const commentaries = {
    0: [{}],
    2: [{}, {}],
    4: [{}],
  };

  it('finds the next commented segment while skipping empty ones', () => {
    expect(findAdjacentCommentedSegmentIndex(5, commentaries, 0, 1)).toBe(2);
    expect(findAdjacentCommentedSegmentIndex(5, commentaries, 2, 1)).toBe(4);
  });

  it('finds the previous commented segment while skipping empty ones', () => {
    expect(findAdjacentCommentedSegmentIndex(5, commentaries, 4, -1)).toBe(2);
    expect(findAdjacentCommentedSegmentIndex(5, commentaries, 2, -1)).toBe(0);
  });

  it('returns null at the ends', () => {
    expect(findAdjacentCommentedSegmentIndex(5, commentaries, 0, -1)).toBeNull();
    expect(findAdjacentCommentedSegmentIndex(5, commentaries, 4, 1)).toBeNull();
  });

  it('ignores segments with empty commentary lists', () => {
    expect(findAdjacentCommentedSegmentIndex(8, { 1: ['a'], 4: [], 6: ['d'] }, 1, 1)).toBe(6);
  });

  it('returns null when there are no segments or commentaries', () => {
    expect(findAdjacentCommentedSegmentIndex(0, {}, 0, 1)).toBeNull();
    expect(findAdjacentCommentedSegmentIndex(5, {}, 2, -1)).toBeNull();
  });

  it('works from an index outside the range', () => {
    expect(findAdjacentCommentedSegmentIndex(5, commentaries, -1, 1)).toBe(0);
  });
});
