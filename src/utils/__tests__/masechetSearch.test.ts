import { SHAS_MASECHTOT } from '../../data/shas';
import { filterMasechtotBySearch, masechetMatchesSearch } from '../masechetSearch';

function findMasechet(en: string) {
  const match = SHAS_MASECHTOT.find((masechet) => masechet.en === en);
  if (!match) {
    throw new Error(`Missing masechet ${en}`);
  }
  return match;
}

describe('masechetMatchesSearch', () => {
  const berachot = findMasechet('Berachot');
  const gitin = findMasechet('Gitin');
  const babaKamma = findMasechet('Baba Kamma');
  const eruvin = findMasechet('Eruvin');
  const roshHashana = findMasechet('Rosh Hashana');

  it('matches Hebrew names', () => {
    expect(masechetMatchesSearch(berachot, 'ברכות')).toBe(true);
    expect(masechetMatchesSearch(berachot, 'שבת')).toBe(false);
  });

  it('matches the internal English spelling', () => {
    expect(masechetMatchesSearch(berachot, 'Berachot')).toBe(true);
    expect(masechetMatchesSearch(gitin, 'gitin')).toBe(true);
  });

  it('matches alternate English spellings', () => {
    expect(masechetMatchesSearch(berachot, 'berakhot')).toBe(true);
    expect(masechetMatchesSearch(gitin, 'gittin')).toBe(true);
    expect(masechetMatchesSearch(babaKamma, 'bava')).toBe(true);
    expect(masechetMatchesSearch(eruvin, 'eiruvin')).toBe(true);
    expect(masechetMatchesSearch(roshHashana, 'hashanah')).toBe(true);
  });

  it('rejects unrelated queries', () => {
    expect(masechetMatchesSearch(berachot, 'xyz')).toBe(false);
  });
});

describe('filterMasechtotBySearch', () => {
  it('returns the full list for an empty query', () => {
    expect(filterMasechtotBySearch(SHAS_MASECHTOT, '  ')).toHaveLength(SHAS_MASECHTOT.length);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterMasechtotBySearch(SHAS_MASECHTOT, 'xyz')).toEqual([]);
  });
});
