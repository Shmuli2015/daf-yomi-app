import {
  alignedMishnahSpanFlags,
  cleanCommentaryHtml,
  emphasizeGemaraSectionLabels,
  emphasizeRashiDibur,
  fixHebrewDigitArtifacts,
  mishnahSpanFlags,
  parseCommentaryRuns,
  prepareCommentaryText,
  prepareGemaraText,
  prepareSteinsaltzPlainText,
  stripEmDash,
  stripSteinsaltzSectionLetters,
} from '../commentaryEmphasis';

describe('stripEmDash', () => {
  it('replaces unicode em-dash with hyphen', () => {
    expect(stripEmDash('שלום\u2014עולם')).toBe('שלום-עולם');
  });

  it('replaces html entities and double hyphens', () => {
    expect(stripEmDash('א &mdash; ב &#8212; ג -- ד')).toBe('א - ב - ג - ד');
  });

  it('returns empty string for empty input', () => {
    expect(stripEmDash('')).toBe('');
  });
});

describe('cleanCommentaryHtml', () => {
  it('converts bold tags to emphasis markers and strips other html', () => {
    const html = '<b>מאימתי</b> (ממתי) <i>קורין</i> את שמע';
    expect(cleanCommentaryHtml(html)).toBe('**מאימתי** (ממתי) קורין את שמע');
  });

  it('converts strong and big tags', () => {
    expect(cleanCommentaryHtml('<strong>דיבור</strong> פירוש')).toBe('**דיבור** פירוש');
    expect(cleanCommentaryHtml('<big>דיבור</big> פירוש')).toBe('**דיבור** פירוש');
  });

  it('strips nested tags inside bold', () => {
    expect(cleanCommentaryHtml('<b>foo <i>bar</i></b> baz')).toBe('**foo bar** baz');
  });

  it('keeps nested big and strong mishnah or gemara markers', () => {
    expect(cleanCommentaryHtml('<big><strong>מֵאֵימָתַי</strong></big> קוֹרִין')).toBe(
      '**מֵאֵימָתַי** קוֹרִין',
    );
    expect(cleanCommentaryHtml('<big><strong>גְּמָ׳</strong></big> תַּנָּא')).toBe(
      '**גְּמָ׳** תַּנָּא',
    );
    expect(cleanCommentaryHtml('<strong><big>משנה:</big></strong> אָמַר')).toBe('**משנה:** אָמַר');
    expect(cleanCommentaryHtml('<strong><big>הלכה:</big></strong> רִבִּי')).toBe('**הלכה:** רִבִּי');
  });

  it('returns empty string for empty input', () => {
    expect(cleanCommentaryHtml('')).toBe('');
  });

  it('decodes ndash entities before splitting', () => {
    expect(cleanCommentaryHtml('דיבור &ndash; פירוש')).toBe('דיבור – פירוש');
  });

  it('collapses a run of spaces after a mishnah dash', () => {
    expect(cleanCommentaryHtml('<b>ומה שלא אכלו</b> \u2014        <b>הבשר יקבר</b>')).toBe(
      '**ומה שלא אכלו** - **הבשר יקבר**',
    );
  });

  it('keeps paragraph breaks while collapsing wide spaces', () => {
    expect(cleanCommentaryHtml('א  ב<br><br>ג\u2003\u2003ד')).toBe('א ב\n\nג ד');
  });
});

