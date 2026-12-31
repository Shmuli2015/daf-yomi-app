import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { createReaderSpeechPlayer, type SpeechPlaybackState } from '../services/readerSpeechPlayer';
import { loadReaderSpeechSource } from '../services/readerSpeechSource';
import { isReaderSpeechSupported, listSpeechVoices, speechEngine } from '../services/speechEngine';
import type { SefariaPageData } from '../services/sefariaTextApi';
import type { DafLocation } from '../utils/dafNavigation';
import { buildSpeechQueue, findSpeechPosition } from '../utils/readerSpeechQueue';
import { resolveSpeechVoice, selectMaleHebrewVoices } from '../utils/readerSpeechVoices';
import { useReaderSpeechInterruptions } from './useReaderSpeechInterruptions';
import { useReaderSpeechPreferences } from './useReaderSpeechPreferences';

const IDLE_STATE: SpeechPlaybackState = { status: 'idle', segmentIndex: null };
const VOICE_PREVIEW_TEXT = 'אָמַר רָבָא';

interface UseReaderSpeechParams {
  pageKey: string;
  location: DafLocation;
  data: SefariaPageData | null;
  loading: boolean;
  gemaraNikud: boolean;
  nikudAvailable: boolean;
  enabled: boolean;
  interrupted: boolean;
  searchActive: boolean;
  autoScrollActive: boolean;
  canContinue: boolean;
  onContinue: () => void;
  onStart: () => void;
}

export function useReaderSpeech(params: UseReaderSpeechParams) {
  const { pageKey, data, loading, enabled, canContinue } = params;
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const { rate, preferredVoice, setRate, setPreferredVoice } = useReaderSpeechPreferences();
  const [playback, setPlayback] = useState<SpeechPlaybackState>(IDLE_STATE);
  const [preparing, setPreparing] = useState(false);
  const [voices, setVoices] = useState<string[]>([]);
  const [isFollowing, setIsFollowing] = useState(true);
  const [missingNikud, setMissingNikud] = useState(false);
  const [helpVisible, setHelpVisible] = useState(false);

  const voice = resolveSpeechVoice(preferredVoice, voices);
  const optionsRef = useRef({ rate, preferredVoice });
  optionsRef.current = { rate, preferredVoice };
  const voicesRef = useRef<string[]>(voices);
  const visibleSegmentRef = useRef<number | null>(null);
  const requestRef = useRef(0);
  const continuationRef = useRef<{ pageKey: string; data: SefariaPageData | null } | null>(null);

  const playerRef = useRef<ReturnType<typeof createReaderSpeechPlayer> | null>(null);
  if (!playerRef.current) {
    playerRef.current = createReaderSpeechPlayer({
      engine: speechEngine,
      getVoiceOptions: () => ({
        rate: optionsRef.current.rate,
        voice: resolveSpeechVoice(optionsRef.current.preferredVoice, voicesRef.current) ?? '',
      }),
      onChange: setPlayback,
      onError: () => setHelpVisible(true),
    });
  }
  const player = playerRef.current;

  const stop = useCallback(() => {
    requestRef.current += 1;
    setPreparing(false);
    player.stop();
  }, [player]);

  const startFrom = useCallback(
    async (segmentIndex?: number) => {
      const { data: displayed, location, gemaraNikud, nikudAvailable, onStart } = paramsRef.current;
      if (!displayed) return;
      stop();
      const request = requestRef.current;
      onStart();
      setPreparing(true);
      const available = selectMaleHebrewVoices(await listSpeechVoices());
      if (request !== requestRef.current) return;
      if (available.length === 0) {
        setPreparing(false);
        setHelpVisible(true);
        return;
      }
      voicesRef.current = available;
      setVoices(available);
      const source = await loadReaderSpeechSource({
        displayed,
        location,
        gemaraNikud,
        nikudAvailable,
      });
      if (request !== requestRef.current) return;
      const queue = buildSpeechQueue(source.segments);
      setPreparing(false);
      if (queue.length === 0) return;
      setMissingNikud(source.missingNikud);
      setIsFollowing(true);
      const from = segmentIndex ?? visibleSegmentRef.current ?? queue[0].segmentIndex;
      player.start(queue, findSpeechPosition(queue, from));
      if (paramsRef.current.interrupted || AppState.currentState !== 'active') player.pause();
    },
    [player, stop],
  );

  useEffect(() => {
    visibleSegmentRef.current = null;
    stop();
  }, [pageKey, enabled, stop]);

  useEffect(() => {
    if (!enabled) continuationRef.current = null;
  }, [enabled]);

  useEffect(() => {
    const pending = continuationRef.current;
    if (!pending || loading || pending.pageKey === pageKey || pending.data === data) return;
    continuationRef.current = null;
    const first = data?.segments[0];
    if (first) void startFrom(first.index);
  }, [pageKey, data, loading, startFrom]);

  useEffect(() => stop, [stop]);

  const pause = useCallback(() => {
    player.pause();
  }, [player]);

  const activeRef = useRef(false);
  activeRef.current = preparing || playback.status !== 'idle';

  const breakFollow = useCallback(() => {
    if (activeRef.current) setIsFollowing(false);
  }, []);

  const reportVisibleSegment = useCallback((segmentIndex: number | null) => {
    if (segmentIndex != null) visibleSegmentRef.current = segmentIndex;
  }, []);

  useReaderSpeechInterruptions({
    speaking: playback.status === 'playing',
    interrupted: params.interrupted,
    searchActive: params.searchActive,
    autoScrollActive: params.autoScrollActive,
    pause,
    stop,
    breakFollow,
  });

  const active = preparing || playback.status !== 'idle';

  return {
    supported: isReaderSpeechSupported && enabled,
    active,
    preparing,
    status: playback.status,
    segmentIndex: playback.segmentIndex,
    isFollowing,
    missingNikud,
    helpVisible,
    rate,
    voices,
    voice,
    canContinue,
    startFrom,
    stop,
    pause,
    breakFollow,
    toggle: () => {
      if (active) stop();
      else void startFrom();
    },
    resume: () => player.resume(),
    next: () => {
      setIsFollowing(true);
      player.next();
    },
    previous: () => {
      setIsFollowing(true);
      player.previous();
    },
    returnToSpoken: () => setIsFollowing(true),
    changeRate: (next: number) => {
      optionsRef.current = { ...optionsRef.current, rate: next };
      setRate(next);
      player.restartCurrent();
    },
    changeVoice: (next: string) => {
      optionsRef.current = { ...optionsRef.current, preferredVoice: next };
      setPreferredVoice(next);
      player.preview(VOICE_PREVIEW_TEXT);
    },
    continueToNextPage: () => {
      continuationRef.current = { pageKey, data };
      paramsRef.current.onContinue();
    },
    closeHelp: () => setHelpVisible(false),
    reportVisibleSegment,
  };
}

export type ReaderSpeech = ReturnType<typeof useReaderSpeech>;
