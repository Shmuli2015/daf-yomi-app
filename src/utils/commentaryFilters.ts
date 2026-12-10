import type { SefariaCommentaryItem } from '../services/sefariaTextApi';
import {
  CLASSIC_COMMENTATOR_KEYS,
  COMMENTATOR_TITLE_HE,
  MISHNAH_COMMENTATOR_KEYS,
  SHEKALIM_COMMENTATOR_KEYS,
  TAMID_COMMENTATOR_KEYS,
  type SefariaCommentatorKey,
} from './sefariaCommentators';
import type { CommentaryFilterTab } from '../components/SefariaReader/CommentaryFilterChips';

const ORDERED_COMMENTATOR_KEYS: readonly SefariaCommentatorKey[] = Array.from(
  new Set<SefariaCommentatorKey>([
    ...CLASSIC_COMMENTATOR_KEYS,
    ...SHEKALIM_COMMENTATOR_KEYS,
    ...MISHNAH_COMMENTATOR_KEYS,
    ...TAMID_COMMENTATOR_KEYS,
  ]),
);

function presentOrderedKeys(commentaries: SefariaCommentaryItem[]): {
  classicOrdered: SefariaCommentatorKey[];
  hasSteinsaltz: boolean;
  classicCount: number;
} {
  const present = new Set(commentaries.map((item) => item.commentator));
  const classicOrdered = ORDERED_COMMENTATOR_KEYS.filter(
    (key) => key !== 'steinsaltz' && present.has(key),
  );
  const classicCount = commentaries.filter((item) => item.commentator !== 'steinsaltz').length;
  return {
    classicOrdered,
    hasSteinsaltz: present.has('steinsaltz'),
    classicCount,
  };
}

export function defaultCommentaryFilterTab(commentaries: SefariaCommentaryItem[]): string {
  const { classicOrdered, hasSteinsaltz } = presentOrderedKeys(commentaries);
  if (classicOrdered.length >= 2) return 'all';
  if (classicOrdered.length === 1) return classicOrdered[0];
  if (hasSteinsaltz) return 'steinsaltz';
  return 'all';
}

export function buildCommentaryFilterTabs(
  commentaries: SefariaCommentaryItem[],
): CommentaryFilterTab[] {
  if (commentaries.length === 0) {
    return [{ id: 'all', label: 'הכל (0)' }];
  }

  const { classicOrdered, hasSteinsaltz, classicCount } = presentOrderedKeys(commentaries);

  if (classicOrdered.length === 0 && hasSteinsaltz) {
    return [{ id: 'steinsaltz', label: COMMENTATOR_TITLE_HE.steinsaltz }];
  }

  if (classicOrdered.length === 1 && hasSteinsaltz) {
    const key = classicOrdered[0];
    return [
      { id: key, label: COMMENTATOR_TITLE_HE[key] },
      { id: 'steinsaltz', label: COMMENTATOR_TITLE_HE.steinsaltz },
    ];
  }

  const tabs: CommentaryFilterTab[] = [
    { id: 'all', label: `הכל (${classicCount})` },
    ...classicOrdered.map((key) => ({ id: key, label: COMMENTATOR_TITLE_HE[key] })),
  ];
  if (hasSteinsaltz) {
    tabs.push({ id: 'steinsaltz', label: COMMENTATOR_TITLE_HE.steinsaltz });
  }
  return tabs;
}

export function shouldShowCommentaryFilterChips(tabs: CommentaryFilterTab[]): boolean {
  return tabs.length > 2 || (tabs.length === 2 && tabs[0].id !== 'all');
}

export function filterInlineCommentaries(
  commentaries: SefariaCommentaryItem[],
  activeTab: string,
): SefariaCommentaryItem[] {
  if (activeTab === 'all') {
    return commentaries.filter((item) => item.commentator !== 'steinsaltz');
  }
  return commentaries.filter((item) => item.commentator === activeTab);
}

export function formatCommentaryBadgeLabel(commList: SefariaCommentaryItem[]): string {
  if (!commList || commList.length === 0) return '';
  const commentators = Array.from(new Set(commList.map((c) => c.titleHe))).filter(Boolean);
  if (commentators.length === 1) {
    return `פירוש ${commentators[0]}`;
  }
  return `${commentators.length} פירושים (${commentators.join(', ')})`;
}
