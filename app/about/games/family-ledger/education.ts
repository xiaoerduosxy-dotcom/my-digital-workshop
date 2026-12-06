import { characterStats, traits, withStats, type Traits } from './character';
import { money, type CareerField } from './content';
import type { Person } from './game';

const schools = {
  kindergarten: { name: '幼儿园', fees: [360, 1150, 2400] },
  primary: { name: '小学', fees: [180, 1600, 3200] },
  junior: { name: '初中', fees: [240, 2100, 4000] },
  senior: { name: '高中', fees: [420, 2850, 5200] },
} as const;

type School = keyof typeof schools;
type Tier = 0 | 1 | 2;

const tiers = ['公立', '私立', '贵族'] as const;
const paths = {
  vocational: { name: '高职专科', fee: 720, years: 3, salary: 4500 },
  undergraduate: { name: '普通本科', fee: 950, years: 4, salary: 6800 },
  selective: { name: '重点本科', fee: 1250, years: 4, salary: 8750 },
  overseas: { name: '海外本科', fee: 6500, years: 4, salary: 10200 },
} as const;

type Path = keyof typeof paths;

const talents = [
  { name: '编程与科技', fee: 1200, profession: '技术支持专员', industry: '信息技术', field: 'technology', growth: { skill: 5, initiative: 1 } },
  { name: '绘画与设计', fee: 980, profession: '视觉设计助理', industry: '创意设计', field: 'design', growth: { skill: 3, charm: 3 } },
  { name: '运动与体能', fee: 1050, profession: '体能助教', industry: '体育教育', field: 'sports', growth: { health: 5, initiative: 2 } },
  { name: '金融与投资', fee: 1380, profession: '金融业务助理', industry: '金融服务', field: 'finance', growth: { skill: 4, initiative: 2 } },
  { name: '马术', fee: 2600, profession: '马术教练助理', industry: '体育教育', field: 'sports', growth: { initiative: 5, health: 3 } },
  { name: '英语', fee: 1150, profession: '跨境业务助理', industry: '国际业务', field: 'languages', growth: { communication: 5, skill: 1 } },
  { name: '日语', fee: 1180, profession: '日语项目助理', industry: '国际业务', field: 'languages', growth: { communication: 4, initiative: 2 } },
  { name: '法语', fee: 1280, profession: '双语项目助理', industry: '国际业务', field: 'languages', growth: { communication: 4, charm: 2 } },
] satisfies { name: string; fee: number; profession: string; industry: string; field: CareerField; growth: Partial<Traits> }[];

const majors = [
  { name: '计算机科学', talents: [0], profession: '软件工程师', junior: '技术支持专员', field: 'technology', industry: '信息技术', salary: 13400 },
  { name: '艺术与视觉设计', talents: [1], profession: '视觉设计师', junior: '视觉设计助理', field: 'design', industry: '创意设计', salary: 9200 },
  { name: '金融学', talents: [3], profession: '金融分析助理', junior: '金融业务助理', field: 'finance', industry: '金融服务', salary: 12300 },
  { name: '运动健康', talents: [2, 4], profession: '运动健康指导员', junior: '体能助教', field: 'sports', industry: '体育健康', salary: 8100 },
  { name: '外国语言与国际商务', talents: [5, 6, 7], profession: '国际业务专员', junior: '跨境业务助理', field: 'languages', industry: '国际业务', salary: 10300 },
  { name: '工商管理', talents: [3, 5], profession: '项目运营专员', junior: '运营助理', field: 'business', industry: '企业服务', salary: 9600 },
] satisfies { name: string; talents: number[]; profession: string; junior: string; field: CareerField; industry: string; salary: number }[];

export const professionalTraining = {
  graduate: { title: '考研', fee: 2400 },
  civil: { title: '考公', fee: 680 },
  skills: { title: '职业能力培训', fee: 980 },
} as const;
export type TrainingKind = keyof typeof professionalTraining;

const examDays = [
  { story: '考场冷气有点低，有一科开场时没能很快进入状态。', score: -22 },
  { story: '题型和最近几次模考接近，考试过程比较平稳。', score: 0 },
  { story: '最后一门碰到了平时练过的题型，答题节奏比预想顺畅。', score: 22 },
] as const;

const studyClubs = [
  { label: '报三个月补习班', cost: 720, months: 3, boost: 5 },
  { label: '报六个月强化班', cost: 1560, months: 6, boost: 9 },
] as const;

