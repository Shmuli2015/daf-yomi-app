import {
  buildGemaraMatchCorpus,
  emphasizeSteinsaltzFromGemara,
  gemaraTextsAroundSegment,
  GEMARA_SEGMENT_BOUNDARY,
  normalizeHebrewMatchToken,
  normalizeSteinsaltzFormatting,
  normalizeSteinsaltzSpacing,
  normalizeUnmatchedClosingBrackets,
  stripBoldFromSquareBrackets,
  trimBoldEdgeDashes,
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

  it('strips false bold from citation and commentary transition (Berakhot 7b seg 7)', () => {
    const berakhotGemara = [
      'ואילו בני אף על גב דעל כרחיה שקליה יוסף לבכירותיה מניה דכתיב ובחללו יצועי אביו נתנה בכרתו לבני יוסף אפילו הכי לא אקנא ביה דכתיב וישמע ראובן ויצלהו מידם',
    ];
    const input =
      '**"וישמע ראובן ויצלהו מידם** ויאמר לא נכנו נפש **" (בראשית לז, כא). ועוד בענייני מדרש שמות. מוזכר שמה של**';
    expect(emphasizeSteinsaltzFromGemara(input, berakhotGemara)).toBe(
      '**"וישמע ראובן ויצלהו מידם** ויאמר לא נכנו נפש " (בראשית לז, כא). ועוד בענייני מדרש שמות. מוזכר שמה של',
    );
  });

  it('does not emphasize quoted paraphrase after gloss and comma (Berakhot 7b seg 1)', () => {
    const berakhotGemara = [
      'אמר רב אף דניאל לא נענה אלא בשביל אברהם שנאמר ועתה שמע אלהינו אל תפלת עבדך ואל תחנוניו והאר פניך על מקדשך השמם למען אדני למענך מבעי ליה',
    ];
    const input =
      '**"למענך" מבעי ליה** [צריך, ראוי היה לו לומר], "והאר פניך על מקדשך השמם למענך".';
    expect(emphasizeSteinsaltzFromGemara(input, berakhotGemara)).toBe(input);
  });

  it('splits trailing commentary out of a valid bold gemara quote (Berakhot 6a seg 21)', () => {
    const berakhotGemara = [
      'ומי כעמך ישראל גוי אחד בארץ אמר להם הקדוש ברוך הוא לישראל אתם עשיתוני חטיבה אחת בעולם',
    ];
    const input =
      '**"ומי כעמך ישראל גוי אחד בארץ". הרי שהקדוש ברוך הוא משתבח בישראל, ולכן כתוב שבחם ב"תפילין של רבון העולם".**';
    expect(emphasizeSteinsaltzFromGemara(input, berakhotGemara)).toBe(
      '**"ומי כעמך ישראל גוי אחד בארץ".** הרי שהקדוש ברוך הוא משתבח בישראל, ולכן כתוב שבחם ב"תפילין של רבון העולם".',
    );
  });

  it('unwraps parenthetical biblical citations inside bold runs (Berakhot 6a seg 23)', () => {
    const berakhotGemara = ['וגו ולתתך עליון על כל הגוים'];
    const input = '**" וגו\' (דברים ד, לד), "ולתתך עליון**';
    expect(emphasizeSteinsaltzFromGemara(input, berakhotGemara)).toBe(
      '**" וגו\'** (דברים ד, לד)**, "ולתתך עליון**',
    );
  });

  it('keeps real three-word gemara with spelling split', () => {
    const gemaraWithSplit = ['ואיבעית אימא מהכא'];
    expect(emphasizeSteinsaltzFromGemara('**ואי בעית אימא**', gemaraWithSplit)).toBe(
      '**ואי בעית אימא**',
    );
  });

  it('strips bold from square brackets and translations inside them (Berakhot 13b seg 21)', () => {
    const berakhot13bGemara = [
      'אמר ליה רב נחמן לדרו עבדיה בפסוקא קמא צערן טפי לא תצערן בפסוקא קמא הוה קא מצער נפשיה טפי לא הוה מצער נפשיה',
    ];
    const input =
      '**צערן [**צערני], **טפי [**יותר] מכאן - **לא הוה מצער נפשיה** [בפסוק ראשון - היה מצער את עצמו, יותר מזה - **לא היה מצער** את עצמו].';
    expect(emphasizeSteinsaltzFromGemara(input, berakhot13bGemara)).toBe(
      '**צערן** [צערני], **טפי** [יותר] מכאן - **לא הוה מצער נפשיה** [בפסוק ראשון - היה מצער את עצמו, יותר מזה - לא היה מצער את עצמו].',
    );
  });

  it('emphasizes a missing short gemara quote inside a verse after bold citation keyword (Temurah 3b seg 16)', () => {
    const temurahGemara = [
      'אֵימַר הָנֵי מִילֵּי לְפַיֵּיס אֶת חֲבֵירוֹ, אֲבָל מִילְקָא לִילְקֵי? לָא מָצֵית אָמְרַתְּ, דְּהָכְתִיב ״וּבִשְׁמוֹ תִּשָּׁבֵעַ״.',
    ];
    const input =
      '**לא מצית אמרת** [אינך יכול לומר] כך, **דהכתיב** [שהרי נאמר] "את ה\' אלהיך תירא ואותו תעבוד ובשמו תשבע" (דברים ו, יג), הרי שהתירה התורה להישבע שבועת אמת.';
    const expected =
      '**לא מצית אמרת** [אינך יכול לומר] כך, **דהכתיב** [שהרי נאמר] "את ה\' אלהיך תירא ואותו תעבוד **ובשמו תשבע**" (דברים ו, יג), הרי שהתירה התורה להישבע שבועת אמת.';
    const once = emphasizeSteinsaltzFromGemara(input, temurahGemara);
    expect(once).toBe(expected);
    expect(emphasizeSteinsaltzFromGemara(once, temurahGemara)).toBe(expected);
  });

  it('does not emphasize a short gemara quote without a preceding bold citation keyword (Temurah 3b seg 1)', () => {
    const temurahGemara = ['שֶׁנֶּאֱמַר ״לֹא יְנַקֶּה״ לֹא תֵּיהוֹי לֵיהּ נִקְיוֹן'];
    const input = 'שזו הכוונה ב"לא ינקה": ש**לא תיהוי**';
    expect(emphasizeSteinsaltzFromGemara(input, temurahGemara)).toBe(input);
  });

  it('does not emphasize a duplicate short quote inside the same verse', () => {
    const gemara = ['דכתיב ״לא תאכל״'];
    const input = '**דכתיב** "לא תאכל וגם לא תאכל" (דוגמה)';
    expect(emphasizeSteinsaltzFromGemara(input, gemara)).toBe(input);
  });

  it('leaves already bolded verse quotes unchanged (Temurah 3b seg 17)', () => {
    const temurahGemara = ['הָכְתִיב קְרָא אַחֲרִינָא: ״וּבוֹ תִדְבָּק וּבִשְׁמוֹ תִּשָּׁבֵעַ״.'];
    const input =
      '**הכתיב קרא אחרינא** [הרי נאמר מקרא אחר] "את ה\' אלהיך תירא אותו תעבוד **ובו תדבק ובשמו תשבע"** (דברים י, כ)';
    expect(emphasizeSteinsaltzFromGemara(input, temurahGemara)).toBe(input);
  });
});

