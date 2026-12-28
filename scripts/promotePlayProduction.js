const {
  appendStepSummary,
  readServiceAccount,
  fetchAccessToken,
  createPlayClient,
} = require('./googlePlayClient');
const { formatPlayWhatsNewText } = require('./loadWhatsNewEntries');
const {
  assertNotAlreadyInProduction,
  assertPromoteVersion,
  buildProductionTrack,
  formatTrackReleaseLines,
  normalizeVersionName,
  pickAlphaRelease,
} = require('./promotePlayRelease');
const { parseBoolEnv } = require('./syncPlayListingHelpers');

const PACKAGE_NAME = 'com.masadaf.app';

function readVersion() {
  const fromInput = normalizeVersionName(process.env.PLAY_PROMOTE_VERSION);
  if (fromInput) return assertPromoteVersion(fromInput);
  return assertPromoteVersion(require('../package.json').version);
}

async function deletePlayEdit(client, editId) {
  if (!client || !editId) return;
  await client.requestJson('DELETE', `/edits/${editId}`);
}

async function promotePlayProduction() {
  const dryRun = parseBoolEnv(process.env.PLAY_DRY_RUN, false);
  const summaryLines = ['## Play production'];
  let stage = 'preparing release metadata';
  let client = null;
  let editId = null;
  let committed = false;

  try {
    const version = readVersion();
    const notes = formatPlayWhatsNewText(version);
    summaryLines.push(`- Version: \`${version}\``, `- Mode: \`${dryRun ? 'dry-run' : 'promote'}\``);

    stage = 'authenticating with Google Play';
    const account = readServiceAccount();
    const token = await fetchAccessToken(account);
    client = createPlayClient({ packageName: PACKAGE_NAME, token });

    stage = 'creating Play edit';
    const edit = await client.requestJson('POST', '/edits', {});
    editId = edit.id;

    stage = 'loading alpha track releases';
    const alpha = await client.requestJson('GET', `/edits/${editId}/tracks/alpha`);
    summaryLines.push('- Alpha releases:', ...formatTrackReleaseLines(alpha.releases));

    stage = 'loading production track releases';
    const production = await client.requestJson('GET', `/edits/${editId}/tracks/production`);
    summaryLines.push('- Production releases:', ...formatTrackReleaseLines(production.releases));

    stage = 'selecting alpha release';
    const release = pickAlphaRelease(alpha.releases, version);
    const codes = release.versionCodes.map((code) => String(code));
    summaryLines.push(
      `- Selected alpha: \`${release.name || version}\``,
      `- Version codes: \`${codes.join(', ')}\``,
      `- What's new length: ${notes.length} chars`,
    );

    stage = 'checking production track';
    assertNotAlreadyInProduction(production.releases, codes, version);

    const track = buildProductionTrack(release, notes, version);

    stage = 'updating production track';
    await client.requestJson('PUT', `/edits/${editId}/tracks/production`, track);

    stage = 'validating Play edit';
    await client.requestJson('POST', `/edits/${editId}:validate`);

    if (dryRun) {
      console.log(
        `[dry-run] Would promote ${version} (version codes ${codes.join(', ')}) to production with Hebrew what's new:\n${notes}`,
      );
      stage = 'deleting dry-run Play edit';
      await deletePlayEdit(client, editId);
      editId = null;
      summaryLines.push('- Status: **dry-run complete (no changes committed)**');
      appendStepSummary(summaryLines);
      return;
    }

    stage = 'committing Play edit';
    await client.requestJson('POST', `/edits/${editId}:commit`);
    committed = true;
    editId = null;

    console.log(`Promoted ${version} (version codes ${codes.join(', ')}) to production with Hebrew what's new.`);
    summaryLines.push('- What\'s new: attached from whatsNew.ts', '- Status: **success**');
    appendStepSummary(summaryLines);
  } catch (error) {
    if (client && editId && !committed) {
      try {
        await deletePlayEdit(client, editId);
      } catch (cleanupError) {
        const cleanupMessage = cleanupError instanceof Error ? cleanupError.message : 'Play edit cleanup failed.';
        summaryLines.push(`- Cleanup: \`${cleanupMessage}\``);
      }
    }
    const message = error instanceof Error ? error.message : 'Play promotion failed.';
    summaryLines.push('- Status: **failed**', `- Failed stage: \`${stage}\``, `- Error: \`${message}\``);
    appendStepSummary(summaryLines);
    throw error;
  }
}

if (require.main === module) {
  promotePlayProduction().catch((error) => {
    console.error(error instanceof Error ? error.message : 'Play promotion failed.');
    process.exit(1);
  });
}

module.exports = {
  promotePlayProduction,
};