export type Education = {
  grade: number;
  average: number;
  lastChange: number;
  school?: { stage: School; tier: Tier };
  support?: { months: number; boost: number };
  nextSupportAt?: number;
  talentOfferedAt?: number;
  talent?: { index: number; points: number };
  talents?: Record<number, number>;
  exam?: { score?: number; path: Path; day?: number; finishAt: number; major?: number };
  graduated?: boolean;
  highSchool?: { score: number; route: 'senior' | 'vocational' | 'work' };
  leftSchool?: boolean;
};

export type EducationEvent =
  | { kind: 'school-enrollment'; studentId: number; stage: School }
  | { kind: 'study-support' | 'talent-club' | 'exam-result' | 'major-selection' | 'discipline'; studentId: number }
  | { kind: 'entrance-exam'; studentId: number; day: number }
  | { kind: 'high-school-exam'; studentId: number; score: number }
  | { kind: 'leave-school'; studentId: number }
  | { kind: 'education-hardship'; studentId: number; forced?: boolean };

export type EducationChoice = { label: string; cost: number; detail?: string };

export function newEducation(): Education {
  return { grade: 70, average: 70, lastChange: 0 };
}

function talentPoints(edu: Education): Record<number, number> {
  return edu.talents ?? (edu.talent ? { [edu.talent.index]: edu.talent.points } : {});
}

export function careerStudy(person: Person) {
  const education = person.education;
  const points = education ? talentPoints(education) : {};
  const major = education?.graduated && education.exam?.major !== undefined ? majors[education.exam.major] : undefined;
  const degree = person.edu ?? (education?.graduated && education.exam ? paths[education.exam.path].name : '');
  const level = /硕士|博士|研究生/u.test(degree) ? 4 : /本科|学士|^大学(?:毕业)?$/u.test(degree) ? 3 :
    /专科|高职/u.test(degree) ? 2 : /^(?:高中|中专|职高)(?:毕业)?$|职业中学|技校/u.test(degree) ? 1 : 0;
  const storedMajor = degree.split('·')[1] ?? '';
  const field = major?.field ?? (/软件|计算机/u.test(storedMajor) ? 'technology' : /设计|艺术/u.test(storedMajor) ? 'design' :
    /金融|会计/u.test(storedMajor) ? 'finance' : /外语|商务|翻译/u.test(storedMajor) ? 'languages' :
      /运动|体育/u.test(storedMajor) ? 'sports' : /管理|传播|广告/u.test(storedMajor) ? 'business' : undefined);
  return { level, field, points };
}

export function talentForField(points: Record<number, number>, field: CareerField) {
  return talents.reduce((best, talent, index) => talent.field === field ? Math.max(best, points[index] ?? 0) : best, 0);
}

export type TalentCourse = EducationChoice & { id: number };

function talentCourses(edu: Education): TalentCourse[] {
  const points = talentPoints(edu);
  return talents.map((talent, id) => ({ id, label: talent.name, cost: talent.fee,
    detail: '熟练度 ' + (points[id] ?? 0) + '/100 · ' +
      Object.entries(talent.growth).map(([key, value]) => traits[key as keyof Traits] + ' +' + value).join(' · ') }));
}

export function enrollTalents(person: Person, selection: readonly number[]) {
  const ids = [...new Set(selection)];
  if (ids.some(id => !Number.isInteger(id) || !talents[id])) return null;
  if (!ids.length) return { person, cost: 0, note: person.name + '这次暂不报名特长班。' };
  const edu = person.education ?? newEducation();
  const learned = { ...talentPoints(edu) };
  let trained = person;
  let cost = 0;
  for (const id of ids) {
    const talent = talents[id];
    learned[id] = learned[id] ? Math.min(100, learned[id] + 16) : 20;
    trained = withStats(trained, talent.growth);
    cost += talent.fee;
  }
  return { person: { ...trained, education: { ...edu, talents: learned } }, cost,
    note: person.name + '报名了' + ids.map(id => talents[id].name).join('、') + '，共支出 ' + money(cost) + '。' };
}

function schoolAt(age: number): School | undefined {
  if (age < 3 || age >= 18) return;
  if (age < 6) return 'kindergarten';
  if (age < 12) return 'primary';
  if (age < 15) return 'junior';
  return 'senior';
}

