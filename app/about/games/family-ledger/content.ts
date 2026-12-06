import type { Traits } from './character';

export const city = '云川市';
export const cityCover = '/games/family-ledger/modern-city.webp';
export const startYear = 2026;
export const monthMs = 3000;

export type Look = 'man' | 'woman';
export type Portrait = Look | 'man-alt' | 'woman-alt' | 'boy' | 'girl' | 'nightclub-man' | 'nightclub-woman';

export const origins = {
  graduate: { name: '应届毕业生', note: '刚搬来这座城市，靠兼职过渡，正在找第一份正式工作。', savings: 28000, wage: 36000, jobTitle: '兼职 · 正在求职', industry: '零售服务', mark: '学' },
  employee: { name: '公司职员', note: '已经在一家本地公司入职，收入稳定。', savings: 38000, wage: 108000, jobTitle: '公司职员', industry: '企业服务', mark: '职' },
  freelance: { name: '自由职业者', note: '手里有几个长期客户，也可以试试去公司上班。', savings: 62000, wage: 102000, jobTitle: '自由职业者', industry: '创意服务', mark: '自' },
};

export type Origin = keyof typeof origins;

export const careerFields = {
  service: '生活服务', community: '社区服务', business: '运营管理', design: '设计',
  technology: '技术', finance: '金融与分析', sports: '运动健康', languages: '外语与国际业务',
} as const;

export type CareerField = keyof typeof careerFields;
export const credentials = ['基础教育', '高中或中职', '专科', '本科', '研究生'] as const;

export type Vacancy = {
  company: string; title: string; salary: number; industry: string; field: CareerField;
  degree: 0 | 1 | 2 | 3 | 4; focus: keyof Omit<Traits, 'mood'>;
  target: number; minimum?: number; youth?: boolean;
};

export const jobs = {
  operations: { company: '近邻生活', title: '社区运营专员', salary: 9000, industry: '社区服务',
    field: 'community', degree: 1, focus: 'communication', target: 65 },
  design: { company: '方格设计', title: '项目助理', salary: 10800, industry: '设计',
    field: 'design', degree: 0, focus: 'skill', target: 69, minimum: 57, youth: true },
  product: { company: '云川科技', title: '产品运营', salary: 15800, industry: '互联网',
    field: 'business', degree: 2, focus: 'initiative', target: 73, minimum: 60 },
  analyst: { company: '澄海咨询', title: '业务分析师', salary: 18700, industry: '咨询',
    field: 'finance', degree: 3, focus: 'skill', target: 78, minimum: 69 },
  restaurant: { company: '花桥餐厅', title: '餐厅领班', salary: 7900, industry: '餐饮服务',
    field: 'service', degree: 0, focus: 'initiative', target: 64 },
  karaoke: { company: '回声 KTV', title: '包厢服务员', salary: 7000, industry: '休闲娱乐',
    field: 'service', degree: 0, focus: 'communication', target: 60 },
  bar: { company: '阑珊酒吧', title: '调酒师', salary: 9600, industry: '餐饮服务',
    field: 'service', degree: 0, focus: 'skill', target: 70 },
  nightclub: { company: '霓光夜总会', title: '现场活动助理', salary: 10500, industry: '休闲娱乐',
    field: 'service', degree: 0, focus: 'communication', target: 74 },
  finance: { company: '临江资本', title: '投资分析专员', salary: 21600, industry: '金融服务',
    field: 'finance', degree: 3, focus: 'skill', target: 80, minimum: 72 },
  engineer: { company: '岩杉软件', title: '软件工程师', salary: 23600, industry: '软件开发',
    field: 'technology', degree: 3, focus: 'skill', target: 82, minimum: 74 },
  care: { company: '禾声社区服务站', title: '服务助理', salary: 6500, industry: '社区服务',
    field: 'community', degree: 0, focus: 'communication', target: 58, youth: true },
  support: { company: '青禾智联', title: '技术支持专员', salary: 11200, industry: '信息技术',
    field: 'technology', degree: 2, focus: 'skill', target: 68, minimum: 58 },
  sports: { company: '开元运动中心', title: '体能助教', salary: 8200, industry: '体育教育',
    field: 'sports', degree: 0, focus: 'health', target: 89, minimum: 73, youth: true },
  trade: { company: '开源商贸', title: '国际业务专员', salary: 13900, industry: '国际业务',
    field: 'languages', degree: 2, focus: 'communication', target: 79, minimum: 66 },
  research: { company: '云川应用研究院', title: '研发工程师', salary: 28200, industry: '信息技术',
    field: 'technology', degree: 4, focus: 'skill', target: 88, minimum: 80 },
} satisfies Record<string, Vacancy>;

