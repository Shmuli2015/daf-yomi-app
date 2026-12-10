const mockExtra: { current: Record<string, unknown> } = { current: {} };
const mockFetchWithTimeout = jest.fn();

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    get expoConfig() {
      return { extra: mockExtra.current };
    },
  },
}));

jest.mock('../../utils/fetchWithTimeout', () => ({
  fetchWithTimeout: (...args: unknown[]) => mockFetchWithTimeout(...args),
}));

import {
  buildGithubReleaseDownloadUrl,
  compareSemver,
  isUpdateCheckConfigured,
  normalizeVersionString,
  parseSemverParts,
  pickApkAsset,
  resolveUpdateOfferIfAny,
} from '../appUpdate';

const configuredExtra = {
  githubOwner: 'owner',
  githubRepo: 'repo',
  releaseApkBasename: 'app',
};

function respondWithRelease(release: unknown, ok = true, status = 200) {
  mockFetchWithTimeout.mockResolvedValue({ ok, status, json: async () => release });
}

describe('version helpers', () => {
  it('normalizes a leading v and whitespace', () => {
    expect(normalizeVersionString(' v1.2.3 ')).toBe('1.2.3');
    expect(normalizeVersionString('V2.0.0')).toBe('2.0.0');
  });

  it('parses parts and fills the missing ones with zero', () => {
    expect(parseSemverParts('1.2.3')).toEqual([1, 2, 3]);
    expect(parseSemverParts('v1.4')).toEqual([1, 4, 0]);
    expect(parseSemverParts('2')).toEqual([2, 0, 0]);
    expect(parseSemverParts('1.2.3-beta.1')).toEqual([1, 2, 3]);
    expect(parseSemverParts('x.y.z')).toEqual([0, 0, 0]);
  });

  it('compares versions numerically and not as text', () => {
    expect(compareSemver('1.10.0', '1.9.0')).toBeGreaterThan(0);
    expect(compareSemver('1.2.3', '1.2.3')).toBe(0);
    expect(compareSemver('1.2.3', '1.3.0')).toBeLessThan(0);
    expect(compareSemver('v2.0.0', '1.99.99')).toBeGreaterThan(0);
  });
});

describe('isUpdateCheckConfigured', () => {
  it('requires owner, repo and apk basename', () => {
    expect(isUpdateCheckConfigured(configuredExtra)).toBe(true);
    expect(isUpdateCheckConfigured({ ...configuredExtra, githubOwner: undefined })).toBe(false);
    expect(isUpdateCheckConfigured({ ...configuredExtra, githubRepo: '' })).toBe(false);
    expect(isUpdateCheckConfigured({ ...configuredExtra, releaseApkBasename: undefined })).toBe(false);
  });

  it('can be switched off explicitly', () => {
    expect(isUpdateCheckConfigured({ ...configuredExtra, updateCheckEnabled: false })).toBe(false);
  });
});

describe('pickApkAsset', () => {
  it('returns null without apk files', () => {
    expect(pickApkAsset(undefined, 'app')).toBeNull();
    expect(pickApkAsset([], 'app')).toBeNull();
    expect(pickApkAsset([{ name: 'notes.txt' }], 'app')).toBeNull();
  });

  it('prefers the asset with the configured prefix', () => {
    const assets = [{ name: 'other-1.0.apk' }, { name: 'app-1.0.apk' }];
    expect(pickApkAsset(assets, 'app')).toEqual({ name: 'app-1.0.apk' });
  });

  it('falls back to the first apk', () => {
    const assets = [{ name: 'readme.md' }, { name: 'other-1.0.apk' }];
    expect(pickApkAsset(assets, 'app')).toEqual({ name: 'other-1.0.apk' });
  });
});

describe('buildGithubReleaseDownloadUrl', () => {
  it('encodes the tag and the file name', () => {
    expect(buildGithubReleaseDownloadUrl('owner', 'repo', 'v1.0 beta', 'my app.apk')).toBe(
      'https://github.com/owner/repo/releases/download/v1.0%20beta/my%20app.apk',
    );
  });
});

describe('resolveUpdateOfferIfAny', () => {
  beforeAll(() => {
    (globalThis as { __DEV__?: boolean }).__DEV__ = false;
  });

  beforeEach(() => {
    mockFetchWithTimeout.mockReset();
    mockExtra.current = { ...configuredExtra };
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns null and skips the network when not configured', async () => {
    mockExtra.current = {};
    await expect(resolveUpdateOfferIfAny('1.0.0')).resolves.toBeNull();
    expect(mockFetchWithTimeout).not.toHaveBeenCalled();
  });

  it('offers a newer release with its apk download', async () => {
    respondWithRelease({ tag_name: 'v1.4.0', body: '', assets: [{ name: 'app-1.4.0.apk' }] });
    const offer = await resolveUpdateOfferIfAny('1.3.4');
    expect(offer).toMatchObject({
      latestVersion: '1.4.0',
      rawTag: 'v1.4.0',
      apkFileName: 'app-1.4.0.apk',
      downloadUrl: 'https://github.com/owner/repo/releases/download/v1.4.0/app-1.4.0.apk',
      releasePageUrl: 'https://github.com/owner/repo/releases/tag/v1.4.0',
    });
    expect(Array.isArray(offer?.highlights)).toBe(true);
  });

  it('returns null when the installed version is current or newer', async () => {
    respondWithRelease({ tag_name: 'v1.3.4', assets: [{ name: 'app-1.3.4.apk' }] });
    await expect(resolveUpdateOfferIfAny('1.3.4')).resolves.toBeNull();
    await expect(resolveUpdateOfferIfAny('2.0.0')).resolves.toBeNull();
  });

  it('returns null when the release has no apk', async () => {
    respondWithRelease({ tag_name: 'v9.0.0', assets: [{ name: 'notes.txt' }] });
    await expect(resolveUpdateOfferIfAny('1.0.0')).resolves.toBeNull();
  });

  it('returns null when the release has no tag', async () => {
    respondWithRelease({ assets: [{ name: 'app-9.0.0.apk' }] });
    await expect(resolveUpdateOfferIfAny('1.0.0')).resolves.toBeNull();
  });

  it('returns null on an http error', async () => {
    respondWithRelease({}, false, 404);
    await expect(resolveUpdateOfferIfAny('1.0.0')).resolves.toBeNull();
  });

  it('returns null when the request fails', async () => {
    mockFetchWithTimeout.mockRejectedValue(new Error('network'));
    await expect(resolveUpdateOfferIfAny('1.0.0')).resolves.toBeNull();
  });
});
