import { SHAS_MASECHTOT } from '../shas';
import {
  SIYUM_MASECHET_NAMES_NIQQUD,
  getSiyumMasechetName,
} from '../siyumMasechetNames';
import {
  SIYUM_KADDISH_YATZMACH_PHRASE,
  SIYUM_MASECHET_PLACEHOLDER,
  SIYUM_NUSACH_SECTIONS,
  fillSiyumNusachMasechet,
  getSiyumNusachSections,
} from '../siyumNusach';

const NIKUD_PATTERN = /[\u0591-\u05C7]/;

describe('siyumNusach', () => {
  it('replaces every masechet placeholder with the selected name', () => {
    const filled = fillSiyumNusachMasechet(
      `מַסֶּכֶת ${SIYUM_MASECHET_PLACEHOLDER} ושוב ${SIYUM_MASECHET_PLACEHOLDER}`,
      'בְּרָכוֹת',
    );
    expect(filled).toBe('מַסֶּכֶת בְּרָכוֹת ושוב בְּרָכוֹת');
    expect(filled.includes(SIYUM_MASECHET_PLACEHOLDER)).toBe(false);
  });

  it('fills four placeholders across the liturgy sections with vocalized masechet names', () => {
    const placeholderCount = SIYUM_NUSACH_SECTIONS.reduce(
      (count, section) =>
        count + section.body.split(SIYUM_MASECHET_PLACEHOLDER).length - 1,
      0,
    );
    expect(placeholderCount).toBe(4);

    const sections = getSiyumNusachSections('שבת');
    const joined = sections.map((section) => section.body).join('\n');
    expect(joined.includes(SIYUM_MASECHET_PLACEHOLDER)).toBe(false);
    expect(joined.split('שַׁבָּת').length - 1).toBe(4);
  });

  it('includes vowel points in every liturgy section body', () => {
    for (const section of SIYUM_NUSACH_SECTIONS) {
      expect(NIKUD_PATTERN.test(section.body)).toBe(true);
    }
  });

  it('keeps section titles and notes without vowel points', () => {
    for (const section of SIYUM_NUSACH_SECTIONS) {
      expect(NIKUD_PATTERN.test(section.title)).toBe(false);
      if (section.note) {
        expect(NIKUD_PATTERN.test(section.note)).toBe(false);
      }
    }
  });

  it('maps every masechet in shas to a vocalized name', () => {
    expect(Object.keys(SIYUM_MASECHET_NAMES_NIQQUD).length).toBe(SHAS_MASECHTOT.length);
    for (const masechet of SHAS_MASECHTOT) {
      const vocalized = getSiyumMasechetName(masechet.he);
      expect(NIKUD_PATTERN.test(vocalized)).toBe(true);
    }
  });

  it('falls back to the original name when unmapped', () => {
    expect(getSiyumMasechetName('מסכת חדשה')).toBe('מסכת חדשה');
  });

  it('keeps the hadran triple-recitation note', () => {
    const hadran = SIYUM_NUSACH_SECTIONS.find((section) => section.id === 'hadran');
    expect(hadran?.note).toBe('נאמר שלוש פעמים');
  });

  it('omits yatzmach purkaneh in ashkenaz kaddish by default', () => {
    const kaddish = getSiyumNusachSections('ברכות').find((section) => section.id === 'kaddish');
    expect(kaddish?.body.includes(SIYUM_KADDISH_YATZMACH_PHRASE)).toBe(false);
  });

  it('includes yatzmach purkaneh and sfard closing in sfard kaddish', () => {
    const kaddish = getSiyumNusachSections('ברכות', 'sfard').find(
      (section) => section.id === 'kaddish',
    );
    expect(kaddish?.body.includes(`בְּמַלְכוּתֵהּ וִיקָרֵהּ, ${SIYUM_KADDISH_YATZMACH_PHRASE},`)).toBe(
      true,
    );
    expect(kaddish?.body.includes('חַיִּים וְשָׂבָע, וִישׁוּעָה וְנֶחָמָה')).toBe(true);
    expect(kaddish?.body.includes('הוּא בְּרַחֲמָיו יַעֲשֶׂה שָׁלוֹם עָלֵינוּ וְעַל כָּל עַמּוֹ יִשְׂרָאֵל')).toBe(
      true,
    );
  });

  it('uses kaddish derabbanan for edot hamizrach without deitchadeta', () => {
    const kaddish = getSiyumNusachSections('ברכות', 'edot_hamizrach').find(
      (section) => section.id === 'kaddish',
    );
    expect(kaddish?.body.includes(SIYUM_KADDISH_YATZMACH_PHRASE)).toBe(true);
    expect(kaddish?.body.includes('עַל יִשְׂרָאֵל וְעַל רַבָּנָן')).toBe(true);
    expect(kaddish?.body.includes('לְאִתְחַדְּתָא')).toBe(false);
    expect(NIKUD_PATTERN.test(kaddish?.body ?? '')).toBe(true);
  });
});
