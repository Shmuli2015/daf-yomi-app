import type { ViewMode } from '../components/SefariaReader/ReaderToolbar';
import { parseChavrutaBodyParts } from './parseChavrutaHtml';

export interface ModeScrollSnapshot {
  offset: number;
  segmentIndex: number | null;
  anchorText: string | null;
  progress: number;
  updatedAt: number;
}

export interface SyncTarget {
  segmentIndex: number | null;
  anchorText: string | null;
  progress: number | null;
}

const MIN_TEXT_MATCH_SCORE = 3;
const MAX_QUERY_WORDS = 28;

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function normalizeSyncHebrewWords(rawText: string): string[] {
  const cleaned = rawText
    .replace(/[\u0591-\u05C7]/g, '')
    .replace(/\{\{\d+\}\}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^א-ת\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return [];
  return cleaned.split(' ').filter((word) => word.length >= 2);
}

export function extractChavrutaGemaraText(rawText: string): string {
  const parts = parseChavrutaBodyParts(rawText);
  const gemaraParts = parts
    .filter((part): part is { kind: 'text'; text: string; isGemara: boolean } =>
      part.kind === 'text' && part.isGemara,
    )
    .map((part) => part.text);

  if (gemaraParts.length > 0) {
    return gemaraParts.join(' ');
  }

  return parts
    .filter((part): part is { kind: 'text'; text: string; isGemara: boolean } =>
      part.kind === 'text',
    )
    .map((part) => part.text)
    .join(' ');
}

function buildBigrams(words: ReadonlyArray<string>): Set<string> {
  const bigrams = new Set<string>();
  for (let i = 0; i < words.length - 1; i += 1) {
    bigrams.add(`${words[i]} ${words[i + 1]}`);
  }
  return bigrams;
}

export function findBestMatchingBlockByText(
  blockTexts: ReadonlyArray<string | null>,
  queryText: string,
  hintProgress: number | null = null,
): number | null {
  const queryWords = normalizeSyncHebrewWords(queryText).slice(0, MAX_QUERY_WORDS);
  if (queryWords.length === 0 || blockTexts.length === 0) {
    return null;
  }

  const queryWordSet = new Set(queryWords.filter((word) => word.length >= 3));
  const queryBigrams = buildBigrams(queryWords);
  const expectedIndex =
    hintProgress != null && blockTexts.length > 1
      ? clampProgress(hintProgress) * (blockTexts.length - 1)
      : null;

  let bestIndex: number | null = null;
  let bestScore = 0;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let i = 0; i < blockTexts.length; i += 1) {
    const candidateRaw = blockTexts[i];
    if (!candidateRaw) continue;
    const candidateWords = normalizeSyncHebrewWords(candidateRaw);
    if (candidateWords.length === 0) continue;

    let score = 0;
    const candidateWordSet = new Set(candidateWords);
    queryWordSet.forEach((word) => {
      if (candidateWordSet.has(word)) {
        score += 1;
      }
    });

    if (queryBigrams.size > 0 && candidateWords.length > 1) {
      const candidateBigrams = buildBigrams(candidateWords);
      queryBigrams.forEach((bigram) => {
        if (candidateBigrams.has(bigram)) {
          score += 3;
        }
      });
    }

    if (score < MIN_TEXT_MATCH_SCORE) continue;

    const distance = expectedIndex != null ? Math.abs(i - expectedIndex) : i;
    if (score > bestScore || (score === bestScore && distance < bestDistance)) {
      bestScore = score;
      bestIndex = i;
      bestDistance = distance;
    }
  }

  return bestIndex;
}

export function resolveSyncTargetForMode(
  targetMode: ViewMode,
  snapshots: Partial<Record<ViewMode, ModeScrollSnapshot>>,
  lastActiveMode: ViewMode | null,
): SyncTarget | null {
  if (!lastActiveMode || lastActiveMode === targetMode) {
    return null;
  }
  const source = snapshots[lastActiveMode];
  if (!source) {
    return null;
  }
  const target = snapshots[targetMode];
  if (target && target.updatedAt >= source.updatedAt) {
    return null;
  }

  const sharesSefariaSegments =
    (lastActiveMode === 'classic' && targetMode === 'steinsaltz') ||
    (lastActiveMode === 'steinsaltz' && targetMode === 'classic');

  if (sharesSefariaSegments && source.segmentIndex != null && source.segmentIndex > 0) {
    return {
      segmentIndex: source.segmentIndex,
      anchorText: source.anchorText,
      progress: clampProgress(source.progress),
    };
  }

  if (source.anchorText && source.anchorText.trim().length > 0 && source.offset > 10) {
    return {
      segmentIndex: null,
      anchorText: source.anchorText,
      progress: clampProgress(source.progress),
    };
  }

  if (source.progress > 0.02) {
    return {
      segmentIndex: null,
      anchorText: source.anchorText,
      progress: clampProgress(source.progress),
    };
  }

  return null;
}

export function findNearestBlockIndexForSegment(
  segmentIndexByBlock: ReadonlyArray<number | null>,
  targetSegmentIndex: number,
): number | null {
  let bestBlockIndex: number | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let blockIdx = 0; blockIdx < segmentIndexByBlock.length; blockIdx += 1) {
    const segIdx = segmentIndexByBlock[blockIdx];
    if (segIdx == null) continue;
    const distance = Math.abs(segIdx - targetSegmentIndex);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestBlockIndex = blockIdx;
      if (distance === 0) break;
    }
  }

  return bestBlockIndex;
}

export function resolveBlockIndexForProgress(
  blockCount: number,
  progress: number,
): number | null {
  if (blockCount <= 1) return null;
  const clamped = clampProgress(progress);
  if (clamped <= 0) return 0;
  return Math.min(blockCount - 1, Math.round(clamped * (blockCount - 1)));
}