describe('emphasizeGemaraSectionLabels', () => {
  it('wraps matni and gemara labels with nikud and geresh', () => {
    expect(emphasizeGemaraSectionLabels('מַתְנִי׳ שִׁילּוּחַ הַקֵּן נוֹהֵג')).toBe(
      '**מַתְנִי׳** שִׁילּוּחַ הַקֵּן נוֹהֵג',
    );
    expect(emphasizeGemaraSectionLabels("מַתְנִי' שַׁמַּאי אוֹמֵר")).toBe(
      "**מַתְנִי'** שַׁמַּאי אוֹמֵר",
    );
    expect(emphasizeGemaraSectionLabels('גְּמָ׳ רַבִּי אָבִין')).toBe('**גְּמָ׳** רַבִּי אָבִין');
  });

  it('wraps yerushalmi mishnah and halakhah headings', () => {
    expect(emphasizeGemaraSectionLabels('משנה: אָמַר רִבִּי')).toBe('**משנה:** אָמַר רִבִּי');
    expect(emphasizeGemaraSectionLabels('הלכה: רִבִּי יְהוּדָה')).toBe('**הלכה:** רִבִּי יְהוּדָה');
  });

  it('does not wrap gemara inside a longer hebrew word', () => {
    expect(emphasizeGemaraSectionLabels('גמרא זו אינה תווית')).toBe('גמרא זו אינה תווית');
  });
});

describe('prepareGemaraText', () => {
  it('emphasizes matni and leaves the first mishnah words plain', () => {
    const html = 'מַתְנִי׳ <strong><big>שִׁילּוּחַ הַקֵּן</big></strong> נוֹהֵג בָּאָרֶץ';
    expect(prepareGemaraText(html)).toBe('**מַתְנִי׳** שִׁילּוּחַ הַקֵּן נוֹהֵג בָּאָרֶץ');
  });

  it('inserts a matni label when the first mishnah has none', () => {
    expect(prepareGemaraText('<big><strong>מֵאֵימָתַי</strong></big> קוֹרִין אֶת שְׁמַע')).toBe(
      '**מַתְנִי׳** מֵאֵימָתַי קוֹרִין אֶת שְׁמַע',
    );
    expect(prepareGemaraText('<big><strong>מָבוֹי</strong></big> שֶׁהוּא גָּבוֹהַּ')).toBe(
      '**מַתְנִי׳** מָבוֹי שֶׁהוּא גָּבוֹהַּ',
    );
  });

  it('does not insert matni before gemara or hadran headings', () => {
    expect(prepareGemaraText('<strong><big>הֲדַרַן עֲלָךְ רֵאשִׁית הַגֵּז.</big></strong>')).toBe(
      'הֲדַרַן עֲלָךְ רֵאשִׁית הַגֵּז.',
    );
  });

  it('emphasizes tagged gemara labels after stripping html', () => {
    expect(prepareGemaraText('<strong><big>גְּמָ׳</big></strong> רַבִּי אָבִין')).toBe(
      '**גְּמָ׳** רַבִּי אָבִין',
    );
  });
});

describe('emphasizeRashiDibur', () => {
  it('wraps the lemma before an en dash', () => {
    const text = 'עד סוף האשמורה הראשונה – שליש הלילה';
    expect(emphasizeRashiDibur(text)).toBe('**עד סוף האשמורה הראשונה** – שליש הלילה');
  });

  it('wraps the lemma before an ascii hyphen', () => {
    const text = 'עד חצות - סייג עשו חכמים לתורה';
    expect(emphasizeRashiDibur(text)).toBe('**עד חצות** - סייג עשו חכמים לתורה');
  });

  it('prefers the first period as dibur hamatchil when it appears before the dash', () => {
    const text =
      'מאימתי קורין את שמע בערבין. משעה שהכהנים נכנסים לאכול בתרומתן – כהנים שנטמאו';
    expect(emphasizeRashiDibur(text)).toBe(
      '**מאימתי קורין את שמע בערבין.** משעה שהכהנים נכנסים לאכול בתרומתן – כהנים שנטמאו',
    );
  });

  it('does not wrap when bold markers already exist', () => {
    const text = '**דיבור** – פירוש נוסף';
    expect(emphasizeRashiDibur(text)).toBe(text);
  });

  it('applies wrapping per paragraph', () => {
    const text = 'דיבור א – פירוש א\n\nדיבור ב – פירוש ב';
    expect(emphasizeRashiDibur(text)).toBe('**דיבור א** – פירוש א\n\n**דיבור ב** – פירוש ב');
  });

  it('leaves text without a dash unchanged', () => {
    expect(emphasizeRashiDibur('פירוש בלי דיבור')).toBe('פירוש בלי דיבור');
  });
});


