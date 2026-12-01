import { useStudyModeSettings } from '../useStudyModeSettings';

const mockSetStudyFocusMode = jest.fn();
const mockSetPersonalPaceConfig = jest.fn();
const mockPromotePersonalMasechet = jest.fn();
const mockBatchMarkPersonalDafim = jest.fn();

let storeState: Record<string, unknown> = {};

jest.mock('../../store/useAppStore', () => ({
  useAppStore: (selector: (state: Record<string, unknown>) => unknown) => selector(storeState),
}));

let stateValues: unknown[] = [];
let stateIndex = 0;

jest.mock('react', () => {
  const actual = jest.requireActual('react');
  return {
    ...actual,
    useState: (initial: unknown) => {
      const idx = stateIndex;
      stateIndex += 1;
      if (idx >= stateValues.length) {
        stateValues.push(initial);
      }
      const setter = (next: unknown) => {
        stateValues[idx] = typeof next === 'function' ? (next as (prev: unknown) => unknown)(stateValues[idx]) : next;
      };
      return [stateValues[idx], setter];
    },
    useCallback: (fn: (...args: unknown[]) => unknown) => fn,
    useMemo: (fn: () => unknown) => fn(),
  };
});

describe('useStudyModeSettings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    stateValues = [];
    stateIndex = 0;
    storeState = {
      settings: { study_focus_mode: 'dafYomi', personal_pace_config: '{}' },
      pinnedPersonalMasechtot: ['Berachot'],
      personalTrackRecords: [],
      setStudyFocusMode: mockSetStudyFocusMode,
      setPersonalPaceConfig: mockSetPersonalPaceConfig,
      promotePersonalMasechet: mockPromotePersonalMasechet,
      batchMarkPersonalDafim: mockBatchMarkPersonalDafim,
    };
  });

  it('switches directly to personalOnly when primary masechet already exists', () => {
    stateIndex = 0;
    const hook = useStudyModeSettings();
    hook.openModal('mode');

    stateIndex = 0;
    const openHook = useStudyModeSettings();
    expect(openHook.activeModal).toBe('mode');

    openHook.handleSelectMode('personalOnly');
    expect(mockSetStudyFocusMode).toHaveBeenCalledWith('personalOnly');

    stateIndex = 0;
    const finalHook = useStudyModeSettings();
    expect(finalHook.activeModal).toBeNull();
  });

  it('opens setup modal when switching to personalOnly without existing primary masechet', () => {
    storeState.pinnedPersonalMasechtot = [];
    stateIndex = 0;
    const hook = useStudyModeSettings();
    hook.handleSelectMode('personalOnly');

    expect(mockSetStudyFocusMode).not.toHaveBeenCalled();

    stateIndex = 0;
    const finalHook = useStudyModeSettings();
    expect(finalHook.activeModal).toBe('setup');
  });

  it('switches directly to dafYomi when selected', () => {
    storeState.settings = { study_focus_mode: 'personalOnly', personal_pace_config: '{}' };
    stateIndex = 0;
    const hook = useStudyModeSettings();
    hook.openModal('mode');

    stateIndex = 0;
    const openHook = useStudyModeSettings();
    openHook.handleSelectMode('dafYomi');

    expect(mockSetStudyFocusMode).toHaveBeenCalledWith('dafYomi');

    stateIndex = 0;
    const finalHook = useStudyModeSettings();
    expect(finalHook.activeModal).toBeNull();
  });

  it('closes modal when selecting current mode', () => {
    stateIndex = 0;
    const hook = useStudyModeSettings();
    hook.openModal('mode');

    stateIndex = 0;
    const openHook = useStudyModeSettings();
    openHook.handleSelectMode('dafYomi');

    expect(mockSetStudyFocusMode).not.toHaveBeenCalled();

    stateIndex = 0;
    const finalHook = useStudyModeSettings();
    expect(finalHook.activeModal).toBeNull();
  });

  it('confirms setup and applies personal configuration', () => {
    stateIndex = 0;
    const hook = useStudyModeSettings();
    hook.openModal('setup');

    stateIndex = 0;
    const openHook = useStudyModeSettings();
    openHook.handleConfirmSetup({
      masechetEn: 'Shabbat',
      config: { unit: 'amud', studyDays: 'sunToThu', queuedNextMasechet: null },
      startDaf: 5,
    });

    expect(mockBatchMarkPersonalDafim).toHaveBeenCalledWith('Shabbat', [2, 3, 4]);
    expect(mockSetPersonalPaceConfig).toHaveBeenCalledWith({
      unit: 'amud',
      studyDays: 'sunToThu',
      queuedNextMasechet: null,
    });
    expect(mockPromotePersonalMasechet).toHaveBeenCalledWith('Shabbat');
    expect(mockSetStudyFocusMode).toHaveBeenCalledWith('personalOnly');

    stateIndex = 0;
    const finalHook = useStudyModeSettings();
    expect(finalHook.activeModal).toBeNull();
  });

  it('does not batch mark when startDaf is 2 or omitted', () => {
    stateIndex = 0;
    const hook = useStudyModeSettings();
    hook.openModal('setup');

    stateIndex = 0;
    const openHook = useStudyModeSettings();
    openHook.handleConfirmSetup({
      masechetEn: 'Shabbat',
      config: { unit: 'daf', studyDays: 'everyDay', queuedNextMasechet: null },
      startDaf: 2,
    });

    expect(mockBatchMarkPersonalDafim).not.toHaveBeenCalled();
    expect(mockSetStudyFocusMode).toHaveBeenCalledWith('personalOnly');
  });

  it('marks only valid tractate pages when startDaf is in a tractate not starting at daf 2', () => {
    stateIndex = 0;
    const hook = useStudyModeSettings();
    hook.openModal('setup');

    stateIndex = 0;
    const openHook = useStudyModeSettings();
    openHook.handleConfirmSetup({
      masechetEn: 'Tamid',
      config: { unit: 'daf', studyDays: 'everyDay', queuedNextMasechet: null },
      startDaf: 28,
    });

    expect(mockBatchMarkPersonalDafim).toHaveBeenCalledWith('Tamid', [26, 27]);
    expect(mockSetStudyFocusMode).toHaveBeenCalledWith('personalOnly');
  });
});
