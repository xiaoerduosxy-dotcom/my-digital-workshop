import { applyFerryMove, familyAges, ferryDays, startFerry, visits, type FerryMove, type FerryRun } from './jie-deng-ferry';
import { ferryDrama, prologueContextLength } from './jie-deng-drama';
import { type GameState } from './jie-deng-story';
import { cast, endings, inheritance, scenes, sceneIds } from './jie-deng-world';

const key = 'workshop.jie-deng.v2';
const ferryKey = 'workshop.jie-deng.ferry.v1';
const ferrySaveVersion = 3;
const subscribers = new Set<() => void>();
const sessionSaves = new Map<string, string>();

function readSave(storageKey: string) {
  try {
    return sessionSaves.get(storageKey) ?? window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

export function getSave() {
  return readSave(ferryKey);
}

export function getServerSave() {
  return null;
}

export function getStorySave() {
  return readSave(key);
}

export function temporarySave(story = false) {
  return sessionSaves.has(story ? key : ferryKey);
}

export function decodeSave(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const state = JSON.parse(raw) as GameState;
    if (!state || state.version !== 2 || !Object.hasOwn(scenes, state.scene)
      || !Number.isInteger(state.line) || state.line < 0 || state.line > scenes[state.scene].lines.length
      || !Number.isSafeInteger(state.stats?.boundary) || !Number.isSafeInteger(state.stats?.insight)
      || !Array.isArray(state.seen) || !state.seen.every(id => Object.hasOwn(cast, id))
      || !Array.isArray(state.discovered) || !state.discovered.every(id => Object.hasOwn(scenes, id) && Boolean(scenes[id].object))
      || !state.bonds || typeof state.bonds !== 'object' || Array.isArray(state.bonds)
      || !Object.entries(state.bonds).every(([id, amount]) => Object.hasOwn(cast, id) && Number.isSafeInteger(amount))
      || (state.legacy !== null && !Object.hasOwn(inheritance, state.legacy))
      || (state.ending !== null && !Object.hasOwn(endings, state.ending))
      || !Array.isArray(state.history)
      || !state.history.every((move, index) => move?.scene === sceneIds[index]
         && Object.hasOwn(scenes, move.scene)
         && scenes[move.scene].choices.some(choice => choice.id === move.choice) && typeof move.consequence === 'string')) return null;

    const sceneIndex = sceneIds.indexOf(state.scene);
    if (state.history.length < sceneIndex || state.history.length > sceneIndex + 1) return null;
    if (state.history.length === sceneIndex + 1 && state.line !== 0) return null;
    if (state.ending && (state.scene !== 'gate' || state.history.length !== sceneIds.length
      || scenes.gate.choices.find(choice => choice.id === state.history.at(-1)?.choice)?.ending !== state.ending)) return null;
    return state;
  } catch {
    return null;
  }
}

export function decodeFerrySave(raw: string | null): FerryRun | null {
  if (!raw) return null;
  try {
    const state = JSON.parse(raw) as { version: number; seed: number; storyLine?: number; moves: FerryMove[]; opening?: FerryRun['opening'] } | null;
    const maxMoves = ferryDays.length + Object.keys(visits).length + familyAges.length + 3;
    if (!state || ![1, 2, ferrySaveVersion].includes(state.version)
      || (state.version === ferrySaveVersion && state.opening !== 'prologue' && state.opening !== 'riverbank')
      || !Number.isSafeInteger(state.seed) || state.seed < 0 || state.seed > 5
      || !Array.isArray(state.moves) || state.moves.length > maxMoves) return null;

    const opening = state.version === ferrySaveVersion && state.opening === 'riverbank' ? 'riverbank' : 'prologue';
    let run = startFerry(state.seed, opening);
    for (const move of state.moves) {
      if (!move || typeof move !== 'object') return null;
      const next = applyFerryMove(run, move);
      if (next === run) return null;
      run = next;
    }
    const line = state.storyLine ?? 0;
    if (!Number.isSafeInteger(line) || line < 0) return null;
    const offset = state.version === 1 && run.workedDays === 0 && line > 0 ? prologueContextLength : 0;
    return { ...run, storyLine: Math.min(line + offset, ferryDrama(run)?.beats.length ?? 0) };
  } catch {
    return null;
  }
}

export function subscribe(listener: () => void) {
  function receive(event: StorageEvent) {
    if (event.key === key || event.key === ferryKey || event.key === null) listener();
  }
  subscribers.add(listener);
  window.addEventListener('storage', receive);
  return () => {
    subscribers.delete(listener);
    window.removeEventListener('storage', receive);
  };
}

function writeSave(storageKey: string, raw: string) {
  try {
    window.localStorage.setItem(storageKey, raw);
    sessionSaves.delete(storageKey);
  } catch {
    sessionSaves.set(storageKey, raw);
  }
  subscribers.forEach(listener => listener());
}

export function save(state: GameState) {
  writeSave(key, JSON.stringify(state));
}

export function saveFerry(run: FerryRun) {
  writeSave(ferryKey, JSON.stringify({ version: ferrySaveVersion, seed: run.seed, moves: run.moves, storyLine: run.storyLine, opening: run.opening }));
}
