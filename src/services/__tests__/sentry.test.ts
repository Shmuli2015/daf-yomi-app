jest.mock('@sentry/react-native', () => ({
  init: jest.fn(),
  captureException: jest.fn(),
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  ExecutionEnvironment: { StoreClient: 'storeClient' },
  default: {
    executionEnvironment: 'standalone',
    expoConfig: {
      version: '1.3.3',
      extra: {},
    },
  },
}));

jest.mock('../playTrack', () => ({
  getPlayTrack: jest.fn(() => ''),
}));

import {
  sanitizeSentryBreadcrumb,
  sanitizeSentryEvent,
  scrubSensitiveText,
} from '../sentry';

describe('sentry sanitization', () => {
  it('redacts local file URIs and email addresses from text', () => {
    const raw =
      'Failed reading content://com.android.externalstorage/tree/primary%3ABackups from user@example.com or file:///data/user/0/app/db.sqlite';
    expect(scrubSensitiveText(raw)).toBe(
      'Failed reading [redacted-local-uri] from [redacted-email] or [redacted-local-uri]',
    );
  });

  it('sanitizes request urls, messages, and exception values in events', () => {
    const sanitized = sanitizeSentryEvent({
      request: { url: 'https://api.example.com/path?token=secret' },
      message: 'Backup failed at file:///storage/emulated/0/backup.json',
      exception: {
        values: [
          {
            value: 'Cannot open content://device/backup.json for test.user@example.org',
          },
        ],
      },
    } as Parameters<typeof sanitizeSentryEvent>[0]);

    expect(sanitized.request?.url).toBe('https://api.example.com/path');
    expect(sanitized.message).toBe('Backup failed at [redacted-local-uri]');
    expect(sanitized.exception?.values?.[0]?.value).toBe(
      'Cannot open [redacted-local-uri] for [redacted-email]',
    );
  });

  it('sanitizes urls and messages in breadcrumbs', () => {
    const sanitized = sanitizeSentryBreadcrumb({
      message: 'Exported to content://device/dir/masa-daf.json',
      data: {
        url: 'content://device/dir/masa-daf.json',
      },
    });

    expect(sanitized.message).toBe('Exported to [redacted-local-uri]');
    expect(sanitized.data?.url).toBe('[redacted-local-uri]');
  });
});
