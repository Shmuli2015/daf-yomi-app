import {
  getStudyFocusMode,
  isPersonalOnlyMode,
  normalizeStudyFocusMode,
  resolveStudyFocusMode,
} from '../studyFocusMode';
import { isPersonalTrackEnabled } from '../personalTrack';

describe('normalizeStudyFocusMode', () => {
  it('accepts personalOnly', () => {
    expect(normalizeStudyFocusMode('personalOnly')).toBe('personalOnly');
  });

  it.each([undefined, null, '', 'dafYomi', 'other', 3, {}])('falls back to dafYomi for %p', (value) => {
    expect(normalizeStudyFocusMode(value)).toBe('dafYomi');
  });
});

describe('resolveStudyFocusMode', () => {
  it('returns personalOnly only when the feature is enabled', () => {
    expect(resolveStudyFocusMode('personalOnly', true)).toBe('personalOnly');
    expect(resolveStudyFocusMode('personalOnly', false)).toBe('dafYomi');
  });

  it('returns dafYomi for invalid values regardless of the flag', () => {
    expect(resolveStudyFocusMode('x', true)).toBe('dafYomi');
    expect(resolveStudyFocusMode(null, true)).toBe('dafYomi');
  });
});

describe('with the feature flag on', () => {
  it('resolves the stored mode', () => {
    expect(getStudyFocusMode({ study_focus_mode: 'personalOnly' })).toBe('personalOnly');
    expect(getStudyFocusMode({ study_focus_mode: 'dafYomi' })).toBe('dafYomi');
    expect(getStudyFocusMode(null)).toBe('dafYomi');
    expect(isPersonalOnlyMode({ study_focus_mode: 'personalOnly' })).toBe(true);
  });
});

describe('isPersonalTrackEnabled', () => {
  it('keeps the existing banner based behavior in dafYomi mode', () => {
    expect(isPersonalTrackEnabled(null)).toBe(true);
    expect(isPersonalTrackEnabled({ show_personal_track_banner: 1 })).toBe(true);
    expect(isPersonalTrackEnabled({ show_personal_track_banner: 0 })).toBe(false);
    expect(
      isPersonalTrackEnabled({ show_personal_track_banner: 0, study_focus_mode: 'dafYomi' }),
    ).toBe(false);
  });

  it('is always enabled in personalOnly mode even when the banner is off', () => {
    expect(
      isPersonalTrackEnabled({ show_personal_track_banner: 0, study_focus_mode: 'personalOnly' }),
    ).toBe(true);
  });
});

describe('with the feature flag off', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.doMock('../../constants/featureFlags', () => ({ PERSONAL_ONLY_MODE_ENABLED: false }));
  });

  afterEach(() => {
    jest.dontMock('../../constants/featureFlags');
    jest.resetModules();
  });

  it('always resolves to dafYomi', () => {
    const flagged = require('../studyFocusMode');
    expect(flagged.getStudyFocusMode({ study_focus_mode: 'personalOnly' })).toBe('dafYomi');
    expect(flagged.isPersonalOnlyMode({ study_focus_mode: 'personalOnly' })).toBe(false);
  });

  it('keeps the banner based personal track behavior', () => {
    const { isPersonalTrackEnabled: isEnabled } = require('../personalTrack');
    expect(isEnabled({ show_personal_track_banner: 0, study_focus_mode: 'personalOnly' })).toBe(false);
  });
});
