import {
  buildGemaraMatchCorpus,
  emphasizeSteinsaltzFromGemara,
  gemaraTextsAroundSegment,
  GEMARA_SEGMENT_BOUNDARY,
  normalizeHebrewMatchToken,
} from '../steinsaltzGemaraEmphasis';
import { prepareSteinsaltzPlainText } from '../commentaryEmphasis';

describe('normalizeHebrewMatchToken', () => {
  it('strips nikud and expands rabbi abbreviation', () => {
    expect(normalizeHebrewMatchToken('מֵאִיר')).toBe('מאיר');
    expect(normalizeHebrewMatchToken("ר'")).toBe('רבי');
    expect(normalizeHebrewMatchToken('ר׳')).toBe('רבי');
  });
});

describe('gemaraTextsAroundSegment', () => {
  const texts = ['א', 'ב', 'ג', 'ד', 'ה'];

  it('returns the local segment plus neighbors', () => {
    expect(gemaraTextsAroundSegment(texts, 2)).toEqual(['ב', 'ג', 'ד']);
    expect(gemaraTextsAroundSegment(texts, 0)).toEqual(['א', 'ב']);
    expect(gemaraTextsAroundSegment(texts, 4)).toEqual(['ד', 'ה']);
  });

  it('returns empty when corpus is empty', () => {
    expect(gemaraTextsAroundSegment([], 0)).toEqual([]);
  });
});

describe('buildGemaraMatchCorpus', () => {
  it('separates segments with a boundary sentinel', () => {
    const corpus = buildGemaraMatchCorpus(['שלוש ארבע', 'חמש שש']);
    expect(corpus).toContain(GEMARA_SEGMENT_BOUNDARY);
    expect(corpus).toContain(' שלוש ארבע ');
    expect(corpus).toContain(' חמש שש ');
    expect(corpus.includes(' ארבע חמש ')).toBe(false);
  });
});