function schoolName(school: NonNullable<Education['school']>) {
  return tiers[school.tier] + schools[school.stage].name;
}

const educationEvents = new Set([
  'school-enrollment', 'study-support', 'talent-club', 'entrance-exam', 'exam-result',
  'major-selection', 'discipline', 'high-school-exam', 'leave-school', 'education-hardship',
]);

export function validEducationEvent(event: EducationEvent) {
  if (!event || !Number.isInteger(event.studentId)) return false;
  switch (event.kind) {
    case 'school-enrollment': return Object.hasOwn(schools, event.stage);
    case 'entrance-exam': return Number.isInteger(event.day) && Boolean(examDays[event.day]);
    case 'high-school-exam': return Number.isInteger(event.score) && event.score >= 0 && event.score <= 100;
    default: return educationEvents.has(event.kind);
  }
}

export function isEducationEvent(event: { kind: string }): event is EducationEvent {
  return educationEvents.has(event.kind);
}

export function inHigherEducation(person: Person) {
  return Boolean(person.education && !person.education.graduated && person.education.exam);
}

export function tuitionFor(person: Person, age: number) {
  const edu = person.education;
  if (person.graduateAt !== undefined) return 1800;
  if (!edu || edu.graduated || edu.leftSchool) return 0;
  if (edu.exam) return paths[edu.exam.path].fee;
  if (edu.highSchool?.route === 'vocational' && age >= 15) return 260;
  if (edu.school && age < 18) return schools[edu.school.stage].fees[edu.school.tier];
  return 0;
}

export function educationOverview(person: Person, age: number) {
  const edu = person.education;
  if (!edu) return null;
  const school = edu.leftSchool ? '已离校' : edu.exam ? paths[edu.exam.path].name + (edu.graduated ? '毕业' : '在读') :
    edu.highSchool?.route === 'vocational' ? '职业中学' :
    edu.school ? schoolName(edu.school) : schoolAt(age) ? '待入学' : age < 3 ? '学龄前' : '待参加高考';
  const learned = Object.entries(talentPoints(edu)).filter(([index]) => talents[Number(index)])
    .map(([index, points]) => talents[Number(index)].name + ' ' + points + '/100');
  const major = edu.exam?.major === undefined ? undefined : majors[edu.exam.major]?.name;
  return { school, talent: learned.join('、'), major, grade: age >= 6 && edu.school ? edu.grade : null,
    change: edu.lastChange, average: edu.average, supportMonths: edu.support?.months ?? 0,
    tuition: tuitionFor(person, age), score: edu.exam?.score, admission: edu.highSchool?.score, graduated: Boolean(edu.graduated) };
}

type Progress = { person: Person; events: EducationEvent[]; milestone?: string };

