import { focusLabels, keepsakeLabels, lastGeneration, milestones, type Story } from './story';

export const saveKey = 'workshop.paper-lantern-family.v1';
const listeners = new Set<() => void>();
let inMemorySave: string | undefined;

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validStats(value: unknown) {
  return record(value) && ['cash', 'standing', 'craft'].every(key => Number.isSafeInteger(value[key]));
}

function validHeir(value: unknown) {
  return record(value) && typeof value.name === 'string'
    && ['子女', '养子女', '族中晚辈', '徒弟'].includes(String(value.relation))
    && Object.hasOwn(focusLabels, String(value.focus));
}

function validMoments(value: unknown) {
  return Array.isArray(value) && value.length <= milestones.length && value.every((moment, index) =>
    record(moment) && moment.step === index && typeof moment.event === 'string'
    && typeof moment.choice === 'string' && typeof moment.result === 'string'
    && record(moment.changes) && Object.entries(moment.changes).every(([stat, delta]) =>
      ['cash', 'standing', 'craft'].includes(stat) && Number.isSafeInteger(delta)));
}

export function readSave(raw: string | null): Story | null {
  if (raw === null) return null;

  try {
    const value: unknown = JSON.parse(raw);
    if (!record(value) || value.version !== 1
      || typeof value.generation !== 'number' || !Number.isInteger(value.generation)
      || value.generation < 1 || value.generation > lastGeneration
      || typeof value.step !== 'number' || !Number.isInteger(value.step)
      || value.step < 0 || value.step >= milestones.length
      || !['choice', 'result', 'handover', 'ending'].includes(String(value.phase))
      || typeof value.name !== 'string' || !validStats(value.stats)
      || !Number.isSafeInteger(value.friendTrust)
      || !['unattached', 'courting', 'married', 'single'].includes(String(value.relationship))
      || !['local', 'merchant', 'new-paper'].includes(String(value.contract))
      || (value.heir !== null && !validHeir(value.heir))
      || (value.keepsake !== null && !Object.hasOwn(keepsakeLabels, String(value.keepsake)))
      || !Array.isArray(value.moments) || !validMoments(value.moments)
      || value.moments.length !== value.step + (value.phase === 'choice' ? 0 : 1)
      || !Array.isArray(value.ancestors) || value.ancestors.length !== value.generation - 1
      || !value.ancestors.every(life => record(life) && typeof life.name === 'string' && validMoments(life.moments))) return null;

    if ((value.phase === 'handover' || value.phase === 'ending') && value.step !== milestones.length - 1) return null;
    if (value.phase === 'handover' && (!value.heir || !value.keepsake || value.generation === lastGeneration)) return null;
    if (value.generation === 1 ? value.origin !== null : !record(value.origin)
      || typeof value.origin.predecessor !== 'string' || !validStats(value.origin.stats)
      || !Object.hasOwn(keepsakeLabels, String(value.origin.keepsake)) || !validHeir(value.origin.heir)) return null;

    return value as Story;
  } catch {
    return null;
  }
}

export function saveSnapshot() {
  if (inMemorySave !== undefined) return inMemorySave;
  try {
    return window.localStorage.getItem(saveKey);
  } catch {
    return null;
  }
}

export function serverSaveSnapshot() {
  return null;
}

export function saveIsTemporary() {
  return inMemorySave !== undefined;
}

export function subscribeToSave(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === saveKey || event.key === null) listener();
  }

  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function writeSave(story: Story) {
  const raw = JSON.stringify(story);
  try {
    window.localStorage.setItem(saveKey, raw);
    inMemorySave = undefined;
  } catch {
    inMemorySave = raw;
  }
  listeners.forEach(listener => listener());
}
