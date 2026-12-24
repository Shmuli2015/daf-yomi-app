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
  isRetryableStatus,
  getRetryDelayMs,
  parseRetryAfterMs,
  fetchWithRetry,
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

  it('identifies retryable HTTP status codes', () => {
    expect(isRetryableStatus(429)).toBe(true);
    expect(isRetryableStatus(500)).toBe(true);
    expect(isRetryableStatus(502)).toBe(true);
    expect(isRetryableStatus(503)).toBe(true);
    expect(isRetryableStatus(504)).toBe(true);
    expect(isRetryableStatus(400)).toBe(false);
    expect(isRetryableStatus(403)).toBe(false);
    expect(isRetryableStatus(404)).toBe(false);
  });

  it('computes exponential backoff delays', () => {
    expect(getRetryDelayMs(1, 500)).toBe(500);
    expect(getRetryDelayMs(2, 500)).toBe(1000);
    expect(getRetryDelayMs(3, 500)).toBe(2000);
  });

  it('retries on transient 503 responses and returns when a subsequent attempt succeeds', async () => {
    const fetchFn = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({ ok: true, status: 200 });
    const sleepFn = jest.fn().mockResolvedValue(undefined);
    const onRetry = jest.fn();

    const response = await fetchWithRetry(
      fetchFn,
      'https://example.com/commit',
      { method: 'POST' },
      { maxRetries: 3, baseDelayMs: 100, sleepFn, onRetry }
    );

    expect(response).toEqual({ ok: true, status: 200 });
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(sleepFn).toHaveBeenCalledWith(100);
    expect(onRetry).toHaveBeenCalledWith({
      attempt: 1,
      maxRetries: 3,
      status: 503,
      delayMs: 100,
    });
  });

  it('does not retry on non-retryable client errors', async () => {
    const fetchFn = jest.fn().mockResolvedValue({ ok: false, status: 400 });
    const sleepFn = jest.fn().mockResolvedValue(undefined);

    const response = await fetchWithRetry(
      fetchFn,
      'https://example.com/commit',
      { method: 'POST' },
      { maxRetries: 3, baseDelayMs: 100, sleepFn }
    );

    expect(response).toEqual({ ok: false, status: 400 });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(sleepFn).not.toHaveBeenCalled();
  });

  it('retries on network errors and rethrows after exhausting retries', async () => {
    const fetchFn = jest.fn().mockRejectedValue(new Error('socket hang up'));
    const sleepFn = jest.fn().mockResolvedValue(undefined);

    await expect(
      fetchWithRetry(
        fetchFn,
        'https://example.com/commit',
        { method: 'POST' },
        { maxRetries: 2, baseDelayMs: 50, sleepFn }
      )
    ).rejects.toThrow('socket hang up');

    expect(fetchFn).toHaveBeenCalledTimes(3);
    expect(sleepFn).toHaveBeenNthCalledWith(1, 50);
    expect(sleepFn).toHaveBeenNthCalledWith(2, 100);
  });

  it('parses Retry-After header seconds and respects it during retry', async () => {
    const headers = { get: (name: string) => (name === 'retry-after' ? '3' : null) };
    expect(parseRetryAfterMs({ headers })).toBe(3000);
    expect(parseRetryAfterMs({ headers: { get: () => null } })).toBeNull();

    const fetchFn = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 429, headers })
      .mockResolvedValueOnce({ ok: true, status: 200 });
    const sleepFn = jest.fn().mockResolvedValue(undefined);

    await fetchWithRetry(
      fetchFn,
      'https://example.com/resource',
      { method: 'GET' },
      { maxRetries: 2, baseDelayMs: 100, sleepFn }
    );

    expect(sleepFn).toHaveBeenCalledWith(3000);
  });

  it('attaches a timeout signal when timeoutMs is configured', async () => {
    const fetchFn = jest.fn().mockResolvedValue({ ok: true, status: 200 });

    await fetchWithRetry(
      fetchFn,
      'https://example.com/resource',
      { method: 'GET' },
      { timeoutMs: 5000 }
    );

    expect(fetchFn).toHaveBeenCalledTimes(1);
    const passedOptions = fetchFn.mock.calls[0][1];
    expect(passedOptions.signal).toBeDefined();
  });
});