export function progressEducation(person: Person, age: number, previousAge: number, month: number, random: () => number): Progress {
  const idle: Progress = { person, events: [] };
  if (!person.parentId || (!person.education && previousAge >= 18) || person.education?.graduated || person.education?.leftSchool) return idle;

  const edu = person.education ?? newEducation();
  const updated = person.education ? person : { ...person, wage: 0, education: edu };
  if (edu.exam) {
    if (month < edu.exam.finishAt) return { person: updated, events: [] };
    const path = paths[edu.exam.path];
    const points = talentPoints(edu);
    const major = edu.exam.major === undefined ? undefined : majors[edu.exam.major];
    const strongest = Object.entries(points).sort((first, second) => second[1] - first[1])[0];
    const talent = strongest && strongest[1] >= 30 ? talents[Number(strongest[0])] : undefined;
    const vocational = edu.exam.path === 'vocational';
    const profession = (vocational ? major?.junior : major?.profession) ?? talent?.profession ?? (vocational ? '行政助理' : '项目运营专员');
    const related = major ? Math.max(0, ...major.talents.map(index => points[index] ?? 0)) : strongest?.[1] ?? 0;
    const stats = characterStats(person);
    const bonus = Math.min(3200, related * 15 + Object.values(points).reduce((sum, value) => sum + value, 0) * 2 +
      Math.max(0, (edu.exam.score ?? 450) - 450) * 3 + Math.max(0, stats.skill - 60) * 25 + Math.max(0, stats.communication - 60) * 12);
    const salary = Math.round((Math.max(path.salary, (major?.salary ?? 8500) * (vocational ? .76 : 1)) + bonus) / 100) * 100;
    return {
      person: { ...updated, education: { ...edu, graduated: true }, edu: path.name, job: profession,
        company: undefined, industry: major?.industry ?? talent?.industry ?? '企业服务', wage: salary * 12, jobSince: month },
      events: [],
      milestone: person.name + '完成' + path.name + '学业，成为' + profession + '，月薪 ' + money(salary) + '。',
    };
  }

  if (age >= 18 && edu.highSchool?.route === 'vocational') {
    const strongest = Object.entries(talentPoints(edu)).sort((first, second) => second[1] - first[1])[0];
    const talent = strongest ? talents[Number(strongest[0])] : undefined;
    const salary = 5700 + Math.round(characterStats(person).skill * 36 / 100) * 100;
    return { person: { ...updated, education: { ...edu, graduated: true }, edu: '职业中学',
      wage: salary * 12, job: talent?.profession ?? '初级技工', industry: talent?.industry ?? '本地服务', jobSince: month },
    events: [], milestone: person.name + '从职业中学毕业，开始工作，月薪 ' + money(salary) + '。' };
  }
  if (age >= 18) {
    return { person: updated, events: [{ kind: 'entrance-exam', studentId: person.id, day: Math.floor(random() * examDays.length) }] };
  }
  const stage = schoolAt(age);
  if (!stage) return { person: updated, events: [] };
  const abilities = characterStats(person);
  if (stage === 'senior' && edu.school?.stage !== 'senior' && !edu.highSchool) {
    const score = Math.max(0, Math.min(100, Math.round(edu.average * .55 + edu.grade * .30 + abilities.initiative * .15 + random() * 14 - 7)));
    return { person: updated, events: [{ kind: 'high-school-exam', studentId: person.id, score }] };
  }
  const vocational = edu.highSchool?.route === 'vocational' && stage === 'senior';
  if (edu.school?.stage !== stage && !vocational) {
    return { person: updated, events: [{ kind: 'school-enrollment', studentId: person.id, stage }] };
  }
  if (age < 6) return { person: updated, events: [] };

  const target = 64 + (abilities.skill - 65) * .14 + (abilities.initiative - 60) * .19 +
    (abilities.mood - 60) * .12 + (edu.school?.tier ?? 0) * 7 + (edu.support?.boost ?? 0);
  const shock = Math.floor(random() * 13) - 6;
  const grade = Math.max(35, Math.min(100, Math.round(edu.grade + (target - edu.grade) * .26 + shock)));
  const support = edu.support && edu.support.months > 1 ? { ...edu.support, months: edu.support.months - 1 } : undefined;
  const training = Object.fromEntries(Object.entries(talentPoints(edu)).map(([index, points]) => [index, Math.min(100, points + 1)]));
  const education: Education = { ...edu, grade, average: edu.average * .91 + grade * .09, lastChange: grade - edu.grade, support, talents: training };
  const events: EducationEvent[] = [];
  if (grade < 64 && !edu.support && month >= (edu.nextSupportAt ?? 0)) {
    education.nextSupportAt = month + 8;
    events.push({ kind: 'study-support', studentId: person.id });
  }
  if (age >= 7 && (edu.talentOfferedAt === undefined || month - edu.talentOfferedAt >= 30) &&
      (age !== previousAge || edu.talentOfferedAt === undefined)) {
    education.talentOfferedAt = month;
    events.push({ kind: 'talent-club', studentId: person.id });
  }
  return { person: { ...updated, education }, events };
}

