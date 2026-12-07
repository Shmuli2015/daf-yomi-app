import type { ChapterEndBlock, ChapterStartBlock } from '../chapterBoundaries';
import type { Amud } from '../dafNavigation';

export interface ChavrutaFootnote {
  id: number;
  n: number;
  suffix: string;
  text: string;
}

export interface ChavrutaParagraph {
  text: string;
  footnoteRefs: number[];
}

export interface SectionHeaderBlock {
  kind: 'sectionHeader';
  titleHe: string;
}

export type ChavrutaBlock =
  | ({ kind: 'paragraph' } & ChavrutaParagraph)
  | ChapterStartBlock
  | ChapterEndBlock
  | SectionHeaderBlock;

export interface ChavrutaAmud {
  dafNum: number;
  amud: Amud;
  titleHe: string;
  blocks: ChavrutaBlock[];
  paragraphs: ChavrutaParagraph[];
  footnotes: ChavrutaFootnote[];
}

export type ChavrutaBodyPart =
  | { kind: 'text'; text: string; isGemara: boolean }
  | { kind: 'footnote'; id: number };

export interface DraftFootnote {
  n: number;
  suffix: string;
  text: string;
}

export interface DraftParagraph {
  text: string;
  footnoteLabels: string[];
}

export type DraftBlock =
  | ({ kind: 'paragraph' } & DraftParagraph)
  | ChapterStartBlock
  | ChapterEndBlock
  | SectionHeaderBlock;

export interface ParsedSection {
  blocks: DraftBlock[];
  footnotes: DraftFootnote[];
}

export type PendingBoundaryBlock = ChapterStartBlock | SectionHeaderBlock;