export type JobId = keyof typeof jobs;
export const jobIds = Object.keys(jobs) as JobId[];

type FamilyEffect = { partner?: number; children?: number };

type WorkChallenge = {
  title: string; story: string;
  choices: { label: string; detail: string; pay: number; stats: Partial<Traits>; relations?: FamilyEffect }[];
};

export const workChallenges: WorkChallenge[] = [
  {
    title: '项目临时提前',
    story: '客户把交付提前了两天，还要求保留原来约定的功能。',
    choices: [
      { label: '加班赶交付', detail: '项目奖 ¥800 · 健康 −4 · 家人亲密度降低', pay: 800, stats: { health: -4, mood: -3 },
        relations: { partner: -5, children: -8 } },
      { label: '和团队重排优先级', detail: '能力 +3 · 心情 −2', pay: 0, stats: { skill: 3, mood: -2 } },
    ],
  },
  {
    title: '绩效沟通遇到难题',
    story: '主管对这一季度的表现有不同看法，希望约时间当面聊聊。',
    choices: [
      { label: '准备成果清单再谈', detail: '能力 +2 · 魅力 +2', pay: 0, stats: { skill: 2, charm: 2 } },
      { label: '先听反馈，给自己缓一缓', detail: '心情 −3', pay: 0, stats: { mood: -3 } },
    ],
  },
];

export const civilWorkChallenges: WorkChallenge[] = [
  {
    title: '服务窗口排起了长队',
    story: '有几个窗口临时停办，有居民急着递交材料，也有人没弄清办理流程。',
    choices: [
      { label: '分流业务，并现场讲明流程', detail: '沟通表达 +4 · 主动性 +2 · 心情 −2',
        pay: 0, stats: { communication: 4, initiative: 2, mood: -2 } },
      { label: '协调其他窗口支援', detail: '主动性 +4 · 专业能力 +2',
        pay: 0, stats: { initiative: 4, skill: 2 } },
    ],
  },
  {
    title: '走访时听到不同意见',
    story: '同一条街上的居民对无障碍设施的改造方案有不同意见，需要把各方需求带回去讨论。',
    choices: [
      { label: '分开走访，把意见逐条整理', detail: '沟通表达 +3 · 专业能力 +3 · 健康 −2',
        pay: 0, stats: { communication: 3, skill: 3, health: -2 } },
      { label: '组织现场议事会', detail: '沟通表达 +5 · 主动性 +2',
        pay: 0, stats: { communication: 5, initiative: 2 } },
    ],
  },
  {
    title: '材料审核遇到信息不一致',
    story: '几份报表的数据口径不统一，相关单位要在汇总之前重新核对。',
    choices: [
      { label: '逐项复核并反馈更正', detail: '专业能力 +5 · 心情 −2',
        pay: 0, stats: { skill: 5, mood: -2 } },
      { label: '召集经办人员统一口径', detail: '主动性 +4 · 沟通表达 +3',
        pay: 0, stats: { initiative: 4, communication: 3 } },
    ],
  },
];

export const contacts = [
  { name: '许晴川', look: 'woman', portrait: 'woman-alt', job: '室内设计师', hobby: '逛展', wage: 96000, industry: '室内设计', edu: '本科 · 环境设计' },
  { name: '顾南乔', look: 'woman', portrait: 'woman', job: '互联网运营', hobby: '徒步', wage: 108000, industry: '互联网', edu: '本科 · 传播学' },
  { name: '唐知微', look: 'woman', portrait: 'woman-alt', job: '小学老师', hobby: '摄影', wage: 84000, industry: '教育', edu: '本科 · 小学教育' },
  { name: '沈嘉言', look: 'man', portrait: 'man-alt', job: '软件工程师', hobby: '逛书店', wage: 120000, industry: '软件开发', edu: '本科 · 计算机科学' },
  { name: '周亦辰', look: 'man', portrait: 'man', job: '品牌策划', hobby: '打羽毛球', wage: 96000, industry: '品牌营销', edu: '本科 · 广告学' },
  { name: '陆明川', look: 'man', portrait: 'man-alt', job: '建筑设计师', hobby: '看电影', wage: 108000, industry: '建筑设计', edu: '本科 · 建筑学' },
] as const;

export const meetingPlaces = ['朋友的生日聚会', '楼下咖啡馆', '朋友约的桌游局', '周末市集'];

