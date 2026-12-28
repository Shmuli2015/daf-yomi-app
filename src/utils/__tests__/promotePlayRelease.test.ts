const {
  assertNotAlreadyInProduction,
  assertPromoteVersion,
  buildProductionTrack,
  formatTrackReleaseLines,
  pickAlphaRelease,
  productionHasVersionCodes,
  versionNamesMatch,
} = require('../../../scripts/promotePlayRelease');

describe('assertPromoteVersion', () => {
  it('accepts a plain X.Y.Z version and strips a v prefix', () => {
    expect(assertPromoteVersion('1.2.3')).toBe('1.2.3');
    expect(assertPromoteVersion('v1.2.3')).toBe('1.2.3');
  });

  it('fails for an empty or invalid version', () => {
    expect(() => assertPromoteVersion('')).toThrow(/Invalid version/);
    expect(() => assertPromoteVersion('1.2')).toThrow(/Invalid version/);
  });
});

describe('pickAlphaRelease', () => {
  const releases = [
    { name: '1.2.2', status: 'completed', versionCodes: ['40'] },
    { name: 'v1.2.3', status: 'completed', versionCodes: ['41'] },
  ];

  it('matches a release name with or without a v prefix', () => {
    expect(versionNamesMatch('v1.2.3', '1.2.3')).toBe(true);
    expect(pickAlphaRelease(releases, '1.2.3').versionCodes).toEqual(['41']);
  });

  it('fails when the alpha release name does not match the requested version', () => {
    expect(() => pickAlphaRelease([{ name: 'alpha', status: 'completed', versionCodes: ['9'] }], '1.2.3')).toThrow(
      /No alpha release found for 1.2.3/,
    );
  });

  it('fails when alpha has no release', () => {
    expect(() => pickAlphaRelease([], '1.2.3')).toThrow(/No alpha release/);
  });
});

describe('productionHasVersionCodes', () => {
  it('detects overlapping production version codes', () => {
    const releases = [{ name: '1.2.3', status: 'completed', versionCodes: ['41'] }];
    expect(productionHasVersionCodes(releases, ['41'])).toBe(true);
    expect(productionHasVersionCodes(releases, ['42'])).toBe(false);
  });

  it('fails when the selected codes are already on production', () => {
    expect(() =>
      assertNotAlreadyInProduction([{ versionCodes: ['41'] }], ['41'], '1.2.3'),
    ).toThrow(/already on production/);
  });
});

describe('formatTrackReleaseLines', () => {
  it('lists release name, status, and version codes', () => {
    expect(
      formatTrackReleaseLines([{ name: '1.2.3', status: 'completed', versionCodes: ['41'] }]),
    ).toEqual(['- `1.2.3` status=`completed` codes=`41`']);
  });

  it('reports an empty track', () => {
    expect(formatTrackReleaseLines([])).toEqual(['- none']);
  });
});

describe('buildProductionTrack', () => {
  it('copies the alpha version codes and Hebrew notes onto production', () => {
    const track = buildProductionTrack(
      { versionCodes: ['41'] },
      '• ניקוי מיקומי קריאה',
      '1.2.3',
    );
    expect(track.releases[0]).toEqual({
      name: '1.2.3',
      versionCodes: ['41'],
      status: 'completed',
      releaseNotes: [{ language: 'he-IL', text: '• ניקוי מיקומי קריאה' }],
    });
  });

  it('fails without notes', () => {
    expect(() => buildProductionTrack({ versionCodes: ['41'] }, '', '1.2.3')).toThrow(/what's new/i);
  });
});
