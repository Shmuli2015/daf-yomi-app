import * as FileSystem from 'expo-file-system/legacy';
import {
  CHAVRUTA_CACHE_VERSION,
  clearChavrutaCache,
  fetchChavrutaAmud,
  invalidateChavrutaMemoryCache,
} from '../chavrutaApi';

jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file:///files/',
  cacheDirectory: 'file:///cache/',
  getInfoAsync: jest.fn(),
  makeDirectoryAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  writeAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));

const files = new Map<string, string>();

function encodeWindows1255(text: string): Uint8Array {
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 0x05d0 && code <= 0x05ea) {
      bytes[i] = 0xe0 + (code - 0x05d0);
    } else {
      bytes[i] = code & 0xff;
    }
  }
  return bytes;
}

function chavrutaHtml(body = 'שלום עולם'): string {
  return `<u>דף ב - א</u><span style='font-size:17px; line-height: 140%; color:RGB(0,0,0);'>${body}</span>`;
}

function twoAmudHtml(): string {
  return (
    `<u>דף ב - א</u><span style='font-size:17px; line-height: 140%; color:RGB(0,0,0);'>עמוד א</span>` +
    `<u>דף ב - ב</u><span style='font-size:17px; line-height: 140%; color:RGB(0,0,0);'>עמוד ב</span>`
  );
}

function mockFetchHtml(html: string): void {
  globalThis.fetch = jest.fn(async () => ({
    ok: true,
    arrayBuffer: async () => encodeWindows1255(html).buffer,
  })) as unknown as typeof fetch;
}

