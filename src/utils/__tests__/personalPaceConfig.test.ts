import {
  DEFAULT_PERSONAL_PACE_CONFIG,
  parsePersonalPaceConfig,
  serializePersonalPaceConfig,
} from '../personalPaceConfig';

describe('parsePersonalPaceConfig', () => {
  it.each([undefined, null, '', 'not json', '[]', 'null', '5'])(
    'returns defaults for %p',
    (value) => {
      expect(parsePersonalPaceConfig(value as string | null | undefined)).toEqual(
        DEFAULT_PERSONAL_PACE_CONFIG,
      );
    },
  );

  it('parses valid values', () => {
    expect(
      parsePersonalPaceConfig(
        '{"unit":"amud","studyDays":"sunToThu","queuedNextMasechet":"Shabbat"}',
      ),
    ).toEqual({
      unit: 'amud',
      studyDays: 'sunToThu',
      queuedNextMasechet: 'Shabbat',
    });
  });

  it('defaults missing queued next masechet to null', () => {
    expect(parsePersonalPaceConfig('{"unit":"amud","studyDays":"sunToThu"}')).toEqual({
      unit: 'amud',
      studyDays: 'sunToThu',
      queuedNextMasechet: null,
    });
  });

  it('sanitizes each invalid field independently', () => {
    expect(parsePersonalPaceConfig('{"unit":"page","studyDays":"sunToThu"}')).toEqual({
      unit: 'daf',
      studyDays: 'sunToThu',
      queuedNextMasechet: null,
    });
    expect(parsePersonalPaceConfig('{"unit":"amud","studyDays":"weekdays"}')).toEqual({
      unit: 'amud',
      studyDays: 'everyDay',
      queuedNextMasechet: null,
    });
    expect(
      parsePersonalPaceConfig('{"unit":"daf","studyDays":"everyDay","queuedNextMasechet":""}'),
    ).toEqual({
      unit: 'daf',
      studyDays: 'everyDay',
      queuedNextMasechet: null,
    });
  });

  it('does not return the shared default object', () => {
    const first = parsePersonalPaceConfig(null);
    first.unit = 'amud';
    expect(parsePersonalPaceConfig(null).unit).toBe('daf');
  });
});

describe('serializePersonalPaceConfig', () => {
  it('round trips through parse', () => {
    const serialized = serializePersonalPaceConfig({
      unit: 'amud',
      studyDays: 'sunToThu',
      queuedNextMasechet: 'Berakhot',
    });
    expect(parsePersonalPaceConfig(serialized)).toEqual({
      unit: 'amud',
      studyDays: 'sunToThu',
      queuedNextMasechet: 'Berakhot',
    });
  });
});
