import * as Sentry from '@sentry/react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { getPlayTrack } from './playTrack';
import { isSentryEnvironmentEnabled, resolveSentryEnvironment } from './sentryEnvironment';

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
let sentryReady = false;

function resolveSentryDsn(): string | undefined {
  const fromExtra = Constants.expoConfig?.extra?.sentryDsn;
  if (typeof fromExtra === 'string' && fromExtra.length > 0) {
    return fromExtra;
  }
  const fromEnv = process.env.EXPO_PUBLIC_SENTRY_DSN;
  if (typeof fromEnv === 'string' && fromEnv.length > 0) {
    return fromEnv;
  }
  return undefined;
}

function resolveBuildProfile(): string {
  const fromExtra = Constants.expoConfig?.extra?.buildProfile;
  if (typeof fromExtra === 'string' && fromExtra.length > 0) {
    return fromExtra;
  }
  const fromEnv = process.env.EAS_BUILD_PROFILE;
  if (typeof fromEnv === 'string' && fromEnv.length > 0) {
    return fromEnv;
  }
  return '';
}

function resolveSentryRelease(): string | undefined {
  const version = Constants.expoConfig?.version;
  if (typeof version === 'string' && version.length > 0) {
    return version;
  }
  return undefined;
}

type SentryBeforeSendEvent = Parameters<NonNullable<Sentry.ReactNativeOptions['beforeSend']>>[0];
type SentryBreadcrumb = Parameters<NonNullable<Sentry.ReactNativeOptions['beforeBreadcrumb']>>[0];

const LOCAL_URI_PATTERN = /\b(?:content|file):\/\/[^\s'"<>]+/gi;
const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

function sanitizeUrl(url: string): string {
  if (url.startsWith('content://') || url.startsWith('file://')) {
    return '[redacted-local-uri]';
  }
  return url.split('?')[0];
}

export function scrubSensitiveText(value: string): string {
  return value
    .replace(LOCAL_URI_PATTERN, '[redacted-local-uri]')
    .replace(EMAIL_PATTERN, '[redacted-email]');
}

export function sanitizeSentryEvent(event: SentryBeforeSendEvent): SentryBeforeSendEvent {
  if (event.request?.url) {
    event.request.url = sanitizeUrl(event.request.url);
  }
  if (typeof event.message === 'string') {
    event.message = scrubSensitiveText(event.message);
  }
  if (event.exception?.values) {
    event.exception.values = event.exception.values.map((entry) =>
      typeof entry.value === 'string'
        ? { ...entry, value: scrubSensitiveText(entry.value) }
        : entry,
    );
  }
  return event;
}

export function sanitizeSentryBreadcrumb(breadcrumb: SentryBreadcrumb): SentryBreadcrumb {
  const next = { ...breadcrumb };
  if (typeof next.message === 'string') {
    next.message = scrubSensitiveText(next.message);
  }
  if (next.data && typeof next.data.url === 'string') {
    next.data = {
      ...next.data,
      url: sanitizeUrl(next.data.url),
    };
  }
  return next;
}

export function initSentry(): boolean {
  const dsn = resolveSentryDsn();
  const environment = resolveSentryEnvironment(getPlayTrack(), resolveBuildProfile());
  if (!dsn || isExpoGo || !isSentryEnvironmentEnabled(environment)) {
    sentryReady = false;
    return false;
  }

  Sentry.init({
    dsn,
    environment,
    release: resolveSentryRelease(),
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeSend: sanitizeSentryEvent,
    beforeBreadcrumb: sanitizeSentryBreadcrumb,
  });
  sentryReady = true;
  return true;
}

export function captureException(error: unknown): void {
  if (!sentryReady) {
    return;
  }
  Sentry.captureException(error);
}

export { Sentry };
