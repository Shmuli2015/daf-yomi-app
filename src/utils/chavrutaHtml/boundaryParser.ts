import type { ChapterEndBlock, ChapterStartBlock } from '../chapterBoundaries';
import { parseAmudSection } from './spanParser';
import {
  chavrutaFootnoteLabel,
  compareDraftFootnotes,
  decodeEntities,
  FOOTNOTE_TOKEN_PATTERN,
  RAW_FOOTNOTE_TOKEN_PATTERN,
  stripFootnoteTokens,
} from './textCleaning';
import type {
  ChavrutaBlock,
  DraftBlock,
  DraftFootnote,
  ParsedSection,
  PendingBoundaryBlock,
  SectionHeaderBlock,
} from './types';

const SECTION_HEADING_PATTERN = /<u>\s*([^<]{1,100}?)\s*<\/u>/gi;

const SECTION_DELIMITER_PATTERN =
  /<(?:b|u|span)\b[^>]*>(?:&nbsp;|\s)*(מתניתין|מתני['׳]|משנה|גמרא|גמ['׳]|הלכה)(?:&nbsp;|\s)*:?(?:&nbsp;|\s)*<\/(?:b|u|span)>/gi;

const SECTION_DELIMITER_TEXT_PATTERN =
  /^(?:מתניתין|מתני['׳]|משנה|גמרא|גמ['׳]|הלכה)\s*:?$/;

const BODY_START_MARKERS = [
  '<!--BODY_START-->',
  '<!--END_PARTIAL_PREFIX-->',
  '<!--_LSTART-->',
];

const LEAKED_SECTION_TITLE_PATTERN = /^(פרק\s+\S|הקדמה|פתיחה|סוגית\s)/;

const HADARAN_PATTERN = /הדרן\s+עלך\s+(?:פרק\s+)?([^<]{1,80}?)(?=<|$)/gi;

const SALIKA_PATTERN = /וסליקא\s+לה\s+מסכת\s+([^<]{1,40}?)(?=<|$)/gi;

interface LocatedBoundary {
  index: number;
  end: number;
  block: ChapterStartBlock | ChapterEndBlock | SectionHeaderBlock;
}

function cleanMarkerTitle(raw: string): string {
  return decodeEntities(raw)
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[:.,;]+$/g, '')
    .trim();
}

function isDafHeadingTitle(titleHe: string): boolean {
  return /^דף\s+\S+\s*-\s*[אב]\s*$/.test(titleHe);
}

function isSectionDelimiterTitle(text: string): boolean {
  return SECTION_DELIMITER_TEXT_PATTERN.test(text.trim());
}

function isInsideOpenSpan(html: string, index: number): boolean {
  const tagPattern = /<\/?span\b[^>]*>/gi;
  let depth = 0;
  let match: RegExpExecArray | null;

  while ((match = tagPattern.exec(html)) !== null) {
    if (match.index >= index) break;
    if (match[0].startsWith('</')) {
      depth = Math.max(0, depth - 1);
    } else {
      depth += 1;
    }
  }

  return depth > 0;
}

function cleanSectionHeading(raw: string): string | null {
  const titleHe = cleanMarkerTitle(raw);
  if (!titleHe || isDafHeadingTitle(titleHe)) return null;
  return titleHe;
}

function isLeakedSectionTitle(plain: string): boolean {
  return (
    plain.length <= 80 &&
    !plain.includes('?') &&
    LEAKED_SECTION_TITLE_PATTERN.test(plain)
  );
}

function findBodyMarkerIndex(html: string): number {
  for (const marker of BODY_START_MARKERS) {
    const index = html.indexOf(marker);
    if (index >= 0) return index;
  }
  return -1;
}

export function findPreambleStart(html: string, firstDafIndex: number): number {
  if (firstDafIndex <= 0) return firstDafIndex;

  const bodyMarker = findBodyMarkerIndex(html);
  const searchFrom =
    bodyMarker >= 0 && bodyMarker < firstDafIndex ? bodyMarker : 0;
  const slice = html.slice(searchFrom, firstDafIndex);
  const pattern = new RegExp(
    SECTION_HEADING_PATTERN.source,
    SECTION_HEADING_PATTERN.flags,
  );
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(slice)) !== null) {
    const titleHe = cleanSectionHeading(match[1] ?? '');
    if (!titleHe) continue;
    return searchFrom + match.index;
  }

  if (bodyMarker >= 0 && bodyMarker < firstDafIndex) {
    return bodyMarker;
  }

  return firstDafIndex;
}

function cleanHadaranTitle(raw: string): string {
  return cleanMarkerTitle(raw)
    .split(/וסליקא|בריך/)[0]
    .trim()
    .replace(/^פרק\s+/, '')
    .trim();
}