export const properties = [
  { id: 'flat', name: '地铁两居室', category: 'home', mark: '居', price: 145000, capacity: 4, rent: 0, note: '离地铁站五分钟，多一间儿童房。' },
  { id: 'courtyard', name: '公园旁叠墅', category: 'home', mark: '院', price: 465000, capacity: 8, rent: 0, note: '上下两层，适合三代人一起住。' },
  { id: 'manor', name: '湖景联排住宅', category: 'home', mark: '宅', price: 980000, capacity: 20, rent: 0, note: '带花园和多间卧室的联排住宅。' },
  { id: 'stall', name: '社区停车位', category: 'shop', mark: '泊', price: 24000, capacity: 0, rent: 4200, note: '出租给小区里的通勤住户。' },
  { id: 'tea', name: '街角咖啡铺', category: 'shop', mark: '咖', price: 98000, capacity: 0, rent: 15600, note: '临街小铺，工作日早上格外热闹。' },
  { id: 'bookshop', name: '写字楼公寓', category: 'shop', mark: '公', price: 210000, capacity: 0, rent: 26400, note: '租给在附近上班的人。' },
  { id: 'inn', name: '社区临街商铺', category: 'shop', mark: '铺', price: 450000, capacity: 0, rent: 48000, note: '整租给社区便利店。' },
  { id: 'studio', name: '河畔小公寓', category: 'home', mark: '居', price: 84000, capacity: 2, rent: 0, note: '临河的一居室，步行可到餐饮娱乐街。' },
  { id: 'garden', name: '花园四居室', category: 'home', mark: '院', price: 285000, capacity: 6, rent: 0, note: '有院子的四居室，方便照顾孩子。' },
  { id: 'villa', name: '半山独栋别墅', category: 'home', mark: '宅', price: 720000, capacity: 12, rent: 0, note: '设有独立客房的半山住宅。' },
  { id: 'residences', name: '云川家族公寓', category: 'home', mark: '居', price: 1680000, capacity: 30, rent: 0, note: '多套同层公寓，适合人口较多的家族。' },
  { id: 'laneway', name: '烟雨巷一居室', category: 'home', mark: '居', price: 72000, capacity: 2, rent: 0, note: '老街改造后的一居室，楼下有菜市场。' },
  { id: 'eastflat', name: '东站新居', category: 'home', mark: '居', price: 118000, capacity: 3, rent: 0, note: '通勤方便，小书房也能布置成卧室。' },
  { id: 'schoolflat', name: '校园路三居室', category: 'home', mark: '居', price: 198000, capacity: 5, rent: 0, note: '街口有学校和运动场，楼下有小院。' },
  { id: 'townhouse', name: '青石巷联排', category: 'home', mark: '院', price: 368000, capacity: 8, rent: 0, note: '中间是天井，前后两户可以分开生活。' },
  { id: 'duplex', name: '滨水双层住宅', category: 'home', mark: '院', price: 528000, capacity: 10, rent: 0, note: '每层都有厨房，几代人住在一起也能保留各自的空间。' },
  { id: 'orchard', name: '白鹭湾双拼别墅', category: 'home', mark: '宅', price: 848000, capacity: 14, rent: 0, note: '两座相连的别墅共用一片花园。' },
  { id: 'terrace', name: '云岭台地别墅', category: 'home', mark: '宅', price: 920000, capacity: 16, rent: 0, note: '坡地上的三层住宅，配有独立的长辈套房。' },
  { id: 'riverapartments', name: '临江整层公寓', category: 'home', mark: '居', price: 1980000, capacity: 36, rent: 0, note: '多套公寓连在同一层，方便照看长辈和孩子。' },
  { id: 'lanternhouse', name: '栖霞家族公馆', category: 'home', mark: '宅', price: 2640000, capacity: 48, rent: 0, note: '主楼和两栋副楼围着一座共用中庭。' },
  { id: 'pinecourt', name: '松园公寓群', category: 'home', mark: '院', price: 3300000, capacity: 64, rent: 0, note: '几栋带电梯的公寓楼分布在松树林边。' },
  { id: 'lakecommunity', name: '星湾家族社区', category: 'home', mark: '居', price: 4600000, capacity: 96, rent: 0, note: '有多栋住宅和公共活动室，适合好几个家庭一起住。' },
] as const;

export type PropertyId = (typeof properties)[number]['id'];
export type Property = (typeof properties)[number];
export type Residence = Extract<Property, { category: 'home' }>;
export type ResidenceId = Residence['id'];

