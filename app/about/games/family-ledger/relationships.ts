import type { Game, Person } from './game';

function pairKey(first: number, second: number) {
  return Math.min(first, second) + '-' + Math.max(first, second);
}

export function parentIds(game: Game, person: Person) {
  if (person.parentId === undefined) return [];
  const other = person.otherParentId === undefined ? game.people.find(member => member.id === person.parentId)?.partnerId : person.otherParentId;
  return typeof other === 'number' ? [person.parentId, other] : [person.parentId];
}

export function childrenOf(game: Game, parentId: number) {
  return game.people.filter(person => parentIds(game, person).includes(parentId));
}

export function intimacy(game: Game, first: number, second: number) {
  const stored = game.intimacy?.[pairKey(first, second)];
  if (stored !== undefined) return stored;
  const a = game.people.find(person => person.id === first);
  const b = game.people.find(person => person.id === second);
  if (a?.partnerId === second && b?.partnerId === first) return a.affection ?? b.affection ?? 76;
  return 70;
}

export function adjustIntimacy(game: Game, first: number, second: number, change: number): Game {
  if (!change || first === second) return game;
  const value = Math.max(0, Math.min(100, intimacy(game, first, second) + change));
  return { ...game, intimacy: { ...game.intimacy, [pairKey(first, second)]: value } };
}

export function spentTimeThisMonth(game: Game, first: number, second: number) {
  return game.lastTogether?.[pairKey(first, second)] === game.year * 12 + game.month;
}

export function rememberTimeTogether(game: Game, first: number, second: number): Game {
  return { ...game, lastTogether: { ...game.lastTogether, [pairKey(first, second)]: game.year * 12 + game.month } };
}

export function isCloseFamily(game: Game, first: Person, second: Person) {
  return first.partnerId === second.id || parentIds(game, first).includes(second.id) || parentIds(game, second).includes(first.id);
}

export const reconciliationThreshold = 35;

export function reconciliationChance(bond: number) {
  return Math.min(85, 20 + bond * 2);
}

export const relationshipEvents = {
  'couple-weekend': {
    title: '难得一起休息',
    story: '这周末你们刚好都不用上班，伴侣想一起逛公园，再吃顿晚饭。',
    choices: [
      { label: '留出时间一起过周末', detail: '花费 ¥160 · 伴侣亲密度 +9', cost: 160, effect: 9, text: '两人一起逛了公园，晚饭时聊了不少最近的事。' },
      { label: '各自安排周末', detail: '伴侣亲密度 −4', cost: 0, effect: -4, text: '周末各自忙碌，两人没能一起度过。' },
    ],
  },
  'couple-dispute': {
    title: '对家庭开支有分歧',
    story: '一笔计划外的开销让你们有了不同意见。伴侣想听听你打算怎么处理。',
    choices: [
      { label: '听听对方，重新商量预算', detail: '伴侣亲密度 +5', cost: 0, effect: 5, text: '两人把各自的顾虑说清楚，重新决定了预算。' },
      { label: '坚持原来的安排', detail: '伴侣亲密度 −12', cost: 0, effect: -12, text: '两人没能谈拢，预算的分歧暂时搁置了。' },
    ],
  },
  'child-invitation': {
    title: '想和你一起过周末',
    story: '想约你周末一起出门走走，顺便聊聊最近的事。',
    choices: [
      { label: '留出时间一起出门', detail: '这位子女的亲密度 +9', cost: 0, effect: 9, text: '一起出门散步，也聊到了彼此近来的生活。' },
      { label: '先忙自己的事', detail: '这位子女的亲密度 −7', cost: 0, effect: -7, text: '你把见面推到了以后，这次没能陪在身边。' },
    ],
  },
} as const;

export type RelationshipEventKind = keyof typeof relationshipEvents;
