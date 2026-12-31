import { loadReaderSpeechSource } from '../readerSpeechSource';
import { fetchSefariaPageText, getCachedSefariaPageText } from '../sefariaTextApi';

jest.mock('../sefariaTextApi', () => ({
  fetchSefariaPageText: jest.fn(),
  getCachedSefariaPageText: jest.fn(),
}));

const fetchPage = fetchSefariaPageText as jest.Mock;
const cachedPage = getCachedSefariaPageText as jest.Mock;

const page = (...texts: string[]) =>
  ({ segments: texts.map((he, index) => ({ index, ref: `${index}`, he })) }) as never;

const PARAMS = {
  displayed: page('אמר'),
  location: { masechetEn: 'Berakhot', dafNum: 2, amud: 'a' as const },
  gemaraNikud: false,
  nikudAvailable: true,
};

describe('loadReaderSpeechSource', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('uses the displayed text when it is already vocalized', async () => {
    const source = await loadReaderSpeechSource({ ...PARAMS, gemaraNikud: true });
    expect(source.missingNikud).toBe(false);
    expect(fetchPage).not.toHaveBeenCalled();
  });

  it('loads the vocalized edition when nikud is hidden', async () => {
    fetchPage.mockResolvedValue(page('אָמַר'));
    const source = await loadReaderSpeechSource(PARAMS);
    expect(source.segments[0].he).toBe('אָמַר');
    expect(source.missingNikud).toBe(false);
  });

  it('prefers the cached vocalized edition', async () => {
    cachedPage.mockReturnValue(page('אָמַר'));
    await loadReaderSpeechSource(PARAMS);
    expect(fetchPage).not.toHaveBeenCalled();
  });

  it('falls back to the displayed text when loading fails', async () => {
    fetchPage.mockRejectedValue(new Error('offline'));
    const source = await loadReaderSpeechSource(PARAMS);
    expect(source.segments[0].he).toBe('אמר');
    expect(source.missingNikud).toBe(true);
  });

  it('falls back when the editions have different segment counts', async () => {
    fetchPage.mockResolvedValue(page('אָמַר', 'רָבָא'));
    const source = await loadReaderSpeechSource(PARAMS);
    expect(source.missingNikud).toBe(true);
    expect(source.segments).toHaveLength(1);
  });
});
