import {
  type ChavrutaBlock,
  buildAmudKey,
  buildFootnoteToken,
  chavrutaMishnahFlags,
  findChavrutaAmud,
  gematriaToNumber,
  parseChavrutaAmudFromHtml,
  parseChavrutaBodyParts,
  parseChavrutaDocument,
} from '../parseChavrutaHtml';

function bodySpan(inner: string): string {
  return `<span style='font-size:17px; line-height: 140%; color:RGB(0,0,0);'>${inner}</span>`;
}

function noteSpan(inner: string): string {
  return `<span style='color:RGB(51,119,204); font-size:14px;'>${inner}</span>`;
}

function gemara(text: string): string {
  return `<b style='font-size:20px; color:RGB(0,0,0);'>${text}</b>`;
}

function bodyRef(n: number | string): string {
  return `<nobr><b style='background-color:RGB(216,216,216); font-size:10px; font-family:arial; color:RGB(0,0,0)'>&nbsp;${n}&nbsp;</b></nobr>`;
}

function noteMarker(n: number | string): string {
  return `<nobr><b style='background-color:RGB(51,119,204);  color:white; font-size:10px; font-family:arial;'>&nbsp;${n}.&nbsp;</b></nobr>`;
}

const FIXTURE = `
  <div>תוכן עניינים</div>
  ${bodySpan('לא שייך לעמוד')}
  <u>דף ב - א</u>
  ${bodySpan(`${gemara('מאימתי קורין')} את שמע${bodyRef(1)} ${gemara('בערבית?')}`)}
  ${noteSpan(`${noteMarker(1)} <b>הריטב״א</b> מפרש לשון ${gemara('קורין')}.`)}
  ${bodySpan('משעה שהכהנים נכנסים לאכול בתרומתן.')}
  <u>דף ב - ב</u>
  ${bodySpan(`מכדי כהנים אימת קא אכלי בתרומה${bodyRef(2)}.`)}
  ${noteSpan(`${noteMarker(2)} צאת הכוכבים.`)}
  <u>דף טו - א</u>
  ${bodySpan('היה קורא בתורה והגיע זמן המקרא.')}
`;

describe('gematriaToNumber', () => {
  it('converts simple and compound Hebrew letters', () => {
    expect(gematriaToNumber('ב')).toBe(2);
    expect(gematriaToNumber('טו')).toBe(15);
    expect(gematriaToNumber('טז')).toBe(16);
    expect(gematriaToNumber('יא')).toBe(11);
    expect(gematriaToNumber('סד')).toBe(64);
  });

  it('ignores gershayim and quotes', () => {
    expect(gematriaToNumber('ט"ו')).toBe(15);
    expect(gematriaToNumber("ב'")).toBe(2);
  });
});

describe('parseChavrutaAmudFromHtml', () => {
  it('parses only the requested amud', () => {
    const amudB = parseChavrutaAmudFromHtml(FIXTURE, 2, 'b');
    expect(amudB?.dafNum).toBe(2);
    expect(amudB?.amud).toBe('b');
    expect(amudB?.paragraphs.some((paragraph) => paragraph.text.includes('מכדי כהנים'))).toBe(
      true,
    );
    expect(amudB?.paragraphs.some((paragraph) => paragraph.text.includes('מאימתי קורין'))).toBe(
      false,
    );
  });

  it('returns null when the amud is missing', () => {
    expect(parseChavrutaAmudFromHtml(FIXTURE, 3, 'a')).toBeNull();
  });
});

