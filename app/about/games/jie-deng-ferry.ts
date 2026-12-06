import { cast, scenes, type CastId, type EndingId, type SceneId } from './jie-deng-world';
import type { CharacterProgress } from './jie-deng-story';

export const ferryDays = [
  { scene: 'spring', title: '接下差事', note: '先接一桩差事。巡河能挣修船的钱，也能顺路看看哪里有船能走的水道。' },
  { scene: 'archive', title: '出发前的准备', note: '温言找出了渡口的旧地图。可以在做今天的事之前翻看。' },
  { scene: 'ferry', title: '赶到白沙坳', note: '做完今天的事，就要决定怎么安顿等船的村民。' },
  { scene: 'memory', title: '想起师父的教导', note: '师父教过你，先看清哪儿漏水，再动手。还有三天可以为复航做准备。' },
  { scene: 'meeting', title: '和陆青崖碰面', note: '陆青崖负责封裂口。你可以趁今天练习稳水、安排船工，或者多挣一点工钱。' },
  { scene: 'gate', title: '复航前的最后一天', note: '安排完今天的事，就能决定复航后由谁来管渡口。' },
] as const satisfies readonly { scene: SceneId; title: string; note: string }[];

const baseIncome = 2;
const repairDay = 3;
const finalDay = ferryDays.length;

export const dailyActions = {
  work: { name: '巡河领工钱', detail: '查看三处河岸 · 工钱 2 两', result: '你巡了一段河，领到 2 两银子。', silver: 2, skill: 0, trust: 0 },
  escort: { name: '替商队护货', detail: '掌舵避险 · 最多赚 4 两', result: '商队平安到岸，你领到 4 两银子。', silver: 4, skill: 0, trust: 0 },
  train: { name: '练习稳水', detail: '亲手撑住三波水 · 本事 +1', result: '你练了一次稳水，本事 +1。', silver: 0, skill: 1, trust: 0 },
  help: { name: '帮船工理货', detail: '把船货安放妥当 · 信任 +1', result: '船工多记住了你一分，信任 +1。', silver: 0, skill: 0, trust: 1 },
} as const;

export const visits = {
  terrace: { from: 1, action: '去灯庭遇遇熟人' },
  archive: { from: 1, action: '找温言翻旧地图' },
  ferry: { from: 1, action: '查看摆渡灯' },
  gate: { from: 5, action: '和陆青崖聊巡河' },
} as const;
export type VisitId = keyof typeof visits;

export const projects = {
  dock: { name: '抢修主码头', cost: 8, income: 4, trips: 3, result: '新木板和系缆桩都装好了。往后每天的码头收入多了 2 两。' },
  channel: { name: '启用浅水旧航道', cost: 4, income: 3, trips: 2, result: '小船从浅水道绕开了坏码头。村民先过了河，渡口每天也多进账 1 两。' },
  shelter: { name: '先让村民避雨', cost: 0, income: 2, trips: 1, result: '大家先在岸上歇脚。钱留到最后，等裂口封好，再恢复一趟慢船。' },
} as const;

export const handovers = {
  recorded: { name: '晏安独自接管', cost: 8, skill: 3, trust: 0, trips: 1, result: '你用练熟的稳水本事守住了靠岸的水流，又备齐了修船工具，渡口可以多开一班。' },
  shared: { name: '和陆青崖一起管', cost: 6, skill: 0, trust: 3, trips: 2, result: '船工愿意跟你们轮班。你和陆青崖轮流值守，每天可以多开两班。' },
  waiting: { name: '交给村里的船工', cost: 0, skill: 0, trust: 0, trips: 0, result: '船工按现有的船班开船，把余下的钱留作修缮储备。' },
} as const satisfies Record<EndingId, { name: string; cost: number; skill: number; trust: number; trips: number; result: string }>;

export const familyAges = [0, 6, 12, 18] as const;
export const familyActions = {
  earn: { name: '多攒些家用', detail: '家底 +3 两', spend: -3, skill: 0, trust: 0 },
  teach: { name: '教孩子看水练船', detail: '家底 −4 两 · 船艺 +1', spend: 4, skill: 1, trust: 0 },
  meet: { name: '带孩子去见船工', detail: '家底 −2 两 · 人脉 +1', spend: 2, skill: 0, trust: 1 },
} as const;
export const successions = {
  expand: { name: '添一条新船', cost: 12, skill: 2, trust: 0, trips: 2, result: '孩子会看水，家里的积蓄也够添一条船。新船加入渡口，每天多开两班。' },
  crew: { name: '和船工合伙', cost: 0, skill: 0, trust: 2, trips: 1, result: '从小就认识的船工愿意和孩子一起值守，每天多开一班。' },
  keep: { name: '接下原来的船班', cost: 0, skill: 0, trust: 0, trips: 0, result: '孩子接下了已有的船班，家底留作日后的修缮和开销。' },
} as const;

