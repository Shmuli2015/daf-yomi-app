const {
  appendStepSummary,
  readServiceAccount,
  fetchAccessToken,
  createPlayClient,
} = require('./googlePlayClient');
const { formatPlayWhatsNewText } = require('./loadWhatsNewEntries');
const { buildProductionTrack, normalizeVersionName, pickAlphaRelease } = require('./promotePlayRelease');
const { parseBoolEnv } = require('./syncPlayListingHelpers');

const PACKAGE_NAME = 'com.masadaf.app';

function readVersion() {
  const fromInput = normalizeVersionName(process.env.PLAY_PROMOTE_VERSION);
  if (fromInput) return fromInput;
  return normalizeVersionName(require('../package.json').version);
}

async function promotePlayProduction() {
  const dryRun = parseBoolEnv(process.env.PLAY_DRY_RUN, false);
  const summaryLines = ['## Play production'];
  let stage = 'preparing release metadata';

  try {
    const version = readVersion();
    const notes = formatPlayWhatsNewText(version);
    summaryLines.push(`- Version: \`${version}\``, `- Mode: \`${dryRun ? 'dry-run' : 'promote'}\``);

    stage = 'authenticating with Google Play';
    const account = readServiceAccount();
    const token = await fetchAccessToken(account);
    const client = createPlayClient({ packageName: PACKAGE_NAME, token });

    stage = 'creating Play edit';
    const edit = await client.requestJson('POST', '/edits', {});

    stage = 'loading alpha track releases';
    const alpha = await client.requestJson('GET', `/edits/${edit.id}/tracks/alpha`);
    const release = pickAlphaRelease(alpha.releases, version);
    const track = buildProductionTrack(release, notes, version);
    const codes = release.versionCodes.join(', ');
    summaryLines.push(`- Version codes: \`${codes}\``, `- What's new length: ${notes.length} chars`);

    if (dryRun) {
      console.log(
        `[dry-run] Would promote ${version} (version codes ${codes}) to production with Hebrew what's new:\n${notes}`
      );
      summaryLines.push('- Status: **dry-run complete (no changes committed)**');
      appendStepSummary(summaryLines);
      return;
    }

    stage = 'updating production track';
    await client.requestJson('PUT', `/edits/${edit.id}/tracks/production`, track);

    stage = 'committing Play edit';
    await client.requestJson('POST', `/edits/${edit.id}:commit`);

    console.log(`Promoted ${version} (version codes ${codes}) to production with Hebrew what's new.`);
    summaryLines.push('- What\'s new: attached from whatsNew.ts', '- Status: **success**');
    appendStepSummary(summaryLines);
  } catch (error) {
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