describe('prepareCommentaryText', () => {
  it('preserves bold for steinsaltz and skips dash fallback', () => {
    expect(prepareCommentaryText('הקדמה – <b>מאימתי</b> (ממתי)', 'steinsaltz')).toBe(
      'הקדמה – **מאימתי** (ממתי)',
    );
    expect(prepareCommentaryText('הקדמה – הסבר בלי הדגשה', 'steinsaltz')).toBe(
      'הקדמה – הסבר בלי הדגשה',
    );
  });

  it('applies rashi dash fallback when no bold tags exist', () => {
    const html = 'מאימתי קורין את שמע בערבין. – כהנים שנטמאו';
    expect(prepareCommentaryText(html, 'rashi')).toBe(
      '**מאימתי קורין את שמע בערבין.** – כהנים שנטמאו',
    );
  });

  it('applies tosafot dash fallback like rashi', () => {
    const html = 'מאימתי קורין את שמע בערבין. – כהנים שנטמאו';
    expect(prepareCommentaryText(html, 'tosafot')).toBe(
      '**מאימתי קורין את שמע בערבין.** – כהנים שנטמאו',
    );
  });

  it('strips sefaria letter prefixes from steinsaltz headings', () => {
    expect(prepareCommentaryText('<big>ב משנה</big> השוחט את הבכור', 'steinsaltz')).toBe(
      '**משנה** השוחט את הבכור',
    );
    expect(prepareCommentaryText('<big>ג גמרא</big> תנו רבנן', 'steinsaltz')).toBe(
      '**גמרא** תנו רבנן',
    );
    expect(prepareCommentaryText('<big>א</big> שנינו במשנה', 'steinsaltz')).toBe('שנינו במשנה');
  });

  it('fixes embedded hebrew digit typos for steinsaltz', () => {
    expect(
      prepareCommentaryText('<b>איכא נמי</b> <small>[יש גם כ8ן]</small> ערך', 'steinsaltz'),
    ).toBe('**איכא נמי** [יש גם כן] ערך');
  });

  it('wraps bare small-tag glosses in brackets for steinsaltz', () => {
    expect(prepareCommentaryText('<b>מיתיבי</b> <small>מקשים</small> על הסוברים', 'steinsaltz')).toBe(
      '**מיתיבי** [מקשים] על הסוברים',
    );
  });

  it('does not double-wrap small tags that already use brackets', () => {
    expect(prepareCommentaryText('<small>[מקשים]</small>', 'steinsaltz')).toBe('[מקשים]');
    expect(prepareCommentaryText('<small>(ממתי)</small>', 'steinsaltz')).toBe('(ממתי)');
  });

  it('reassembles split-bracket small glosses without double wrapping', () => {
    expect(
      prepareCommentaryText('<b>והילכתא</b> <small>[וההלכה</small> היא<small>]</small>', 'steinsaltz'),
    ).toBe('**והילכתא** [וההלכה היא]');
  });

  it('does not add nested brackets for small tags inside open square brackets', () => {
    expect(
      prepareCommentaryText(
        '<b>"למענך" מבעי ליה</b> <small>[צריך,</small> ראוי <small>היה לו</small> לומר<small>],</small>',
        'steinsaltz',
      ),
    ).toBe('**"למענך" מבעי ליה** [צריך, ראוי היה לו לומר],');
  });

  it('does not bold across parentheses when matching gemara lemmas', () => {
    const gemara = ['מלוה על פה אינו גובה מן היורשין'];
    expect(
      prepareCommentaryText(
        '<b>מיתיבי</b> שמילוה על פה (ובכלל זה חוב הכתוב בתורה) אינו נגבה',
        'steinsaltz',
        gemara,
      ),
    ).toBe('**מיתיבי** שמילוה על פה (ובכלל זה חוב הכתוב בתורה) אינו נגבה');
  });

  it('does not apply steinsaltz digit fixes on rashi path', () => {
    expect(prepareCommentaryText('דיבור – יש גם כ8ן', 'rashi')).toBe('**דיבור** – יש גם כ8ן');
  });
});