export type DailyActionId = keyof typeof dailyActions;
export type ProjectId = keyof typeof projects;
type FamilyActionId = keyof typeof familyActions;
export type SuccessionId = keyof typeof successions;
export const escortLegs = 3;
export type DailyActivity =
  | { kind: 'activity'; id: Exclude<DailyActionId, 'escort'> }
  | { kind: 'activity'; id: 'escort'; cargoLost: number };
export type FerryMove =
  | { kind: 'day'; id: DailyActionId }
  | DailyActivity
  | { kind: 'visit'; id: VisitId }
  | { kind: 'project'; id: ProjectId }
  | { kind: 'ending'; id: EndingId }
  | { kind: 'family' }
  | { kind: 'raise'; id: FamilyActionId }
  | { kind: 'succeed'; id: SuccessionId };

type Entry = { when: string; title: string; detail: string };
export type Household = { period: number; savings: number; skill: number; trust: number; succession: SuccessionId | null };
export type FerryRun = {
  seed: number;
  opening: 'prologue' | 'riverbank';
  moves: FerryMove[];
  entries: Entry[];
  storyLine: number;
  workedDays: number;
  silver: number;
  skill: number;
  trust: number;
  clue: boolean;
  visits: Partial<Record<VisitId, number>>;
  escortPausedOn: number;
  project: ProjectId | null;
  ending: EndingId | null;
  household: Household | null;
};

export function startFerry(seed: number, opening: FerryRun['opening'] = 'riverbank'): FerryRun {
  return {
    seed, opening, moves: [], entries: [], storyLine: 0, workedDays: 0, silver: baseIncome, skill: 0, trust: 0,
    clue: false, visits: {}, escortPausedOn: 0, project: null, ending: null, household: null,
  };
}

export function ferryPhase(run: FerryRun) {
  if (run.ending) return 'finished';
  if (run.workedDays === repairDay && !run.project) return 'repair';
  if (run.workedDays === finalDay) return 'handover';
  return 'daily';
}

export function ferryDay(run: FerryRun) {
  return ferryPhase(run) === 'daily' ? run.workedDays + 1 : run.workedDays;
}

export function ferryIncome(run: FerryRun) {
  return run.project ? projects[run.project].income : baseIncome;
}

export function ferryTrips(run: FerryRun) {
  const base = run.project ? projects[run.project].trips : 0;
  return base + (run.ending ? handovers[run.ending].trips : 0);
}

export function activityReward(run: FerryRun, move: DailyActivity) {
  const action = dailyActions[move.id];
  if (move.id === 'escort') {
    const silver = move.cargoLost === 0 ? 4 : move.cargoLost === 1 ? 2 : 0;
    const detail = silver === 4 ? '货箱都送到了，商队付了全额护货费。'
      : silver === 2 ? '有一箱货落水，其余货物顺利到岸，商队付了一半工钱。'
        : `路上冲落了 ${move.cargoLost} 箱货。船平安到岸，商队取消了这趟护货费。`;
    return { silver, skill: 0, trust: 0, clue: false, detail };
  }

  const clue = move.id === 'work' && !run.clue && !run.project;
  const openingPatrol = clue && run.opening === 'riverbank' && run.workedDays === 0;
  const detail = move.id === 'work'
    ? openingPatrol ? '你沿岸找到了旧浮标，记下了小船能走的浅水道。船工付了你 2 两巡河工钱。'
      : clue ? '三处河岸都巡完了。你还认出了旧浮标，记下了一条能绕开坏码头的浅水道。' : '你检查了木桩、清走了漂枝，也扶正了浮标。'
    : move.id === 'train' ? '你撑住了三波水。护货时，可以用稳水术救回一箱货。'
      : '药箱、粮袋和缆绳都已放好。船工愿意在你下次护货遇险时帮忙。';
  return { silver: action.silver, skill: action.skill, trust: action.trust, clue, detail };
}

export function visitLocked(run: FerryRun, id: VisitId) {
  const day = ferryDay(run);
  if (run.visits[id]) return '这次已经来过';
  if (day < visits[id].from) return `第 ${visits[id].from} 天开放`;
  if (Object.values(run.visits).includes(day)) return '今天已经走访过一处';
  return '';
}