describe('stripBoldFromSquareBrackets', () => {
  it('moves edge brackets outside bold runs and removes bold inside square brackets', () => {
    expect(stripBoldFromSquareBrackets('**צערן [**צערני], **טפי [**יותר]')).toBe(
      '**צערן** [צערני], **טפי** [יותר]',
    );
    expect(stripBoldFromSquareBrackets('**אמר [כך] ליה**')).toBe('**אמר** [כך] **ליה**');
    expect(stripBoldFromSquareBrackets('[יותר מזה - **לא היה מצער** את עצמו].')).toBe(
      '[יותר מזה - לא היה מצער את עצמו].',
    );
  });

  it('does not strip bold from the rest of a paragraph on an unmatched opening bracket', () => {
    expect(stripBoldFromSquareBrackets('**אמר** [תרגום **רב נחמן**')).toBe(
      '**אמר** [תרגום **רב נחמן**',
    );
  });
});

describe('normalizeUnmatchedClosingBrackets', () => {
  it('merges a split gloss when an opening bracket was omitted (Berakhot 2a seg 11)', () => {
    expect(
      normalizeUnmatchedClosingBrackets('**והדר תני** [וחזר] ושנה] אחר כך **ב**הלכות'),
    ).toBe('**והדר תני** [וחזר ושנה] אחר כך **ב**הלכות');
  });

  it('drops an orphan closing bracket that cannot merge (Pesachim 4a seg 8)', () => {
    expect(
      normalizeUnmatchedClosingBrackets('**מ**לקיים **מצוה** זו של בדיקת חמץ].'),
    ).toBe('**מ**לקיים **מצוה** זו של בדיקת חמץ.');
  });

  it('keeps balanced brackets untouched', () => {
    expect(normalizeUnmatchedClosingBrackets('**תני** [שנה] אחר כך [עוד]')).toBe(
      '**תני** [שנה] אחר כך [עוד]',
    );
  });
});

