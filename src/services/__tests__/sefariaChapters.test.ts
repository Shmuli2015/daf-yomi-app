import * as FileSystem from 'expo-file-system/legacy';
import { fetchWithTimeout } from '../../utils/fetchWithTimeout';
import { parseSefariaChaptersIndex } from '../../utils/chapterBoundaries';
import { fetchSefariaChapters, invalidateSefariaChaptersMemoryCache } from '../sefariaChapters';

jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file:///docs/',
  cacheDirectory: 'file:///cache/',
  getInfoAsync: jest.fn(),
  makeDirectoryAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  writeAsStringAsync: jest.fn(),
}));

jest.mock('../../utils/fetchWithTimeout', () => ({ fetchWithTimeout: jest.fn() }));
jest.mock('../../utils/chapterBoundaries', () => ({ parseSefariaChaptersIndex: jest.fn() }));

const chapters = [{ name: 'chapter one' }] as never[];

function respondOk(json: unknown = {}) {
  (fetchWithTimeout as jest.Mock).mockResolvedValue({ ok: true, status: 200, json: async () => json });
}

describe('fetchSefariaChapters', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    invalidateSefariaChaptersMemoryCache();
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: false });
    (parseSefariaChaptersIndex as jest.Mock).mockReturnValue(chapters);
    respondOk();
  });

  it('returns no chapters for mishnah only tractates without a request', async () => {
    await expect(fetchSefariaChapters('Kinnim')).resolves.toEqual([]);
    await expect(fetchSefariaChapters('Midot')).resolves.toEqual([]);
    expect(fetchWithTimeout).not.toHaveBeenCalled();
  });

  it('fetches from the network and writes the cache', async () => {
    await expect(fetchSefariaChapters('Berakhot')).resolves.toBe(chapters);
    expect(fetchWithTimeout).toHaveBeenCalledTimes(1);
    expect(FileSystem.writeAsStringAsync).toHaveBeenCalledTimes(1);
  });

  it('serves the second call from memory', async () => {
    await fetchSefariaChapters('Berakhot');
    await fetchSefariaChapters('Berakhot');
    expect(fetchWithTimeout).toHaveBeenCalledTimes(1);
  });

  it('shares one request between concurrent calls', async () => {
    const [first, second] = await Promise.all([
      fetchSefariaChapters('Berakhot'),
      fetchSefariaChapters('Berakhot'),
    ]);
    expect(first).toBe(second);
    expect(fetchWithTimeout).toHaveBeenCalledTimes(1);
  });

  it('uses a valid disk cache without a request', async () => {
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true, size: 500 });
    (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(
      JSON.stringify({ v: 1, masechetEn: 'Berachot', chapters }),
    );
    await expect(fetchSefariaChapters('Berakhot')).resolves.toEqual(chapters);
    expect(fetchWithTimeout).not.toHaveBeenCalled();
  });

  it('ignores a disk cache with the wrong version and refetches', async () => {
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true, size: 500 });
    (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(
      JSON.stringify({ v: 0, masechetEn: 'Berakhot', chapters }),
    );
    await fetchSefariaChapters('Berakhot');
    expect(fetchWithTimeout).toHaveBeenCalledTimes(1);
  });

  it('ignores a corrupted disk cache and refetches', async () => {
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValue({ exists: true, size: 500 });
    (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue('{broken');
    await expect(fetchSefariaChapters('Berakhot')).resolves.toBe(chapters);
  });

  it('does not cache an empty result', async () => {
    (parseSefariaChaptersIndex as jest.Mock).mockReturnValue([]);
    await expect(fetchSefariaChapters('Berakhot')).resolves.toEqual([]);
    expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
    await fetchSefariaChapters('Berakhot');
    expect(fetchWithTimeout).toHaveBeenCalledTimes(2);
  });

  it('rejects on an http error and allows a retry', async () => {
    (fetchWithTimeout as jest.Mock).mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
    await expect(fetchSefariaChapters('Berakhot')).rejects.toThrow('HTTP 500');
    respondOk();
    await expect(fetchSefariaChapters('Berakhot')).resolves.toBe(chapters);
  });

  it('still returns the chapters when writing the cache fails', async () => {
    (FileSystem.makeDirectoryAsync as jest.Mock).mockRejectedValue(new Error('disk full'));
    await expect(fetchSefariaChapters('Berakhot')).resolves.toBe(chapters);
  });

  it('refetches after the memory cache is invalidated', async () => {
    await fetchSefariaChapters('Berakhot');
    invalidateSefariaChaptersMemoryCache('Berakhot');
    await fetchSefariaChapters('Berakhot');
    expect(fetchWithTimeout).toHaveBeenCalledTimes(2);
  });
});
