import { findAdjacentCommentedSegmentIndex } from '../commentarySegments';

const commentaries: Record<number, unknown[] | undefined> = {
  1: ['a'],
  3: ['b', 'c'],
  4: [],
  6: ['d'],
};

describe('findAdjacentCommentedSegmentIndex', () => {
  it('finds the next commented segment', () => {
    expect(findAdjacentCommentedSegmentIndex(8, commentaries, 1, 1)).toBe(3);
    expect(findAdjacentCommentedSegmentIndex(8, commentaries, 3, 1)).toBe(6);
  });

  it('finds the previous commented segment', () => {
    expect(findAdjacentCommentedSegmentIndex(8, commentaries, 6, -1)).toBe(3);
    expect(findAdjacentCommentedSegmentIndex(8, commentaries, 3, -1)).toBe(1);
  });

  it('ignores segments with empty commentary lists', () => {
    expect(findAdjacentCommentedSegmentIndex(8, commentaries, 3, 1)).not.toBe(4);
  });

  it('returns null when nothing is left in that direction', () => {
    expect(findAdjacentCommentedSegmentIndex(8, commentaries, 6, 1)).toBeNull();
    expect(findAdjacentCommentedSegmentIndex(8, commentaries, 1, -1)).toBeNull();
  });

  it('returns null when there are no segments or commentaries', () => {
    expect(findAdjacentCommentedSegmentIndex(0, {}, 0, 1)).toBeNull();
    expect(findAdjacentCommentedSegmentIndex(5, {}, 2, -1)).toBeNull();
  });

  it('works from an index outside the range', () => {
    expect(findAdjacentCommentedSegmentIndex(8, commentaries, -1, 1)).toBe(1);
  });
});