describe('stripSteinsaltzSectionLetters', () => {
  it('keeps mishnah and gemara labels after removing the letter', () => {
    expect(stripSteinsaltzSectionLetters('**א משנה** על אלו מומין')).toBe('**משנה** על אלו מומין');
    expect(stripSteinsaltzSectionLetters('**ב גמרא** אמאי')).toBe('**גמרא** אמאי');
  });

  it('strips a standalone letter run at the start of a paragraph', () => {
    expect(stripSteinsaltzSectionLetters('**א** שנינו במשנה')).toBe('שנינו במשנה');
  });

  it('does not strip a letter that is part of the commentary', () => {
    expect(stripSteinsaltzSectionLetters('אמר רב חננאל')).toBe('אמר רב חננאל');
  });

  it('does not strip rabbi or divine name abbreviations at paragraph start', () => {
    expect(stripSteinsaltzSectionLetters("ר' יוחנן אמר")).toBe("ר' יוחנן אמר");
    expect(stripSteinsaltzSectionLetters("ה' הוא האלוקים")).toBe("ה' הוא האלוקים");
  });
});

describe('fixHebrewDigitArtifacts', () => {
  it('removes digits embedded between hebrew letters', () => {
    expect(fixHebrewDigitArtifacts('יש גם כ8ן')).toBe('יש גם כן');
    expect(fixHebrewDigitArtifacts('אב12גד')).toBe('אבגד');
  });

  it('leaves spaced digits and plain text unchanged', () => {
    expect(fixHebrewDigitArtifacts('דף 5 עמוד א')).toBe('דף 5 עמוד א');
    expect(fixHebrewDigitArtifacts('יש גם כן')).toBe('יש גם כן');
    expect(fixHebrewDigitArtifacts('')).toBe('');
  });
});

describe('prepareSteinsaltzPlainText', () => {
  it('strips section letters and fixes embedded digit typos', () => {
    expect(prepareSteinsaltzPlainText('**א** יש גם כ8ן')).toBe('יש גם כן');
  });
});

describe('parseCommentaryRuns', () => {
  it('splits gemara markers from commentary text', () => {
    expect(parseCommentaryRuns('**מאימתי** (ממתי) **קורין** את שמע')).toEqual([
      { text: 'מאימתי', isGemara: true },
      { text: ' (ממתי) ', isGemara: false },
      { text: 'קורין', isGemara: true },
      { text: ' את שמע', isGemara: false },
    ]);
  });

  it('keeps mishnah and gemara heading markers as emphasized runs', () => {
    expect(parseCommentaryRuns('**גְּמָ׳** תַּנָּא הֵיכָא קָאֵי')).toEqual([
      { text: 'גְּמָ׳', isGemara: true },
      { text: ' תַּנָּא הֵיכָא קָאֵי', isGemara: false },
    ]);
    expect(parseCommentaryRuns('**משנה:** אָמַר')).toEqual([
      { text: 'משנה:', isGemara: true },
      { text: ' אָמַר', isGemara: false },
    ]);
  });

  it('returns a single plain run when there are no markers', () => {
    expect(parseCommentaryRuns('פירוש רגיל')).toEqual([
      { text: 'פירוש רגיל', isGemara: false },
    ]);
  });

  it('returns an empty array for empty input', () => {
    expect(parseCommentaryRuns('')).toEqual([]);
  });
});

