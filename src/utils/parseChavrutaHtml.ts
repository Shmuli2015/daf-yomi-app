import type { Amud } from './dafNavigation';
import {
  chavrutaMishnahFlags,
  findPreambleStart,
  isChavrutaMishnahTitle,
  parseSectionWithBoundaries,
  peelTrailingChapterStarts,
} from './chavrutaHtml/boundaryParser';
import {
  buildAmudKey,
  buildFootnoteToken,
  chavrutaFootnoteLabel,
  gematriaToNumber,
  parseChavrutaBodyParts,
  remapFootnoteTokens,
} from './chavrutaHtml/textCleaning';
import type {
  ChavrutaAmud,
  ChavrutaBlock,
  ChavrutaBodyPart,
  ChavrutaFootnote,
  ChavrutaParagraph,
  DraftBlock,
  ParsedSection,
  PendingBoundaryBlock,
  SectionHeaderBlock,
} from './chavrutaHtml/types';

export type {
  ChavrutaAmud,
  ChavrutaBlock,
  ChavrutaBodyPart,
  ChavrutaFootnote,
  ChavrutaParagraph,
  SectionHeaderBlock,
};

export {
  buildAmudKey,
  buildFootnoteToken,
  chavrutaFootnoteLabel,
  chavrutaMishnahFlags,
  gematriaToNumber,
  isChavrutaMishnahTitle,
  parseChavrutaBodyParts,
};

const DAF_HEADING_PATTERN = /<u>\s*דף\s+([^<>\-]+?)\s*-\s*([אב])\s*<\/u>/g;

interface ChavrutaHeading {
  dafNum: number;
  amud: Amud;
  titleHe: string;
  matchIndex: number;
  contentStart: number;
}

let headingCacheHtml: string | null = null;
let headingCache: ChavrutaHeading[] | null = null;

export function releaseChavrutaHeadingCache(html?: string): void {
  if (!html || headingCacheHtml === html) {
    headingCacheHtml = null;
    headingCache = null;
  }
}

function collectChavrutaHeadings(html: string): ChavrutaHeading[] {
  const headings: ChavrutaHeading[] = [];
  const pattern = new RegExp(
    DAF_HEADING_PATTERN.source,
    DAF_HEADING_PATTERN.flags,
  );
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(html)) !== null) {
    const dafNum = gematriaToNumber(match[1]);
    if (dafNum <= 0) continue;

    headings.push({
      dafNum,
      amud: match[2] === 'ב' ? 'b' : 'a',
      titleHe: `דף ${match[1].trim()} - ${match[2]}`,
      matchIndex: match.index,
      contentStart: match.index + match[0].length,
    });
  }

  return headings;
}

function headingsForHtml(html: string): ChavrutaHeading[] {
  if (headingCacheHtml === html && headingCache) {
    return headingCache;
  }
  const headings = collectChavrutaHeadings(html);
  headingCacheHtml = html;
  headingCache = headings;
  return headings;
}

function paragraphsFromBlocks(blocks: ChavrutaBlock[]): ChavrutaParagraph[] {
  return blocks
    .filter(
      (block): block is { kind: 'paragraph' } & ChavrutaParagraph =>
        block.kind === 'paragraph',
    )
    .map(({ text, footnoteRefs }) => ({ text, footnoteRefs }));
}

function remapSectionBlocks(
  section: ParsedSection,
  footnotes: ChavrutaFootnote[],
): ChavrutaBlock[] {
  const idByLabel = new Map<string, number>();

  for (const footnote of section.footnotes) {
    const id = footnotes.length + 1;
    idByLabel.set(chavrutaFootnoteLabel(footnote), id);
    footnotes.push({
      id,
      n: footnote.n,
      suffix: footnote.suffix,
      text: footnote.text,
    });
  }

  return section.blocks.map((block) => {
    if (block.kind !== 'paragraph') return block;
    return {
      kind: 'paragraph',
      text: remapFootnoteTokens(block.text, idByLabel)
        .replace(/\s+/g, ' ')
        .trim(),
      footnoteRefs: block.footnoteLabels
        .map((label) => idByLabel.get(label))
        .filter((id): id is number => id !== undefined),
    };
  });
}

function mergeSections(
  dafNum: number,
  amud: Amud,
  titleHe: string,
  sections: ParsedSection[],
): ChavrutaAmud {
  const footnotes: ChavrutaFootnote[] = [];
  const blocks = sections.flatMap((section) =>
    remapSectionBlocks(section, footnotes),
  );

  return {
    dafNum,
    amud,
    titleHe,
    blocks,
    paragraphs: paragraphsFromBlocks(blocks),
    footnotes,
  };
}

