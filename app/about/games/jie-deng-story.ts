import { cast, scenes, type CastId, type EndingId, type Legacy, type SceneId } from './jie-deng-world';

export type Ledger = { boundary: number; insight: number };
export const growthLabels = { boundary: '本事', insight: '人缘' } as const;
export type GameMove = { scene: SceneId; choice: string; consequence: string };
export type GameState = {
  version: 2;
  scene: SceneId;
  line: number;
  stats: Ledger;
  bonds: Partial<Record<CastId, number>>;
  discovered: SceneId[];
  seen: CastId[];
  legacy: Legacy | null;
  ending: EndingId | null;
  history: GameMove[];
};
export type CharacterProgress = Pick<GameState, 'scene' | 'seen' | 'bonds'>;

export type Dialogue = { text: string | ((state: GameState) => string) } & (
  { speaker: CastId } | { speaker: 'narrator'; clip: string }
);
export type Choice = {
  id: string;
  label: string;
  effect: string;
  response: Dialogue;
  next?: SceneId;
  ending?: EndingId;
  legacy?: Legacy;
  stats?: Partial<Ledger>;
  bond?: CastId;
  requires?: { met: (state: GameState) => boolean; label: string };
};
export type StoryScene = {
  chapter: number;
  title: string;
  place: keyof typeof import('./jie-deng-world').locations;
  actor: CastId;
  cast: CastId[];
  lines: Dialogue[];
  choices: Choice[];
  object?: { label: string; title: string; text: string; position: 'left' | 'right' };
};

export function startStory(): GameState {
  return {
    version: 2, scene: 'spring', line: 0, stats: { boundary: 1, insight: 1 },
    bonds: {}, discovered: [], seen: [], legacy: null, ending: null, history: [],
  };
}

export function growthChanges(choice: Choice) {
  return (Object.keys(growthLabels) as (keyof Ledger)[]).flatMap(key => {
    const amount = choice.stats?.[key];
    return amount ? [`${growthLabels[key]} +${amount}`] : [];
  });
}

export function ferryStatus(state: GameState) {
  if (state.ending) return '渡船已恢复';
  if (state.scene === 'gate') return '险情解除 · 明早复航';
  const decision = state.history.find(move => move.scene === 'ferry')?.choice;
  if (decision === 'names') return '第一批村民已到岸';
  if (decision === 'light') return '等船的村民已安顿';
  if (decision === 'push') return '码头已修好 · 等待复航';
  return '暴雨后暂停开船';
}

export function lastChoice(state: GameState) {
  const last = state.history.at(-1);
  return last?.scene === state.scene ? scenes[last.scene].choices.find(choice => choice.id === last.choice) : undefined;
}

export function sceneLines(state: GameState): readonly Dialogue[] {
  const chosen = lastChoice(state);
  return chosen ? [chosen.response] : scenes[state.scene].lines;
}

export function dialogueText(line: Dialogue, state: GameState) {
  return typeof line.text === 'function' ? line.text(state) : line.text;
}

function enterLine(state: GameState, scene: SceneId, line: number): GameState {
  const next = { ...state, scene, line };
  const speaker = sceneLines(next)[line]?.speaker;
  if (speaker && speaker !== 'narrator' && !next.seen.includes(speaker)) {
    return { ...next, seen: [...next.seen, speaker] };
  }
  return next;
}

export function nextLine(state: GameState): GameState {
  if (state.ending) return state;
  const chosen = lastChoice(state);
  if (chosen) {
    if (chosen.ending) return { ...state, ending: chosen.ending };
    return chosen.next ? enterLine(state, chosen.next, 0) : state;
  }
  return state.line < sceneLines(state).length ? enterLine(state, state.scene, state.line + 1) : state;
}

export function inspectScene(state: GameState): GameState {
  if (state.ending || !scenes[state.scene].object || state.discovered.includes(state.scene)) return state;
  return { ...state, discovered: [...state.discovered, state.scene] };
}

export function makeChoice(state: GameState, id: string): GameState {
  const scene = scenes[state.scene];
  const choice = scene.choices.find(option => option.id === id);
  if (!choice || state.ending || state.line < scene.lines.length || lastChoice(state)
    || (choice.requires && !choice.requires.met(state))) return state;

  const next = {
    ...state,
    stats: {
      boundary: state.stats.boundary + (choice.stats?.boundary ?? 0),
      insight: state.stats.insight + (choice.stats?.insight ?? 0),
    },
    bonds: choice.bond ? { ...state.bonds, [choice.bond]: (state.bonds[choice.bond] ?? 0) + 1 } : state.bonds,
    legacy: choice.legacy ?? state.legacy,
    history: [...state.history, {
      scene: state.scene, choice: id, consequence: dialogueText(choice.response, state),
    }],
  };
  return enterLine(next, state.scene, 0);
}

export function wasMet(state: CharacterProgress | null, id: CastId) {
  return Boolean(state && (state.seen.includes(id) || scenes[state.scene].actor === id));
}

export function characterRelation(state: CharacterProgress | null, id: CastId): string {
  if (id === 'yanan' || !wasMet(state, id)) return cast[id].relationship;
  return state?.bonds[id] ? cast[id].bonded : cast[id].relationship;
}