export function educationEventDetails(event: EducationEvent, student: Person) {
  const edu = student.education ?? newEducation();
  switch (event.kind) {
    case 'high-school-exam': return {
      title: student.name + '的中考结果出来了',
      story: '长期成绩、学习习惯和临场发挥折算为 ' + event.score + '/100。普高录取线为 65。',
      choices: [...(event.score >= 65 ? [{ label: '查看普通高中', cost: 0 }] : []),
        { label: '升入职业中学', cost: 0, detail: '每月 ¥260 · 18 岁毕业，可直接求职' },
        { label: '结束学业，先做帮工', cost: 0 }],
    };
    case 'leave-school':
    case 'education-hardship': return {
      title: event.kind === 'education-hardship' ? '家里暂时负担不起' + student.name + '的学费' : '考虑让' + student.name + '提前离校',
      story: event.kind === 'education-hardship' ? event.forced ?
        '家里已经难以维持基本开支，低收费的学籍也撑不住了。孩子只能暂时离校，先做社区帮工。' :
        '近几个月收支都吃紧。可以先把学籍转到开支更低的路径，或让孩子离校分担开支。' :
        '离校后将停止缴纳本阶段学费，先做社区帮工。之后进入工作时，学历会影响岗位与起薪。',
      choices: [{ label: '确认离校并开始帮工', cost: 0 },
        ...(event.kind === 'education-hardship' && event.forced ? [] : [
          { label: event.kind === 'education-hardship' ? '转低收费路径，保留学籍' : '继续留在学校', cost: 0 },
        ])],
    };
    case 'school-enrollment': {
      const stage = schools[event.stage];
      return { title: student.name + '要上' + stage.name + '了', story: '选好学校后，学费会按月从家账扣除。不同学校会影响之后的学习进度。',
        choices: stage.fees.map((fee, index) => ({
          label: tiers[index] + stage.name, cost: 0,
          detail: '每月学费 ' + money(fee) + ' · ' + ['常规课程', '额外辅导', '小班与强化课程'][index],
        })) };
    }
    case 'study-support': return {
      title: student.name + '的成绩需要关注',
      story: '这次成绩是 ' + edu.grade + '/100。老师建议观察最近的学习状态，也可以安排阶段性补习。',
      choices: [...studyClubs.map(club => ({ label: club.label, cost: club.cost,
        detail: '一次性 ' + money(club.cost) + ' · ' + club.months + ' 个月内改善学习状态' })), { label: '先自己复习', cost: 0 }],
    };
    case 'talent-club': return {
      title: '为' + student.name + '选择特长班',
      story: '可以同时报名多门课程。相关特长和能力会影响未来能申请的岗位。',
      courses: talentCourses(edu),
      choices: [{ label: '这次先不报名', cost: 0 }],
    };
    case 'entrance-exam': return {
      title: '安排' + student.name + '参加高考',
      story: '现在的成绩是 ' + edu.grade + '/100。平时积累和考场当天的发挥会一起决定录取结果。',
      choices: [{ label: '按计划参加高考', cost: 0 }, { label: '参加考前串讲再赴考', cost: 960, detail: '一次性 ¥960 · 考前准备额外加分' },
        { label: '申请出国留学', cost: 18000, detail: '申请与安置 ¥18,000 · 学杂费每月 ¥6,500 · 学制 4 年' }],
    };
    case 'exam-result': {
      if (!edu.exam) return null;
      const path = paths[edu.exam.path];
      return { title: student.name + '的高考成绩公布了',
        story: (edu.exam.day === undefined ? '' : examDays[edu.exam.day].story) + '总分 ' + edu.exam.score + '/750，可报考' + path.name +
          '，学制 ' + path.years + ' 年，每月学费 ' + money(path.fee) + '。',
        choices: [{ label: '查看可报考专业', cost: 0 }] };
    }
    case 'major-selection': return {
      title: '为' + student.name + '选择大学专业',
      story: '大学专业决定毕业时的求职方向。相关特长越熟练，起薪加成越高。',
      choices: majors.map(major => ({ label: major.name, cost: 0,
        detail: (edu.exam?.path === 'vocational' ? major.junior : major.profession) + ' · ' + major.industry })),
    };
    case 'discipline': return {
      title: '怎么和' + student.name + '谈谈？',
      story: '反复经历的相处方式会改变孩子的性格和能力，也会影响日后的学习与工作。',
      choices: [{ label: '先听孩子解释，一起定规矩', cost: 0, detail: '心情 +3 · 亲密度 +6 · 表达 +3 · 主动性 +2' },
        { label: '严厉责骂', cost: 0, detail: '心情 −8 · 亲密度 −9 · 表达 −4 · 主动性 −3' },
        { label: '体罚', cost: 0, detail: '心情 −16 · 健康 −5 · 亲密度 −18 · 表达 −7 · 主动性 −6' },
        { label: '先冷静一下', cost: 0 }],
    };
  }
}

type EducationResolution = { person: Person; followUp?: EducationEvent; note: string };

function leaveSchool(person: Person, edu: Education, month: number): EducationResolution {
  const wage = (1700 + Math.round(characterStats(person).skill / 5) * 100) * 12;
  return { person: { ...person, education: { ...edu, leftSchool: true, support: undefined }, edu: edu.school?.stage === 'junior' ? '初中阶段' : '高中阶段',
    wage, job: '社区帮工', industry: '社区服务', jobSince: month }, note: person.name + '提前离校，开始做社区帮工，月收入 ' + money(wage / 12) + '。' };
}