describe('mishnahSpanFlags', () => {
  it('keeps the mark on every part of a mishnah until gemara starts', () => {
    expect(
      mishnahSpanFlags([
        '**מַתְנִי׳** הָרוֹאֶה מָקוֹם',
        'עַל הַזִּיקִין וְעַל הַזְּוָעוֹת',
        'חַיָּיב אָדָם לְבָרֵךְ',
        '**גְּמָ׳** מְנָא הָנֵי מִילֵּי',
        'אַנִּיסָּא דְרַבִּים מְבָרְכִינַן',
      ]),
    ).toEqual([true, true, true, false, false]);
  });

  it('starts a new mishnah after the gemara section', () => {
    expect(
      mishnahSpanFlags([
        '**מַתְנִי׳** רֵאשׁוֹנָה',
        'הֶמְשֵׁךְ',
        '**גְּמָ׳** דִּיּוּן',
        '**מַתְנִי׳** שְׁנִיָּה',
        'הֶמְשֵׁךְ שֵׁנִי',
      ]),
    ).toEqual([true, true, false, true, true]);
  });

  it('treats yerushalmi mishnah and halakhah as a span', () => {
    expect(
      mishnahSpanFlags([
        '**משנה:** אָמַר רִבִּי',
        'הֶמְשֵׁךְ הַמִּשְׁנָה',
        '**הלכה:** רִבִּי יְהוּדָה',
        'הֶמְשֵׁךְ הַהֲלָכָה',
      ]),
    ).toEqual([true, true, false, false]);
  });

  it('marks steinsaltz mishnah paragraphs until gemara', () => {
    expect(
      mishnahSpanFlags([
        null,
        '**משנה** הָרוֹאֶה מָקוֹם',
        'הַבֵּאוּר נִמְשָׁךְ',
        '**א משנה** פֶּרֶק חָדָשׁ',
        'הֶמְשֵׁךְ הַבֵּאוּר',
        '**גמרא** מְנָא הָנֵי מִילֵּי',
        'הֶמְשֵׁךְ הַגְּמָרָא',
      ]),
    ).toEqual([false, true, true, true, true, false, false]);
  });

  it('closes steinsaltz mishnah when the gemara heading has a letter prefix', () => {
    expect(
      mishnahSpanFlags([
        '**א משנה** יוֹצֵא דּוֹפֶן',
        'רַבִּי טַרְפוֹן אוֹמֵר',
        '**ב גמרא** בְּמַאי קָמִיפַּלְגִי',
        'רַבִּי טַרְפוֹן מְסַפְּקָא לֵיהּ',
      ]),
    ).toEqual([true, true, false, false]);
  });

  it('does not open a span when the word mishnah is plain text', () => {
    expect(mishnahSpanFlags(['משנה זו אינה כותרת', 'הֶמְשֵׁךְ'])).toEqual([false, false]);
  });

  it('marks continuing mishnah when page starts with mishnah text before gemara heading', () => {
    expect(
      mishnahSpanFlags([
        'וּבַעַל הַפִּיקִים, הָעִיקֵּל',
        'אֶצְבְּעוֹתָיו מוּרְכָּבוֹת זוֹ עַל זוֹ',
        'יָתֵר בְּיָדָיו וּבְרַגְלָיו',
        '**גְּמָ׳** תָּנוּ רַבָּנַן: שֶׁבֶר רֶגֶל',
        'הֶמְשֵׁךְ הַגְּמָרָא',
      ]),
    ).toEqual([true, true, true, false, false]);
  });

  it('marks continuing steinsaltz mishnah paragraphs before gemara heading', () => {
    expect(
      mishnahSpanFlags([
        'ובעל הפיקים והעיקל',
        'היו אצבעותיו מורכבות',
        '**א גמרא** תנו רבנן',
        'המשך הגמרא',
      ]),
    ).toEqual([true, true, false, false]);
  });

  it('does not mark mishnah when page starts directly with gemara heading', () => {
    expect(
      mishnahSpanFlags([
        '**גְּמָ׳** תָּנוּ רַבָּנַן',
        'הֶמְשֵׁךְ הַגְּמָרָא',
      ]),
    ).toEqual([false, false]);
  });

  it('does not mark preceding gemara as mishnah when page has a chapter ending hadran before a new mishnah', () => {
    expect(
      mishnahSpanFlags([
        'וְהָכָא קְרָא אַשְׁכֻּחַ וּדְרֻשׁי',
        'הַכֹּהֲנִים וְהַלְוִיִּם מַקְדִּישִׁין לְעוֹלָם',
        '**הֲדַרַן עֲלָךְ אֵין מַקְדִּישִׁין.**',
        '**מַתְנִי׳** הַמַּקְדִּישׁ אֶת שָׂדֵהוּ',
        'מַעֲשֶׂה בְּאֶחָד שֶׁהִקְדִּישׁ שָׂדֵהוּ',
        '**גְּמָ׳** הַמַּקְדִּישׁ שֶׁבְּעָלִים נוֹתְנִין חוֹמֶשׁ',
        'הֶמְשֵׁךְ הַגְּמָרָא',
      ]),
    ).toEqual([false, false, false, true, true, false, false]);
  });
});

