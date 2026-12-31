import { plainClassicSearchText } from './readerSearchText';

const MARKS = '[\\u0591-\\u05C7]*';
const NOT_AFTER_LETTER = '(?<![\\u05D0-\\u05EA\\u0591-\\u05C7])';
const NOT_BEFORE_LETTER = '(?![\\u05D0-\\u05EA])';
const GERESH = "['\\u05F3\\u2019]";
const PREFIXES = `((?:[\\u05D1\\u05D3\\u05D5\\u05DB\\u05DC\\u05DE\\u05E9]${MARKS}){0,2})`;
const PREFIX_ABSORBING_ARTICLE = new RegExp(`[\\u05D1\\u05DB\\u05DC]${MARKS}$`);

function lettersWithMarks(letters: string): string {
  return [...letters].map((letter) => `${letter}${MARKS}`).join('');
}

function abbreviation(letters: string): RegExp {
  return new RegExp(
    `${NOT_AFTER_LETTER}${lettersWithMarks(letters)}${GERESH}${NOT_BEFORE_LETTER}`,
    'g',
  );
}

const ABBREVIATIONS: ReadonlyArray<[RegExp, string]> = [
  [abbreviation('מתני'), 'מַתְנִיתִין'],
  [abbreviation('גמ'), 'גְּמָרָא'],
  [abbreviation('וגו'), 'וְגוֹמֵר'],
  [abbreviation('וכו'), 'וְכוּלֵּי'],
  [abbreviation('כו'), 'כּוּלֵּי'],
  [abbreviation('ר'), 'רַבִּי'],
];

const DIVINE_NAMES: ReadonlyArray<RegExp> = [
  new RegExp(
    `${NOT_AFTER_LETTER}${PREFIXES}\\u05D4${MARKS}${GERESH}${NOT_BEFORE_LETTER}`,
    'g',
  ),
  new RegExp(
    `${NOT_AFTER_LETTER}${PREFIXES}${lettersWithMarks('יהוה')}${NOT_BEFORE_LETTER}`,
    'g',
  ),
];

const LOOSE_QUOTES = /(?<![\u05D0-\u05EA\u0591-\u05C7])["\u05F4\u201C\u201D]|["\u05F4\u201C\u201D](?![\u05D0-\u05EA])/g;

function spokenDivineName(_match: string, prefix: string): string {
  return PREFIX_ABSORBING_ARTICLE.test(prefix) ? `${prefix}שֵּׁם` : `${prefix}הַשֵּׁם`;
}

export function normalizeSpeechText(raw: string): string {
  let text = plainClassicSearchText(raw ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/\*+/g, '')
    .replace(/\([^()]*\)\s*(?=\[)/g, '')
    .replace(/[()[\]]/g, '')
    .replace(/\u05BE/g, ' ')
    .replace(/\s+[-\u2013]+\s+/g, ', ');

  for (const pattern of DIVINE_NAMES) {
    text = text.replace(pattern, spokenDivineName);
  }
  for (const [pattern, spoken] of ABBREVIATIONS) {
    text = text.replace(pattern, spoken);
  }

  return text
    .replace(LOOSE_QUOTES, '')
    .replace(/\s+/g, ' ')
    .trim();
}
