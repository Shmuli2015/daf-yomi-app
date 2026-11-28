import { useReaderPosition } from '../useReaderPosition';
import { clearReaderPosition, getReaderPosition, saveReaderPosition } from '../../db/database';

jest.mock('../../db/database', () => ({
  clearReaderPosition: jest.fn(),
  getReaderPosition: jest.fn(),
  saveReaderPosition: jest.fn(),
}));

jest.mock('../../services/sentry', () => ({
  captureException: jest.fn(),
}));

jest.mock('react-native', () => ({
  AppState: {
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));

type EffectEntry = { effect: () => void | (() => void); deps?: unknown[] };

let hookRefs: Array<{ current: unknown }> = [];
let hookEffects: EffectEntry[] = [];
let cleanups: Array<(() => void) | void> = [];
let refIndex = 0;
let effectIndex = 0;

jest.mock('react', () => {
  const actual = jest.requireActual('react');
  return {
    ...actual,
    useRef: (initial: unknown) => {
      if (refIndex >= hookRefs.length) {
        hookRefs.push({ current: initial });
      }
      const ref = hookRefs[refIndex];
      refIndex += 1;
      return ref;
    },
    useCallback: (fn: (...args: unknown[]) => unknown) => fn,
    useEffect: (effect: () => void | (() => void), deps?: unknown[]) => {
      hookEffects.push({ effect, deps });
      effectIndex += 1;
    },
  };
});

function resetHarness() {
  cleanups.forEach((cleanup) => cleanup?.());
  cleanups = [];
  hookRefs = [];
  hookEffects = [];
  refIndex = 0;
  effectIndex = 0;
}

function runEffects() {
  const currentEffects = [...hookEffects];
  hookEffects = [];
  currentEffects.forEach(({ effect }) => {
    const cleanup = effect();
    if (cleanup) {
      cleanups.push(cleanup);
    }
  });
}

describe('useReaderPosition', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    resetHarness();
  });

  afterEach(() => {
    jest.useRealTimers();
    resetHarness();
  });

  it('clears stale position and does not scroll when saved index is out of bounds', () => {
    (getReaderPosition as jest.Mock).mockReturnValue(13);
    const scrollToIndex = jest.fn();
    const scrollViewRef = { current: { scrollTo: jest.fn() } };
    const scrollYRef = { current: 0 };

    refIndex = 0;
    useReaderPosition({
      positionKey: 'Berachot-2-a|classic',
      scrollViewRef,
      scrollYRef,
      scrollToIndex,
      itemCount: 8,
    });
    runEffects();
    jest.runAllTimers();

    expect(clearReaderPosition).toHaveBeenCalledWith('Berachot-2-a|classic');
    expect(scrollToIndex).not.toHaveBeenCalled();
  });

  it('restores position when saved index is within item count bounds', () => {
    (getReaderPosition as jest.Mock).mockReturnValue(5);
    const scrollToIndex = jest.fn();
    const scrollViewRef = { current: { scrollTo: jest.fn() } };
    const scrollYRef = { current: 0 };

    refIndex = 0;
    useReaderPosition({
      positionKey: 'Berachot-2-a|classic',
      scrollViewRef,
      scrollYRef,
      scrollToIndex,
      itemCount: 8,
    });
    runEffects();
    jest.runAllTimers();

    expect(clearReaderPosition).not.toHaveBeenCalled();
    expect(scrollToIndex).toHaveBeenCalledWith(5);
  });

  it('clears position when item count loads asynchronously and saved index is out of bounds', () => {
    (getReaderPosition as jest.Mock).mockReturnValue(13);
    const scrollToIndex = jest.fn();
    const scrollViewRef = { current: { scrollTo: jest.fn() } };
    const scrollYRef = { current: 0 };

    refIndex = 0;
    useReaderPosition({
      positionKey: 'Berachot-2-a|classic',
      scrollViewRef,
      scrollYRef,
      scrollToIndex,
      itemCount: 0,
    });
    runEffects();
    jest.runAllTimers();

    expect(scrollToIndex).not.toHaveBeenCalled();

    refIndex = 0;
    useReaderPosition({
      positionKey: 'Berachot-2-a|classic',
      scrollViewRef,
      scrollYRef,
      scrollToIndex,
      itemCount: 8,
    });
    runEffects();
    jest.runAllTimers();

    expect(clearReaderPosition).toHaveBeenCalledWith('Berachot-2-a|classic');
    expect(scrollToIndex).not.toHaveBeenCalled();
  });
});