describe('trimBoldEdgeDashes', () => {
  it('moves leading and trailing clause dashes outside bold runs (Eruvin 13b, Gittin 55b)', () => {
    expect(trimBoldEdgeDashes('אשתי **- פסול** גט זה')).toBe('אשתי - **פסול** גט זה');
    expect(trimBoldEdgeDashes('**לא קבעו הלכה כמותו -** משום')).toBe(
      '**לא קבעו הלכה כמותו** - משום',
    );
  });

  it('keeps dashes in the middle of bold runs untouched', () => {
    expect(trimBoldEdgeDashes('**בפסוקא קמא - הוה קא מצער**')).toBe(
      '**בפסוקא קמא - הוה קא מצער**',
    );
  });
});

describe('normalizeSteinsaltzSpacing', () => {
  it('trims stray spaces inside brackets and parens and collapses double spaces', () => {
    expect(
      normalizeSteinsaltzSpacing('**משום**  [בפסוק ראשון ] ( הסבר )  [מקשים ]'),
    ).toBe('**משום** [בפסוק ראשון] (הסבר) [מקשים]');
  });

  it('preserves paragraph newlines', () => {
    expect(normalizeSteinsaltzSpacing('פסקה א [מקשים ]\n\nפסקה ב  המשך')).toBe(
      'פסקה א [מקשים]\n\nפסקה ב המשך',
    );
  });
});

describe('normalizeSteinsaltzFormatting', () => {
  it('is idempotent across combined edge cases', () => {
    const input =
      '**צערן [**צערני]  [בפסוק ראשון ] **- פסול** [וחזר] ושנה] **לא קבעו -** חמץ].';
    const once = normalizeSteinsaltzFormatting(input);
    expect(once).toBe(
      '**צערן** [צערני] [בפסוק ראשון] - **פסול** [וחזר ושנה] **לא קבעו** - חמץ.',
    );
    expect(normalizeSteinsaltzFormatting(once)).toBe(once);
  });
});

describe('prepareSteinsaltzPlainText with gemara matching', () => {
  it('fixes digit typos and adds gemara emphasis together', () => {
    const gemara = ['איכא נמי ערך לפחות מבן חודש'];
    expect(
      prepareSteinsaltzPlainText('**איכא נמי** [יש גם כ8ן] ערך לפחות מבן חודש', gemara),
    ).toBe('**איכא נמי** [יש גם כן] **ערך לפחות מבן חודש**');
  });

  it('strips bold from square brackets even without gemara corpus', () => {
    expect(prepareSteinsaltzPlainText('**צערן [**צערני] [**לא היה מצער**]')).toBe(
      '**צערן** [צערני] [לא היה מצער]',
    );
  });
});
