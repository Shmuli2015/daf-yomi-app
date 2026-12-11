import * as catalog from '../settingsSearchCatalog';
import { matchesSetting, type SearchableSetting } from '../settingsSearch';

const exportedValues = Object.values(catalog) as unknown[];
const singleItems = exportedValues.filter(
  (value): value is SearchableSetting =>
    !!value && !Array.isArray(value) && typeof (value as SearchableSetting).title === 'string',
);
const itemLists = exportedValues.filter(Array.isArray) as SearchableSetting[][];

describe('settingsSearchCatalog', () => {
  it('exports items and lists', () => {
    expect(singleItems.length).toBeGreaterThan(0);
    expect(itemLists.length).toBeGreaterThan(0);
  });

  it('gives every item a non empty title', () => {
    singleItems.forEach((item) => {
      expect(item.title.trim()).not.toBe('');
    });
  });

  it('has no empty synonyms', () => {
    singleItems.forEach((item) => {
      (item.synonyms ?? []).forEach((synonym) => {
        expect(synonym.trim()).not.toBe('');
      });
    });
  });

  it('has no duplicate titles inside a list', () => {
    itemLists.forEach((list) => {
      const titles = list.map((item) => item.title);
      expect(new Set(titles).size).toBe(titles.length);
    });
  });

  it('lets every item be found by its own title', () => {
    singleItems.forEach((item) => {
      expect(matchesSetting(item.title, item)).toBe(true);
    });
  });
});
