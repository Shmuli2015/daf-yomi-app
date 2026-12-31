import {
  nextSegmentPosition,
  previousSegmentPosition,
  type SpeechUnit,
} from '../utils/readerSpeechQueue';
import type { SpeechEngine } from './speechEngine';

export type SpeechPlaybackStatus = 'idle' | 'playing' | 'paused' | 'finished';

export interface SpeechPlaybackState {
  status: SpeechPlaybackStatus;
  segmentIndex: number | null;
}

interface ReaderSpeechPlayerOptions {
  engine: SpeechEngine;
  getVoiceOptions: () => { voice: string; rate: number };
  onChange: (state: SpeechPlaybackState) => void;
  onError: () => void;
}

export function createReaderSpeechPlayer({
  engine,
  getVoiceOptions,
  onChange,
  onError,
}: ReaderSpeechPlayerOptions) {
  let queue: ReadonlyArray<SpeechUnit> = [];
  let position = 0;
  let status: SpeechPlaybackStatus = 'idle';
  let session = 0;

  const publish = (next: SpeechPlaybackStatus) => {
    status = next;
    const isReading = next === 'playing' || next === 'paused';
    onChange({ status: next, segmentIndex: isReading ? queue[position]?.segmentIndex ?? null : null });
  };

  const stop = () => {
    session += 1;
    if (status === 'idle') return;
    queue = [];
    position = 0;
    publish('idle');
    void engine.stop();
  };

  const speakCurrent = (interrupt: boolean) => {
    const token = ++session;
    const unit = queue[position];
    if (!unit) {
      publish('finished');
      if (interrupt) void engine.stop();
      return;
    }
    publish('playing');
    const speak = () => {
      if (token !== session) return;
      engine.speak({
        text: unit.text,
        ...getVoiceOptions(),
        onDone: () => {
          if (token !== session) return;
          position += 1;
          speakCurrent(false);
        },
        onStopped: () => {
          if (token !== session) return;
          session += 1;
          publish('paused');
        },
        onError: () => {
          if (token !== session) return;
          stop();
          onError();
        },
      });
    };
    if (interrupt) {
      void engine.stop().then(speak);
    } else {
      speak();
    }
  };

  const moveTo = (nextPosition: number) => {
    position = nextPosition;
    speakCurrent(true);
  };

  return {
    start: (units: ReadonlyArray<SpeechUnit>, startPosition: number) => {
      queue = units;
      moveTo(startPosition);
    },
    pause: () => {
      if (status !== 'playing') return;
      session += 1;
      publish('paused');
      void engine.stop();
    },
    resume: () => {
      if (status === 'paused') speakCurrent(true);
    },
    restartCurrent: () => {
      if (status === 'playing') speakCurrent(true);
    },
    preview: (text: string) => {
      if (status === 'playing') {
        speakCurrent(true);
        return;
      }
      if (status !== 'paused') return;
      const token = ++session;
      void engine.stop().then(() => {
        if (token !== session) return;
        engine.speak({
          text,
          ...getVoiceOptions(),
          onDone: () => {},
          onStopped: () => {},
          onError: () => {
            if (token !== session) return;
            stop();
            onError();
          },
        });
      });
    },
    next: () => {
      if (status === 'playing' || status === 'paused') moveTo(nextSegmentPosition(queue, position));
    },
    previous: () => {
      if (status === 'playing' || status === 'paused') {
        moveTo(previousSegmentPosition(queue, position));
      }
    },
    stop,
  };
}
