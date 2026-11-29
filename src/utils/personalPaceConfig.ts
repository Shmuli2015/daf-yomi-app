export type PersonalPaceUnit = 'daf' | 'amud';

export type PersonalStudyDays = 'everyDay' | 'sunToThu';

export type PersonalPaceConfig = {
  unit: PersonalPaceUnit;
  studyDays: PersonalStudyDays;
  queuedNextMasechet?: string | null;
};

export const DEFAULT_PERSONAL_PACE_CONFIG: PersonalPaceConfig = {
  unit: 'daf',
  studyDays: 'everyDay',
  queuedNextMasechet: null,
};

function parseQueuedNextMasechet(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 100) return null;
  return trimmed;
}

export function parsePersonalPaceConfig(json: string | null | undefined): PersonalPaceConfig {
  if (typeof json !== 'string' || json.length === 0) {
    return { ...DEFAULT_PERSONAL_PACE_CONFIG };
  }
  try {
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_PERSONAL_PACE_CONFIG };
    }
    const { unit, studyDays, queuedNextMasechet } = parsed as Record<string, unknown>;
    return {
      unit: unit === 'amud' ? 'amud' : DEFAULT_PERSONAL_PACE_CONFIG.unit,
      studyDays: studyDays === 'sunToThu' ? 'sunToThu' : DEFAULT_PERSONAL_PACE_CONFIG.studyDays,
      queuedNextMasechet: parseQueuedNextMasechet(queuedNextMasechet),
    };
  } catch {
    return { ...DEFAULT_PERSONAL_PACE_CONFIG };
  }
}

export function serializePersonalPaceConfig(config: PersonalPaceConfig): string {
  return JSON.stringify(parsePersonalPaceConfig(JSON.stringify(config)));
}
