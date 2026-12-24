const fs = require('fs');
const path = require('path');
const {
  appendStepSummary,
  readServiceAccount,
  fetchAccessToken,
  createPlayClient,
} = require('./googlePlayClient');
const {
  pickHebrewLanguage,
  getImageMimeType,
  listScreenshotFiles,
  loadHebrewListingTexts,
  buildListingPatch,
  parseBoolEnv,
} = require('./syncPlayListingHelpers');

const PACKAGE_NAME = 'com.masadaf.app';
const ROOT_DIR = path.resolve(__dirname, '..');
const SCREENSHOTS_DIR = path.join(ROOT_DIR, 'assets', 'play-screenshots');
const HE_STORE_DIR = path.join(ROOT_DIR, 'store', 'google-play', 'he');

async function syncPlayListing() {
  const syncScreenshots = parseBoolEnv(process.env.SYNC_PLAY_SCREENSHOTS, true);
  const syncDescriptions = parseBoolEnv(process.env.SYNC_PLAY_DESCRIPTIONS, true);

  if (!syncScreenshots && !syncDescriptions) {
    console.log('Nothing selected to sync.');
    appendStepSummary(['## Google Play Store Listing Sync', '- Status: skipped (nothing selected)']);
    return;
  }

  const summaryLines = ['## Google Play Store Listing Sync'];
  let stage = 'preparing inputs';

  try {
    const screenshotFiles = syncScreenshots ? listScreenshotFiles(SCREENSHOTS_DIR) : [];
    const listingTexts = syncDescriptions ? loadHebrewListingTexts(HE_STORE_DIR) : null;

    stage = 'authenticating with Google Play';
    const account = readServiceAccount();
    const token = await fetchAccessToken(account);
    const client = createPlayClient({ packageName: PACKAGE_NAME, token });

    stage = 'creating Play edit';
    const edit = await client.requestJson('POST', '/edits', {});
    const editId = edit.id;

    stage = 'loading existing store listings';
    const listingsResponse = await client.requestJson('GET', `/edits/${editId}/listings`);
    const listings = listingsResponse.listings || [];
    const language = pickHebrewLanguage(listings);
    const existingListing = listings.find((item) => item && item.language === language) || { language };

    summaryLines.push(`- Language: \`${language}\``);

    if (syncDescriptions && listingTexts) {
      stage = 'updating Hebrew store descriptions';
      const patchPayload = buildListingPatch(existingListing, listingTexts);
      await client.requestJson('PATCH', `/edits/${editId}/listings/${language}`, patchPayload);
      console.log(`Updated Hebrew store descriptions (${language}).`);
      summaryLines.push(
        `- Descriptions: updated (\`short\`: ${listingTexts.shortDescription.length} chars, \`full\`: ${listingTexts.fullDescription.length} chars)`
      );
    }

    if (syncScreenshots) {
      stage = 'replacing phone screenshots';
      await client.requestJson('DELETE', `/edits/${editId}/listings/${language}/phoneScreenshots`);
      for (const filePath of screenshotFiles) {
        const mimeType = getImageMimeType(filePath);
        const bytes = fs.readFileSync(filePath);
        const label = path.basename(filePath);
        await client.uploadMedia(
          `/edits/${editId}/listings/${language}/phoneScreenshots?uploadType=media`,
          mimeType,
          bytes,
          label
        );
        console.log(`Uploaded ${label}`);
      }
      summaryLines.push(`- Phone screenshots: uploaded ${screenshotFiles.length} images`);
    }

    stage = 'committing Play edit';
    await client.requestJson('POST', `/edits/${editId}:commit`);
    console.log('Committed Google Play store listing edit.');
    summaryLines.push('- Status: **success**');
    appendStepSummary(summaryLines);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Play listing sync failed.';
    summaryLines.push('- Status: **failed**', `- Failed stage: \`${stage}\``, `- Error: \`${message}\``);
    appendStepSummary(summaryLines);
    throw error;
  }
}

if (require.main === module) {
  syncPlayListing().catch((error) => {
    console.error(error instanceof Error ? error.message : 'Play listing sync failed.');
    process.exit(1);
  });
}

module.exports = {
  syncPlayListing,
};