function collectBoundaryMarkers(html: string): LocatedBoundary[] {
  const markers: LocatedBoundary[] = [];

  const startPattern = new RegExp(
    SECTION_HEADING_PATTERN.source,
    SECTION_HEADING_PATTERN.flags,
  );
  let startMatch: RegExpExecArray | null;
  while ((startMatch = startPattern.exec(html)) !== null) {
    if (isInsideOpenSpan(html, startMatch.index)) continue;
    const titleHe = cleanSectionHeading(startMatch[1] ?? '');
    if (!titleHe) continue;
    if (isSectionDelimiterTitle(titleHe)) {
      markers.push({
        index: startMatch.index,
        end: startMatch.index + startMatch[0].length,
        block: { kind: 'sectionHeader', titleHe: cleanMarkerTitle(titleHe) },
      });
      continue;
    }
    markers.push({
      index: startMatch.index,
      end: startMatch.index + startMatch[0].length,
      block: { kind: 'chapterStart', titleHe },
    });
  }

  const delimiterPattern = new RegExp(
    SECTION_DELIMITER_PATTERN.source,
    SECTION_DELIMITER_PATTERN.flags,
  );
  let delimMatch: RegExpExecArray | null;
  while ((delimMatch = delimiterPattern.exec(html)) !== null) {
    if (isInsideOpenSpan(html, delimMatch.index)) continue;
    const rawTitle = delimMatch[1] ?? '';
    const titleHe = cleanMarkerTitle(rawTitle);
    if (!titleHe) continue;
    markers.push({
      index: delimMatch.index,
      end: delimMatch.index + delimMatch[0].length,
      block: { kind: 'sectionHeader', titleHe },
    });
  }

  const hadaranPattern = new RegExp(HADARAN_PATTERN.source, HADARAN_PATTERN.flags);
  let hadaranMatch: RegExpExecArray | null;
  while ((hadaranMatch = hadaranPattern.exec(html)) !== null) {
    if (isInsideOpenSpan(html, hadaranMatch.index)) continue;
    const titleHe = cleanHadaranTitle(hadaranMatch[1] ?? '');
    markers.push({
      index: hadaranMatch.index,
      end: hadaranMatch.index + hadaranMatch[0].length,
      block: { kind: 'chapterEnd', titleHe },
    });
  }

  const salikaPattern = new RegExp(SALIKA_PATTERN.source, SALIKA_PATTERN.flags);
  let salikaMatch: RegExpExecArray | null;
  while ((salikaMatch = salikaPattern.exec(html)) !== null) {
    if (isInsideOpenSpan(html, salikaMatch.index)) continue;
    const masechetHe = cleanMarkerTitle(salikaMatch[1] ?? '');
    const nearbyEnd = [...markers]
      .reverse()
      .find(
        (marker) =>
          marker.block.kind === 'chapterEnd' &&
          marker.index <= salikaMatch!.index &&
          salikaMatch!.index - marker.end <= 300,
      );

    if (nearbyEnd && nearbyEnd.block.kind === 'chapterEnd') {
      nearbyEnd.block = {
        ...nearbyEnd.block,
        isMasechetEnd: true,
        masechetHe: masechetHe || nearbyEnd.block.masechetHe,
      };
      continue;
    }

    markers.push({
      index: salikaMatch.index,
      end: salikaMatch.index + salikaMatch[0].length,
      block: {
        kind: 'chapterEnd',
        titleHe: '',
        isMasechetEnd: true,
        masechetHe: masechetHe || undefined,
      },
    });
  }

  return markers.sort((a, b) => a.index - b.index || a.end - b.end);
}

function paragraphHasFootnoteRefs(block: {
  text: string;
  footnoteLabels: string[];
}): boolean {
  if (block.footnoteLabels.length > 0) return true;
  return (
    new RegExp(RAW_FOOTNOTE_TOKEN_PATTERN.source).test(block.text) ||
    new RegExp(FOOTNOTE_TOKEN_PATTERN.source).test(block.text)
  );
}

