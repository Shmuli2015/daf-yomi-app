const fs = require('fs');
const path = require('path');

const MAX_SCREENSHOTS = 8;
const MAX_SHORT_DESCRIPTION = 80;
const MAX_FULL_DESCRIPTION = 4000;
const ALLOWED_IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);
const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_BASE_DELAY_MS = 1000;
const DEFAULT_TIMEOUT_MS = 30000;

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

function isRetryableStatus(status) {
  return RETRYABLE_STATUS_CODES.has(Number(status));
}

function getRetryDelayMs(attempt, baseDelayMs = DEFAULT_BASE_DELAY_MS) {
  return baseDelayMs * Math.pow(2, Math.max(0, attempt - 1));
}

function parseRetryAfterMs(response) {
  if (!response || !response.headers || typeof response.headers.get !== 'function') {
    return null;
  }
  const raw = response.headers.get('retry-after');
  if (!raw) {
    return null;
  }
  const trimmed = String(raw).trim();
  const seconds = Number(trimmed);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.round(seconds * 1000);
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }
  return null;
}

function withRequestTimeout(options, timeoutMs) {
  const baseOptions = options && typeof options === 'object' ? { ...options } : {};
  if (
    !baseOptions.signal &&
    Number.isFinite(timeoutMs) &&
    timeoutMs > 0 &&
    typeof AbortSignal !== 'undefined' &&
    typeof AbortSignal.timeout === 'function'
  ) {
    baseOptions.signal = AbortSignal.timeout(timeoutMs);
  }
  return baseOptions;
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(fetchFn, url, options, config = {}) {
  const maxRetries =
    Number.isInteger(config.maxRetries) && config.maxRetries >= 0
      ? config.maxRetries
      : DEFAULT_MAX_RETRIES;
  const baseDelayMs =
    Number.isFinite(config.baseDelayMs) && config.baseDelayMs >= 0
      ? config.baseDelayMs
      : DEFAULT_BASE_DELAY_MS;
  const timeoutMs =
    Number.isFinite(config.timeoutMs) && config.timeoutMs >= 0
      ? config.timeoutMs
      : DEFAULT_TIMEOUT_MS;
  const sleepFn = typeof config.sleepFn === 'function' ? config.sleepFn : defaultSleep;
  const onRetry = typeof config.onRetry === 'function' ? config.onRetry : null;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const response = await fetchFn(url, withRequestTimeout(options, timeoutMs));
      if (response.ok || !isRetryableStatus(response.status) || attempt === maxRetries) {
        return response;
      }
      const retryAfterMs = parseRetryAfterMs(response);
      const delayMs = retryAfterMs !== null ? retryAfterMs : getRetryDelayMs(attempt + 1, baseDelayMs);
      if (onRetry) {
        onRetry({ attempt: attempt + 1, maxRetries, status: response.status, delayMs });
      }
      await sleepFn(delayMs);
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      const delayMs = getRetryDelayMs(attempt + 1, baseDelayMs);
      if (onRetry) {
        onRetry({ attempt: attempt + 1, maxRetries, error, delayMs });
      }
      await sleepFn(delayMs);
    }
  }
}

module.exports = {
  MAX_SCREENSHOTS,
  MAX_SHORT_DESCRIPTION,
  MAX_FULL_DESCRIPTION,
  RETRYABLE_STATUS_CODES,
  DEFAULT_MAX_RETRIES,
  DEFAULT_BASE_DELAY_MS,
  DEFAULT_TIMEOUT_MS,
  pickHebrewLanguage,
  getImageMimeType,
  listScreenshotFiles,
  normalizeStoreText,
  loadHebrewListingTexts,
  buildListingPatch,
  parseBoolEnv,
  isRetryableStatus,
  getRetryDelayMs,
  parseRetryAfterMs,
  fetchWithRetry,
};