export function terraceGuest(run: FerryRun, day = ferryDay(run)): 'zhaoyan' | 'changheng' {
  return (day + run.seed) % 2 === 0 ? 'zhaoyan' : 'changheng';
}

export function projectMissing(run: FerryRun, id: ProjectId) {
  const missingSilver = projects[id].cost - run.silver;
  return [
    missingSilver > 0 && `还差 ${missingSilver} 两`,
    id === 'channel' && !run.clue && '需要在场景里查看旧地图或摆渡灯',
  ].filter(Boolean).join('，');
}

export function handoverMissing(run: FerryRun, id: EndingId) {
  const plan = handovers[id];
  return [
    plan.cost > run.silver && `还差 ${plan.cost - run.silver} 两`,
    plan.skill > run.skill && `还差 ${plan.skill - run.skill} 点本事`,
    plan.trust > run.trust && `还差 ${plan.trust - run.trust} 点信任`,
  ].filter(Boolean).join('，');
}

export function handoverGuidance(run: FerryRun, id: EndingId) {
  const plan = handovers[id];
  const tips: string[] = [];
  if (plan.trust > run.trust) {
    const canVisit = !visitLocked(run, 'gate');
    if (canVisit) tips.push('返回场景，去西境临渊门点「和陆青崖聊巡河」，可补 1 点信任。');
    if (plan.trust - run.trust > Number(canVisit)) {
      tips.push('今天的差事已结算。下局每完成一次「帮船工理货」，就能增加 1 点信任。');
    }
  }
  if (plan.skill > run.skill) {
    const canVisit = !visitLocked(run, 'terrace') && terraceGuest(run) === 'changheng';
    if (canVisit) tips.push('返回场景，去东山灯庭找长衡练习，可补 1 点本事。');
    if (plan.skill - run.skill > Number(canVisit)) {
      tips.push('今天的差事已结算。下局每完成一次「练习稳水」，就能增加 1 点本事。');
    }
  }
  if (plan.cost > run.silver) tips.push('下局可多接「巡河领工钱」，每次稳拿 2 两。');
  return tips.join('');
}

export function successionMissing(household: Household, id: SuccessionId) {
  const plan = successions[id];
  return [
    plan.cost > household.savings && `还差 ${plan.cost - household.savings} 两`,
    plan.skill > household.skill && `还差 ${plan.skill - household.skill} 船艺`,
    plan.trust > household.trust && `还差 ${plan.trust - household.trust} 人脉`,
  ].filter(Boolean).join('，');
}

