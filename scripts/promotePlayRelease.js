function normalizeVersionName(raw) {
  return String(raw || '').trim().replace(/^v/i, '');
}

function versionNamesMatch(releaseName, version) {
  const wanted = normalizeVersionName(version);
  const name = normalizeVersionName(releaseName);
  if (!wanted || !name) return false;
  return name === wanted || name.endsWith(` ${wanted}`) || name.endsWith(`-${wanted}`);
}

function assertPromoteVersion(version) {
  const normalized = normalizeVersionName(version);
  if (!/^\d+\.\d+\.\d+$/.test(normalized)) {
    throw new Error(`Invalid version: ${normalized || '(empty)'}. Use X.Y.Z.`);
  }
  return normalized;
}

function listTrackReleases(releases) {
  return Array.isArray(releases) ? releases : [];
}

function formatTrackReleaseLines(releases) {
  const list = listTrackReleases(releases);
  if (!list.length) {
    return ['- none'];
  }
  return list.map((release) => {
    const name = release?.name ? String(release.name) : '(unnamed)';
    const status = release?.status ? String(release.status) : 'unknown';
    const codes = Array.isArray(release?.versionCodes) && release.versionCodes.length
      ? release.versionCodes.map((code) => String(code)).join(', ')
      : 'none';
    return `- \`${name}\` status=\`${status}\` codes=\`${codes}\``;
  });
}

function pickAlphaRelease(releases, version) {
  const wanted = assertPromoteVersion(version);
  const withCodes = listTrackReleases(releases).filter(
    (release) => Array.isArray(release?.versionCodes) && release.versionCodes.length > 0,
  );
  const named = withCodes.find((release) => versionNamesMatch(release.name, wanted));
  if (named) return named;
  throw new Error(`No alpha release found for ${wanted}.`);
}

function productionHasVersionCodes(releases, versionCodes) {
  const wanted = new Set((versionCodes || []).map((code) => String(code)));
  if (!wanted.size) return false;
  return listTrackReleases(releases).some((release) =>
    (release?.versionCodes || []).some((code) => wanted.has(String(code))),
  );
}

function assertNotAlreadyInProduction(releases, versionCodes, version) {
  if (productionHasVersionCodes(releases, versionCodes)) {
    const codes = (versionCodes || []).map((code) => String(code)).join(', ');
    throw new Error(
      `Version ${normalizeVersionName(version)} (version codes ${codes}) is already on production.`,
    );
  }
}

function buildProductionTrack(release, notes, version) {
  const text = String(notes || '').trim();
  if (!text) {
    throw new Error(`Missing Play what's new text for ${normalizeVersionName(version)}.`);
  }
  const versionCodes = (release?.versionCodes || []).map(code => String(code));
  if (!versionCodes.length) {
    throw new Error('Alpha release has no version codes.');
  }
  return {
    releases: [
      {
        name: normalizeVersionName(version),
        versionCodes,
        status: 'completed',
        releaseNotes: [{ language: 'he-IL', text }],
      },
    ],
  };
}

module.exports = {
  normalizeVersionName,
  versionNamesMatch,
  assertPromoteVersion,
  listTrackReleases,
  formatTrackReleaseLines,
  pickAlphaRelease,
  productionHasVersionCodes,
  assertNotAlreadyInProduction,
  buildProductionTrack,
};
