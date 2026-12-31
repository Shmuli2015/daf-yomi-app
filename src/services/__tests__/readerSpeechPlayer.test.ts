import { createReaderSpeechPlayer, type SpeechPlaybackState } from '../readerSpeechPlayer';
import type { SpeechEngine, SpeechUtterance } from '../speechEngine';

jest.mock('../speechEngine', () => ({}));

const QUEUE = [
  { segmentIndex: 0, text: 'ראשון' },
  { segmentIndex: 1, text: 'שני' },
  { segmentIndex: 2, text: 'שלישי' },
];

function setup() {
  const spoken: SpeechUtterance[] = [];
  const states: SpeechPlaybackState[] = [];
  const engine: SpeechEngine = {
    speak: (utterance) => {
      spoken.push(utterance);
    },
    stop: jest.fn(() => Promise.resolve()),
  };
  const onError = jest.fn();
  const player = createReaderSpeechPlayer({
    engine,
    getVoiceOptions: () => ({ voice: 'voice', rate: 1 }),
    onChange: (state) => states.push(state),
    onError,
  });
  const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
  const last = () => states[states.length - 1];
  return { player, spoken, engine, onError, flush, last };
}

describe('readerSpeechPlayer', () => {
  it('reads unit after unit and reports the end', async () => {
    const { player, spoken, flush, last } = setup();
    player.start(QUEUE, 1);
    await flush();
    spoken[0].onDone();
    spoken[1].onDone();
    expect(spoken.map((utterance) => utterance.text)).toEqual(['שני', 'שלישי']);
    expect(last()).toEqual({ status: 'finished', segmentIndex: null });
  });

  it('ignores completion of an utterance that was replaced', async () => {
    const { player, spoken, flush, last } = setup();
    player.start(QUEUE, 0);
    await flush();
    player.next();
    spoken[0].onDone();
    await flush();
    expect(spoken.map((utterance) => utterance.text)).toEqual(['ראשון', 'שני']);
    expect(last()).toEqual({ status: 'playing', segmentIndex: 1 });
  });

  it('pauses and resumes from the start of the current unit', async () => {
    const { player, spoken, flush, last } = setup();
    player.start(QUEUE, 1);
    await flush();
    player.pause();
    spoken[0].onDone();
    expect(last()).toEqual({ status: 'paused', segmentIndex: 1 });
    player.resume();
    await flush();
    expect(spoken.map((utterance) => utterance.text)).toEqual(['שני', 'שני']);
  });

  it('does not speak when stopped before the engine is ready', async () => {
    const { player, spoken, flush, last } = setup();
    player.start(QUEUE, 0);
    player.stop();
    await flush();
    expect(spoken).toEqual([]);
    expect(last()).toEqual({ status: 'idle', segmentIndex: null });
  });

  it('does not touch the engine when stopped while idle', () => {
    const { player, engine } = setup();
    player.stop();
    expect(engine.stop).not.toHaveBeenCalled();
  });

  it('stops and reports an engine error', async () => {
    const { player, spoken, onError, flush, last } = setup();
    player.start(QUEUE, 0);
    await flush();
    spoken[0].onError();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(last()).toEqual({ status: 'idle', segmentIndex: null });
  });

  it('pauses when the engine stops the current utterance externally', async () => {
    const { player, spoken, flush, last } = setup();
    player.start(QUEUE, 1);
    await flush();
    spoken[0].onStopped();
    expect(last()).toEqual({ status: 'paused', segmentIndex: 1 });
  });

  it('ignores onStopped from an utterance replaced by navigation', async () => {
    const { player, spoken, flush, last } = setup();
    player.start(QUEUE, 0);
    await flush();
    player.next();
    spoken[0].onStopped();
    await flush();
    expect(last()).toEqual({ status: 'playing', segmentIndex: 1 });
  });

  it('speaks a short voice preview while paused without resuming playback', async () => {
    const { player, spoken, flush, last } = setup();
    player.start(QUEUE, 1);
    await flush();
    player.pause();
    player.preview('אָמַר רָבָא');
    await flush();
    expect(spoken.map((utterance) => utterance.text)).toEqual(['שני', 'אָמַר רָבָא']);
    expect(last()).toEqual({ status: 'paused', segmentIndex: 1 });
    spoken[1].onDone();
    expect(last()).toEqual({ status: 'paused', segmentIndex: 1 });
  });

  it('restarts the current unit when preview is called while playing', async () => {
    const { player, spoken, flush, last } = setup();
    player.start(QUEUE, 1);
    await flush();
    player.preview('אָמַר רָבָא');
    await flush();
    expect(spoken.map((utterance) => utterance.text)).toEqual(['שני', 'שני']);
    expect(last()).toEqual({ status: 'playing', segmentIndex: 1 });
  });
});