describe('parseChavrutaDocument', () => {
  const amudim = parseChavrutaDocument(FIXTURE);

  it('splits the document by daf and amud headings', () => {
    expect(amudim.map((item) => buildAmudKey(item.dafNum, item.amud))).toEqual([
      '2a',
      '2b',
      '15a',
    ]);
  });

  it('does not keep table-of-contents text that appears before the first daf', () => {
    const amudA = findChavrutaAmud(amudim, 2, 'a');
    expect(amudA?.paragraphs.some((paragraph) => paragraph.text.includes('לא שייך לעמוד'))).toBe(
      false,
    );
  });

  it('keeps inline footnote tokens at the reference point', () => {
    const amudA = findChavrutaAmud(amudim, 2, 'a');
    expect(amudA?.paragraphs[0].text).toBe(
      `**מאימתי קורין** את שמע${buildFootnoteToken(1)} **בערבית?**`
    );
  });

  it('marks gemara lemmas from bold tags', () => {
    const amudA = findChavrutaAmud(amudim, 2, 'a');
    expect(amudA?.paragraphs[0].text).toContain('**מאימתי קורין**');
    expect(amudA?.paragraphs[0].text).toContain('**בערבית?**');
  });

  it('links footnote refs to parsed notes and hides them when unused', () => {
    const amudA = findChavrutaAmud(amudim, 2, 'a');
    expect(amudA?.paragraphs[0].footnoteRefs).toHaveLength(1);
    const footnoteId = amudA?.paragraphs[0].footnoteRefs[0];
    const note = amudA?.footnotes.find((item) => item.id === footnoteId);
    expect(note?.n).toBe(1);
    expect(note?.text).toContain('**הריטב״א**');
    expect(note?.text).toContain('**קורין**');
    expect(amudA?.paragraphs[1].footnoteRefs).toEqual([]);
  });

  it('parses the following amud separately', () => {
    const amudB = findChavrutaAmud(amudim, 2, 'b');
    expect(amudB?.paragraphs[0].text).toContain('כהנים');
    expect(amudB?.paragraphs[0].text).toContain(buildFootnoteToken(1));
    expect(amudB?.footnotes[0].text).toContain('צאת הכוכבים');
  });

  it('returns null for an amud that is not in the document', () => {
    expect(findChavrutaAmud(amudim, 2, 'b')?.dafNum).toBe(2);
    expect(findChavrutaAmud(amudim, 3, 'a')).toBeNull();
  });

  it('decodes ndash entities in body text', () => {
    const html = `
      <u>דף ב - א</u>
      ${bodySpan('דיבור &ndash; פירוש')}
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.paragraphs[0].text).toBe('דיבור – פירוש');
  });

  it('classifies spans with looser CSS fingerprints', () => {
    const html = `
      <u>דף ב - א</u>
      <span style="font-size: 18px; color:RGB(0,0,0);">גוף הביאור</span>
      <span style="color: rgb(51, 119, 204); font-size: 13px;">${noteMarker(1)} הערה כחולה</span>
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.paragraphs[0].text).toBe('גוף הביאור');
    expect(parsed[0]?.footnotes[0].text).toContain('הערה כחולה');
  });

  it('places a chapter heading before the first daf on that amud', () => {
    const html = `
      <u>פרק ראשון - מאימתי</u>
      <u>דף ב - א</u>
      ${bodySpan('מאימתי קורין.')}
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.blocks[0]).toEqual({
      kind: 'chapterStart',
      titleHe: 'פרק ראשון - מאימתי',
    });
    expect(parsed[0]?.paragraphs[0].text).toBe('מאימתי קורין.');
  });

  it('keeps a hakdama and its notes before the first daf', () => {
    const html = `
      <u>פרק ראשון - מאימתי</u>
      <u>הקדמה</u>
      ${bodySpan(`אמר הכתוב בפרשת שמע${bodyRef(1)}.`)}
      ${noteSpan(`${noteMarker(1)} להלן נחלקו האמוראים.`)}
      <u>דף ב - א</u>
      ${bodySpan(`${gemara('מאימתי קורין')} את שמע.`)}
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.blocks.map((block) => (block.kind === 'paragraph' ? block.text : block.titleHe))).toEqual([
      'פרק ראשון - מאימתי',
      'הקדמה',
      `אמר הכתוב בפרשת שמע${buildFootnoteToken(1)}.`,
      '**מאימתי קורין** את שמע.',
    ]);
    expect(parsed[0]?.footnotes[0].text).toContain('נחלקו האמוראים');
  });

  it('keeps intro paragraphs after a chapter heading before the first daf', () => {
    const html = `
      <u>פרק ראשון - באחד באדר</u>
      ${bodySpan('כתב ספר החינוך מצוה קה.')}
      <u>דף ב - א</u>
      ${bodySpan('באחד באדר משמיעין על השקלים.')}
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.paragraphs.map((paragraph) => paragraph.text)).toEqual([
      'כתב ספר החינוך מצוה קה.',
      'באחד באדר משמיעין על השקלים.',
    ]);
  });

  it('ignores table-of-contents body text before BODY_START', () => {
    const html = `
      ${bodySpan('תוכן עניינים לא שייך')}
      <!--BODY_START-->
      <u>פרק ראשון - מאימתי</u>
      <u>הקדמה</u>
      ${bodySpan('פתיחת הביאור.')}
      <u>דף ב - א</u>
      ${bodySpan('מאימתי קורין.')}
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.paragraphs.map((paragraph) => paragraph.text)).toEqual([
      'פתיחת הביאור.',
      'מאימתי קורין.',
    ]);
  });

  it('treats a hakdama heading inside an amud as a section start', () => {
    const html = `
      <u>דף לו - ב</u>
      ${bodySpan('סוף הפרק הקודם.')}
      <u>פרק שלישי - כירה</u>
      <u>הקדמה לפרק "כירה"</u>
      ${bodySpan('פרק כירה עוסק במלאכת מבשל.')}
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.blocks.map((block) => (block.kind === 'paragraph' ? block.text : block.titleHe))).toEqual([
      'סוף הפרק הקודם.',
      'פרק שלישי - כירה',
      'הקדמה לפרק "כירה"',
      'פרק כירה עוסק במלאכת מבשל.',
    ]);
  });

  it('does not keep a leaked hakdama title as a body paragraph', () => {
    const html = `
      <u>דף ב - א</u>
      ${bodySpan('הקדמה')}
      ${bodySpan('אמר הכתוב.')}
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.blocks[0]).toEqual({
      kind: 'chapterStart',
      titleHe: 'הקדמה',
    });
    expect(parsed[0]?.paragraphs.map((paragraph) => paragraph.text)).toEqual(['אמר הכתוב.']);
  });

  it('does not keep a leaked daf heading from the preamble as a body paragraph', () => {
    const html = `
      <u>הקדמה</u>
      ${bodySpan('אמר הכתוב.')}
      ${bodySpan(`<b><u>דף ב - א</u></b>`)}
      ${bodySpan('מאימתי קורין.')}
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.paragraphs.map((paragraph) => paragraph.text)).toEqual([
      'אמר הכתוב.',
      'מאימתי קורין.',
    ]);
  });

  it('keeps a mid-amud chapter change in place and captures hadaran', () => {
    const html = `
      <u>דף יג - א</u>
      ${bodySpan('סוף הפרק הראשון.')}
      <b>הדרן עלך פרק מאימתי</b>
      <u>פרק שני - היה קורא</u>
      ${bodySpan('היה קורא בתורה.')}
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.blocks.map((block) => block.kind)).toEqual([
      'paragraph',
      'chapterEnd',
      'chapterStart',
      'paragraph',
    ]);
    expect(parsed[0]?.blocks[1]).toMatchObject({
      kind: 'chapterEnd',
      titleHe: 'מאימתי',
    });
    expect(parsed[0]?.blocks[2]).toEqual({
      kind: 'chapterStart',
      titleHe: 'פרק שני - היה קורא',
    });
  });

  it('moves a between-amud chapter heading to the next amud and keeps hadaran on the previous one', () => {
    const html = `
      <u>דף יב - ב</u>
      ${bodySpan('סיום פרק ראשון.')}
      <b>הדרן עלך פרק מאימתי</b>
      <u>פרק שני - היה קורא</u>
      <u>דף יג - א</u>
      ${bodySpan('היה קורא בתורה.')}
    `;
    const parsed = parseChavrutaDocument(html);
    const prev = findChavrutaAmud(parsed, 12, 'b');
    const next = findChavrutaAmud(parsed, 13, 'a');

    expect(prev?.blocks.map((block) => block.kind)).toEqual(['paragraph', 'chapterEnd']);
    expect(prev?.blocks[1]).toMatchObject({ kind: 'chapterEnd', titleHe: 'מאימתי' });
    expect(next?.blocks[0]).toEqual({
      kind: 'chapterStart',
      titleHe: 'פרק שני - היה קורא',
    });
    expect(next?.paragraphs[0].text).toBe('היה קורא בתורה.');
  });

  it('does not keep leaked chapter titles as body paragraphs', () => {
    const html = `
      <u>דף ב - א</u>
      ${bodySpan('פרק שני - היה קורא')}
      ${bodySpan('המשך הביאור.')}
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.blocks[0]).toEqual({
      kind: 'chapterStart',
      titleHe: 'פרק שני - היה קורא',
    });
    expect(parsed[0]?.paragraphs.map((paragraph) => paragraph.text)).toEqual(['המשך הביאור.']);
  });

  it('keeps a chapter intro line with a footnote as a paragraph, not a second chapter card', () => {
    const html = `
      <u>דף נג - א</u>
      <u>פרק תשיעי - מעשר בהמה</u>
      ${bodySpan(`פרק מעשר בהמה ${bodyRef(1)}`)}
      ${noteSpan(`${noteMarker(1)} התוספות ביארו את הטעם.`)}
      ${bodySpan('א. אמרה תורה בפרשת מעשר בהמה.')}
    `;
    const parsed = parseChavrutaDocument(html);
    const amud = findChavrutaAmud(parsed, 53, 'a');

    expect(amud?.blocks[0]).toEqual({
      kind: 'chapterStart',
      titleHe: 'פרק תשיעי - מעשר בהמה',
    });
    expect(amud?.blocks[1]).toMatchObject({
      kind: 'paragraph',
      text: expect.stringContaining('פרק מעשר בהמה'),
    });
    expect(amud?.blocks.some((block) => block.kind === 'chapterStart' && block.titleHe.includes('[[fn:'))).toBe(
      false,
    );
    expect(amud?.blocks.filter((block) => block.kind === 'chapterStart')).toHaveLength(1);
    expect(amud?.paragraphs[0]?.footnoteRefs).toEqual([1]);
    expect(amud?.footnotes[0]?.text).toContain('התוספות ביארו');
  });

  it('keeps a hakdama line with a footnote as a paragraph', () => {
    const html = `
      <u>דף עה - ב</u>
      ${bodySpan(`הקדמה: ${bodyRef(140)}`)}
      ${noteSpan(`${noteMarker(140)} ביאור להקדמה.`)}
      ${bodySpan('בסוגיא לעיל נחלקו רבי ורשב"ג.')}
    `;
    const parsed = parseChavrutaDocument(html);
    const amud = findChavrutaAmud(parsed, 75, 'b');

    expect(amud?.blocks[0]).toMatchObject({
      kind: 'paragraph',
      text: expect.stringContaining('הקדמה'),
    });
    expect(amud?.blocks.some((block) => block.kind === 'chapterStart')).toBe(false);
    expect(amud?.paragraphs[0]?.footnoteRefs).toEqual([1]);
  });

  it('splits a mid-paragraph letter subject onto its own line after a sentence end', () => {
    const html = `
      <u>דף נג - א</u>
      ${bodySpan(
        `ו. כתיב "העשירי יהיה קודש לה'". כלומר, אסור לגרום לכך שיצא דוקא תם או דוקא בעל מום בעשירי. ${bodyRef(6)} ז. מעשר בהמה אינו נפדה ואינו נמכר.`,
      )}
      ${noteSpan(`${noteMarker(6)} כן מתבאר לאו זה מרש"י בחומש.`)}
    `;
    const parsed = parseChavrutaDocument(html);
    const amud = findChavrutaAmud(parsed, 53, 'a');
    const paragraphs = amud?.paragraphs ?? [];

    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[0]?.text).toContain('בעשירי.');
    expect(paragraphs[0]?.text).toContain(buildFootnoteToken(1));
    expect(paragraphs[0]?.text).not.toContain('ז.');
    expect(paragraphs[0]?.footnoteRefs).toEqual([1]);
    expect(paragraphs[1]?.text).toBe('ז. מעשר בהמה אינו נפדה ואינו נמכר.');
    expect(paragraphs[1]?.footnoteRefs).toEqual([]);
  });

  it('does not split daf citations or inline lettered lists', () => {
    const html = `
      <u>דף נג - א</u>
      ${bodySpan('מבואר בגמרא לקמן יג א. וכן בתוספות.')}
      ${bodySpan('דומה מעשר לקדשים בארבעה דברים: א. גואל, ב. ונשחט.')}
      ${bodySpan('או שליא שודאי יש ולד בתוכה אלא שנימוח, ו. או שפיר.')}
    `;
    const parsed = parseChavrutaDocument(html);
    const amud = findChavrutaAmud(parsed, 53, 'a');

    expect(amud?.paragraphs.map((paragraph) => paragraph.text)).toEqual([
      'מבואר בגמרא לקמן יג א. וכן בתוספות.',
      'דומה מעשר לקדשים בארבעה דברים: א. גואל, ב. ונשחט.',
      'או שליא שודאי יש ולד בתוכה אלא שנימוח, ו. או שפיר.',
    ]);
  });

  it('marks the last chapter end as the end of the masechet', () => {
    const html = `
      <u>דף סד - א</u>
      ${bodySpan('סיום המסכת.')}
      <b>הדרן עלך פרק הרואה</b>
      וסליקא לה מסכת ברכות
    `;
    const parsed = parseChavrutaDocument(html);
    expect(parsed[0]?.blocks[1]).toMatchObject({
      kind: 'chapterEnd',
      titleHe: 'הרואה',
      isMasechetEnd: true,
      masechetHe: 'ברכות',
    });
  });

  it('captures matnitin and gemara section headers between paragraphs', () => {
    const html = `
      <u>דף ה - ב</u>
      ${bodySpan('סיום סוגיא קודמת שנעשו כולן בעלי קריין.')}
      <b style='font-size:25px; color:RGB(51,119,204);'>מתניתין:</b>
      ${bodySpan('פרה שילדה כמין חמור פטורה מן הבכורה.')}
      <b style='font-size:25px; color:RGB(51,119,204);'>גמרא:</b>
      ${bodySpan('תנן התם לקמן טז ב.')}
    `;
    const parsed = parseChavrutaDocument(html);
    const amud = findChavrutaAmud(parsed, 5, 'b');

    expect(amud?.blocks.map((block) => block.kind)).toEqual([
      'paragraph',
      'sectionHeader',
      'paragraph',
      'sectionHeader',
      'paragraph',
    ]);
    expect(amud?.blocks[1]).toEqual({
      kind: 'sectionHeader',
      titleHe: 'מתניתין',
    });
    expect(amud?.blocks[3]).toEqual({
      kind: 'sectionHeader',
      titleHe: 'גמרא',
    });
    expect(amud?.paragraphs).toHaveLength(3);
    expect(chavrutaMishnahFlags(amud?.blocks ?? [])).toEqual([
      false,
      false,
      true,
      false,
      false,
    ]);
  });

  it('keeps an inline bold mishnah word inside a footnote', () => {
    const html = `
      <u>דף מו - ב</u>
      <b style='font-size:25px; color:RGB(51,119,204);'>גמרא:</b>
      ${bodySpan('ותיובתא דשמואל.')}
      ${noteSpan(`${noteMarker(7)} וחתנו ציין <b>ל"לחם</b> <b>משנה</b>" פרק ב דנחלות.`)}
      ${bodySpan(`${gemara('אמר רבי שמעון בן לקיש')}: יציאת הפדחת.`)}
    `;
    const amud = findChavrutaAmud(parseChavrutaDocument(html), 46, 'b');

    expect(amud?.blocks.filter((block) => block.kind === 'sectionHeader')).toEqual([
      { kind: 'sectionHeader', titleHe: 'גמרא' },
    ]);
    expect(chavrutaMishnahFlags(amud?.blocks ?? []).some(Boolean)).toBe(false);
    expect(amud?.paragraphs.map((paragraph) => paragraph.text)).toEqual([
      'ותיובתא דשמואל.',
      '**אמר רבי שמעון בן לקיש**: יציאת הפדחת.',
    ]);
    expect(amud?.footnotes[0].text).toContain('ל"לחם');
    expect(amud?.footnotes[0].text).toContain('משנה');
    expect(amud?.footnotes[0].text).toContain('פרק ב דנחלות');
  });

  it('keeps an inline matnitin label inside the gemara paragraph', () => {
    const html = `
      <u>דף כו - א</u>
      <b style='font-size:25px; color:RGB(51,119,204);'>גמרא:</b>
      ${bodySpan(`סתם ${gemara('מתניתין')} [משנתנו] בסיפא נמי דיקא.`)}
      ${bodySpan('המשך הגמרא.')}
    `;
    const amud = findChavrutaAmud(parseChavrutaDocument(html), 26, 'a');

    expect(amud?.blocks.map((block) => block.kind)).toEqual([
      'sectionHeader',
      'paragraph',
      'paragraph',
    ]);
    expect(amud?.paragraphs[0].text).toBe('סתם **מתניתין** [משנתנו] בסיפא נמי דיקא.');
    expect(chavrutaMishnahFlags(amud?.blocks ?? [])).toEqual([false, false, false]);
  });

  it('marks continuing mishnah when chavruta amud starts with paragraphs before gemara header', () => {
    const blocks: ChavrutaBlock[] = [
      { kind: 'paragraph', text: 'ובעל הפיקים והעיקל', footnoteRefs: [] },
      { kind: 'paragraph', text: 'איזהו העיקל', footnoteRefs: [] },
      { kind: 'sectionHeader', titleHe: 'גמרא' },
      { kind: 'paragraph', text: 'תנו רבנן שבר רגל', footnoteRefs: [] },
    ];
    expect(chavrutaMishnahFlags(blocks)).toEqual([true, true, false, false]);
  });

  it('does not mark preceding gemara as mishnah across a chapter boundary before a gemara header', () => {
    const blocks: ChavrutaBlock[] = [
      { kind: 'paragraph', text: 'סוף הגמרא של הפרק הקודם', footnoteRefs: [] },
      { kind: 'chapterEnd', titleHe: 'אין מקדישין' },
      { kind: 'chapterStart', titleHe: 'פרק המקדיש שדהו' },
      { kind: 'paragraph', text: 'המקדיש את שדהו', footnoteRefs: [] },
      { kind: 'sectionHeader', titleHe: 'גמרא' },
      { kind: 'paragraph', text: 'אומרים לבעלים פתח אתה', footnoteRefs: [] },
    ];
    expect(chavrutaMishnahFlags(blocks)).toEqual([false, false, false, false, false, false]);
  });

  it('resets active mishnah state on chapter end', () => {
    const blocks: ChavrutaBlock[] = [
      { kind: 'sectionHeader', titleHe: 'מתניתין' },
      { kind: 'paragraph', text: 'משנה בסוף הפרק', footnoteRefs: [] },
      { kind: 'chapterEnd', titleHe: 'פרק ראשון' },
      { kind: 'paragraph', text: 'פסקת המשך לאחר סיום הפרק', footnoteRefs: [] },
    ];
    expect(chavrutaMishnahFlags(blocks)).toEqual([false, true, false, false]);
  });

  it('links a nobr footnote marker that includes a Hebrew letter', () => {
    const html = `
      <u>דף ב - א</u>
      ${bodySpan(`טקסט ${bodyRef('2א')} המשך`)}
      ${noteSpan(`${noteMarker('2א')} פירוש האות.`)}
    `;
    const amud = findChavrutaAmud(parseChavrutaDocument(html), 2, 'a');
    const note = amud?.footnotes[0];
    expect(note?.n).toBe(2);
    expect(note?.suffix).toBe('א');
    expect(note?.text).toContain('פירוש האות');
    expect(amud?.paragraphs[0].text).toContain(buildFootnoteToken(note?.id ?? 0));
    expect(amud?.paragraphs[0].text).not.toContain('2א');
  });

  it('splits plain lettered notes out of the parent footnote', () => {
    const html = `
      <u>דף ז - ב</u>
      ${bodySpan('לא כל שכן שאסור בכזית? <small>()</small> 3א')}
      ${bodySpan('ההלכה למשה מסיני 3ב <small>()</small>.')}
      ${noteSpan(`${noteMarker(3)} רש"י פירש. 3א. השטמ"ק העיר. 3ב. רש"י ביאר.`)}
    `;
    const amud = findChavrutaAmud(parseChavrutaDocument(html), 7, 'b');
    expect(amud?.footnotes.map((footnote) => `${footnote.n}${footnote.suffix}`)).toEqual([
      '3',
      '3א',
      '3ב',
    ]);
    expect(amud?.footnotes[0].text).toContain('רש"י פירש');
    expect(amud?.footnotes[0].text).not.toContain('השטמ"ק');
    expect(amud?.footnotes[1].text).toContain('השטמ"ק');
    expect(amud?.footnotes[2].text).toContain('רש"י ביאר');
    expect(amud?.paragraphs[0].text).toContain(buildFootnoteToken(amud?.footnotes[1].id ?? 0));
    expect(amud?.paragraphs[0].text).not.toContain('()');
    expect(amud?.paragraphs[1].text).toContain(buildFootnoteToken(amud?.footnotes[2].id ?? 0));
    expect(amud?.paragraphs[1].text).not.toContain('3ב');
  });

  it('fixes erroneous space in rabbi yehoshua ben kapusai', () => {
    const html = `
      <u>דף לה - ב</u>
      <span style='font-size:17px; line-height: 140%; color:RGB(0,0,0);'><b style='font-size:20px; color:RGB(0,0,0);'>ומתרצינן: איכא בינייהו דרבי יהושע בן קפ וסאי.</b></span>
    `;
    const amud = findChavrutaAmud(parseChavrutaDocument(html), 35, 'b');
    expect(amud?.paragraphs[0].text).toContain('קפוסאי');
    expect(amud?.paragraphs[0].text).not.toContain('קפ וסאי');
  });
});

describe('parseChavrutaBodyParts', () => {
  it('splits gemara runs and footnote tokens', () => {
    const parts = parseChavrutaBodyParts(
      `**מאימתי קורין** את שמע${buildFootnoteToken(1)} **בערבית?**`
    );
    expect(parts).toEqual([
      { kind: 'text', text: 'מאימתי קורין', isGemara: true },
      { kind: 'text', text: ' את שמע', isGemara: false },
      { kind: 'footnote', id: 1 },
      { kind: 'text', text: ' ', isGemara: false },
      { kind: 'text', text: 'בערבית?', isGemara: true },
    ]);
  });
});
