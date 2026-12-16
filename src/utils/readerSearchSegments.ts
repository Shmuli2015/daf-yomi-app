import type { ChavrutaPageData } from '../services/chavrutaApi';
import type { SefariaPageData } from '../services/sefariaTextApi';
import type { ViewMode } from '../components/SefariaReader/ReaderToolbar';
import {
  classicCommentatorKeysForTref,
  collectCommentariesWithIndex,
  filterCommentaries,
  type SefariaCommentatorKey,
} from './sefariaCommentators';
import type { SearchableSegment } from './textSearch';
import {
  plainChavrutaSearchText,
  plainClassicSearchText,
  plainSteinsaltzSearchText,
} from './readerSearchText';

const COMMENTARY_SEGMENT_PREFIX = 'comm:';

export interface ParsedCommentarySearchId {
  segmentIndex: number;
  commentator: SefariaCommentatorKey;
}

export function buildCommentarySearchSegmentId(
  segmentIndex: number,
  commentator: SefariaCommentatorKey,
): string {
  return `${COMMENTARY_SEGMENT_PREFIX}${segmentIndex}:${commentator}`;
}

export function parseCommentarySearchSegmentId(
  segmentId: string | null | undefined,
): ParsedCommentarySearchId | null {
  if (!segmentId || !segmentId.startsWith(COMMENTARY_SEGMENT_PREFIX)) {
    return null;
  }
  const rest = segmentId.slice(COMMENTARY_SEGMENT_PREFIX.length);
  const colonIdx = rest.indexOf(':');
  if (colonIdx <= 0) return null;
  const segmentIndex = Number(rest.slice(0, colonIdx));
  const commentator = rest.slice(colonIdx + 1) as SefariaCommentatorKey;
  if (!Number.isInteger(segmentIndex) || !commentator) return null;
  return { segmentIndex, commentator };
}

export function buildReaderSearchSegments(
  viewMode: ViewMode,
  sefariaData: SefariaPageData | null,
  chavrutaData: ChavrutaPageData | null,
  options: { includeCommentaries?: boolean } = {},
): SearchableSegment[] {
  if (viewMode === 'classic') {
    if (!sefariaData) return [];
    const includeCommentaries = options.includeCommentaries ?? false;
    const classicCommentaries = includeCommentaries
      ? filterCommentaries(
          sefariaData.commentaries,
          classicCommentatorKeysForTref(sefariaData.tref ?? ''),
        )
      : {};
    const segments: SearchableSegment[] = [];
    for (const segment of sefariaData.segments ?? []) {
      segments.push({
        id: String(segment.index),
        text: plainClassicSearchText(segment.he),
      });
      if (includeCommentaries) {
        const commItems = classicCommentaries[segment.index] ?? [];
        for (const item of commItems) {
          segments.push({
            id: buildCommentarySearchSegmentId(segment.index, item.commentator),
            text:
              item.commentator === 'steinsaltz'
                ? plainSteinsaltzSearchText(item.he)
                : plainClassicSearchText(item.he),
          });
        }
      }
    }
    return segments;
  }

  if (viewMode === 'steinsaltz') {
    if (!sefariaData) return [];
    return collectCommentariesWithIndex(sefariaData.commentaries, 'steinsaltz').map(
      ({ item }) => ({
        id: item.ref,
        text: plainSteinsaltzSearchText(item.he),
      }),
    );
  }

  const blocks =
    chavrutaData?.blocks && chavrutaData.blocks.length > 0
      ? chavrutaData.blocks
      : (chavrutaData?.paragraphs ?? []).map((paragraph) => ({
          kind: 'paragraph' as const,
          ...paragraph,
        }));

  const segments: SearchableSegment[] = [];
  blocks.forEach((block, index) => {
    if (block.kind === 'paragraph') {
      segments.push({
        id: `p-${index}`,
        text: plainChavrutaSearchText(block.text),
      });
    }
  });
  return segments;
}
