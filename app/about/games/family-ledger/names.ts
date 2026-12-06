import type { Look } from './content';
import type { Contact, Game } from './game';

const surnames = '陈 林 许 李 周 顾 吴 王 宋 夏 何 叶 苏 梁 郑 韩 蒋 胡 袁 唐 方 高 沈 罗 程 徐 谢 钟 秦 温 陆 孙 赵 段 余 孟 邓 白 魏 傅 姚 蔡 江 谭 贺 杜 任 乔 薛 吕 欧阳 司徒'.split(' ');
const neutral = '安然 清越 以宁 云舟 晓禾 沐阳 可言 星野 思远 知行 若溪 沅清 之遥 景初 熙和 博文 予安 明澈 舒朗 嘉乐 宁远 春晓 予墨 清晏 宇宁 一禾 黎明 雨晴 晨曦 文心 相宜 子墨 宇澄 亦秋 嘉禾 向南 书昀'.split(' ');
const givenNames = {
  man: [...'峻熙 煦城 清岩 泽铭 梓航 佑宁 云骏 柏川 沈舟 皓辰 书扬 承宇 千寻 松柏 惟正 文柏 承泽 晨舟 弘毅 开诚 景航 宇森 博一 时越'.split(' '), ...neutral],
  woman: [...'小满 心怡 清筠 文茵 依晴 望舒 芷妍 从容 思妤 若汐 明玉 星瑶 令仪 舒窈 如棠 雅宁 柏舟 子珊 韵秋 念慈 采薇 书妍 元汐 长宜'.split(' '), ...neutral],
};
const extraFirst = Array.from('清予以安星文雨锦书云明语舒景嘉柏瑞若静时之琬听晏');
const extraLast = Array.from('行然禾筠宁朗菲棠溪越言桐秋舟澄初可夏仪和语昕悦');

export function generatedName(look: Look, used: Set<string>, random: () => number, surname?: string) {
  const pool = surname ? [surname] : surnames;
  const given = givenNames[look];
  const start = Math.floor(random() * pool.length * given.length);
  for (let index = 0; index < pool.length * given.length; index++) {
    const offset = (start + index) % (pool.length * given.length);
    const name = pool[offset % pool.length] + given[Math.floor(offset / pool.length)];
    if (!used.has(name)) return name;
  }
  for (const family of pool) {
    for (const first of extraFirst) {
      for (const last of extraLast) {
        const name = family + first + last;
        if (!used.has(name)) return name;
      }
    }
  }
  for (const family of pool) {
    for (const name of given) {
      for (const last of extraLast) {
        const longer = family + name + last;
        if (!used.has(longer)) return longer;
      }
    }
  }
  const family = pool[0];
  let longer = family + given[0];
  while (used.has(longer)) longer += '宁';
  return longer;
}

export function familyName(name: string) {
  return surnames.find(surname => surname.length > 1 && name.startsWith(surname)) ?? Array.from(name)[0] ?? '林';
}

export function cleanLegacyNames(game: Game): Game {
  const social = Object.values(game.social ?? {}).flat();
  const encounters = game.event?.kind === 'meeting' ? [game.event.person] : game.event?.kind === 'gathering' ? game.event.people : [];
  const people = [...game.people, ...social, ...(game.affairs ?? []), ...encounters];
  const used = new Set(people.map(person => person.name));
  const renamed = new Map<string, string>();
  for (const person of people) {
    const oldDefault = /·[1-9]\d*$/u.test(person.name) ||
      ('parentId' in person && person.parentId !== undefined && /^\p{Script=Han}(?:小满|乐乐|安然|小宇|可可|一诺|阳阳|星星)[1-9]\d*$/u.test(person.name));
    const manuallyNamed = person.history?.some(entry => entry.text.endsWith('改名为' + person.name + '。'));
    if (person === game.people[0] || !oldDefault || manuallyNamed || renamed.has(person.name)) continue;
    const point = Array.from(person.name).reduce((seed, char) => (Math.imul(seed, 31) + (char.codePointAt(0) ?? 0)) >>> 0, 1) / 4294967296;
    const name = generatedName(person.look, used, () => point, 'parentId' in person ? familyName(person.name) : undefined);
    renamed.set(person.name, name);
    used.add(name);
  }
  if (!renamed.size) return game;
  const replace = (name: string) => renamed.get(name) ?? name;
  const rewrite = (text: string) => [...renamed.keys()].sort((a, b) => b.length - a.length)
    .reduce((result, name) => result.replaceAll(name, replace(name)), text);
  const character = <T extends { name: string; history?: Game['log'] }>(person: T): T => ({
    ...person, name: replace(person.name), history: person.history?.map(entry => ({ ...entry, text: rewrite(entry.text) })),
  });
  const contacts = (list: Contact[]) => list.map(character);
  const reference = <T extends { contactName: string }>(entry: T): T => ({ ...entry, contactName: replace(entry.contactName) });
  const event = game.event;
  const updated = event?.kind === 'meeting' ? { ...event, person: character(event.person) } :
    event?.kind === 'gathering' ? { ...event, people: contacts(event.people) } :
    event && 'contactName' in event && event.contactName ? { ...event, contactName: replace(event.contactName) } : event;
  return {
    ...game,
    people: game.people.map(character),
    social: game.social && Object.fromEntries(Object.entries(game.social).map(([id, list]) => [id, contacts(list)])),
    socialResponses: game.socialResponses && Object.fromEntries(Object.entries(game.socialResponses).map(([key, month]) => {
      try {
        const [id, name, activity] = JSON.parse(key) as [number, string, string];
        return [JSON.stringify([id, replace(name), activity]), month];
      } catch {
        return [key, month];
      }
    })),
    affairs: game.affairs && contacts(game.affairs),
    moneyFollowups: game.moneyFollowups?.map(reference),
    ventures: game.ventures?.map(reference),
    gifts: game.gifts?.map(reference),
    event: updated,
    log: game.log.map(entry => ({ ...entry, text: rewrite(entry.text) })),
  };
}