export function applyFerryMove(run: FerryRun, move: FerryMove): FerryRun {
  const phase = ferryPhase(run);
  const day = ferryDay(run);
  const when = `第 ${day} 天`;
  let changes: Partial<FerryRun>;
  let entry: Entry;

  switch (move.kind) {
    case 'day':
    case 'activity': {
      if (phase !== 'daily' || !Object.hasOwn(dailyActions, move.id)) return run;
      if (move.id === 'escort' && run.escortPausedOn === day) return run;
      if (move.kind === 'activity' && move.id === 'escort'
        && (!Number.isInteger(move.cargoLost) || move.cargoLost < 0 || move.cargoLost > escortLegs)) return run;
      const action = dailyActions[move.id];
      const reward = move.kind === 'activity' ? activityReward(run, move) : null;
      const cancelled = move.kind === 'day' && move.id === 'escort' && (day + run.seed) % 3 === 0;
      const nextIncome = day === repairDay || day === finalDay ? 0 : ferryIncome(run);
      const result = reward ? reward.detail
        : cancelled ? `河道临时封航，护货工钱 +0。${day < finalDay ? '明天商队还会停工，巡河照常。' : ''}` : action.result;
      changes = {
        workedDays: day, silver: run.silver + (reward?.silver ?? (cancelled ? 0 : action.silver)) + nextIncome,
        skill: run.skill + (reward?.skill ?? action.skill), trust: run.trust + (reward?.trust ?? action.trust),
        clue: run.clue || Boolean(reward?.clue), escortPausedOn: cancelled ? day + 1 : run.escortPausedOn,
      };
      entry = { when, title: action.name, detail: result + (nextIncome ? ` 第 ${day + 1} 天进账 ${nextIncome} 两。` : '') };
      break;
    }
    case 'visit': {
      if (phase === 'finished' || !Object.hasOwn(visits, move.id) || visitLocked(run, move.id)) return run;
      changes = { visits: { ...run.visits, [move.id]: day } };
      if (move.id === 'terrace') {
        const guest = terraceGuest(run);
        const gift = guest === 'zhaoyan';
        if (gift) changes.silver = run.silver + 1;
        else changes.skill = run.skill + 1;
        entry = { when, title: `在灯庭遇见${cast[guest].name}`, detail: gift ? '昭衍帮你补了 1 两。银两 +1。' : '长衡陪你练了一次稳水。本事 +1。' };
      } else if (move.id === 'gate') {
        changes.trust = run.trust + 1;
        entry = { when, title: '跟陆青崖巡了一段河', detail: '船工见你们配合得好，愿意跟你们排班。信任 +1。' };
      } else if (!run.clue && !run.project) {
        changes.clue = true;
        entry = { when, title: '找到浅水旧航道', detail: '你记下了旧航道的位置。抢救渡口时，可以让小船绕开坏码头。' };
      } else {
        changes.silver = run.silver + 1;
        entry = { when, title: move.id === 'archive' ? '温言找出一两备用银子' : '船工送来一两备用银子', detail: '银两 +1。' };
      }
      break;
    }
    case 'project': {
      if (phase !== 'repair' || !Object.hasOwn(projects, move.id) || projectMissing(run, move.id)) return run;
      const project = projects[move.id];
      changes = { project: move.id, silver: run.silver - project.cost + project.income };
      entry = { when, title: project.name, detail: `${project.result} 第 ${day + 1} 天进账 ${project.income} 两。` };
      break;
    }
    case 'ending': {
      if (phase !== 'handover' || !Object.hasOwn(handovers, move.id) || handoverMissing(run, move.id)) return run;
      const handover = handovers[move.id];
      changes = { ending: move.id, silver: run.silver - handover.cost };
      entry = { when, title: handover.name, detail: handover.result };
      break;
    }
    case 'family': {
      if (run.ending !== 'shared' || run.household) return run;
      const earnings = ferryTrips(run);
      changes = { household: { period: 0, savings: run.silver + earnings, skill: 0, trust: 0, succession: null } };
      entry = { when: '若干年后', title: '家里添了个孩子', detail: `你们带着 ${run.silver} 两积蓄成家。渡口值守报酬 +${earnings} 两。` };
      break;
    }
    case 'raise': {
      const family = run.household;
      if (!family || family.period >= familyAges.length - 1 || !Object.hasOwn(familyActions, move.id)) return run;
      const action = familyActions[move.id];
      if (action.spend > family.savings) return run;
      const period = family.period + 1;
      const earnings = ferryTrips(run);
      changes = { household: { ...family, period, savings: family.savings - action.spend + earnings, skill: family.skill + action.skill, trust: family.trust + action.trust } };
      entry = { when: `孩子 ${familyAges[period]} 岁`, title: action.name, detail: `${action.detail}。这一阶段的值守报酬 +${earnings} 两。` };
      break;
    }
    case 'succeed': {
      const family = run.household;
      if (!family || family.period !== familyAges.length - 1 || family.succession
        || !Object.hasOwn(successions, move.id) || successionMissing(family, move.id)) return run;
      const plan = successions[move.id];
      changes = { household: { ...family, savings: family.savings - plan.cost, succession: move.id } };
      entry = { when: '下一代接班', title: plan.name, detail: plan.result };
      break;
    }
    default:
      return run;
  }

  return { ...run, ...changes, storyLine: move.kind === 'visit' ? run.storyLine : 0, moves: [...run.moves, move], entries: [...run.entries, entry] };
}

export function ferryCharacterProgress(run: FerryRun): CharacterProgress {
  const day = ferryDay(run);
  const riverbank = run.opening === 'riverbank';
  const openingCast: CastId[] = riverbank ? day === 1 ? ['yanan'] : ['yanan', 'wenyan'] : [];
  const visitedDays = ferryDays.slice(riverbank ? 3 : 0, day);
  const guests: CastId[] = [
    ...(run.visits.terrace ? [terraceGuest(run, run.visits.terrace)] : []),
    ...(run.visits.archive ? ['wenyan'] as const : []),
    ...(run.visits.gate ? ['lu'] as const : []),
  ];
  return {
    scene: visitedDays.at(-1)?.scene ?? 'ferry',
    seen: [...new Set([...openingCast, ...visitedDays.flatMap(entry => scenes[entry.scene].cast), ...guests])],
    bonds: run.ending === 'shared' ? { lu: 1 } : {},
  };
}