describe('emphasizeSteinsaltzFromGemara', () => {
  const gemara = [
    'אבל בהמה דבת מיקדש היא איכא למימר דהכי קאמר אי אמינא לה למרה מזבין לה ניהלי תיקדוש לה מהשתא ואקרבה אבל דמי לא קאמר',
    'יכול לא יהו נערכין תלמוד לומר איש דברי רבי מאיר',
  ];

  it('adds emphasis for unmarked gemara lemmas', () => {
    const input =
      'בשעה שהוא מקדיש אותה: אי אמינא לה למרה מזבין לה ניהלי, תיקדוש לה מהשתא ואקרבה [הואיל ואם אומר]';
    expect(emphasizeSteinsaltzFromGemara(input, gemara)).toBe(
      'בשעה שהוא מקדיש אותה: **אי אמינא לה למרה מזבין לה ניהלי, תיקדוש לה מהשתא ואקרבה** [הואיל ואם אומר]',
    );
  });

  it('keeps existing bold markers and only fills gaps', () => {
    const input = '**אבל** במקדיש **בהמה, דבת מיקדש היא** ואחר כך אי אמינא לה למרה מזבין לה ניהלי תיקדוש לה מהשתא ואקרבה סוף';
    const result = emphasizeSteinsaltzFromGemara(input, gemara);
    expect(result.startsWith('**אבל** במקדיש **בהמה, דבת מיקדש היא**')).toBe(true);
    expect(result).toContain('**אי אמינא לה למרה מזבין לה ניהלי תיקדוש לה מהשתא ואקרבה**');
  });

  it('does not emphasize bracket translations', () => {
    const input = 'טקסט רגיל [אי אמינא לה למרה מזבין לה ניהלי תיקדוש לה מהשתא ואקרבה] המשך';
    expect(emphasizeSteinsaltzFromGemara(input, gemara)).toBe(input);
  });

  it('does not emphasize short phrases under three words', () => {
    const input = 'כאן כתוב אבל בהמה בלבד';
    expect(emphasizeSteinsaltzFromGemara(input, gemara)).toBe(input);
  });

  it('matches ר\' against רבי in gemara', () => {
    const input = '**ולכן אלו** דברי ר\' מאיר בסוף';
    expect(emphasizeSteinsaltzFromGemara(input, gemara)).toContain("**דברי ר' מאיר**");
  });

  it('does not emphasize a short quote that sits in the middle of plain explanation', () => {
    const input = 'ולכן אלו דברי ר\' מאיר בסוף';
    expect(emphasizeSteinsaltzFromGemara(input, gemara)).toBe(input);
  });

  it('emphasizes a short match that touches existing emphasis', () => {
    const touchingGemara = ['אמר לו הקדוש ברוך הוא גזרה היא'];
    const input = '**אמר לו** הקדוש ברוך הוא: **גזרה היא**';
    expect(emphasizeSteinsaltzFromGemara(input, touchingGemara)).toBe(
      '**אמר לו** **הקדוש ברוך הוא**: **גזרה היא**',
    );
  });

  it('looks past bracket glosses when checking for adjacent emphasis', () => {
    const touchingGemara = ['איכא נמי ערך לפחות מבן חודש'];
    const input = '**איכא נמי** [יש גם כן] ערך לפחות מבן חודש';
    expect(emphasizeSteinsaltzFromGemara(input, touchingGemara)).toBe(
      '**איכא נמי** [יש גם כן] **ערך לפחות מבן חודש**',
    );
  });

  it('does not emphasize explanation that repeats a gemara phrase (Berakhot 6a, Abba Binyamin)', () => {
    const berakhotGemara = [
      'תניא אבא בנימין אומר אין תפלה של אדם נשמעת אלא בבית הכנסת שנאמר לשמע אל הרנה ואל התפלה במקום רנה שם תהא תפלה',
    ];
    const input =
      '**אין תפלה של אדם נשמעת** כראוי **אלא בבית הכנסת** הרי שתפילתו של אדם נשמעת בבית המקדש, ובבית הכנסת שהוא מקדש מעט';
    expect(emphasizeSteinsaltzFromGemara(input, berakhotGemara)).toBe(input);
  });

  it('does not emphasize explanation that repeats a verse quote (Berakhot 6a, two who study)', () => {
    const berakhotGemara = [
      'ומנין לשנים שיושבין ועוסקין בתורה ששכינה עמהם שנאמר אז נדברו יראי ה׳ איש אל רעהו ויקשב ה׳ וגו׳',
    ];
    const input =
      '**ומנין לשנים שיושבין ועוסקין בתורה ששכינה עמהם** - **שנאמר: "אז נדברו יראי ה\' איש אל רעהו ויקשב ה\'** וישמע ויכתב ספר זכרון" (מלאכי ג, טז), שאם נדברים שנים מיראי ה\' איש אל רעהו, שכינת ה\' מצויה שם';
    expect(emphasizeSteinsaltzFromGemara(input, berakhotGemara)).toBe(input);
  });

  it('is idempotent', () => {
    const input =
      'בשעה שהוא מקדיש אותה: אי אמינא לה למרה מזבין לה ניהלי, תיקדוש לה מהשתא ואקרבה [תרגום]';
    const once = emphasizeSteinsaltzFromGemara(input, gemara);
    expect(emphasizeSteinsaltzFromGemara(once, gemara)).toBe(once);
  });

  it('returns original text when gemara corpus is empty', () => {
    expect(emphasizeSteinsaltzFromGemara('אי אמינא לה למרה', [])).toBe('אי אמינא לה למרה');
    expect(buildGemaraMatchCorpus([])).toBe('');
  });

  it('does not bridge matches across parentheses like Arakhin 7a', () => {
    const arakhinGemara = ['מלוה על פה אינו גובה מן היורשין'];
    const input =
      '**מיתיבי** [מקשים] על הסוברים שמילוה על פה (ובכלל זה חוב הכתוב בתורה) אינו נגבה מהיורשים, ממה ששנינו בברייתא: **החופר בור**';
    const result = emphasizeSteinsaltzFromGemara(input, arakhinGemara);
    expect(result).not.toContain('**על פה (ובכלל זה חוב הכתוב בתורה) אינו**');
    expect(result).toContain('(ובכלל זה חוב הכתוב בתורה)');
  });

  it('does not bridge matches across square brackets', () => {
    const arakhinGemara = ['מלוה על פה אינו גובה מן היורשין'];
    const input = 'שמילוה על פה [תרגום קצר] אינו נגבה מהיורשים';
    const result = emphasizeSteinsaltzFromGemara(input, arakhinGemara);
    expect(result).not.toContain('**על פה [תרגום קצר] אינו**');
  });

  it('does not match phrases that only exist across segment boundaries', () => {
    const splitGemara = ['שלוש ארבע', 'חמש שש שבע'];
    const input = 'כאן כתוב ארבע חמש שש בפירוש';
    expect(emphasizeSteinsaltzFromGemara(input, splitGemara)).toBe(input);
  });
});

describe('prepareSteinsaltzPlainText with gemara matching', () => {
  it('fixes digit typos and adds gemara emphasis together', () => {
    const gemara = ['איכא נמי ערך לפחות מבן חודש'];
    expect(
      prepareSteinsaltzPlainText('**איכא נמי** [יש גם כ8ן] ערך לפחות מבן חודש', gemara),
    ).toBe('**איכא נמי** [יש גם כן] **ערך לפחות מבן חודש**');
  });
});
