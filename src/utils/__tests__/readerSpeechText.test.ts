import { normalizeSpeechText } from '../readerSpeechText';

describe('normalizeSpeechText', () => {
  it('expands the Mishnah and Gemara labels', () => {
    expect(normalizeSpeechText('**מַתְנִי׳** אֵין')).toBe('מַתְנִיתִין אֵין');
    expect(normalizeSpeechText('**גְּמָ׳** תְּנַן')).toBe('גְּמָרָא תְּנַן');
  });

  it('reads the abbreviated divine name aloud as Hashem', () => {
    expect(normalizeSpeechText('אָמַר ה׳ אֶל מֹשֶׁה')).toBe('אָמַר הַשֵּׁם אֶל מֹשֶׁה');
  });

  it('merges prefixes with the divine name', () => {
    expect(normalizeSpeechText('לַה׳')).toBe('לַשֵּׁם');
    expect(normalizeSpeechText('בַּה׳')).toBe('בַּשֵּׁם');
    expect(normalizeSpeechText('כַּה׳')).toBe('כַּשֵּׁם');
    expect(normalizeSpeechText('מֵה׳')).toBe('מֵהַשֵּׁם');
    expect(normalizeSpeechText('וְלַה׳')).toBe('וְלַשֵּׁם');
  });

  it('replaces the full divine name, also after a maqaf', () => {
    expect(normalizeSpeechText('יְהוָה')).toBe('הַשֵּׁם');
    expect(normalizeSpeechText('אֶת\u05BEיְהוָה')).toBe('אֶת הַשֵּׁם');
  });

  it('expands common abbreviations', () => {
    expect(normalizeSpeechText('וְגוֹ׳')).toBe('וְגוֹמֵר');
    expect(normalizeSpeechText('וְכוּ׳')).toBe('וְכוּלֵּי');
    expect(normalizeSpeechText('כּוּ׳.')).toBe('כּוּלֵּי.');
    expect(normalizeSpeechText("אָמַר ר' יוֹחָנָן")).toBe('אָמַר רַבִּי יוֹחָנָן');
  });

  it('keeps words that only end with similar letters', () => {
    expect(normalizeSpeechText('שְׁלֹשָׁה דְּבָרִים')).toBe('שְׁלֹשָׁה דְּבָרִים');
  });

  it('reads only the correction when the text marks a replacement', () => {
    expect(normalizeSpeechText('גּוּף (אֶחָד) [אַחֵר], אוֹ (מכפר) [מִתְכַּפֵּר]')).toBe(
      'גּוּף אַחֵר, אוֹ מִתְכַּפֵּר',
    );
    expect(normalizeSpeechText('אָמַר (רַב) יְהוּדָה')).toBe('אָמַר רַב יְהוּדָה');
  });

  it('drops markup, brackets and quotation marks but keeps acronyms', () => {
    expect(normalizeSpeechText('<b>אָמַר</b> לוֹ: "מַאי" [טַעְמָא]')).toBe(
      'אָמַר לוֹ: מַאי טַעְמָא',
    );
    expect(normalizeSpeechText('רש״י')).toBe('רש״י');
  });
});
