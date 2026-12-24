const { readServiceAccount, createPlayClient } = require('../googlePlayClient');

describe('googlePlayClient', () => {
  it('validates and parses service account JSON', () => {
    expect(() => readServiceAccount('')).toThrow('Missing GOOGLE_PLAY_SERVICE_ACCOUNT_JSON');
    expect(() => readServiceAccount(JSON.stringify({ client_email: 'a@b.com' }))).toThrow(
      'missing client_email or private_key'
    );
    expect(
      readServiceAccount(JSON.stringify({ client_email: 'a@b.com', private_key: 'KEY' }))
    ).toEqual({
      client_email: 'a@b.com',
      private_key: 'KEY',
    });
  });

  it('retries JSON requests on 503 and parses the successful response', async () => {
    const fetchFn = jest
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        headers: { get: () => null },
        text: async () => 'unavailable',
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        text: async () => JSON.stringify({ id: 'edit-123' }),
      });
    const sleepFn = jest.fn().mockResolvedValue(undefined);

    const client = createPlayClient({
      packageName: 'com.masadaf.app',
      token: 'token-1',
      fetchFn,
      maxRetries: 2,
      baseDelayMs: 10,
      sleepFn,
    });

    const result = await client.requestJson('POST', '/edits', {});
    expect(result).toEqual({ id: 'edit-123' });
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(sleepFn).toHaveBeenCalledWith(10);
  });

  it('includes HTTP status and response body when JSON request fails', async () => {
    const fetchFn = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      headers: { get: () => null },
      text: async () => 'Invalid version code',
    });

    const client = createPlayClient({
      packageName: 'com.masadaf.app',
      token: 'token-1',
      fetchFn,
      maxRetries: 1,
      baseDelayMs: 10,
      sleepFn: jest.fn().mockResolvedValue(undefined),
    });

    await expect(client.requestJson('POST', '/edits/1:commit')).rejects.toThrow(
      'Play API POST /edits/1:commit failed (400): Invalid version code'
    );
  });
});