describe('alignedMishnahSpanFlags', () => {
  it('follows gemara mishnah spans when steinsaltz omits a mishnah heading before gemara', () => {
    const gemara = [
      'קַבְּלָן הֲוָה',
      'אִיבָּעֵית אֵימָא',
      '**מַתְנִי׳** הַמַּקְדִּישׁ נְכָסָיו',
      '**גְּמָ׳** לְמָה לִי לְמֵימַר',
    ];
    const steinsaltz = [
      { text: 'ומשיבים: לא סתם ערב', segmentIndex: 0 },
      { text: 'ומתרצים, איבעית אימא', segmentIndex: 1 },
      { text: 'המקדיש כל נכסיו', segmentIndex: 2 },
      { text: '**גמרא** ושואלים, למה לי למימר', segmentIndex: 3 },
    ];

    expect(alignedMishnahSpanFlags(steinsaltz, gemara)).toEqual([false, false, true, false]);
  });

  it('ignores stray trailing mishnah headings on gemara segments across chapter boundaries', () => {
    const gemara = [
      'וְאַיְּידֵי דִּתְנָא רֵישָׁא',
      'הֲדַרַן עֲלָךְ אֵין מַקְדִּישִׁין.',
      '**מַתְנִי׳** הַמַּקְדִּישׁ אֶת שָׂדֵהוּ',
      'מַעֲשֶׂה בְּאֶחָד שֶׁהִקְדִּישׁ שָׂדֵהוּ',
      '**גְּמָ׳** הַמַּקְדִּישׁ שָׂדֵהוּ',
    ];
    const steinsaltz = [
      { text: 'ולפי דרך זו **א משנה** המקדיש את שדהו', segmentIndex: 0 },
      null,
      null,
      { text: '(שדה אחוזתו) בשעה שאין היובל', segmentIndex: 2 },
      { text: 'מעשה באחד שהקדיש שדהו', segmentIndex: 3 },
      { text: '**גמרא** שנינו במשנה', segmentIndex: 4 },
    ];

    expect(alignedMishnahSpanFlags(steinsaltz, gemara)).toEqual([
      false,
      false,
      false,
      true,
      true,
      false,
    ]);
  });

  it('falls back to steinsaltz text flags when gemara texts are missing or out of bounds', () => {
    const steinsaltz = [
      { text: '**משנה** הָרוֹאֶה מָקוֹם', segmentIndex: 0 },
      { text: 'הֶמְשֵׁךְ', segmentIndex: 1 },
      { text: '**גמרא** מְנָא הָנֵי מִילֵּי', segmentIndex: 2 },
    ];

    expect(alignedMishnahSpanFlags(steinsaltz, [])).toEqual([true, true, false]);
    expect(alignedMishnahSpanFlags(steinsaltz, ['קטע אחד'])).toEqual([true, true, false]);
  });
});
