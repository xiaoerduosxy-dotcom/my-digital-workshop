import { careerFields, credentials, jobIds, jobs, startYear, type JobId, type Vacancy } from './content';
import { characterStats, traits } from './character';
import { careerStudy, talentForField } from './education';
import type { Game, Person } from './game';
import { retirementAge } from './retirement';

const businessConditions = {
  growing: { label: '业务扩张', multiplier: .35, reason: '总部整合了少数职责重复的岗位。' },
  steady: { label: '经营平稳', multiplier: .65, reason: '经营总体平稳，这次调整涉及少数重复岗位。' },
  pressured: { label: '经营承压', multiplier: 1.6, reason: '近期营收下滑，公司开始削减用人预算。' },
  shrinking: { label: '业务收缩', multiplier: 3.2, reason: '业务收缩，部分项目被停掉，相应的岗位也被取消了。' },
} as const;

// Monthly rates for the fictional economy, tuned to keep layoffs occasional in play.
const industries: Record<string, { baseline: number; employer: string }> = {
  公共服务: { baseline: .00035, employer: '云川市公共服务岗' },
  教育: { baseline: .0007, employer: '云川实验小学' },
  体育教育: { baseline: .001, employer: '开元运动中心' },
  体育健康: { baseline: .0009, employer: '开元运动中心' },
  社区服务: { baseline: .001, employer: '近邻生活' },
  金融服务: { baseline: .0009, employer: '沅江金融' },
  餐饮服务: { baseline: .0014, employer: '花桥餐厅' },
  零售服务: { baseline: .0014, employer: '云川百货' },
  休闲娱乐: { baseline: .0028, employer: '回声 KTV' },
  互联网: { baseline: .002, employer: '云川科技' },
  软件开发: { baseline: .002, employer: '云川科技' },
  信息技术: { baseline: .002, employer: '云川科技' },
  建筑设计: { baseline: .0024, employer: '栖岸建筑事务所' },
  室内设计: { baseline: .0022, employer: '栖岸空间设计' },
  设计: { baseline: .0022, employer: '方格设计' },
  创意设计: { baseline: .0022, employer: '方格设计' },
  品牌营销: { baseline: .0023, employer: '远帆品牌' },
  企业服务: { baseline: .0018, employer: '景行企业服务' },
  国际业务: { baseline: .0018, employer: '开源商贸' },
  咨询: { baseline: .0023, employer: '澄海咨询' },
};

const companyExposure: Record<string, number> = {
  近邻生活: .7,
  景行企业服务: .8,
  方格设计: 1.15,
  云川科技: 1.2,
  澄海咨询: .85,
  花桥餐厅: .75,
  阑珊酒吧: 1.2,
  '回声 KTV': .95,
  霓光夜总会: 1.25,
  云川实验小学: .55,
};

type Economy = Pick<Game, 'year' | 'month' | 'people' | 'employmentSeed'>;

const management = ['主管', '经理', '总监', '总经理'];
const professional = ['资深专员', '项目主管', '部门负责人', '业务总监'];
const service = ['领班', '副店长', '店长', '区域经理'];
export const civilService = {
  agency: '云川市公共服务岗',
  ranks: ['科员', '副科长', '科长', '副处长', '处长'],
  salaries: [10500, 12300, 14600, 17400, 20700],
};

export function isCivilServant(person: Pick<Person, 'company' | 'job'>) {
  return person.company === civilService.agency || /公务员/u.test(person.job ?? '');
}

export function jobMatch(person: Person, id: JobId, age: number) {
  const job: Vacancy = jobs[id];
  const { level, field, points } = careerStudy(person);
  const training = talentForField(points, job.field);
  const relatedMajor = field === job.field;
  const experience = person.wage > 0 && person.industry === job.industry;
  const stat = characterStats(person)[job.focus];
  const aptitude = stat + training * .18 + (relatedMajor ? 6 : 0) + (experience ? 4 : 0);
  const eligible = (age >= 18 || (age >= 16 && !!job.youth)) && level >= job.degree && aptitude >= (job.minimum ?? 0);
  const surplus = aptitude - job.target;
  const degreeFit = level - job.degree;
  const chance = Math.min(88, Math.max(12, Math.round(56 + surplus * .90 + degreeFit * 3 + (relatedMajor ? 6 : 0))));
  const highlights = [relatedMajor ? '专业对口' : '', training > 0 ? careerFields[job.field] + '特长' : '',
    experience ? '同行业经验' : ''].filter(Boolean);
  return {
    eligible, chance, highlights,
    requirement: (job.degree ? credentials[job.degree] + '及以上' : '学历不限') + ' · 看重' + traits[job.focus],
    weight: 1 + Math.max(0, (surplus + 12) / 10) + job.degree * 1.7 + (relatedMajor ? 7 : 0) + training / 18 + (experience ? 1 : 0),
    payFactor: Math.max(-.19, Math.min(.23, surplus * .006 + level * .018)),
  };
}

