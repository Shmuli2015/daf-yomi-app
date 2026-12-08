const fs = require('fs');
const path = require('path');

const MAX_SCREENSHOTS = 8;
const MAX_SHORT_DESCRIPTION = 80;
const MAX_FULL_DESCRIPTION = 4000;
const ALLOWED_IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);

function pickHebrewLanguage(listings) {
  const list = Array.isArray(listings) ? listings : [];
  const iw = list.find((item) => item && item.language === 'iw-IL');
  if (iw) return 'iw-IL';
  const he = list.find((item) => item && item.language === 'he-IL');
  if (he) return 'he-IL';
  return 'iw-IL';
}

function getImageMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  throw new Error(`Unsupported screenshot extension: ${ext}`);
}

function listScreenshotFiles(dirPath) {
  if (!fs.existsSync(dirPath)) {
    throw new Error(`Screenshots directory not found: ${dirPath}`);
  }
  const files = fs
    .readdirSync(dirPath)
    .filter((name) => ALLOWED_IMAGE_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, 'en'))
    .map((name) => path.join(dirPath, name));

  if (files.length === 0) {
    throw new Error(`No screenshot files found in ${dirPath}`);
  }
  if (files.length > MAX_SCREENSHOTS) {
    throw new Error(`Too many screenshots (${files.length}); Google Play allows at most ${MAX_SCREENSHOTS}.`);
  }
  return files;
}

function normalizeStoreText(raw) {
  return String(raw || '').replace(/\r\n/g, '\n').trim();
}

function loadHebrewListingTexts(baseDir) {
  const shortPath = path.join(baseDir, 'short_description.txt');
  const fullPath = path.join(baseDir, 'full_description.txt');

  if (!fs.existsSync(shortPath)) {
    throw new Error(`Missing short description file: ${shortPath}`);
  }
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing full description file: ${fullPath}`);
  }

  const shortDescription = normalizeStoreText(fs.readFileSync(shortPath, 'utf8'));
  const fullDescription = normalizeStoreText(fs.readFileSync(fullPath, 'utf8'));

  if (!shortDescription || shortDescription.length > MAX_SHORT_DESCRIPTION) {
    throw new Error(
      `short_description.txt must be 1 to ${MAX_SHORT_DESCRIPTION} characters (got ${shortDescription.length}).`
    );
  }
  if (!fullDescription || fullDescription.length > MAX_FULL_DESCRIPTION) {
    throw new Error(
      `full_description.txt must be 1 to ${MAX_FULL_DESCRIPTION} characters (got ${fullDescription.length}).`
    );
  }

  return { shortDescription, fullDescription };
}

function buildListingPatch(existingListing, texts) {
  const payload = {
    language: existingListing && existingListing.language ? existingListing.language : 'iw-IL',
    shortDescription: texts.shortDescription,
    fullDescription: texts.fullDescription,
  };
  if (existingListing && existingListing.title) {
    payload.title = existingListing.title;
  }
  if (existingListing && existingListing.video) {
    payload.video = existingListing.video;
  }
  return payload;
}

function parseBoolEnv(value, defaultValue) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return defaultValue;
  }
  const normalized = String(value).trim().toLowerCase();
  return normalized !== 'false' && normalized !== '0' && normalized !== 'no';
}

module.exports = {
  MAX_SCREENSHOTS,
  MAX_SHORT_DESCRIPTION,
  MAX_FULL_DESCRIPTION,
  pickHebrewLanguage,
  getImageMimeType,
  listScreenshotFiles,
  normalizeStoreText,
  loadHebrewListingTexts,
  buildListingPatch,
  parseBoolEnv,
};
