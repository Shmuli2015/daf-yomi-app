import {
  buildCommentaryFilterTabs,
  defaultCommentaryFilterTab,
  filterInlineCommentaries,
  formatCommentaryBadgeLabel,
  shouldShowCommentaryFilterChips,
} from '../commentaryFilters';
import type { SefariaCommentaryItem } from '../../services/sefariaTextApi';

describe('commentaryFilters', () => {
  describe('formatCommentaryBadgeLabel', () => {
    it('returns empty string when list is empty', () => {
      expect(formatCommentaryBadgeLabel([])).toBe('');
    });

    it('formats single commentator label', () => {
      const items = [{ titleHe: 'רש״י' }] as SefariaCommentaryItem[];
      expect(formatCommentaryBadgeLabel(items)).toBe('פירוש רש״י');
    });

    it('formats multiple commentators label', () => {
      const items = [
        { titleHe: 'רש״י' },
        { titleHe: 'תוספות' },
      ] as SefariaCommentaryItem[];
      expect(formatCommentaryBadgeLabel(items)).toBe('2 פירושים (רש״י, תוספות)');
    });
  });

  describe('buildCommentaryFilterTabs', () => {
    it('always includes all tab first', () => {
      const tabs = buildCommentaryFilterTabs([]);
      expect(tabs).toEqual([{ id: 'all', label: 'הכל (0)' }]);
    });

    it('orders classic commentators correctly', () => {
      const items = [
        { commentator: 'tosafot' },
        { commentator: 'rashi' },
      ] as SefariaCommentaryItem[];
      const tabs = buildCommentaryFilterTabs(items);
      expect(tabs[0]).toEqual({ id: 'all', label: 'הכל (2)' });
      expect(tabs[1].id).toBe('rashi');
      expect(tabs[2].id).toBe('tosafot');
    });

    it('keeps all tab classic-only and places steinsaltz as its own opt-in tab', () => {
      const items = [
        { commentator: 'rashi' },
        { commentator: 'tosafot' },
        { commentator: 'steinsaltz' },
      ] as SefariaCommentaryItem[];
      const tabs = buildCommentaryFilterTabs(items);
      expect(tabs).toEqual([
        { id: 'all', label: 'הכל (2)' },
        { id: 'rashi', label: 'רש״י' },
        { id: 'tosafot', label: 'תוספות' },
        { id: 'steinsaltz', label: 'שטיינזלץ' },
      ]);
      expect(defaultCommentaryFilterTab(items)).toBe('all');
      expect(shouldShowCommentaryFilterChips(tabs)).toBe(true);
      expect(filterInlineCommentaries(items, 'all').map((c) => c.commentator)).toEqual([
        'rashi',
        'tosafot',
      ]);
      expect(filterInlineCommentaries(items, 'steinsaltz').map((c) => c.commentator)).toEqual([
        'steinsaltz',
      ]);
    });

    it('omits all tab when only one classic commentator and steinsaltz exist', () => {
      const items = [
        { commentator: 'rashi' },
        { commentator: 'steinsaltz' },
      ] as SefariaCommentaryItem[];
      const tabs = buildCommentaryFilterTabs(items);
      expect(tabs).toEqual([
        { id: 'rashi', label: 'רש״י' },
        { id: 'steinsaltz', label: 'שטיינזלץ' },
      ]);
      expect(defaultCommentaryFilterTab(items)).toBe('rashi');
      expect(shouldShowCommentaryFilterChips(tabs)).toBe(true);
    });

    it('shows steinsaltz directly without chips when only steinsaltz exists', () => {
      const items = [{ commentator: 'steinsaltz' }] as SefariaCommentaryItem[];
      const tabs = buildCommentaryFilterTabs(items);
      expect(tabs).toEqual([{ id: 'steinsaltz', label: 'שטיינזלץ' }]);
      expect(defaultCommentaryFilterTab(items)).toBe('steinsaltz');
      expect(shouldShowCommentaryFilterChips(tabs)).toBe(false);
    });
  });
});
