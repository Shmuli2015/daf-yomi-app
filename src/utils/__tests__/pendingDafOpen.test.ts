import type { StudyReminderTarget } from '../studyReminderTarget';

const firstTarget = { tractate: 'ברכות', daf: 2 } as unknown as StudyReminderTarget;
const secondTarget = { tractate: 'שבת', daf: 5 } as unknown as StudyReminderTarget;

describe('pendingDafOpen', () => {
  let pending: typeof import('../pendingDafOpen');

  beforeEach(() => {
    jest.resetModules();
    pending = require('../pendingDafOpen');
  });

  it('returns null when nothing is queued', () => {
    expect(pending.takePendingDafOpen()).toBeNull();
  });

  it('returns the queued target only once', () => {
    pending.queuePendingDafOpen(firstTarget);
    expect(pending.takePendingDafOpen()).toBe(firstTarget);
    expect(pending.takePendingDafOpen()).toBeNull();
  });

  it('keeps only the latest target', () => {
    pending.queuePendingDafOpen(firstTarget);
    pending.queuePendingDafOpen(secondTarget);
    expect(pending.takePendingDafOpen()).toBe(secondTarget);
  });

  it('ignores a repeated notification id', () => {
    pending.queuePendingDafOpen(firstTarget, 'n1');
    pending.takePendingDafOpen();
    pending.queuePendingDafOpen(secondTarget, 'n1');
    expect(pending.takePendingDafOpen()).toBeNull();
  });

  it('accepts a new notification id', () => {
    pending.queuePendingDafOpen(firstTarget, 'n1');
    pending.queuePendingDafOpen(secondTarget, 'n2');
    expect(pending.takePendingDafOpen()).toBe(secondTarget);
  });

  it('notifies the subscriber and stops after unsubscribe', () => {
    const listener = jest.fn();
    const unsubscribe = pending.subscribePendingDafOpen(listener);
    pending.queuePendingDafOpen(firstTarget);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    pending.queuePendingDafOpen(secondTarget);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('does not remove a newer subscriber when an old one unsubscribes', () => {
    const oldListener = jest.fn();
    const newListener = jest.fn();
    const unsubscribeOld = pending.subscribePendingDafOpen(oldListener);
    pending.subscribePendingDafOpen(newListener);
    unsubscribeOld();
    pending.queuePendingDafOpen(firstTarget);
    expect(newListener).toHaveBeenCalledTimes(1);
    expect(oldListener).not.toHaveBeenCalled();
  });
});
