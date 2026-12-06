import { generations, storyEvent } from './events';

export const milestones = [
  { age: 18, label: '立身' },
  { age: 21, label: '相识' },
  { age: 25, label: '生计' },
  { age: 29, label: '情缘' },
  { age: 36, label: '家人' },
  { age: 44, label: '变故' },
  { age: 55, label: '传灯' },
] as const;

export const lastGeneration = generations.length;
export const familyOrdinals = ['一', '二', '三'] as const;

export const statLabels = { cash: '家资', standing: '乡望', craft: '纸艺' };
export type Stats = Record<keyof typeof statLabels, number>;

export const focusLabels = { craft: '学手艺', study: '去读书', people: '识人情' } as const;
export type Focus = keyof typeof focusLabels;
export const keepsakeLabels = { ledger: '旧账本', recipe: '抄纸簿', letter: '一封家书' } as const;
export type Keepsake = keyof typeof keepsakeLabels;
export type Relationship = 'unattached' | 'courting' | 'married' | 'single';
export type Heir = { name: string; relation: '子女' | '养子女' | '族中晚辈' | '徒弟'; focus: Focus };
type Contract = 'local' | 'merchant' | 'new-paper';

export type Inheritance = {
  predecessor: string;
  stats: Stats;
  keepsake: Keepsake;
  heir: Heir;
};

type Moment = {
  step: number;
  event: string;
  choice: string;
  result: string;
  changes: Partial<Stats>;
};

type LifeRecord = { name: string; moments: Moment[] };

export type Story = {
  version: 1;
  generation: number;
  step: number;
  phase: 'choice' | 'result' | 'handover' | 'ending';
  name: string;
  stats: Stats;
  friendTrust: number;
  relationship: Relationship;
  contract: Contract;
  heir: Heir | null;
  keepsake: Keepsake | null;
  origin: Inheritance | null;
  moments: Moment[];
  ancestors: LifeRecord[];
};

export type Choice = {
  label: string;
  result: string;
  stats?: Partial<Stats>;
  set?: Partial<Pick<Story, 'heir' | 'keepsake' | 'relationship' | 'contract'>>;
  trust?: number;
};

export type StoryEvent = {
  title: string;
  text: string;
  choices: Choice[];
};

export function beginStory(): Story {
  return {
    version: 1,
    generation: 1,
    step: 0,
    phase: 'choice',
    name: '商既明',
    stats: { cash: 10, standing: 3, craft: 2 },
    friendTrust: 0,
    relationship: 'unattached',
    contract: 'local',
    heir: null,
    keepsake: null,
    origin: null,
    moments: [],
    ancestors: [],
  };
}

export function currentEvent(story: Story) {
  return storyEvent(story, generations[story.generation - 1]);
}

export function choose(story: Story, index: number, generation: number, step: number): Story {
  if (story.phase !== 'choice' || story.generation !== generation || story.step !== step) return story;
  const event = currentEvent(story);
  const choice = event.choices[index];
  if (!choice) return story;

  const stats = {
    cash: story.stats.cash + (choice.stats?.cash ?? 0),
    standing: Math.max(0, story.stats.standing + (choice.stats?.standing ?? 0)),
    craft: Math.max(0, story.stats.craft + (choice.stats?.craft ?? 0)),
  };

  const changes: Partial<Stats> = {};
  for (const key of Object.keys(stats) as (keyof Stats)[]) {
    const delta = stats[key] - story.stats[key];
    if (delta) changes[key] = delta;
  }

  return {
    ...story,
    ...choice.set,
    stats,
    friendTrust: Math.max(0, story.friendTrust + (choice.trust ?? 0)),
    phase: 'result',
    moments: [...story.moments, {
      step: story.step,
      event: event.title,
      choice: choice.label,
      result: choice.result,
      changes,
    }],
  };
}

export function prepareInheritance(story: Story): Inheritance | null {
  const { keepsake, heir } = story;
  if (!keepsake || !heir) return null;

  return {
    predecessor: story.name,
    keepsake,
    heir,
    stats: {
      cash: Math.trunc(story.stats.cash * .55) + (keepsake === 'ledger' ? 6 : 0),
      standing: Math.floor(story.stats.standing * .62)
        + (keepsake === 'letter' ? 3 : 0) + (heir.focus === 'people' ? 2 : 0),
      craft: Math.floor(story.stats.craft * .64)
        + (keepsake === 'recipe' ? 3 : 0) + (heir.focus === 'craft' ? 2 : 0),
    },
  };
}

export function advance(story: Story, generation: number, step: number, phase: Story['phase']): Story {
  if (story.generation !== generation || story.step !== step || story.phase !== phase) return story;

  if (story.phase === 'result') {
    if (story.step < milestones.length - 1) {
      return { ...story, step: story.step + 1, phase: 'choice' };
    }
    const hasNextLife = story.generation < lastGeneration && prepareInheritance(story);
    return { ...story, phase: hasNextLife ? 'handover' : 'ending' };
  }

  if (story.phase === 'handover') {
    const origin = prepareInheritance(story);
    if (!origin) return story;

    return {
      ...beginStory(),
      generation: story.generation + 1,
      name: origin.heir.name,
      stats: origin.stats,
      origin,
      ancestors: [...story.ancestors, { name: story.name, moments: story.moments }],
    };
  }

  return story;
}

export function familyEnding(story: Story) {
  if (!story.heir) return {
    title: '门前最后一盏灯',
    text: '我落下木闩，把剩下的纸送给邻舍。后来人提起商家，记得那间已经关门多年的纸坊，也记得一个下雨天，曾有人递来一把干燥的伞。',
  };
  if (story.stats.cash < 0) return {
    title: '旧屋待春',
    text: '我把未结的账目一笔笔交代清楚，又在最末一页写下手里还有的东西。接过钥匙的人读了很久，说渡口的芦苇明年还会再长。',
  };
  if (story.stats.standing >= 19) return {
    title: '百家灯火',
    text: '堂屋的灯熄过一回，街坊又从各自屋里举灯过来。我站在门口才明白，商家三代守住的东西，早已在不同人的窗格上亮了起来。',
  };
  if (story.stats.craft >= 16) return {
    title: '一纸长明',
    text: '我把最后一张新纸贴到窗前。隔着薄薄的纤维，晨色漫进来。后人也许忘了是谁抄的第一张纸，揭开那张纸时，手指却会做出和我一样的动作。',
  };
  if (story.stats.cash >= 24) return {
    title: '纸船过远江',
    text: '开船时天还没亮，箱子上压着商家的小印。我看着那船绕过故乡的河弯，晓得往后的孩子可以从一个从未去过的地方，写信回家。',
  };
  return {
    title: '灯照旧门',
    text: '岁末我把给后人的东西放上窗台。天一暗，纸灯就把院里的老树照暖了一小圈。商家最寻常的一个夜晚，也有人愿意一直记着。',
  };
}