describe('chavrutaApi', () => {
  beforeEach(() => {
    files.clear();
    invalidateChavrutaMemoryCache();
    jest.clearAllMocks();

    (FileSystem.getInfoAsync as jest.Mock).mockImplementation(async (path: string) => {
      if (path.endsWith('/')) {
        return { exists: true };
      }
      const content = files.get(path);
      if (!content) {
        return { exists: false, size: 0 };
      }
      return { exists: true, size: content.length };
    });
    (FileSystem.readAsStringAsync as jest.Mock).mockImplementation(async (path: string) => {
      const content = files.get(path);
      if (!content) {
        throw new Error('missing');
      }
      return content;
    });
    (FileSystem.writeAsStringAsync as jest.Mock).mockImplementation(
      async (path: string, content: string) => {
        files.set(path, content);
      }
    );
    (FileSystem.deleteAsync as jest.Mock).mockImplementation(async (path: string) => {
      if (path.endsWith('/')) {
        files.clear();
        return;
      }
      files.delete(path);
    });
    (FileSystem.makeDirectoryAsync as jest.Mock).mockResolvedValue(undefined);
    globalThis.fetch = jest.fn(async () => {
      throw new Error('unexpected fetch');
    });
  });

  afterEach(() => {
    invalidateChavrutaMemoryCache();
  });

  it('throws when the masechet has no Chavruta source', async () => {
    await expect(fetchChavrutaAmud('Kinnim', 2, 'a')).rejects.toThrow(
      'אין ביאור חברותא למסכת זו'
    );
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('fetches from the network and then serves later amudim from memory', async () => {
    mockFetchHtml(chavrutaHtml());

    const first = await fetchChavrutaAmud('Berachot', 2, 'a');
    expect(first.paragraphs[0].text).toContain('שלום עולם');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);

    const second = await fetchChavrutaAmud('Berachot', 2, 'a');
    expect(second.paragraphs[0].text).toContain('שלום עולם');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('returns the requested amud before the full masechet cache is written', async () => {
    mockFetchHtml(chavrutaHtml('דף ראשון'));
    let wrote = false;
    (FileSystem.writeAsStringAsync as jest.Mock).mockImplementation(async (path: string, content: string) => {
      await new Promise((resolve) => setTimeout(resolve, 40));
      wrote = true;
      files.set(path, content);
    });

    const page = await fetchChavrutaAmud('Berachot', 2, 'a');
    expect(page.paragraphs[0].text).toContain('דף ראשון');
    expect(wrote).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 60));
  });

  it('parses another amud from the same download without a second fetch', async () => {
    mockFetchHtml(twoAmudHtml());

    const first = await fetchChavrutaAmud('Berachot', 2, 'a');
    const second = await fetchChavrutaAmud('Berachot', 2, 'b');

    expect(first.paragraphs[0].text).toContain('עמוד א');
    expect(second.paragraphs[0].text).toContain('עמוד ב');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('ignores an old cache version and refetches', async () => {
    files.set(
      'file:///files/chavruta/Berachot.json',
      JSON.stringify({
        v: 1,
        masechetEn: 'Berachot',
        amudim: [{ dafNum: 2, amud: 'a', titleHe: 'ישן', paragraphs: [], footnotes: [] }],
      }).padEnd(120, ' ')
    );
    mockFetchHtml(chavrutaHtml('טקסט חדש'));

    const page = await fetchChavrutaAmud('Berachot', 2, 'a');
    expect(page.paragraphs[0].text).toContain('טקסט חדש');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('reads a valid disk cache after memory is cleared', async () => {
    const pagePayload = JSON.stringify({
      dafNum: 2,
      amud: 'a',
      titleHe: 'דף ב - א',
      paragraphs: [{ text: 'מהדיסק', footnoteRefs: [] }],
      footnotes: [],
    });
    const manifest = JSON.stringify({
      v: CHAVRUTA_CACHE_VERSION,
      masechetEn: 'Berachot',
      keys: ['2a'],
    });
    expect(pagePayload.length).toBeGreaterThan(20);
    files.set('file:///files/chavruta/Berachot/manifest.json', manifest);
    files.set('file:///files/chavruta/Berachot/2a.json', pagePayload);

    const page = await fetchChavrutaAmud('Berachot', 2, 'a');
    expect(page.paragraphs[0].text).toBe('מהדיסק');
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('forceRefresh deletes the cache file and hits the network', async () => {
    files.set(
      'file:///files/chavruta/Berachot.json',
      JSON.stringify({
        v: CHAVRUTA_CACHE_VERSION,
        masechetEn: 'Berachot',
        amudim: [
          {
            dafNum: 2,
            amud: 'a',
            titleHe: 'דף ב - א',
            paragraphs: [{ text: 'ישן', footnoteRefs: [] }],
            footnotes: [],
          },
        ],
      }).padEnd(120, ' ')
    );
    mockFetchHtml(chavrutaHtml('רענון'));

    const page = await fetchChavrutaAmud('Berachot', 2, 'a', { forceRefresh: true });
    expect(page.paragraphs[0].text).toContain('רענון');
    expect(FileSystem.deleteAsync).toHaveBeenCalled();
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('throws when the amud is missing from the parsed document', async () => {
    mockFetchHtml(chavrutaHtml());
    await expect(fetchChavrutaAmud('Berachot', 3, 'a')).rejects.toThrow(
      'לא נמצא ביאור חברותא לעמוד זה'
    );
  });

  it('clearChavrutaCache wipes memory and the cache directory', async () => {
    mockFetchHtml(chavrutaHtml());
    await fetchChavrutaAmud('Berachot', 2, 'a');
    await clearChavrutaCache();
    expect(FileSystem.deleteAsync).toHaveBeenCalled();

    mockFetchHtml(chavrutaHtml('אחרי ניקוי'));
    const page = await fetchChavrutaAmud('Berachot', 2, 'a');
    expect(page.paragraphs[0].text).toContain('אחרי ניקוי');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('awaits disk cache write when awaitDiskCache is true', async () => {
    mockFetchHtml(twoAmudHtml());

    await fetchChavrutaAmud('Berachot', 2, 'a', { awaitDiskCache: true });

    expect(files.has('file:///files/chavruta/Berachot/manifest.json')).toBe(true);
    expect(files.has('file:///files/chavruta/Berachot/2a.json')).toBe(true);
    expect(files.has('file:///files/chavruta/Berachot/2b.json')).toBe(true);
  });

  it('throws ChavrutaDiskWriteError when awaitDiskCache is true and disk write fails', async () => {
    mockFetchHtml(chavrutaHtml('טקסט'));
    (FileSystem.writeAsStringAsync as jest.Mock).mockRejectedValue(new Error('disk full'));

    await expect(
      fetchChavrutaAmud('Berachot', 2, 'a', { awaitDiskCache: true }),
    ).rejects.toMatchObject({ name: 'ChavrutaDiskWriteError' });
  });

  it('ignores cached amud files when manifest version is outdated', async () => {
    files.set(
      'file:///files/chavruta/Berachot/manifest.json',
      JSON.stringify({
        v: CHAVRUTA_CACHE_VERSION - 1,
        masechetEn: 'Berachot',
        keys: ['2a'],
      }),
    );
    files.set(
      'file:///files/chavruta/Berachot/2a.json',
      JSON.stringify({
        dafNum: 2,
        amud: 'a',
        titleHe: 'ישן',
        paragraphs: [{ text: 'גרסה ישנה', footnoteRefs: [] }],
        footnotes: [],
      }),
    );
    mockFetchHtml(chavrutaHtml('גרסה חדשה'));

    const page = await fetchChavrutaAmud('Berachot', 2, 'a');
    expect(page.paragraphs[0].text).toContain('גרסה חדשה');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('recreates cache directory after invalidateChavrutaMemoryCache', async () => {
    mockFetchHtml(chavrutaHtml());
    await fetchChavrutaAmud('Berachot', 2, 'a', { awaitDiskCache: true });

    invalidateChavrutaMemoryCache();
    files.clear();
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: false, size: 0 });
    (FileSystem.makeDirectoryAsync as jest.Mock).mockClear();

    mockFetchHtml(chavrutaHtml('חדש'));
    await fetchChavrutaAmud('Berachot', 2, 'a', { awaitDiskCache: true });

    expect(FileSystem.makeDirectoryAsync).toHaveBeenCalledWith(
      'file:///files/chavruta/',
      { intermediates: true },
    );
  });
});