export const venues = {
  restaurant: { name: jobs.restaurant.company, activity: '聚餐', cost: 180, shift: 340, mood: 6 },
  karaoke: { name: jobs.karaoke.company, activity: '订包厢唱歌', cost: 320, shift: 380, mood: 9 },
  bar: { name: jobs.bar.company, activity: '听现场音乐', cost: 260, shift: 450, mood: 8 },
  nightclub: { name: jobs.nightclub.company, activity: '入场看演出', cost: 580, shift: 620, mood: 12 },
} as const;
export type VenueId = keyof typeof venues;

export const nightclubHostCost = 1280;
export const nightclubProjects = {
  visit: { title: '入场看演出', image: 'stage', note: '现场乐队', price: -venues.nightclub.cost },
  shift: { title: '打零工', image: 'shift', note: '吧台与现场服务', price: venues.nightclub.shift },
  interview: { title: '应聘店内岗位', image: 'interview', note: jobs.nightclub.title, price: 0 },
  'host-man': { title: '点男模', image: 'host-man', note: '包厢聊天与桌游', price: -nightclubHostCost },
  'host-woman': { title: '点女模', image: 'host-woman', note: '包厢聊天与桌游', price: -nightclubHostCost },
} as const;

export type NightclubScene = keyof typeof nightclubProjects;

export const enterpriseLevels = [
  { name: '家族企业', capital: 300000, threshold: 1000000, profit: 11500 },
  { name: '家族集团', capital: 1200000, threshold: 4000000, profit: 46000 },
] as const;

const currencyNumber = new Intl.NumberFormat('zh-CN');

export function money(value: number, signed = false) {
  const sign = value < 0 ? '−' : signed && value > 0 ? '+' : '';
  return sign + '¥' + currencyNumber.format(Math.abs(value));
}

export function propertyMonthlyRent(property: Property) {
  return Math.round(property.rent / 12);
}

type LifeChoice = { label: string; cost: number; warmth: number; text: string; stats?: Partial<Traits>; relations?: FamilyEffect; gathering?: boolean };

export const lifeEvents: { title: string; story: string; choices: LifeChoice[]; privateWork?: boolean }[] = [
  { title: '周五的聚会', story: '朋友在群里约大家去吃饭，饭后可能还会去唱歌。', choices: [
    { label: '去热闹一下', cost: 240, warmth: 7, stats: { charm: 2 }, gathering: true, text: '和朋友一起聚了餐，有几位新面孔也来了。' },
    { label: '今晚在家休息', cost: 0, warmth: 2, stats: { health: 3 }, text: '推掉了聚会，给自己留了个安静的晚上。' },
  ] },
  { title: '社区二手市集', story: '小区周末组织跳蚤市集，家里正好还有一台闲置咖啡机。', choices: [
    { label: '摆摊卖掉咖啡机', cost: -600, warmth: 1, text: '闲置咖啡机卖了 ¥600，还认识了一位邻居。' },
    { label: '把机器送给朋友', cost: 0, warmth: 6, text: '刚搬家的朋友收到咖啡机，送来一杯自己做的拿铁。' },
  ] },
  { title: '周末短途旅行', story: '天气预报说周末晴朗。高铁一小时就能去海边。', choices: [
    { label: '和家人去海边', cost: 950, warmth: 10, stats: { health: 2 }, relations: { partner: 7, children: 9 }, text: '一家人在海边散了步，还一起挑了纪念品。' },
    { label: '带家人去附近的公园', cost: 0, warmth: 3, stats: { health: 1 }, relations: { partner: 3, children: 5 }, text: '陪家人在公园走了一圈，在回家路上买了水果。' },
  ] },
  { title: '兼职项目邀约', story: '熟人有个短期项目，希望借你的周末来赶一下进度。', privateWork: true, choices: [
    { label: '接下这单工作', cost: -3800, warmth: -5, stats: { skill: 3, health: -2 }, relations: { partner: -6, children: -9 },
      text: '项目顺利交付，收到 ¥3,800，也花掉了两个陪家人的周末。' },
    { label: '留出时间陪家人', cost: 0, warmth: 6, relations: { partner: 5, children: 7 }, text: '拒绝了兼职，把周末留给了家人。' },
  ] },
  { title: '空调坏了', story: '暑热刚开始，屋里那台旧空调突然停了。师傅说今天还有一个上门名额。', choices: [
    { label: '约师傅上门', cost: 680, warmth: 5, text: '空调修好了，房间终于凉快下来。' },
    { label: '先用电扇过几天', cost: 0, warmth: -2, text: '把电扇搬到了客厅，大家挤在一起乘凉。' },
  ] },
];