export function matchingJobs(person: Person, age: number) {
  return jobIds.map(id => ({ id, ...jobMatch(person, id, age) })).filter(job => job.eligible)
    .sort((first, second) => second.weight - first.weight);
}

export function pickJob(person: Person, age: number, random: () => number): JobId {
  const choices = matchingJobs(person, age);
  let draw = random() * choices.reduce((sum, job) => sum + job.weight, 0);
  for (const job of choices) {
    draw -= job.weight;
    if (draw < 0) return job.id;
  }
  return choices.at(-1)?.id ?? 'care';
}

export function promotionFor(person: Person, age: number, month: number, random: () => number) {
  if (!isPayrollJob(person, age)) return;
  const rank = (person.jobRank ?? 0) + 1;
  const tenure = month - (person.lastPromotion ?? person.jobSince ?? (startYear * 12 + 1));
  const stats = characterStats(person);
  const civil = isCivilServant(person);
  const ability = civil ? stats.skill * .45 + stats.communication * .35 + stats.initiative * .20
    : stats.skill * .6 + stats.communication * .25 + stats.initiative * .15;
  const threshold = 56 + rank * 5;
  if (rank > 4 || tenure < (civil ? 12 + rank * 6 : 8 + rank * 4) || ability < threshold) return;
  if (random() >= Math.min(.16, .03 + (ability - threshold) * .004 + tenure * .0015)) return;
  if (civil) return { rank, title: civilService.ranks[rank], salary: Math.max(civilService.salaries[rank], Math.round(person.wage / 12) + 600) };
  const titles = /餐饮|零售|娱乐/u.test(person.industry ?? '') ? service :
    /技术|设计|教育|体育|建筑|软件/u.test(person.industry ?? '') ? professional : management;
  const salary = Math.round(person.wage / 12 * (1.10 + rank * .045 + (ability - threshold) * .002) / 100) * 100;
  return { rank, title: titles[rank - 1], salary };
}

function hash(text: string, seed = 0) {
  let value = 2166136261 ^ seed;
  for (let index = 0; index < text.length; index++) value = Math.imul(value ^ text.charCodeAt(index), 16777619);
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
  return (value ^ (value >>> 16)) >>> 0;
}

export function isPayrollJob(person: Person, age: number) {
  return !person.death && age >= 18 && (age < retirementAge(person) || person.workingAfterRetirement === true) &&
    person.wage > 0 && person.job !== '自由职业者' && !person.job?.startsWith('兼职');
}

export function employmentOutlook(game: Economy, job: { industry?: string; company?: string }) {
  const industry = industries[job.industry ?? ''];
  const company = job.company ?? industry?.employer ?? '本地企业';
  const exposure = companyExposure[company] ?? 1;
  const founder = game.people[0];
  const seed = game.employmentSeed ?? hash(founder.name + '/' + founder.birthYear);
  const month = game.year * 12 + game.month;
  const offset = hash(company, seed) % 8;
  // Stagger reviews so coworkers share a stable outlook and companies can change at different times.
  const period = Math.floor((month + offset) / 8);
  const draw = hash(company + '/' + period, seed) / 4294967296;
  const protectedBudget = company === '云川市公共服务岗' || (company === '景行企业服务' && month < startYear * 12 + 9);
  let condition: (typeof businessConditions)[keyof typeof businessConditions] = businessConditions.steady;
  if (!protectedBudget) {
    if (draw >= 1 - .075 * exposure) condition = businessConditions.shrinking;
    else if (draw >= 1 - .255 * exposure) condition = businessConditions.pressured;
    else if (draw < .16) condition = businessConditions.growing;
  }
  const monthlyChance = (industry?.baseline ?? .0016) * condition.multiplier * exposure;
  const risk = monthlyChance < .0025 ? '较低' : monthlyChance < .005 ? '中等' : '偏高';
  return { company, condition, monthlyChance, risk };
}

export function workplaceOutlook(game: Economy, person: Person, age: number) {
  if (!isPayrollJob(person, age) || isCivilServant(person)) return null;
  const company = person.company ?? (person.job?.includes(' · ') ? person.job.split(' · ')[0] : undefined);
  return employmentOutlook(game, { industry: person.industry ?? (person.job === '公司职员' ? '企业服务' : undefined), company });
}
