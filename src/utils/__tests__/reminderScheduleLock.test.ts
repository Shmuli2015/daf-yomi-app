import { withReminderScheduleLock } from '../reminderScheduleLock';

describe('withReminderScheduleLock', () => {
  it('returns the value of the work', async () => {
    await expect(withReminderScheduleLock(async () => 42)).resolves.toBe(42);
  });

  it('runs queued work in order without overlap', async () => {
    const events: string[] = [];
    const slow = withReminderScheduleLock(async () => {
      events.push('slow:start');
      await new Promise((resolve) => setTimeout(resolve, 20));
      events.push('slow:end');
    });
    const fast = withReminderScheduleLock(async () => {
      events.push('fast:start');
      events.push('fast:end');
    });
    await Promise.all([slow, fast]);
    expect(events).toEqual(['slow:start', 'slow:end', 'fast:start', 'fast:end']);
  });

  it('keeps running later work after a failure', async () => {
    const failing = withReminderScheduleLock(async () => {
      throw new Error('boom');
    });
    const following = withReminderScheduleLock(async () => 'ok');
    await expect(failing).rejects.toThrow('boom');
    await expect(following).resolves.toBe('ok');
  });
});
