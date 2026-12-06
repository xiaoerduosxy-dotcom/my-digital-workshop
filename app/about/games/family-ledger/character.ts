export const traits = {
  mood: '心情',
  health: '健康',
  skill: '专业能力',
  charm: '魅力',
  communication: '沟通表达',
  initiative: '主动性',
};

export type Traits = Record<keyof typeof traits, number>;
export type Experience = { year: number; month: number; text: string };

export type Character = {
  name: string;
  stats?: Partial<Traits>;
  edu?: string;
  industry?: string;
  history?: Experience[];
};

export function characterStats(character: Character): Traits {
  const seed = Array.from(character.name)
    .reduce((sum, character, index) => sum + (character.codePointAt(0) ?? 0) * (index + 1), 0);
  return {
    mood: 64 + seed % 17,
    health: 79 + seed % 13,
    skill: 57 + seed % 26,
    charm: 60 + seed % 23,
    communication: 54 + seed % 27,
    initiative: 55 + seed % 23,
    ...character.stats,
  };
}

export function personality(character: Character) {
  const { mood, communication, initiative } = characterStats(character);
  if (communication < 42 || (mood < 32 && communication < 65)) return '谨慎内敛';
  if (communication >= 74 && initiative >= 70) return '开朗主动';
  if (initiative >= 73) return '独立果断';
  if (initiative < 44) return '习惯观望';
  return '温和平稳';
}

export function withStats<T extends Character>(character: T, change: Partial<Traits>): T {
  const stats = { ...characterStats(character) };
  for (const key of Object.keys(change) as (keyof Traits)[]) {
    stats[key] = Math.max(0, Math.min(100, stats[key] + (change[key] ?? 0)));
  }
  return { ...character, stats };
}

export function remember<T extends Character>(character: T, entry: Experience): T {
  return { ...character, history: [entry, ...(character.history ?? [])].slice(0, 30) };
}

export function educationAtAge(age: number) {
  if (age < 3) return '学龄前';
  if (age < 6) return '幼儿园阶段';
  if (age < 12) return '小学阶段';
  if (age < 15) return '初中阶段';
  if (age < 18) return '高中阶段';
  if (age < 22) return '大学阶段';
  return '本科';
}
