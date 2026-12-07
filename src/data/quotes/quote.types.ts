export type QuoteCategory =
  | 'chazal'
  | 'tanakh'
  | 'avot'
  | 'gedolim'
  | 'chassidut'
  | 'daf_yomi'
  | 'inspiration';

export interface DafYomiQuote {
  id: string;
  text: string;
  source?: string;
  author?: string;
  category: QuoteCategory;
  dafYomiOnly?: boolean;
}
