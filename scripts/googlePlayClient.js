const crypto = require('crypto');
const fs = require('fs');
const { fetchWithRetry } = require('./syncPlayListingHelpers');

const PUBLISHER_SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

function appendStepSummary(lines) {
  if (!process.env.GITHUB_STEP_SUMMARY) {
    return;
  }
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
}

function base64url(value) {
  return Buffer.from(value).toString('base64url');
}

function logRetry(label, info) {
  const reason =
    info.status !== undefined
      ? `HTTP ${info.status}`
      : info.error instanceof Error
        ? info.error.message
        : 'network error';
  console.warn(
    `Retrying ${label} after ${reason} (attempt ${info.attempt}/${info.maxRetries}, waiting ${info.delayMs}ms)...`
  );
}

function readServiceAccount(raw = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON) {
  if (!raw || !String(raw).trim()) {
    throw new Error('Missing GOOGLE_PLAY_SERVICE_ACCOUNT_JSON.');
  }
  const account = JSON.parse(raw);
  if (!account.client_email || !account.private_key) {
    throw new Error('Play service account JSON is missing client_email or private_key.');
  }
  return account;
}

async function fetchAccessToken(account, options = {}) {
  const fetchFn = typeof options.fetchFn === 'function' ? options.fetchFn : fetch;
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64url(
    JSON.stringify({
      iss: account.client_email,
      scope: PUBLISHER_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const assertion = `${unsigned}.${signer.sign(account.private_key).toString('base64url')}`;

  const response = await fetchWithRetry(
    fetchFn,
    TOKEN_URL,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }),
    },
    {
      maxRetries: options.maxRetries,
      baseDelayMs: options.baseDelayMs,
      timeoutMs: options.timeoutMs,
      sleepFn: options.sleepFn,
      onRetry: (info) => logRetry('Google token request', info),
    }
  );
  if (!response.ok) {
    const text = typeof response.text === 'function' ? await response.text() : '';
    throw new Error(`Google token request failed (${response.status})${text ? `: ${text}` : '.'}`);
  }
  const body = await response.json();
  if (!body.access_token) {
    throw new Error('Google token response did not include an access token.');
  }
  return body.access_token;
}

function createPlayClient({ packageName, token, fetchFn = fetch, maxRetries, baseDelayMs, timeoutMs, sleepFn }) {
  const apiBase = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${packageName}`;
  const uploadBase = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${packageName}`;

  async function requestJson(method, endpointPath, payload) {
    const response = await fetchWithRetry(
      fetchFn,
      `${apiBase}${endpointPath}`,
      {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: payload !== undefined ? JSON.stringify(payload) : undefined,
      },
      {
        maxRetries,
        baseDelayMs,
        timeoutMs,
        sleepFn,
        onRetry: (info) => logRetry(`Play API ${method} ${endpointPath}`, info),
      }
    );
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`Play API ${method} ${endpointPath} failed (${response.status}): ${text}`);
    }
    return text ? JSON.parse(text) : {};
  }

  async function uploadMedia(endpointPath, mimeType, bytes, label = endpointPath) {
    const response = await fetchWithRetry(
      fetchFn,
      `${uploadBase}${endpointPath}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': mimeType,
        },
        body: bytes,
      },
      {
        maxRetries,
        baseDelayMs,
        timeoutMs,
        sleepFn,
        onRetry: (info) => logRetry(`Play API upload ${label}`, info),
      }
    );
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`Play API upload ${label} failed (${response.status}): ${text}`);
    }
    return text ? JSON.parse(text) : {};
  }

  return { requestJson, uploadMedia };
}

module.exports = {
  PUBLISHER_SCOPE,
  TOKEN_URL,
  appendStepSummary,
  base64url,
  logRetry,
  readServiceAccount,
  fetchAccessToken,
  createPlayClient,
};
