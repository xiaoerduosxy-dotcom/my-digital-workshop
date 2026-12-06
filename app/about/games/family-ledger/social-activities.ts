import { jobs, money, type JobId } from './content';
import type { Contact } from './game';

export const activityGroups = { leisure: '休闲', work: '工作', business: '创业' } as const;
export type ActivityGroup = keyof typeof activityGroups;

export const socialActivities = {
  dinner: { group: 'leisure', title: '一起吃饭', cost: 180, effect: '心情 +7' },
  hobby: { group: 'leisure', title: '一起做兴趣活动', cost: 120, effect: '心情 +5 · 能力 +2' },
  walk: { group: 'leisure', title: '去公园走走', cost: 0, effect: '健康 +4 · 心情 +3' },
  games: { group: 'leisure', title: '参加朋友的桌游局', cost: 90, effect: '心情 +6 · 魅力 +2' },
  referral: { group: 'work', title: '看看岗位消息', cost: 0, effect: '有机会进入面试' },
  freelance: { group: 'work', title: '一起接个短期项目', cost: 0, effect: '收入 ¥1,800 · 能力 +3 · 健康 −3' },
  mentoring: { group: 'work', title: '交流工作经验', cost: 60, effect: '能力 +5' },
  market: { group: 'business', title: '一起试摆周末摊', cost: 600, effect: '尝试一笔小生意 · 收入可能波动' },
  venture: { group: 'business', title: '商量合伙创业', cost: 12000, effect: '经营 6 个月 · 每月结算 · 可能亏损' },
} as const satisfies Record<string, { group: ActivityGroup; title: string; cost: number; effect: string }>;

export type SocialActivity = keyof typeof socialActivities;
export const activityKinds = Object.keys(socialActivities) as SocialActivity[];
export type SocialInvitation = { actorId: number; contactName: string; activity: SocialActivity };

export type SocialVenture = { actorId: number; contactName: string; startAt: number; monthsLeft: number; capital: number; earned: number; average: number };

export function referredJob(contact: Contact): JobId {
  const company = (Object.keys(jobs) as JobId[]).find(id => jobs[id].company === contact.company);
  if (company) return company;
  const industry = contact.industry ?? '';
  if (/设计/u.test(industry)) return 'design';
  if (/互联网|技术|软件/u.test(industry)) return 'product';
  if (/餐饮|零售/u.test(industry)) return 'restaurant';
  if (/娱乐/u.test(industry)) return 'karaoke';
  if (/金融|咨询|营销/u.test(industry)) return 'analyst';
  return 'operations';
}

export function hobbyActivity(contact: Contact) {
  const hobby = contact.hobby || '逛展';
  return hobby === '桌游' || hobby === '纸牌游戏' ? '玩' + hobby : hobby === '摄影' ? '拍照' : hobby;
}

export function invitationText(contact: Contact, activity: SocialActivity) {
  const name = contact.name;
  const hobby = hobbyActivity(contact);
  const job = jobs[referredJob(contact)];
  const stories: Record<SocialActivity, string> = {
    dinner: name + '想找个晚上一起吃饭，聊聊彼此的近况。',
    hobby: name + '想约你一起' + hobby + '，顺便交流心得。',
    walk: name + '要去附近公园走走，问你想不想一起。',
    games: name + '攒了个周末桌游局，还缺一位一起玩。',
    referral: name + '听说' + job.company + '在招' + job.title + '，可以帮你递一份简历。',
    freelance: name + '接到一个短期委托，需要找人分担交付，完工后各自结算。',
    mentoring: name + '愿意和你聊聊' + (contact.industry ?? '自己熟悉的行业') + '的工作经验。',
    market: name + '想租个周末摊位，先看看有没有人愿意买。摊位和材料共 ' + money(socialActivities.market.cost) + '。',
    venture: name + '有一个小生意的点子，想一起出资试做半年。经营结果会影响每月分成。',
  };
  return stories[activity];
}