function firstSectionStart(
  html: string,
  heading: { matchIndex: number; contentStart: number },
): number {
  const preambleStart = findPreambleStart(html, heading.matchIndex);
  return preambleStart < heading.matchIndex
    ? preambleStart
    : heading.contentStart;
}

function parseHeadingSection(
  html: string,
  headings: ChavrutaHeading[],
  index: number,
): ParsedSection {
  const heading = headings[index];
  const sectionEnd =
    index + 1 < headings.length ? headings[index + 1].matchIndex : html.length;
  const sectionStart =
    index === 0 ? firstSectionStart(html, heading) : heading.contentStart;
  return parseSectionWithBoundaries(html.slice(sectionStart, sectionEnd));
}

export function parseChavrutaAmudFromHtml(
  html: string,
  dafNum: number,
  amud: Amud,
): ChavrutaAmud | null {
  const headings = headingsForHtml(html);
  const matching = headings
    .map((heading, index) => ({ heading, index }))
    .filter(
      ({ heading }) => heading.dafNum === dafNum && heading.amud === amud,
    );

  if (matching.length === 0) {
    return null;
  }

  const sections: ParsedSection[] = [];
  for (const { index } of matching) {
    const parsed = parseHeadingSection(html, headings, index);
    if (parsed.blocks.length === 0 && parsed.footnotes.length === 0) {
      continue;
    }
    sections.push(parsed);
  }

  if (sections.length === 0) {
    return null;
  }

  return mergeSections(dafNum, amud, matching[0].heading.titleHe, sections);
}

export function parseChavrutaDocument(html: string): ChavrutaAmud[] {
  const headings = headingsForHtml(html);

  type GroupedAmud = {
    dafNum: number;
    amud: Amud;
    titleHe: string;
    sections: ParsedSection[];
  };

  const order: string[] = [];
  const grouped = new Map<string, GroupedAmud>();
  let pendingStarts: PendingBoundaryBlock[] = [];

  const prependPending = (blocks: DraftBlock[]): DraftBlock[] => {
    if (pendingStarts.length === 0) return blocks;
    const leading = pendingStarts;
    pendingStarts = [];
    return [...leading, ...blocks];
  };

  headings.forEach((heading, index) => {
    const parsed = parseHeadingSection(html, headings, index);
    if (parsed.blocks.length === 0 && parsed.footnotes.length === 0) return;

    const key = buildAmudKey(heading.dafNum, heading.amud);
    const existing = grouped.get(key);

    if (existing) {
      existing.sections.push({
        ...parsed,
        blocks: parsed.blocks,
      });
      return;
    }

    order.push(key);
    grouped.set(key, {
      dafNum: heading.dafNum,
      amud: heading.amud,
      titleHe: heading.titleHe,
      sections: [{ ...parsed, blocks: prependPending(parsed.blocks) }],
    });
  });

  const finalized: ChavrutaAmud[] = [];

  order.forEach((key, index) => {
    const entry = grouped.get(key)!;
    const merged = mergeSections(
      entry.dafNum,
      entry.amud,
      entry.titleHe,
      entry.sections,
    );
    const isLast = index === order.length - 1;
    if (isLast) {
      if (merged.blocks.length > 0 || merged.footnotes.length > 0) {
        finalized.push(merged);
      }
      return;
    }

    const peeled = peelTrailingChapterStarts(merged.blocks);
    pendingStarts = peeled.trailingStarts;
    const nextKey = order[index + 1];
    const nextEntry = grouped.get(nextKey);
    if (nextEntry && nextEntry.sections[0]) {
      nextEntry.sections[0] = {
        ...nextEntry.sections[0],
        blocks: prependPending(nextEntry.sections[0].blocks),
      };
    }

    if (peeled.blocks.length > 0 || merged.footnotes.length > 0) {
      finalized.push({
        ...merged,
        blocks: peeled.blocks,
        paragraphs: paragraphsFromBlocks(peeled.blocks),
      });
    }
  });

  return finalized;
}

const amudLookup = new WeakMap<ChavrutaAmud[], Map<string, ChavrutaAmud>>();

export function findChavrutaAmud(
  amudim: ChavrutaAmud[],
  dafNum: number,
  amud: Amud,
): ChavrutaAmud | null {
  let lookup = amudLookup.get(amudim);
  if (!lookup) {
    lookup = new Map();
    for (const item of amudim) {
      lookup.set(`${item.dafNum}:${item.amud}`, item);
    }
    amudLookup.set(amudim, lookup);
  }
  return lookup.get(`${dafNum}:${amud}`) ?? null;
}
