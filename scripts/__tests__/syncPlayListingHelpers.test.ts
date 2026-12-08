const fs = require('fs');
const os = require('os');
const path = require('path');
const proc = require('process');

const {
  pickHebrewLanguage,
  getImageMimeType,
  listScreenshotFiles,
  loadHebrewListingTexts,
  buildListingPatch,
  parseBoolEnv,
} = require('../syncPlayListingHelpers');

describe('syncPlayListingHelpers', () => {
  it('picks iw-IL when present, falls back to he-IL, then defaults to iw-IL', () => {
    expect(pickHebrewLanguage([{ language: 'en-US' }, { language: 'iw-IL' }])).toBe('iw-IL');
    expect(pickHebrewLanguage([{ language: 'he-IL' }])).toBe('he-IL');
    expect(pickHebrewLanguage([{ language: 'en-US' }])).toBe('iw-IL');
    expect(pickHebrewLanguage([])).toBe('iw-IL');
  });

  it('resolves supported screenshot mime types and rejects unsupported extensions', () => {
    expect(getImageMimeType('01-home.png')).toBe('image/png');
    expect(getImageMimeType('02-reader.JPG')).toBe('image/jpeg');
    expect(() => getImageMimeType('notes.txt')).toThrow('Unsupported screenshot extension');
  });

  it('lists screenshots in sorted order from assets/play-screenshots', () => {
    const dir = path.resolve(proc.cwd(), 'assets', 'play-screenshots');
    const files = listScreenshotFiles(dir);
    expect(files.length).toBe(8);
    expect(path.basename(files[0])).toBe('01-home-daf-yomi.png');
    expect(path.basename(files[7])).toBe('08-siyum-share.png');
  });

  it('rejects more than 8 screenshots', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'play-shots-'));
    try {
      for (let i = 1; i <= 9; i += 1) {
        fs.writeFileSync(path.join(tmp, `0${i}.png`), 'x');
      }
      expect(() => listScreenshotFiles(tmp)).toThrow('Too many screenshots');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('loads and validates Hebrew store descriptions from store/google-play/he', () => {
    const dir = path.resolve(proc.cwd(), 'store', 'google-play', 'he');
    const texts = loadHebrewListingTexts(dir);
    expect(texts.shortDescription.length).toBeGreaterThan(0);
    expect(texts.shortDescription.length).toBeLessThanOrEqual(80);
    expect(texts.fullDescription.length).toBeGreaterThan(0);
    expect(texts.fullDescription.length).toBeLessThanOrEqual(4000);
  });

  it('preserves existing title and video when building listing patch', () => {
    const patch = buildListingPatch(
      { language: 'iw-IL', title: 'מסע דף', video: 'https://youtu.be/abc' },
      { shortDescription: 'קצר', fullDescription: 'מלא' }
    );
    expect(patch).toEqual({
      language: 'iw-IL',
      title: 'מסע דף',
      video: 'https://youtu.be/abc',
      shortDescription: 'קצר',
      fullDescription: 'מלא',
    });
  });

  it('parses boolean environment flags cleanly', () => {
    expect(parseBoolEnv(undefined, true)).toBe(true);
    expect(parseBoolEnv('', false)).toBe(false);
    expect(parseBoolEnv('false', true)).toBe(false);
    expect(parseBoolEnv('true', false)).toBe(true);
  });
});