function classifyLeakedParagraph(
  text: string,
): ChapterStartBlock | ChapterEndBlock | SectionHeaderBlock | 'drop' | null {
  const plain = stripFootnoteTokens(text.replace(/\*\*/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return 'drop';
  if (isDafHeadingTitle(plain)) return 'drop';

  if (isSectionDelimiterTitle(plain)) {
    return { kind: 'sectionHeader', titleHe: cleanMarkerTitle(plain) };
  }

  if (isLeakedSectionTitle(plain)) {
    return { kind: 'chapterStart', titleHe: plain };
  }

  const hadaranMatch = plain.match(/^הדרן\s+עלך\s+(?:פרק\s+)?(.+)$/);
  if (hadaranMatch) {
    return { kind: 'chapterEnd', titleHe: cleanHadaranTitle(hadaranMatch[1]) };
  }

  const salikaMatch = plain.match(/^וסליקא\s+לה\s+מסכת\s+(.+)$/);
  if (salikaMatch) {
    return {
      kind: 'chapterEnd',
      titleHe: '',
      isMasechetEnd: true,
      masechetHe: cleanMarkerTitle(salikaMatch[1]),
    };
  }

  return null;
}

function blocksFromParsedSection(parsed: ParsedSection): DraftBlock[] {
  const blocks: DraftBlock[] = [];
  for (const block of parsed.blocks) {
    if (block.kind !== 'paragraph') {
      blocks.push(block);
      continue;
    }

    if (paragraphHasFootnoteRefs(block)) {
      blocks.push(block);
      continue;
    }

    const leaked = classifyLeakedParagraph(block.text);
    if (leaked === 'drop') continue;
    if (leaked) {
      blocks.push(leaked);
      continue;
    }
    blocks.push(block);
  }
  return blocks;
}

function dedupeBoundaryBlocks(blocks: DraftBlock[]): DraftBlock[] {
  const result: DraftBlock[] = [];
  for (const block of blocks) {
    const prev = result[result.length - 1];
    if (prev && block.kind !== 'paragraph' && prev.kind === block.kind) {
      if (block.kind === 'chapterStart' && prev.kind === 'chapterStart') {
        if (prev.titleHe === block.titleHe) continue;
      }
      if (block.kind === 'chapterEnd' && prev.kind === 'chapterEnd') {
        result[result.length - 1] = {
          kind: 'chapterEnd',
          titleHe: prev.titleHe || block.titleHe,
          isMasechetEnd: Boolean(prev.isMasechetEnd || block.isMasechetEnd),
          masechetHe: prev.masechetHe || block.masechetHe,
        };
        continue;
      }
      if (block.kind === 'sectionHeader' && prev.kind === 'sectionHeader') {
        if (prev.titleHe === block.titleHe) continue;
      }
    }
    result.push(block);
  }
  return result;
}

export function parseSectionWithBoundaries(section: string): ParsedSection {
  const markers = collectBoundaryMarkers(section);
  if (markers.length === 0) {
    const parsed = parseAmudSection(section);
    return {
      blocks: dedupeBoundaryBlocks(blocksFromParsedSection(parsed)),
      footnotes: parsed.footnotes,
    };
  }

  const blocks: DraftBlock[] = [];
  const footnotes: DraftFootnote[] = [];
  let cursor = 0;

  const consumeSlice = (slice: string) => {
    if (!slice.trim()) return;
    const parsed = parseAmudSection(slice);
    blocks.push(...blocksFromParsedSection(parsed));
    for (const footnote of parsed.footnotes) {
      const label = chavrutaFootnoteLabel(footnote);
      if (footnotes.some((item) => chavrutaFootnoteLabel(item) === label)) {
        continue;
      }
      footnotes.push(footnote);
    }
  };

  for (const marker of markers) {
    if (marker.index < cursor) continue;
    consumeSlice(section.slice(cursor, marker.index));
    blocks.push(marker.block);
    cursor = marker.end;
  }
  consumeSlice(section.slice(cursor));

  footnotes.sort(compareDraftFootnotes);
  return {
    blocks: dedupeBoundaryBlocks(blocks),
    footnotes,
  };
}

export function peelTrailingChapterStarts(blocks: ChavrutaBlock[]): {
  blocks: ChavrutaBlock[];
  trailingStarts: PendingBoundaryBlock[];
} {
  let end = blocks.length;
  while (
    end > 0 &&
    (blocks[end - 1].kind === 'chapterStart' ||
      blocks[end - 1].kind === 'sectionHeader')
  ) {
    end -= 1;
  }

  const trailingStarts = blocks
    .slice(end)
    .filter(
      (block): block is PendingBoundaryBlock =>
        block.kind === 'chapterStart' || block.kind === 'sectionHeader',
    );

  return { blocks: blocks.slice(0, end), trailingStarts };
}

export function isChavrutaMishnahTitle(titleHe: string): boolean {
  return titleHe.includes('מתני') || titleHe.includes('משנה');
}

function detectInitialChavrutaMishnahState(blocks: ChavrutaBlock[]): boolean {
  for (const block of blocks) {
    if (block.kind === 'chapterEnd' || block.kind === 'chapterStart') {
      return false;
    }
    if (block.kind === 'sectionHeader') {
      return !isChavrutaMishnahTitle(block.titleHe);
    }
  }
  return false;
}

export function chavrutaMishnahFlags(blocks: ChavrutaBlock[]): boolean[] {
  let inMishnah = detectInitialChavrutaMishnahState(blocks);
  return blocks.map((block) => {
    if (block.kind === 'chapterEnd' || block.kind === 'chapterStart') {
      inMishnah = false;
      return false;
    }
    if (block.kind === 'sectionHeader') {
      inMishnah = isChavrutaMishnahTitle(block.titleHe);
      return false;
    }
    if (block.kind !== 'paragraph') {
      return false;
    }
    return inMishnah;
  });
}
