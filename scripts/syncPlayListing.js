const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const {
  pickHebrewLanguage,
  getImageMimeType,
  listScreenshotFiles,
  loadHebrewListingTexts,
  buildListingPatch,
  parseBoolEnv,
} = require('./syncPlayListingHelpers');

const PACKAGE_NAME = 'com.masadaf.app';
const PUBLISHER_SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const API_BASE = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const UPLOAD_BASE = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${PACKAGE_NAME}`;
const ROOT_DIR = path.resolve(__dirname, '..');
const SCREENSHOTS_DIR = path.join(ROOT_DIR, 'assets', 'play-screenshots');
const HE_STORE_DIR = path.join(ROOT_DIR, 'store', 'google-play', 'he');

function base64url(value) {
  return Buffer.from(value).toString('base64url');
}

function readServiceAccount() {
  const raw = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON;
  if (!raw || !raw.trim()) {
    throw new Error('Missing GOOGLE_PLAY_SERVICE_ACCOUNT_JSON.');
  }
  const account = JSON.parse(raw);
  if (!account.client_email || !account.private_key) {
    throw new Error('Play service account JSON is missing client_email or private_key.');
  }
  return account;
}

async function fetchAccessToken(account) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64url(
    JSON.stringify({
      iss: account.client_email,
      scope: PUBLISHER_SCOPE,
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const assertion = `${unsigned}.${signer.sign(account.private_key).toString('base64url')}`;

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!response.ok) {
    throw new Error(`Google token request failed (${response.status}).`);
  }
  const body = await response.json();
  if (!body.access_token) {
    throw new Error('Google token response did not include an access token.');
  }
  return body.access_token;
}

async function publisherJson(token, method, endpointPath, payload) {
  const response = await fetch(`${API_BASE}${endpointPath}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: payload !== undefined ? JSON.stringify(payload) : undefined,
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Play API ${method} ${endpointPath} failed (${response.status}): ${text}`);
  }
  return text ? JSON.parse(text) : {};
}

async function uploadPhoneScreenshot(token, editId, language, filePath) {
  const mimeType = getImageMimeType(filePath);
  const bytes = fs.readFileSync(filePath);
  const endpointPath = `/edits/${editId}/listings/${language}/phoneScreenshots?uploadType=media`;
  const response = await fetch(`${UPLOAD_BASE}${endpointPath}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': mimeType,
    },
    body: bytes,
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(
      `Play API upload ${path.basename(filePath)} failed (${response.status}): ${text}`
    );
  }
  return text ? JSON.parse(text) : {};
}

async function syncPlayListing() {
  const syncScreenshots = parseBoolEnv(process.env.SYNC_PLAY_SCREENSHOTS, true);
  const syncDescriptions = parseBoolEnv(process.env.SYNC_PLAY_DESCRIPTIONS, true);

  if (!syncScreenshots && !syncDescriptions) {
    console.log('Nothing selected to sync.');
    return;
  }

  const screenshotFiles = syncScreenshots ? listScreenshotFiles(SCREENSHOTS_DIR) : [];
  const listingTexts = syncDescriptions ? loadHebrewListingTexts(HE_STORE_DIR) : null;

  const account = readServiceAccount();
  const token = await fetchAccessToken(account);
  const edit = await publisherJson(token, 'POST', '/edits', {});
  const editId = edit.id;

  const listingsResponse = await publisherJson(token, 'GET', `/edits/${editId}/listings`);
  const listings = listingsResponse.listings || [];
  const language = pickHebrewLanguage(listings);
  const existingListing = listings.find((item) => item && item.language === language) || { language };

  const summaryLines = [`## Google Play Store Listing Sync`, `- Language: \`${language}\``];

  if (syncDescriptions && listingTexts) {
    const patchPayload = buildListingPatch(existingListing, listingTexts);
    await publisherJson(token, 'PATCH', `/edits/${editId}/listings/${language}`, patchPayload);
    console.log(`Updated Hebrew store descriptions (${language}).`);
    summaryLines.push(
      `- Descriptions: updated (\`short\`: ${listingTexts.shortDescription.length} chars, \`full\`: ${listingTexts.fullDescription.length} chars)`
    );
  }

  if (syncScreenshots) {
    await publisherJson(token, 'DELETE', `/edits/${editId}/listings/${language}/phoneScreenshots`);
    for (const filePath of screenshotFiles) {
      await uploadPhoneScreenshot(token, editId, language, filePath);
      console.log(`Uploaded ${path.basename(filePath)}`);
    }
    summaryLines.push(`- Phone screenshots: uploaded ${screenshotFiles.length} images`);
  }

  await publisherJson(token, 'POST', `/edits/${editId}:commit`);
  console.log('Committed Google Play store listing edit.');

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summaryLines.join('\n')}\n`);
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
