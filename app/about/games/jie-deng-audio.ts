import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { sceneLines, type GameState } from './jie-deng-story';
import { endings } from './jie-deng-world';

const directory = '/games/jie-deng/audio';
export const musicSource = `${directory}/mist-and-lantern.mp3`;
const preferenceKey = 'workshop.jie-deng.audio.v1';
const preferenceEvent = 'jie-deng-audio-preference';
const defaults = '11';
const musicLevel = .34;
const musicUnderVoice = .12;

type AudioChannel = 'music' | 'narration';
let unsavedPreferences: string | null = null;

function readPreference() {
  if (unsavedPreferences !== null) return unsavedPreferences;
  try {
    const stored = window.localStorage.getItem(preferenceKey);
    return stored && /^[01]{2}$/.test(stored) ? stored : defaults;
  } catch {
    return defaults;
  }
}

function subscribeToPreferences(listener: () => void) {
  function storageChanged(event: StorageEvent) {
    if (event.key === preferenceKey || event.key === null) listener();
  }
  window.addEventListener('storage', storageChanged);
  window.addEventListener(preferenceEvent, listener);
  return () => {
    window.removeEventListener('storage', storageChanged);
    window.removeEventListener(preferenceEvent, listener);
  };
}

function setPreference(channel: AudioChannel, enabled: boolean) {
  const current = readPreference();
  const bit = enabled ? '1' : '0';
  const next = channel === 'music' ? bit + current[1] : current[0] + bit;
  try {
    window.localStorage.setItem(preferenceKey, next);
    unsavedPreferences = null;
  } catch {
    unsavedPreferences = next;
  }
  window.dispatchEvent(new Event(preferenceEvent));
}

export function narrationClip(state: GameState) {
  if (state.ending) return endings[state.ending].clip;
  const line = sceneLines(state)[state.line];
  return line?.speaker === 'narrator' ? line.clip : null;
}

export function useJieDengAudio() {
  const preference = useSyncExternalStore(subscribeToPreferences, readPreference, () => defaults);
  const musicOn = preference[0] === '1';
  const narrationOn = preference[1] === '1';
  const music = useRef<HTMLAudioElement>(null);
  const voice = useRef<HTMLAudioElement>(null);
  const attachMusic = useCallback((element: HTMLAudioElement | null) => { music.current = element; }, []);
  const attachVoice = useCallback((element: HTMLAudioElement | null) => { voice.current = element; }, []);
  const currentClip = useRef<string | null>(null);
  const musicRequested = useRef(false);
  const [notice, setNotice] = useState('');

  function balance() {
    const background = music.current;
    const speech = voice.current;
    if (background && speech) background.volume = speech.paused || speech.ended ? musicLevel : musicUnderVoice;
  }

  function play(element: HTMLAudioElement, channel: AudioChannel) {
    element.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setNotice(channel === 'music' ? '配乐播放失败，可关闭配乐后重新开启。' : '旁白播放失败，可点「重听旁白」。');
    });
  }

  function startMusic() {
    const element = music.current;
    if (!element || readPreference()[0] !== '1') return;
    musicRequested.current = true;
    balance();
    if (element.paused) play(element, 'music');
  }

  function stopNarration() {
    voice.current?.pause();
    currentClip.current = null;
    balance();
  }

  function narrate(clip: string | null, replay = false) {
    const element = voice.current;
    if (!element) return;
    if (!clip || (!replay && readPreference()[1] !== '1')) {
      stopNarration();
      return;
    }

    setNotice('');
    if (currentClip.current === clip && !replay) return;
    element.pause();
    currentClip.current = clip;
    const source = `${directory}/${clip}.mp3`;
    if (element.getAttribute('src') === source) element.currentTime = 0;
    else element.src = source;
    play(element, 'narration');
  }

  function toggleMusic() {
    const enabled = readPreference()[0] !== '1';
    setPreference('music', enabled);
    setNotice('');
    if (enabled) startMusic();
    else {
      musicRequested.current = false;
      music.current?.pause();
    }
  }

  function toggleNarration(clip: string | null) {
    const enabled = readPreference()[1] !== '1';
    setPreference('narration', enabled);
    setNotice('');
    if (enabled) narrate(clip);
    else stopNarration();
  }

  useEffect(() => {
    if (!musicOn) music.current?.pause();
  }, [musicOn]);

  useEffect(() => {
    if (!narrationOn) {
      voice.current?.pause();
      currentClip.current = null;
    }
  }, [narrationOn]);

  useEffect(() => {
    const background = music.current;
    const speech = voice.current;
    if (!background || !speech) return;
    background.volume = musicLevel;
    speech.volume = .9;

    function pauseAudio() {
      background?.pause();
      speech?.pause();
    }

    function handleVisibility() {
      if (document.hidden) {
        pauseAudio();
        currentClip.current = null;
      } else if (musicRequested.current && readPreference()[0] === '1') {
        void background?.play().catch(() => {});
      }
    }

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', pauseAudio);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', pauseAudio);
      pauseAudio();
    };
  }, []);

  return { attachMusic, attachVoice, musicOn, narrationOn, notice, startMusic, stopNarration, narrate, toggleMusic, toggleNarration, balance };
}