export function resolveEducation(event: EducationEvent, person: Person, choice: number, month: number): EducationResolution {
  const edu = person.education ?? newEducation();
  switch (event.kind) {
    case 'high-school-exam': {
      if (event.score >= 65 && choice === 0) return {
        person: { ...person, education: { ...edu, highSchool: { score: event.score, route: 'senior' } } },
        followUp: { kind: 'school-enrollment', stage: 'senior', studentId: person.id }, note: person.name + '达到普高录取线。' };
      if (choice === (event.score >= 65 ? 1 : 0)) return {
        person: { ...person, education: { ...edu, highSchool: { score: event.score, route: 'vocational' } } },
        note: person.name + '中考折算 ' + event.score + ' 分，升入职业中学。' };
      return leaveSchool(person, { ...edu, highSchool: { score: event.score, route: 'work' } }, month);
    }
    case 'leave-school':
    case 'education-hardship':
      if (choice === 0) return leaveSchool(person, edu, month);
      if (event.kind === 'education-hardship' && edu.school) {
        const school = { ...edu.school, tier: 0 as const };
        return { person: { ...person, education: { ...edu, school } }, note: person.name + '转入' + schoolName(school) + '，学费减少。' };
      }
      return { person, note: person.name + '继续留在原学校。' };
    case 'school-enrollment': {
      const school = { stage: event.stage, tier: choice as Tier };
      return { person: { ...person, education: { ...edu, school } }, note: person.name + '入读' + schoolName(school) + '。' };
    }
    case 'study-support': {
      const club = studyClubs[choice];
      if (!club) return { person, note: '家里决定让' + person.name + '先自己复习。' };
      const grade = Math.min(100, edu.grade + club.boost);
      return { person: withStats({ ...person, education: { ...edu, grade, lastChange: grade - edu.grade,
        support: { months: club.months, boost: club.boost } } }, { skill: 2 }),
        note: '家里给' + person.name + club.label + '，支付 ' + money(club.cost) + '。' };
    }
    case 'talent-club': {
      return enrollTalents(person, talents[choice] ? [choice] : [])!;
    }
    case 'entrance-exam': {
      if (choice === 2) return { person: { ...person, wage: 0, education: { ...edu, support: undefined,
        exam: { path: 'overseas', finishAt: month + 48 } } }, followUp: { kind: 'major-selection', studentId: person.id },
        note: person.name + '拿到了海外本科录取，准备选择留学专业。' };
      const score = Math.max(200, Math.min(750, Math.round(edu.grade * 4.65 + edu.average * 1.35 +
        characterStats(person).skill * .94 + examDays[event.day].score + (choice === 1 ? 24 : 0))));
      const path: Path = score >= 585 ? 'selective' : score >= 460 ? 'undergraduate' : 'vocational';
      const exam = { score, path, day: event.day, finishAt: month + paths[path].years * 12 };
      return { person: { ...person, wage: 0, education: { ...edu, exam, support: undefined } },
        followUp: { kind: 'exam-result', studentId: person.id }, note: person.name + '参加了高考。' };
    }
    case 'exam-result': {
      const exam = edu.exam;
      return { person, followUp: exam && { kind: 'major-selection', studentId: person.id },
        note: exam ? person.name + '高考 ' + exam.score + ' 分，可报考' + paths[exam.path].name + '。' : '高考成绩已确认。' };
    }
    case 'major-selection': {
      const major = majors[choice];
      return edu.exam && major ? { person: { ...person, education: { ...edu, exam: { ...edu.exam, major: choice } } },
        note: person.name + '选择了' + major.name + '专业。' } : { person, note: '专业选择已结束。' };
    }
    case 'discipline': return { person: withStats(person, [
      { mood: 3, communication: 3, initiative: 2 },
      { mood: -8, communication: -4, initiative: -3 },
      { mood: -16, health: -5, communication: -7, initiative: -6, skill: -2 },
      {},
    ][choice] ?? {}),
      note: ['家里和' + person.name + '一起商量了新规矩。', person.name + '被家里严厉责骂了。',
        person.name + '受到了体罚，身体和心情都受到影响。', '家里决定等冷静下来再谈。'][choice] };
  }
}
