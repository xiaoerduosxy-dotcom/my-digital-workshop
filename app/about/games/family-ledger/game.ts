import {
  city, civilWorkChallenges, contacts, enterpriseLevels, jobs, lifeEvents, meetingPlaces, money, nightclubHostCost, nightclubProjects, origins,
  properties, propertyMonthlyRent, startYear, venues, workChallenges, type JobId, type Look, type NightclubScene, type Origin,
  type Portrait, type PropertyId, type ResidenceId, type VenueId,
} from './content';
import { characterStats, remember, withStats, type Character, type Experience, type Traits } from './character';
import { civilService, employmentOutlook, isCivilServant, isPayrollJob, jobMatch, pickJob, promotionFor, workplaceOutlook } from './employment';
import { expansionBeds, housingCapacity, housingInspection, housingWorkCost, propertyResale, recordHousingWork,
  removeHousingRecords, renovatedCapacity, residenceById, trackOwnedHomes, type HousingWork, type ResidenceStatus } from './housing';
import {
  careerStudy, educationEventDetails, enrollTalents, inHigherEducation, isEducationEvent, newEducation, progressEducation, resolveEducation,
  professionalTraining, tuitionFor, validEducationEvent, type Education, type EducationChoice, type EducationEvent, type TalentCourse, type TrainingKind,
} from './education';
import {
  adjustIntimacy, childrenOf, intimacy, isCloseFamily, parentIds, reconciliationChance, reconciliationThreshold,
  relationshipEvents, rememberTimeTogether, spentTimeThisMonth, type RelationshipEventKind,
} from './relationships';
import { activityGroups, activityKinds, hobbyActivity, invitationText, referredJob, socialActivities,
  type ActivityGroup, type SocialActivity, type SocialInvitation, type SocialVenture } from './social-activities';
import { cleanLegacyNames, familyName, generatedName } from './names';
import { initializeWorkHistory, pensionFor, recordWorkMonth, retirementAge, workingWage, type WorkHistory } from './retirement';

const maxAge = 90;
const dateCost = 180;
const weddingCost = 6800;
const childCost = 3800;
const partnerTimeCost = 200;
const gatheringCost = 160;
const remarriageBond = 65;
const confessionVisits = 3;
const childSupportPerChild = 2000;
const oppositeContactChance = .8;
export const fullWageAffection = 95;
type Random = () => number;
type Death = { year: number; month: number; cause: '自然老去' | '疾病' | '意外' | '心理危机' };

export type Person = Character & {
  id: number;
  birthYear: number;
  birthMonth: number;
  look: Look;
  portrait: Portrait;
  wage: number;
  parentId?: number;
  otherParentId?: number | null;
  partnerId?: number;
  formerPartnerIds?: number[];
  movedOut?: boolean;
  job?: string;
  company?: string;
  seekingJob?: boolean;
  jobSince?: number;
  hobby?: string;
  compatibility?: number;
  affection?: number;
  education?: Education;
  death?: Death;
  graduateAt?: number;
  lastTraining?: number;
  lastShift?: number;
  workingAfterRetirement?: boolean;
  workHistory?: WorkHistory;
  jobRank?: number;
  lastPromotion?: number;
  lowMoodMonths?: number;
  depression?: boolean;
  supportThrough?: number;
  personalEstate?: number;
  jointEstateRecorded?: boolean;
  nonresident?: boolean;
};

export type Contact = Character & {
  look: Look;
  portrait: Portrait;
  birthYear: number;
  birthMonth: number;
  wage: number;
  job: string;
  hobby: string;
  compatibility: number;
  closeness?: number;
  affection?: number;
  company?: string;
  connection?: 'coworker';
  metAt?: VenueId;
  recentVisits?: number[];
  lastFeelingsTalkAt?: number;
  declinedConfession?: boolean;
  dating?: boolean;
  affair?: boolean;
  savings?: number;
};

type Opening = { job: JobId; applicantId: number; salary: number };
type Courtship = Contact & { affection: number };
type LegacySocial = {
  courtship?: Courtship | null;
  courtships?: Record<number, Courtship>;
  acquaintances?: Record<number, Contact[]>;
};
type DeathNotice = { kind: 'death'; personId: number; honorarium?: number; inheritance?: number };
type PrivateLife = { partnerId: number; bond: number; contact?: Contact; affair?: boolean; reviewed?: boolean };
type ReceivedGift = { actorId: number; contactName: string; item?: string; amount: number };
type MoneyContact = { actorId: number; contactName: string; amount: number; metAt?: VenueId };
type MoneyFollowup = MoneyContact & { dueAt: number } & (
  | { kind: 'loan'; fraud: boolean; missed?: boolean; reviewed?: boolean }
  | { kind: 'police'; abroad: boolean; recovered: number }
);
type LifeEvent =
  | EducationEvent
  | ({ kind: 'interview' | 'job-offer' } & Opening)
  | { kind: 'layoff'; workerId: number }
  | { kind: 'promotion'; workerId: number; title: string; salary: number; rank: number }
  | { kind: 'low-mood'; personId: number }
  | { kind: 'work-challenge'; workerId: number; challenge: number; publicService?: boolean }
  | { kind: 'civil-resignation'; personId: number }
  | { kind: 'meeting'; person: Contact; place: string; rematched: boolean; actorId?: number; affair?: boolean; coworker?: boolean;
      friendsOnly?: boolean; scene?: NightclubScene }
  | { kind: 'nightclub-result'; actorId: number; scene: 'visit' | 'shift' }
  | ({ kind: 'money-request' | 'fraud-discovered' } & MoneyContact)
  | ({ kind: 'police-update'; abroad: boolean; recovered: number } & MoneyContact)
  | { kind: 'gathering'; people: Contact[]; place: string; actorId: number }
  | ({ kind: 'social-invite' } & SocialInvitation)
  | { kind: 'date' | 'marriage'; actorId?: number; contactName?: string; hostPays?: boolean }
  | { kind: 'contact-gift' } & ReceivedGift
  | { kind: 'marital-clue'; partnerId: number }
  | { kind: 'marital-finding'; partnerId: number; verified: boolean; contactName?: string }
  | { kind: 'child'; actorId?: number }
  | { kind: RelationshipEventKind; relativeId: number }
  | { kind: 'divorce'; partnerId: number; initiatedBy: 'player' | 'partner' }
  | { kind: 'asset-division'; partnerId: number; share?: number }
  | { kind: 'former-contact'; partnerId: number }
  | { kind: 'remarriage'; partnerId: number; initiatedBy?: 'player' | 'former' }
  | { kind: 'contact-confession'; actorId: number; partnerId: number; contactName: string }
  | { kind: 'affair-found'; partnerId: number; contactName: string; wantsDivorce: boolean }
  | { kind: 'training'; personId: number; program: TrainingKind }
  | { kind: 'training-result'; personId: number; program: TrainingKind; passed: boolean }
  | { kind: 'birth'; children: number[]; adopted?: boolean }
  | { kind: 'nonmarital-child'; actorId: number; contactName: string }
  | { kind: 'housing-inspection'; homeId: ResidenceId }
  | DeathNotice
  | { kind: 'life'; index: number };

type Settlement = { year: number; month: number; wages: number; rent: number; costs: number; tuition?: number; profit?: number;
  pensions?: number; loverWages?: number; childSupport?: number; inheritance?: number; affairGifts?: number; ventureIncome?: number };

export type Game = {
  version: 3;
  surname: string;
  year: number;
  month: number;
  money: number;
  warmth: number;
  currentId: number;
  people: Person[];
  owned: PropertyId[];
  social?: Record<number, Contact[]>;
  socialResponses?: Record<string, number>;
  privateLives?: Record<number, PrivateLife>;
  verifiedInfidelity?: number;
  lastDateInviteAt?: number;
  lastFormerContactAt?: Record<number, number>;
  lastGiftAt?: number;
  gifts?: ReceivedGift[];
  lastHardshipAt?: number;
  lastNonmaritalAt?: number;
  ventures?: SocialVenture[];
  affairs?: Contact[];
  moneyFollowups?: MoneyFollowup[];
  lastMoneyRequestAt?: number;
  lastMoneyReviewAt?: number;
  enterprise?: 1 | 2;
  employmentSeed?: number;
  lastLayoffAt?: number;
  housing?: Partial<Record<ResidenceId, ResidenceStatus>>;
  lastHousingNoticeYear?: number;
  lastSettlement?: Settlement;
  event: LifeEvent | null;
  educationQueue?: EducationEvent[];
  deathQueue?: DeathNotice[];
  intimacy?: Record<string, number>;
  lastTogether?: Record<string, number>;
  eventIn: number;
  lastTickAt: number;
  log: Experience[];
};

export type FamilyMove =
  | { type: 'meet-contact' | 'get-to-know' | 'date' | 'talk-feelings' | 'become-couple' | 'marry' | 'stop-dating' | 'invite-dinner' | 'invite-hobby'; actorId?: number; contactName?: string }
  | { type: 'child' | 'friends-party' | 'work-party'; actorId?: number }
  | { type: 'partner-time' | 'divorce' }
  | { type: 'child-time' | 'former-time' | 'remarry' | 'training-club' | 'discipline' | 'leave-school' | 'support-person' | 'resign-civil-service'; id: number }
  | { type: 'end-affair'; name: string };

function pick<T>(values: readonly T[], random: Random): T {
  return values[Math.floor(random() * values.length)];
}

function eventDelay(random: Random) {
  return 2 + Math.floor(random() * 3);
}

export function createGame(name: string, look: Look, origin: Origin, random: Random = Math.random): Game {
  const start = origins[origin];
  const opening = { year: startYear, month: 1, text: name + '以' + start.name + '的身份在' + city + '开始新生活。' };
  return {
    version: 3, surname: familyName(name), year: startYear, month: 1,
    money: start.savings, warmth: 55, currentId: 1,
    people: [{ id: 1, name, birthYear: startYear - 23, birthMonth: 1, wage: start.wage, look, portrait: look,
      job: start.jobTitle, seekingJob: origin === 'graduate', jobSince: startYear * 12 + 1,
      industry: start.industry, edu: '本科', history: [opening], workHistory: { months: 0, totalPay: 0 } }],
    owned: [],
    event: null, eventIn: 1 + Math.floor(random() * 3), employmentSeed: Math.floor(random() * 4294967296), lastTickAt: Date.now(),
    log: [opening],
  };
}

type OldPerson = Omit<Person, 'birthMonth' | 'look' | 'portrait'>;
type OldGame = Omit<Game, 'version' | 'month' | 'people' | 'event' | 'eventIn' | 'lastTickAt' | 'log'> & {
  version: 1;
  people: OldPerson[];
  courtship: { name: string; birthYear: number; affection: number } | null;
  log: { year: number; text: string }[];
};

type PreviousGame = Omit<Game, 'version' | 'event'> & LegacySocial & {
  version: 2;
  jobTitle: string;
  seekingJob: boolean;
  event: Exclude<LifeEvent, { kind: 'interview' | 'job-offer' }> | { kind: 'interview'; job: JobId } | null;
};

function upgradeSave(old: OldGame): Game & LegacySocial {
  const shift = startYear - 2003;
  const people = old.people.map((person): Person => {
    const look = person.id % 2 === 1 ? 'man' : 'woman';
    return { ...person, birthYear: person.birthYear + shift, birthMonth: 1, look, portrait: look,
      job: person.id === old.currentId ? '现有工作' : undefined };
  });
  const current = people.find(person => person.id === old.currentId) ?? people[0];
  const spouse = people.find(person => person.id === current.partnerId);
  if (spouse) spouse.seekingJob = true;
  const look: Look = current.look === 'man' ? 'woman' : 'man';
  const courtship = old.courtship ? {
    ...old.courtship, birthYear: old.courtship.birthYear + shift, birthMonth: 1,
    look, portrait: look, job: '公司职员', hobby: '看电影', wage: 84000, compatibility: 72,
  } : null;
  return {
    version: 3, surname: old.surname, year: old.year + shift, month: 1, money: old.money, warmth: old.warmth,
    currentId: old.currentId, people, owned: old.owned, courtship,
    event: null, eventIn: 3, lastTickAt: 0,
    log: old.log.map(entry => ({ ...entry, year: entry.year + shift, month: 1 })),
  };
}

function upgradeCareerSave({ jobTitle, seekingJob, ...old }: PreviousGame): Game & LegacySocial {
  const spouseId = old.people.find(person => person.id === old.currentId)?.partnerId;
  const people = old.people.map(person => {
    if (person.id === old.currentId) return { ...person, job: jobTitle, seekingJob };
    if (person.id === spouseId) return { ...person, seekingJob: true };
    return person;
  });
  const event = old.event?.kind === 'interview'
    ? { ...old.event, applicantId: old.currentId, salary: jobs[old.event.job].salary }
    : old.event;
  return { ...old, version: 3, people, event };
}

function validContact(contact: Contact) {
  return contact && typeof contact.name === 'string' && typeof contact.job === 'string' &&
    Number.isInteger(contact.birthYear) && Number.isInteger(contact.birthMonth) &&
    Number.isFinite(contact.wage) && Number.isInteger(contact.compatibility) &&
    (contact.closeness === undefined || (Number.isInteger(contact.closeness) && contact.closeness >= 0 && contact.closeness <= 100)) &&
    (contact.affection === undefined || (Number.isInteger(contact.affection) && contact.affection >= 0 && contact.affection <= 100));
}

function validMoneyContact(event: MoneyContact) {
  return Number.isInteger(event.actorId) && typeof event.contactName === 'string' && Number.isInteger(event.amount) && event.amount > 0;
}

function validEvent(event: LifeEvent | null) {
  if (event === null) return true;
  if (event && isEducationEvent(event)) return validEducationEvent(event);
  switch (event?.kind) {
    case 'interview':
    case 'job-offer': return Object.hasOwn(jobs, event.job) && Number.isInteger(event.applicantId) &&
      Number.isSafeInteger(event.salary) && event.salary > 0;
    case 'layoff': return Number.isInteger(event.workerId);
    case 'promotion': return Number.isInteger(event.workerId) && typeof event.title === 'string' && Number.isSafeInteger(event.salary) &&
      event.salary > 0 && Number.isInteger(event.rank) && event.rank >= 1 && event.rank <= 4;
    case 'low-mood': return Number.isInteger(event.personId);
    case 'work-challenge': return Number.isInteger(event.workerId) && Number.isInteger(event.challenge) &&
      Boolean((event.publicService ? civilWorkChallenges : workChallenges)[event.challenge]);
    case 'civil-resignation': return Number.isInteger(event.personId);
    case 'meeting': return validContact(event.person) && typeof event.place === 'string' &&
      (event.scene === undefined || Object.hasOwn(nightclubProjects, event.scene));
    case 'nightclub-result': return Number.isInteger(event.actorId) && (event.scene === 'visit' || event.scene === 'shift');
    case 'money-request':
    case 'fraud-discovered': return validMoneyContact(event);
    case 'police-update': return validMoneyContact(event) && typeof event.abroad === 'boolean' &&
      Number.isInteger(event.recovered) && event.recovered >= 0 && event.recovered <= event.amount;
    case 'gathering': return Number.isInteger(event.actorId) && typeof event.place === 'string' && Array.isArray(event.people) &&
      event.people.length > 1 && event.people.length <= 4 && event.people.every(validContact) &&
      new Set(event.people.map(contact => contact.name)).size === event.people.length;
    case 'social-invite': return Number.isInteger(event.actorId) && typeof event.contactName === 'string' && Object.hasOwn(socialActivities, event.activity);
    case 'couple-weekend':
    case 'couple-dispute':
    case 'child-invitation': return Number.isInteger(event.relativeId);
    case 'divorce': return Number.isInteger(event.partnerId) && (event.initiatedBy === 'player' || event.initiatedBy === 'partner');
    case 'asset-division': return Number.isInteger(event.partnerId) && (event.share === undefined || event.share === 0);
    case 'former-contact': return Number.isInteger(event.partnerId);
    case 'remarriage': return Number.isInteger(event.partnerId) &&
      (event.initiatedBy === undefined || event.initiatedBy === 'player' || event.initiatedBy === 'former');
    case 'marital-clue': return Number.isInteger(event.partnerId);
    case 'marital-finding': return Number.isInteger(event.partnerId) && typeof event.verified === 'boolean';
    case 'contact-gift': return Number.isInteger(event.actorId) && typeof event.contactName === 'string' &&
      Number.isSafeInteger(event.amount) && event.amount >= 0 && (event.item === undefined || typeof event.item === 'string');
    case 'nonmarital-child': return Number.isInteger(event.actorId) && typeof event.contactName === 'string';
    case 'affair-found': return Number.isInteger(event.partnerId) && typeof event.contactName === 'string' && typeof event.wantsDivorce === 'boolean';
    case 'contact-confession': return Number.isInteger(event.actorId) && Number.isInteger(event.partnerId) && typeof event.contactName === 'string';
    case 'death': return Number.isInteger(event.personId);
    case 'housing-inspection': return Boolean(residenceById(event.homeId));
    case 'birth': return Array.isArray(event.children) && event.children.length >= 1 && event.children.length <= 3 && event.children.every(Number.isInteger);
    case 'training':
    case 'training-result': return Number.isInteger(event.personId) && Object.hasOwn(professionalTraining, event.program);
    case 'life': return Number.isInteger(event.index) && Boolean(lifeEvents[event.index]);
    case 'date':
    case 'marriage': return (event.actorId === undefined || Number.isInteger(event.actorId)) &&
      (event.contactName === undefined || typeof event.contactName === 'string');
    case 'child': return true;
    default: return false;
  }
}

export function readSave(raw: string | null): Game | null {
  if (!raw) return null;
  try {
    const game = JSON.parse(raw) as (Game & LegacySocial) | PreviousGame | OldGame | null;
    if (!game || (game.version !== 1 && game.version !== 2 && game.version !== 3) || !Array.isArray(game.people) ||
        !Array.isArray(game.owned) || !Array.isArray(game.log) || typeof game.surname !== 'string' ||
        !Number.isInteger(game.year) || !Number.isFinite(game.money) || !Number.isFinite(game.warmth)) return null;
    if (!game.people.every(person => person && Number.isInteger(person.id) && typeof person.name === 'string' &&
        Number.isInteger(person.birthYear) && Number.isFinite(person.wage)) ||
        !game.people.some(person => person.id === game.currentId) ||
        !game.log.every(entry => entry && Number.isInteger(entry.year) && typeof entry.text === 'string')) return null;
    if (game.courtship != null && (typeof game.courtship.name !== 'string' ||
        !Number.isInteger(game.courtship.birthYear) || !Number.isInteger(game.courtship.affection))) return null;
    if (game.social !== undefined && (!game.social || typeof game.social !== 'object' ||
      !Object.values(game.social).every(group => Array.isArray(group) && group.every(validContact)))) return null;
    if (game.moneyFollowups !== undefined && (!Array.isArray(game.moneyFollowups) || !game.moneyFollowups.every(item =>
      item && validMoneyContact(item) && Number.isInteger(item.dueAt) &&
      (item.kind === 'loan' ? typeof item.fraud === 'boolean' : item.kind === 'police' && typeof item.abroad === 'boolean' &&
        Number.isInteger(item.recovered) && item.recovered >= 0 && item.recovered <= item.amount)))) return null;
    if (game.ventures !== undefined && (!Array.isArray(game.ventures) || !game.ventures.every(project => project &&
      Number.isInteger(project.actorId) && typeof project.contactName === 'string' && Number.isInteger(project.startAt) &&
      Number.isInteger(project.monthsLeft) && project.monthsLeft > 0 && project.monthsLeft <= 6 &&
      Number.isFinite(project.capital) && Number.isFinite(project.earned) && Number.isFinite(project.average)))) return null;
    if (game.version === 1) return prepareSave(upgradeSave(game));
    if (!Number.isInteger(game.month) || game.month < 1 || game.month > 12 ||
        !Number.isInteger(game.eventIn) || game.eventIn < 0 || !Number.isFinite(game.lastTickAt) ||
        !game.people.every(person => Number.isInteger(person.birthMonth) && (person.look === 'man' || person.look === 'woman')) ||
        (game.courtship && !validContact(game.courtship))) return null;
    if (game.version === 2 && (typeof game.jobTitle !== 'string' || typeof game.seekingJob !== 'boolean' ||
      (game.event?.kind === 'interview' && !Object.hasOwn(jobs, game.event.job)))) return null;
    const updated = game.version === 2 ? upgradeCareerSave(game) : game;
    if (!validEvent(updated.event)) return null;
    const studentExists = (event: EducationEvent) => validEducationEvent(event) && updated.people.some(person => person.id === event.studentId);
    if (updated.event && isEducationEvent(updated.event) && !studentExists(updated.event)) return null;
    if (updated.educationQueue !== undefined && (!Array.isArray(updated.educationQueue) || !updated.educationQueue.every(studentExists))) return null;
    return prepareSave(updated);
  } catch {
    return null;
  }
}

function keepProtagonist(game: Game & LegacySocial): Game {
  if (game.people.some(person => person.parentId !== undefined && person.otherParentId === undefined)) {
    game = { ...game, people: game.people.map(person => person.parentId !== undefined && person.otherParentId === undefined
      ? { ...person, otherParentId: parentIds(game, person)[1] ?? null } : person) };
  }
  const original = game.people[0].id;
  const former = game.currentId;
  const { courtship, courtships, acquaintances, ...updated } = game;
  let result: Game = updated;
  if (updated.event?.kind === 'meeting' && updated.event.affair) {
    const { affair, ...meeting } = updated.event;
    if (affair) result = { ...updated, event: { ...meeting, friendsOnly: true, rematched: true } };
  }
  for (const [id, contacts] of Object.entries(acquaintances ?? {})) {
    for (const contact of contacts) result = saveContact(result, Number(id), contact);
  }
  for (const [id, contact] of Object.entries(courtships ?? {})) result = saveContact(result, Number(id), contact);
  if (courtship) result = saveContact(result, former, courtship);
  if (original === former) return result;
  const event = result.event;
  const pending = event && ['meeting', 'date', 'marriage', 'child'].includes(event.kind) && !('actorId' in event) ? { ...event, actorId: former } : event;
  return { ...result, currentId: original, event: pending?.kind === 'divorce' ? null : pending };
}

function playerEvent(game: Game, event: LifeEvent) {
  if (event.kind === 'death') {
    const person = workSubject(game, event.personId);
    return !!person && (canGuide(game, person) || (!person.movedOut && !!person.partnerId &&
      game.people.some(member => member.id === person.partnerId && canGuide(game, member))));
  }
  const actorId = isEducationEvent(event) ? event.studentId : 'actorId' in event ? event.actorId :
    'applicantId' in event ? event.applicantId : 'workerId' in event ? event.workerId : 'personId' in event ? event.personId : undefined;
  if (actorId === undefined) return true;
  const person = workSubject(game, actorId);
  return !!person && canGuide(game, person);
}

function prepareSave(save: Game & LegacySocial) {
  let game = cleanLegacyNames(trackOwnedHomes(keepProtagonist(save)));
  const month = game.year * 12 + game.month;
  game = { ...game, people: game.people.map(person => initializeWorkHistory(person, month)) };
  const active = activePerson(game);
  for (const affair of game.affairs ?? []) {
    const current = contactsFor(game, active.id).find(contact => contact.name === affair.name);
    const contact = current ?? affair;
    const affection = contact.affection ?? affair.affection ?? Math.round(contact.compatibility / 2);
    if (!current || current !== affair || contact.affection !== affection) {
      game = saveContact(game, active.id, { ...contact, affection });
    }
  }
  for (const member of game.people) {
    if (!canGuide(game, member) || !isAlive(game, member)) continue;
    const partner = livingPartner(game, member);
    if (!partner || partner.jointEstateRecorded || canGuide(game, partner)) continue;
    const contribution = Math.round(partner.wage * .35 / 100) * 100;
    game = updatePerson(adjust(game, contribution, 0), partner.id, person => ({ ...person, jointEstateRecorded: true }));
    if (contribution) game = note(game, '共同家账补记了' + partner.name + '结婚时带入的积蓄 ' + money(contribution) + '。', member.id, partner.id);
  }
  const next = {
    ...game,
    educationQueue: game.educationQueue?.filter(event => playerEvent(game, event)),
    deathQueue: game.deathQueue?.filter(event => playerEvent(game, event)),
  };
  return next.event && !playerEvent(next, next.event) ? continueQueued(next) : next;
}

export function personAge(person: Pick<Person, 'birthYear' | 'birthMonth' | 'death'>, year: number, month: number) {
  year = person.death?.year ?? year;
  month = person.death?.month ?? month;
  return year - person.birthYear - Number(month < person.birthMonth);
}

function ageIn(game: Game, person: Pick<Person, 'birthYear' | 'birthMonth'>) {
  return personAge(person, game.year, game.month);
}

export function activePerson(game: Game) {
  return game.people[0];
}

export function isAlive(game: Game, person: Person) {
  return !person.death && (person.id === activePerson(game).id || ageIn(game, person) < maxAge);
}

export function canGuide(game: Game, person: Person) {
  const main = activePerson(game);
  return !person.movedOut && !person.nonresident && (person.id === main.id || parentIds(game, person).includes(main.id));
}

export function lifeJournal(game: Game) {
  const key = (entry: Experience) => JSON.stringify([entry.year, entry.month, entry.text]);
  const known = new Set(game.people.filter(person => canGuide(game, person)).flatMap(person => (person.history ?? []).map(key)));
  const privateEntries = new Set(game.people.filter(person => !canGuide(game, person)).flatMap(person => (person.history ?? []).map(key)));
  return game.log.filter(entry => !privateEntries.has(key(entry)) || known.has(key(entry)));
}

export function contactsFor(game: Game, actorId: number) {
  const person = game.people.find(member => member.id === actorId);
  return person && canGuide(game, person) ? game.social?.[actorId] ?? [] : [];
}

export function contactIntimacy(contact: Contact) {
  return contact.closeness ?? Math.min(100, 25 + (contact.recentVisits?.length ?? 0) * 4);
}

function growContactIntimacy(contact: Contact, change: number): Contact {
  return { ...contact, closeness: Math.min(100, contactIntimacy(contact) + change) };
}

function courtshipFor(game: Game, actorId: number, name?: string) {
  return contactsFor(game, actorId).find((contact): contact is Courtship =>
    contact.affection !== undefined && (name === undefined || contact.name === name) && !contact.affair &&
    (actorId !== activePerson(game).id || !game.affairs?.some(affair => affair.name === contact.name)));
}

function saveContact(game: Game, actorId: number, contact: Contact): Game {
  const entries = game.social?.[actorId] ?? [];
  const exists = entries.some(entry => entry.name === contact.name);
  const contacts = exists ? entries.map(entry => entry.name === contact.name ? contact : entry) : [...entries, contact];
  const affairs = actorId === activePerson(game).id ?
    game.affairs?.map(entry => entry.name === contact.name ? contact : entry) : game.affairs;
  return { ...game, social: { ...game.social, [actorId]: contacts }, affairs };
}

function finishCourtships(game: Game, actorId: number, spouseName?: string): Game {
  const entries = contactsFor(game, actorId);
  if (!entries.some(contact => contact.affection !== undefined)) return game;
  const contacts = entries.filter(contact => contact.name !== spouseName).map(contact =>
    contact.affection === undefined ? contact : { ...contact, affection: undefined, dating: undefined });
  return { ...game, social: { ...game.social, [actorId]: contacts } };
}

export function canStartRelationship(game: Game, person = activePerson(game)) {
  const age = ageIn(game, person);
  return age >= 18 && isAlive(game, person) && !person.movedOut && !livingPartner(game, person);
}

export function careerPeople(game: Game) {
  return game.people.filter(person => canSeekWork(game, person));
}

function livingPartner(game: Game, person: Person) {
  return game.people.find(member => member.id === person.partnerId && !member.movedOut && isAlive(game, member));
}

function canReceiveConfession(game: Game, actor: Person, contact: Contact) {
  return canGuide(game, actor) && isAlive(game, actor) && ageIn(game, actor) >= 18 && !!livingPartner(game, actor) && !contact.affair &&
    ageIn(game, contact) >= 18 && ageIn(game, contact) < maxAge && !contact.declinedConfession &&
    (actor.id !== activePerson(game).id || !game.affairs?.some(known => known.name === contact.name));
}

function recentContactVisits(game: Game, contact: Contact) {
  const month = game.year * 12 + game.month;
  return (contact.recentVisits ?? []).filter(visit => visit <= month && month - visit < 6);
}

function contactConfession(game: Game, actor: Person, contact: Contact): Game {
  const partner = livingPartner(game, actor);
  return partner ? { ...game, event: { kind: 'contact-confession', actorId: actor.id, partnerId: partner.id, contactName: contact.name } } : game;
}

function recordContactVisit(game: Game, actor: Person, contact: Contact, random: Random): Game {
  const month = game.year * 12 + game.month;
  const previous = recentContactVisits(game, contact);
  const closer = growContactIntimacy(contact, 4);
  if (previous.includes(month)) return saveContact(game, actor.id, closer);
  const recentVisits = [...previous, month];
  const next = saveContact(game, actor.id, { ...closer, recentVisits });
  if (recentVisits.length < confessionVisits || !canReceiveConfession(next, actor, contact)) return next;
  const chance = Math.min(.57, .20 + contact.compatibility * .0017 + (recentVisits.length - confessionVisits) * .06);
  return random() < chance ? contactConfession(next, actor, contact) : next;
}

function finishAffair(game: Game, contactName: string): Game {
  const contact = game.affairs?.find(person => person.name === contactName);
  if (!contact) return game;
  const actorId = activePerson(game).id;
  const known = contactsFor(game, actorId).find(person => person.name === contactName) ?? contact;
  return saveContact({ ...game, affairs: game.affairs?.filter(person => person.name !== contactName) }, actorId,
    { ...known, affection: undefined, dating: undefined, affair: undefined, declinedConfession: true });
}

function finishPlayerAffairs(game: Game) {
  return (game.affairs ?? []).reduce((current, { name }) => finishAffair(current, name), game);
}

function isAffair(game: Game, actor: Person, contact: Contact) {
  return !!livingPartner(game, actor) &&
    (!!contact.affair || (actor.id === activePerson(game).id && !!game.affairs?.some(person => person.name === contact.name)));
}

function responseKey(invite: SocialInvitation) {
  return JSON.stringify([invite.actorId, invite.contactName, invite.activity]);
}

function canOfferSocial(game: Game, actor: Person, contact: Contact, activity: SocialActivity) {
  const age = ageIn(game, contact);
  const month = game.year * 12 + game.month;
  if (!canSeekWork(game, actor) || ageIn(game, actor) < 18 || age < 18 || age >= maxAge ||
    isAffair(game, actor, contact)) return false;
  const key = responseKey({ actorId: actor.id, contactName: contact.name, activity });
  if (game.socialResponses?.[key] === month) return false;
  if (activity === 'freelance' && isCivilServant(actor)) return false;
  if (activity === 'venture') return !game.ventures?.some(project => project.actorId === actor.id && project.contactName === contact.name);
  return activity !== 'referral' || (age < retirementAge(contact) && contact.wage > 0 && canApplyForJobs(game, actor) &&
    jobMatch(actor, referredJob(contact), ageIn(game, actor)).eligible);
}

export function socialRecommendations(game: Game, actorId: number, group?: ActivityGroup) {
  const actor = game.people.find(member => member.id === actorId);
  if (!actor) return [];
  const contacts = contactsFor(game, actorId);
  const period = Math.floor((game.year * 12 + game.month) / 2);
  const offset = contacts.length ? (period + actorId) % contacts.length : 0;
  const rotated = [...contacts.slice(offset), ...contacts.slice(0, offset)];
  const lanes = Object.keys(activityGroups) as ActivityGroup[];
  const groups = group ? [group] : lanes;
  const featured = new Set<string>();
  return groups.flatMap(lane => {
    const kinds = activityKinds.filter(activity => socialActivities[activity].group === lane);
    const position = (period + actorId + lanes.indexOf(lane)) % kinds.length;
    const ordered = [...kinds.slice(position), ...kinds.slice(0, position)];
    const people = [...rotated.filter(contact => !featured.has(contact.name)), ...rotated.filter(contact => featured.has(contact.name))];
    const options = people.flatMap(contact => {
      const activity = ordered.find(kind => canOfferSocial(game, actor, contact, kind));
      return activity ? [{ actorId, contactName: contact.name, contact, activity }] : [];
    }).slice(0, group ? 3 : 1);
    for (const option of options) featured.add(option.contactName);
    return options;
  });
}

export function openSocialInvitation(game: Game, invite: SocialInvitation): Game {
  if (game.event) return game;
  const actor = game.people.find(member => member.id === invite.actorId);
  const contact = contactsFor(game, invite.actorId).find(person => person.name === invite.contactName);
  return actor && contact && canOfferSocial(game, actor, contact, invite.activity) ?
    { ...game, event: { kind: 'social-invite', actorId: invite.actorId, contactName: invite.contactName, activity: invite.activity } } : game;
}

function childrenAtHome(game: Game, parent: Person) {
  return childrenOf(game, parent.id).filter(child => !child.movedOut && !child.nonresident && isAlive(game, child));
}

function supportForSharedChildren(game: Game, father: Person) {
  const active = activePerson(game);
  if (father.look !== 'man' || !isAlive(game, father) || !isAlive(game, active)) return 0;
  return childrenOf(game, active.id).filter(child =>
    isAlive(game, child) && parentIds(game, child).includes(father.id)).length * childSupportPerChild;
}

export function childSupportFrom(game: Game, former: Person) {
  const active = activePerson(game);
  return former.movedOut && active.formerPartnerIds?.includes(former.id) ? supportForSharedChildren(game, former) : 0;
}

export function occupation(person: Person, age: number) {
  if (person.death) return '已故';
  if (age >= retirementAge(person) && !person.workingAfterRetirement) return '已退休';
  if (inHigherEducation(person)) return '在读';
  if (age < 18 && !person.education?.leftSchool) return '在读';
  return person.job ?? (person.wage > 0 ? '现有工作' : '待业');
}

function contactWage(game: Game, contact: Contact) {
  const age = ageIn(game, contact);
  return Math.max(0, Math.round(workingWage(contact, age) / 12));
}

export function playerLoverWage(game: Game, contact: Contact) {
  const active = activePerson(game);
  if ((contact.affection ?? 0) < fullWageAffection || !isAlive(game, active)) return 0;
  if (livingPartner(game, active) ? !isAffair(game, active, contact) : !contact.dating) return 0;
  if (game.people.some(person => person.name === contact.name && person.birthYear === contact.birthYear &&
    person.birthMonth === contact.birthMonth && !person.movedOut && !person.nonresident)) return 0;
  return contactWage(game, contact);
}

export function household(game: Game) {
  const ages = game.people.map(person => ({ person, age: ageIn(game, person) }))
    .filter(({ person }) => isAlive(game, person) && !person.movedOut && !person.nonresident);
  const owned = properties.filter(property => game.owned.includes(property.id));
  const beds = housingCapacity(game);
  const annualWages = ages.reduce((total, { age, person }) => total + workingWage(person, age), 0);
  const pensions = ages.reduce((total, { age, person }) => total + pensionFor(person, age), 0);
  const wages = Math.round(annualWages / 12) + pensions;
  const lovers = new Map((game.affairs ?? []).map(contact => [contact.name, contact]));
  for (const contact of contactsFor(game, activePerson(game).id)) lovers.set(contact.name, contact);
  const loverWages = Array.from(lovers.values()).reduce((sum, contact) => sum + playerLoverWage(game, contact), 0);
  const childSupport = game.people.reduce((sum, person) => sum + childSupportFrom(game, person), 0);
  const livingCosts = ages.reduce((total, { age }) => total + (age < 18 ? 1950 : 3100), 0);
  const tuition = ages.reduce((total, { age, person }) => total + tuitionFor(person, age), 0);
  const costs = livingCosts + tuition;
  const rent = owned.reduce((total, property) => total + propertyMonthlyRent(property), 0);
  const profit = game.enterprise ? enterpriseLevels[game.enterprise - 1].profit : 0;
  const comfortBeds = renovatedCapacity(game);
  const moodBonus = ages.length ? Math.min(2, Math.round(2 * comfortBeds / ages.length)) : 0;
  return { count: ages.length, beds, comfortBeds, moodBonus, wages, pensions, loverWages, childSupport, costs, livingCosts, tuition, rent, profit,
    net: wages + loverWages + childSupport + rent + profit - costs };
}

export function personalIncome(person: Parameters<typeof workingWage>[0] & Pick<Person, 'workHistory'>, age: number) {
  return Math.round(workingWage(person, age) / 12) + pensionFor(person, age);
}

function updatePerson(game: Game, id: number, change: (person: Person) => Person): Game {
  return { ...game, people: game.people.map(person => person.id === id ? change(person) : person) };
}

function updateTraits(game: Game, personId: number, change: Partial<Traits>): Game {
  return updatePerson(game, personId, person => withStats(person, change));
}

function note(game: Game, text: string, ...participants: number[]): Game {
  const entry = { year: game.year, month: game.month, text };
  const people = participants.length ? game.people.map(person => participants.includes(person.id) ? remember(person, entry) : person) : game.people;
  return { ...game, people, log: [entry, ...game.log].slice(0, 45) };
}

function adjust(game: Game, money: number, warmth: number): Game {
  return { ...game, money: game.money + money, warmth: Math.max(0, Math.min(100, game.warmth + warmth)) };
}

function familyEffects(game: Game, personId: number, effects: { partner?: number; children?: number } = {}) {
  const person = game.people.find(member => member.id === personId);
  if (!person || (!effects.partner && !effects.children)) return game;
  const partner = livingPartner(game, person);
  let next = partner ? adjustIntimacy(game, person.id, partner.id, effects.partner ?? 0) : game;
  if (effects.children) {
    const change = effects.children;
    next = childrenAtHome(game, person).reduce((current, child) => adjustIntimacy(current, person.id, child.id, change), next);
  }
  return next;
}

export function canAdvance(game: Game) {
  return !game.event && game.people.some(person => !person.movedOut && !person.nonresident && isAlive(game, person));
}

function candidate(game: Game, actor: Person, random: Random, place: string, options: {
  closer?: boolean; exclude?: string[]; workplace?: string; look?: Look;
} = {}): Contact {
  const registered = Object.values(game.social ?? {}).flatMap(group => group.map(contact => contact.name));
  const privateNames = Object.values(game.privateLives ?? {}).flatMap(life => life.contact ? [life.contact.name] : []);
  const used = new Set([...game.people.map(person => person.name), ...registered,
    ...privateNames, ...(game.affairs ?? []).map(person => person.name), ...(options.exclude ?? [])]);
  const draw = random();
  const opposite = draw < oppositeContactChance;
  const look = options.look ?? (opposite ? (actor.look === 'man' ? 'woman' : 'man') : actor.look);
  const pool = contacts.filter(person => person.look === look);
  const portion = options.look ? draw : opposite ? draw / oppositeContactChance :
    (draw - oppositeContactChance) / (1 - oppositeContactChance);
  const details = pool[Math.floor(portion * pool.length)];
  const name = generatedName(details.look, used, random);
  const age = sampleContactAge(ageIn(game, actor), random);
  const org = options.workplace ? {
    company: options.workplace, connection: 'coworker' as const, industry: actor.industry,
    job: actor.industry === '餐饮服务' || actor.industry === '休闲娱乐' ? '店务专员' :
      actor.industry === '教育' ? '教务老师' : '业务专员',
    wage: Math.max(36000, Math.round(actor.wage * (.85 + .3 * random()) / 1200) * 1200),
  } : undefined;
  const wage = org?.wage ?? Math.round(details.wage * (.85 + .45 * random()) / 1200) * 1200;
  const savings = Math.round(wage * (.15 + random() * .6) * Math.min(7, Math.max(1, age - 19)) / 500) * 500;
  return { ...details, ...org, name, wage, savings, birthYear: game.year - age, birthMonth: game.month,
    history: [{ year: game.year, month: game.month, text: '在' + place + '与' + actor.name + '初次相遇。' }],
    compatibility: options.closer ? 84 + Math.floor(random() * 15) : 52 + Math.floor(random() * 29) };
}

const contactAgeBands = [
  { cumulative: .70, minGap: 0, maxGap: 2 },
  { cumulative: .95, minGap: 3, maxGap: 5 },
  { cumulative: .997, minGap: 6, maxGap: 10 },
  { cumulative: .9998, minGap: 11, maxGap: 20 },
  { cumulative: 1, minGap: 21, maxGap: 35 },
];

function sampleContactAge(actorAge: number, random: Random) {
  const referenceAge = Math.max(18, Math.min(maxAge - 1, actorAge));
  const draw = random();
  const band = contactAgeBands.find(entry => draw < entry.cumulative) ?? contactAgeBands[contactAgeBands.length - 1];
  const ages = Array.from({ length: maxAge - 18 }, (_, index) => index + 18).filter(age => {
    const gap = Math.abs(age - referenceAge);
    return gap >= band.minGap && gap <= band.maxGap;
  });
  return pick(ages, random);
}

function interviewFor(game: Game, person: Person, random: Random, job = pickJob(person, ageIn(game, person), random)) {
  const match = jobMatch(person, job, ageIn(game, person));
  const salary = Math.round(jobs[job].salary * (.76 + random() * .49 + match.payFactor) / 100) * 100;
  return { kind: 'interview' as const, job, applicantId: person.id, salary };
}

export function canSeekWork(game: Game, person: Person) {
  const age = ageIn(game, person);
  return (age >= 18 || (age >= 16 && !!person.education?.leftSchool)) && isAlive(game, person) && canGuide(game, person);
}

export function canApplyForJobs(game: Game, person: Person) {
  return canSeekWork(game, person) && !isCivilServant(person);
}

function meeting(game: Game, actor: Person, place: string, random: Random, settings: {
  workplace?: string; friendsOnly?: boolean; metAt?: VenueId; scene?: NightclubScene;
} = {}): LifeEvent {
  const person = { ...candidate(game, actor, random, place, { workplace: settings.workplace }), metAt: settings.metAt };
  return { kind: 'meeting', actorId: actor.id, person, scene: settings.scene, place, rematched: false, friendsOnly: settings.friendsOnly };
}

function nightclubHost(game: Game, visitor: Person, look: Look, random: Random): Contact {
  const portrait = look === 'man' ? 'nightclub-man' : 'nightclub-woman';
  const age = ageIn(game, visitor);
  const previous = contactsFor(game, visitor.id).find(person => {
    const hostAge = ageIn(game, person);
    return person.portrait === portrait && hostAge >= 18 && hostAge < maxAge && Math.abs(hostAge - age) <= 5;
  });
  if (previous && random() < .45) return previous;
  const person = candidate(game, visitor, random, venues.nightclub.name, { look });
  return { ...person, portrait, metAt: 'nightclub',
    job: '包厢活动主持', company: venues.nightclub.name, industry: jobs.nightclub.industry, wage: 96000,
    hobby: look === 'man' ? '桌游' : '纸牌游戏' };
}

function gathering(game: Game, actor: Person, random: Random, workplace?: string): LifeEvent {
  const place = workplace ? workplace + '的公司聚会' : '朋友组织的聚会';
  const count = 2 + Math.floor(random() * 3);
  const people: Contact[] = [];
  for (let index = 0; index < count; index++) {
    people.push(candidate(game, actor, random, place, {
      workplace: index < 2 ? workplace : undefined, exclude: people.map(contact => contact.name),
    }));
  }
  return { kind: 'gathering', actorId: actor.id, place, people };
}

function randomEvent(game: Game, random: Random): LifeEvent {
  const active = activePerson(game);
  const alive = isAlive(game, active);
  const partner = alive ? livingPartner(game, active) : undefined;
  const children = alive ? childrenAtHome(game, active).filter(child => ageIn(game, child) >= 5) : [];
  const moves = familyMoves(game).filter(action => !action.disabled);
  const career = careerPeople(game);
  const applicants = career.filter(person => person.seekingJob && !isCivilServant(person) && !inHigherEducation(person));
  if (applicants.includes(active) && game.log.length === 1) return interviewFor(game, active, random);
  if (partner && intimacy(game, active.id, partner.id) <= reconciliationThreshold && random() < .27) {
    return { kind: 'divorce', partnerId: partner.id, initiatedBy: 'partner' };
  }

  const employees = career.filter(person => isPayrollJob(person, ageIn(game, person)));

  const social = career.filter(person => ageIn(game, person) >= 18);
  const single = social.filter(person => canStartRelationship(game, person));
  const invitations = social.flatMap(actor => socialRecommendations(game, actor.id));
  const moneyContacts = game.year * 12 + game.month - (game.lastMoneyRequestAt ?? 0) >= 6
    ? social.flatMap(actor => contactsFor(game, actor.id).filter(contact => ageIn(game, contact) < maxAge &&
      !game.moneyFollowups?.some(item => item.actorId === actor.id && item.contactName === contact.name))
      .map(contact => ({ actor, contact }))) : [];
  const movesByKind = {
    marriage: moves.filter(action => action.move.type === 'marry'),
    child: moves.filter(action => action.move.type === 'child'),
  };
  const kinds: LifeEvent['kind'][] = ['life', 'life', 'life', 'life', 'life', 'life'];
  if (applicants.length) kinds.push('interview', 'interview', 'interview');
  if (employees.length) kinds.push('work-challenge', 'work-challenge');
  if (single.some(person => contactsFor(game, person.id).length < 5)) kinds.push('meeting');
  if (social.some(person => contactsFor(game, person.id).length < 3)) kinds.push('gathering');
  if (moneyContacts.length) kinds.push('money-request');
  if (invitations.length) kinds.push('social-invite');
  if (partner) kinds.push('couple-weekend', 'couple-dispute', 'couple-dispute');
  if (children.length) kinds.push('child-invitation', 'child-invitation');
  if (movesByKind.marriage.length) kinds.push('marriage');
  if (movesByKind.child.length) kinds.push('child');

  const kind = pick(kinds, random);
  switch (kind) {
    case 'interview': return interviewFor(game, pick(applicants, random), random);
    case 'work-challenge': {
      const worker = pick(employees, random);
      const publicService = isCivilServant(worker);
      const count = (publicService ? civilWorkChallenges : workChallenges).length;
      return { kind: 'work-challenge', workerId: worker.id, challenge: Math.floor(random() * count), publicService };
    }
    case 'couple-weekend':
    case 'couple-dispute': return partner ? { kind, relativeId: partner.id } : { kind: 'life', index: 0 };
    case 'child-invitation': return { kind: 'child-invitation', relativeId: pick(children, random).id };
    case 'meeting': return meeting(game, pick(single.filter(person => contactsFor(game, person.id).length < 5), random), pick(meetingPlaces, random), random);
    case 'gathering': {
      const actor = pick(social.filter(person => contactsFor(game, person.id).length < 3), random);
      const workplace = workplaceOutlook(game, actor, ageIn(game, actor));
      return gathering(game, actor, random, workplace && random() < .48 ? workplace.company : undefined);
    }

    case 'money-request': {
      const { actor, contact } = pick(moneyContacts, random);
      const venueContact = contact.metAt === 'bar' || contact.metAt === 'nightclub';
      const amount = (venueContact ? 12 : 7) * 100 + Math.floor(random() * (venueContact ? 39 : 26)) * 100;
      return { kind: 'money-request', actorId: actor.id, contactName: contact.name, metAt: contact.metAt, amount };
    }
    case 'social-invite': {
      const { actorId, contactName, activity } = pick(invitations, random);
      return { kind, actorId, contactName, activity };
    }
    case 'marriage':
    case 'child': {
      const move = pick(movesByKind[kind], random).move;
      const actorId = 'actorId' in move ? move.actorId : undefined;
      return kind === 'child' ? { kind, actorId } : { kind, actorId, contactName: 'contactName' in move ? move.contactName : undefined };
    }
    default: {
      const options = lifeEvents.flatMap((event, index) => index > 0 && !(event.privateWork && isCivilServant(active)) ? [index] : []);
      return { kind: 'life', index: pick(options, random) };
    }
  }
}

function deathCause(game: Game, person: Person, random: Random): Death['cause'] | undefined {
  if (person.id === activePerson(game).id) return;
  const age = ageIn(game, person);
  if (age >= maxAge) return '自然老去';
  const chance = random();
  const stats = characterStats(person);
  if (chance < .000035) return '意外';
  const illness = Math.max(0, 44 - stats.health) ** 2 * .0000015 * (age < 50 ? .2 : age < 70 ? .65 : 1.5);
  if (chance < .000035 + illness) return '疾病';
  if (person.depression && (person.lowMoodMonths ?? 0) >= 10 && stats.mood <= 12 &&
      (person.supportThrough ?? 0) < game.year * 12 + game.month && chance > .2 && chance < .201) return '心理危机';
  if (age >= 83 && chance > .95 && chance < .95 + (age - 81) * .004) return '自然老去';
}

function progressMood(person: Person, month: number): Person {
  const mood = characterStats(person).mood;
  const months = mood < 28 ? (person.lowMoodMonths ?? 0) + 1 : mood >= 45 ? 0 : Math.max(0, (person.lowMoodMonths ?? 0) - 1);
  if (!months && !person.lowMoodMonths && !person.depression) return person;
  const depression = months >= 4 || (!!person.depression && (mood < 48 || months > 0));
  return { ...person, lowMoodMonths: months, depression, ...(mood < 50 && (person.supportThrough ?? 0) >= month ?
    { stats: withStats(person, { mood: 3 }).stats } : {}) };
}

function supportPerson(game: Game, personId: number) {
  const person = workSubject(game, personId);
  if (!person || !canGuide(game, person) || !person.depression || !isAlive(game, person)) return game;
  return note(updatePerson(game, person.id, member => withStats({ ...member,
    supportThrough: game.year * 12 + game.month + 5 }, { mood: 8 })), person.name + '开始获得持续陪伴和专业支持。', person.id);
}

function ceremonyGift(game: Game, person: Person, ceremony: 'wedding' | 'funeral', random: Random) {
  const close = game.people.filter(relative => relative.id !== person.id && !relative.movedOut && isAlive(game, relative) &&
    isCloseFamily(game, person, relative)).length;
  const known = contactsFor(game, person.id).filter(contact => ageIn(game, contact) < maxAge).length;
  const attendance = Math.min(28, 2 + close + Math.ceil(known * .45));
  const amount = attendance * (ceremony === 'wedding' ? 300 : 170) + Math.floor(random() * attendance) * 100;
  return amount;
}

function advancePrivateLives(game: Game, month: number, random: Random): Game {
  let next = game;
  const main = activePerson(game);
  const partnerId = livingPartner(game, main)?.id;
  const privateLives: Record<number, PrivateLife> = {};
  let clue: LifeEvent | undefined;
  for (const person of game.people) {
    if (canGuide(game, person) || person.movedOut || person.nonresident || !isAlive(game, person)) continue;
    const age = ageIn(game, person);
    const employment = workplaceOutlook(game, person, age);
    if (employment && month - (person.jobSince ?? 0) >= 6 && random() < employment.monthlyChance) {
      next = updatePerson(adjust(next, Math.round(person.wage / 12), 0), person.id, member =>
        withStats({ ...member, wage: 0, job: undefined, company: undefined, industry: undefined, seekingJob: true }, { mood: -8 }));
    } else if (person.seekingJob && !isCivilServant(person) && age >= 18 && age < retirementAge(person) && random() < (person.wage ? .055 : .18)) {
      const opening = interviewFor(game, person, random);
      const job = jobs[opening.job];
      if (opening.salary * 12 > person.wage) {
        next = updatePerson(next, person.id, member => ({ ...member, wage: opening.salary * 12, industry: job.industry,
          job: job.title, company: job.company, jobSince: month, seekingJob: false, jobRank: 0, lastPromotion: undefined }));
      }
    }
    const spouse = livingPartner(game, person);
    if (!spouse || age < 18) continue;
    const previous = game.privateLives?.[person.id];
    const life = previous?.partnerId === spouse.id ? previous : { partnerId: spouse.id, bond: 0 };
    if (!life.affair && random() < (life.bond ? .105 : .055)) {
      const contact = life.contact ?? candidate({ ...next, privateLives: { ...next.privateLives, ...privateLives } }, person, random,
        employment && random() < .45 ? employment.company + '的聚会' : '朋友的聚会');
      const bond = life.bond + 12 + Math.floor(random() * 15);
      const risk = Math.max(.025, .20 - intimacy(game, person.id, spouse.id) * .00155);
      privateLives[person.id] = { ...life, contact, bond, affair: bond >= 65 && random() < risk };
    } else {
      privateLives[person.id] = life;
    }
    if (person.id === partnerId && !game.event && !life.reviewed && game.verifiedInfidelity !== person.id &&
        life.bond >= 32 && random() < (life.affair ? .17 : .025)) {
      clue = { kind: 'marital-clue', partnerId: person.id };
    }
  }
  return { ...next, privateLives, event: next.event ?? clue ?? null };
}

function continueQueued(game: Game): Game {
  const [death, ...deathQueue] = game.deathQueue ?? [];
  if (death) return { ...game, event: death, deathQueue };
  const [event, ...educationQueue] = game.educationQueue ?? [];
  return { ...game, event: event ?? null, educationQueue };
}

function monthlyLayoff(game: Game, month: number, random: Random): LifeEvent | null {
  if (game.lastLayoffAt !== undefined && month - game.lastLayoffAt < 4) return null;
  const affected = careerPeople(game).filter(person => {
    if (month - (person.jobSince ?? 0) < 6) return false;
    const outlook = workplaceOutlook(game, person, ageIn(game, person));
    return outlook && random() < outlook.monthlyChance;
  });
  if (!affected.length) return null;
  return { kind: 'layoff', workerId: affected.length === 1 ? affected[0].id : pick(affected, random).id };
}

function entertainmentContact(person: MoneyContact) {
  return person.metAt === 'bar' || person.metAt === 'nightclub';
}

function removeMoneyFollowup(game: Game, item: MoneyFollowup): Game {
  return { ...game, moneyFollowups: game.moneyFollowups?.filter(entry => entry !== item) };
}

function discoverFraud(game: Game, item: MoneyContact): Game {
  const { actorId, contactName, amount, metAt } = item;
  const event = { kind: 'fraud-discovered' as const, actorId, contactName, amount, metAt };
  return note({ ...updateTraits(game, actorId, { mood: -9 }), event },
    '核对后发现，转给' + contactName + '的 ' + money(amount) + ' 涉及诈骗。', actorId);
}

function advanceMoneyFollowups(game: Game, month: number, random: Random): Game {
  if (!game.moneyFollowups?.length) return game;
  const moneyFollowups = game.moneyFollowups.filter(item => item.kind !== 'loan' || !item.missed || month - item.dueAt <= 6);
  const next = moneyFollowups.length === game.moneyFollowups.length ? game : { ...game, moneyFollowups };
  const item = moneyFollowups.find(item => item.dueAt <= month && (item.kind === 'police' || !item.missed));
  if (!item) return next;
  const cleared = removeMoneyFollowup(next, item);
  const actor = workSubject(game, item.actorId);
  if (!actor || !canGuide(game, actor)) return cleared;
  if (item.kind === 'police') {
    const { abroad, recovered, actorId, contactName, amount, metAt } = item;
    return { ...cleared, event: { kind: 'police-update', abroad, recovered, actorId, contactName, amount, metAt } };
  }
  if (!item.fraud) return note(adjust(cleared, item.amount, 0), item.contactName + '归还了 ' + money(item.amount) + '。', item.actorId);
  if (random() < (entertainmentContact(item) ? .54 : .43)) return discoverFraud(cleared, item);
  return { ...next, moneyFollowups: moneyFollowups.map(entry => entry === item ? { ...item, missed: true } : entry) };
}

export function checkSocialTransfers(game: Game, random: Random = Math.random): Game {
  const month = game.year * 12 + game.month;
  if (game.event || game.lastMoneyReviewAt === month) return game;
  const next = { ...game, lastMoneyReviewAt: month };
  const item = game.moneyFollowups?.find(entry => {
    const actor = workSubject(game, entry.actorId);
    return actor && canGuide(game, actor) && entry.kind === 'loan' && entry.missed && !entry.reviewed && month - entry.dueAt <= 6;
  });
  if (item && random() < .56) return discoverFraud(removeMoneyFollowup(next, item), item);
  return note(item ? { ...next, moneyFollowups: next.moneyFollowups?.map(entry => entry === item ? { ...item, reviewed: true } : entry) } : next,
    '核对了近期往来款，暂时没发现异常。');
}

function receiveAffairGifts(game: Game, previous: Game, random: Random): Game {
  const active = activePerson(game);
  if (!game.lastSettlement || !game.affairs?.length || !isAlive(game, active) || !livingPartner(game, active)) return game;
  let next = game;
  let affairGifts = 0;
  const contacts = contactsFor(previous, active.id);
  for (const affair of game.affairs) {
    const contact = contacts.find(entry => entry.name === affair.name) ?? affair;
    const wage = contactWage(previous, contact);
    if (!wage || playerLoverWage(previous, contact) || random() >= .25) continue;
    const gift = Math.round(wage * (.08 + random() * .10));
    if (!gift) continue;
    affairGifts += gift;
    next = note(adjust(next, gift, 0), contact.name + '从当月工资里拿出 ' + money(gift) + ' 赠给了' + active.name + '。', active.id);
  }
  return affairGifts ? { ...next, lastSettlement: { ...game.lastSettlement, affairGifts } } : game;
}

function settleVentures(game: Game, random: Random): Game {
  if (!game.ventures?.length || !game.lastSettlement) return game;
  let next = game;
  let ventureIncome = 0;
  const ventures: SocialVenture[] = [];
  for (const project of game.ventures) {
    const income = Math.round(project.average * (.65 + random() * .7) / 10) * 10;
    ventureIncome += income;
    const settled = { ...project, earned: project.earned + income, monthsLeft: project.monthsLeft - 1 };
    if (settled.monthsLeft) ventures.push(settled);
    else {
      const net = settled.earned - settled.capital;
      const actor = workSubject(game, project.actorId);
      if (actor && canGuide(game, actor)) next = note(next, '与' + project.contactName + '合伙的小生意结算了，' +
        (net < 0 ? '亏损 ' : '净收益 ') + money(Math.abs(net)) + '。', project.actorId);
    }
  }
  return { ...adjust(next, ventureIncome, 0), ventures, lastSettlement: { ...game.lastSettlement, ventureIncome } };
}

function monthlySocial(game: Game, month: number, random: Random): Game {
  const people = careerPeople(game).filter(person => ageIn(game, person) >= 18);
  const entries = people.flatMap(actor => contactsFor(game, actor.id).filter(contact => ageIn(game, contact) < maxAge)
    .map(contact => ({ actor, contact })));
  if (!entries.length) return game;
  const dated = entries.filter(({ actor, contact }) => (contact.affection ?? 0) >= 45 || isAffair(game, actor, contact));
  const nonmarital = dated.filter(({ actor, contact }) => (contact.dating || isAffair(game, actor, contact)) &&
    actor.look !== contact.look && ageIn(game, actor.look === 'woman' ? actor : contact) < 50 &&
    !hadBirthThisYear(game, actor));
  const space = household(game);
  if (nonmarital.length && space.count < space.beds && month - (game.lastNonmaritalAt ?? 0) >= 12 && random() < .006) {
    const { actor, contact } = pick(nonmarital, random);
    return { ...game, lastNonmaritalAt: month, event: { kind: 'nonmarital-child', actorId: actor.id, contactName: contact.name } };
  }
  if (dated.length && month - (game.lastDateInviteAt ?? 0) >= 4 && random() < .13) {
    const { actor, contact } = pick(dated, random);
    return { ...game, lastDateInviteAt: month, event: { kind: 'date', actorId: actor.id,
      contactName: contact.name, hostPays: random() < .43 + (contact.affection ?? contact.compatibility / 2) * .004 } };
  }
  const holiday = [1, 2, 10, 12].includes(game.month);
  const peopleWithGifts = holiday ? entries : dated;
  if (peopleWithGifts.length && month - (game.lastGiftAt ?? 0) >= 3 && random() < (holiday ? .35 : .075)) {
    const { actor, contact } = pick(peopleWithGifts, random);
    const cash = random() < (holiday ? .53 : .35);
    const amount = cash ? pick([100, 200, 300, 500, 800, 1200], random) : 0;
    const item = cash ? undefined : pick(holiday ? ['节日礼盒', '手工茶点', '当季鲜花'] : ['手写明信片', '一本新书', '一束鲜花'], random);
    return { ...game, lastGiftAt: month, event: { kind: 'contact-gift', actorId: actor.id, contactName: contact.name, amount, item } };
  }
  return game;
}

function formerPartners(game: Game) {
  const active = activePerson(game);
  return isAlive(game, active) ? game.people.filter(person =>
    active.formerPartnerIds?.includes(person.id) && person.movedOut && isAlive(game, person)) : [];
}

function canRemarry(game: Game, former: Person) {
  const active = activePerson(game);
  return !!active.formerPartnerIds?.includes(former.id) && former.movedOut && canStartRelationship(game, active) &&
    isAlive(game, former) && ageIn(game, former) >= 18 && !livingPartner(game, former);
}

function remarriageBlock(game: Game, former: Person) {
  if (!canRemarry(game, former)) return '双方均需为单身';
  const { count, beds } = household(game);
  if (count >= beds) return '住处已满，先腾出一个入住名额';
  if (game.money < weddingCost) return '婚礼预算需要 ' + money(weddingCost);
}

function monthlyFormerContact(game: Game, month: number, random: Random): Game {
  const active = activePerson(game);
  const former = formerPartners(game).find(person => {
    if (month - (game.lastFormerContactAt?.[person.id] ?? 0) < 6 || spentTimeThisMonth(game, active.id, person.id)) return false;
    return random() < .02 + intimacy(game, active.id, person.id) * .0014;
  });
  if (!former) return game;
  return { ...game, lastFormerContactAt: { ...game.lastFormerContactAt, [former.id]: month },
    event: { kind: 'former-contact', partnerId: former.id } };
}

export function advance(game: Game, random: Random = Math.random): Game {
  if (!canAdvance(game)) return game;
  const year = game.month === 12 ? game.year + 1 : game.year;
  const month = game.month % 12 + 1;
  const monthNumber = year * 12 + month;
  const { net, wages, pensions, loverWages, childSupport, rent, costs, tuition, profit, moodBonus } = household(game);
  const settlement: Settlement = { year: game.year, month: game.month, wages, pensions, loverWages, childSupport, rent, costs, tuition, profit };
  let next: Game = { ...adjust(game, net, 0), year, month, eventIn: Math.max(0, game.eventIn - 1),
    housing: trackOwnedHomes(game).housing,
    lastSettlement: settlement };
  const educationQueue = [...(game.educationQueue ?? [])];
  const deathQueue = [...(game.deathQueue ?? [])];
  const protagonist = activePerson(game);
  const spouseId = livingPartner(game, protagonist)?.id;
  let moodNoticeId: number | undefined;
  if (month === 1) next = note(next, '新一年到了，家里的收支已经按月记进账本。');
  for (const person of game.people) {
    if (!isAlive(game, person)) continue;
    const age = ageIn(next, person);
    const previousAge = ageIn(game, person);
    const worked = recordWorkMonth(person, previousAge, game.year * 12 + game.month);
    const progressed = progressMood(worked, monthNumber);
    if (progressed !== person) next = updatePerson(next, person.id, () => progressed);
    if (progressed.depression && !person.depression && canGuide(next, person)) moodNoticeId ??= person.id;
    const cause = deathCause(next, progressed, random);
    if (cause) {
      const inheritance = person.id === spouseId ? Math.max(0, person.personalEstate ?? 0) : undefined;
      const inherited = inheritance ? { ...adjust(next, inheritance, 0), lastSettlement: { ...settlement, inheritance } } : next;
      next = updatePerson(inherited, person.id, member => ({ ...member, death: { year, month, cause }, seekingJob: false,
        personalEstate: inheritance === undefined ? member.personalEstate : undefined }));
      next = finishCourtships(next, person.id);
      const survivor = livingPartner(game, person);
      if (survivor) {
        for (const contact of contactsFor(next, survivor.id).filter(member => member.affair)) {
          next = saveContact(next, survivor.id, { ...contact, affair: undefined, affection: undefined });
        }
      }
      if (person.id === activePerson(next).id || person.id === activePerson(next).partnerId) next = finishPlayerAffairs(next);
      const event: DeathNotice = { kind: 'death', personId: person.id, inheritance };
      if (playerEvent(next, event)) deathQueue.push({ ...event, honorarium: ceremonyGift(game, person, 'funeral', random) });
      continue;
    }
    const expired = contactsFor(next, person.id).filter(contact => contact.affection !== undefined && ageIn(next, contact) >= maxAge);
    for (const contact of expired) {
      next = note(saveContact(next, person.id, { ...contact, affection: undefined, dating: undefined, affair: undefined }),
        person.name + '收到' + contact.name + '离世的消息。', person.id);
    }
    if (!person.movedOut && !person.nonresident) {
      const progress = progressEducation(progressed, age, previousAge, monthNumber, random);
      if (canGuide(next, person)) {
        if (progress.person !== progressed) next = updatePerson(next, person.id, () => progress.person);
        educationQueue.push(...progress.events);
        if (progress.milestone) next = note(next, progress.milestone, person.id);
      } else if (person.parentId !== undefined) {
        let student = progress.person;
        for (const event of progress.events) {
          if (event.kind === 'talent-club') continue;
          let resolution = resolveEducation(event, student, event.kind === 'study-support' ? 2 : 0, monthNumber);
          while (resolution.followUp) resolution = resolveEducation(resolution.followUp, resolution.person, 0, monthNumber);
          student = resolution.person;
        }
        if (student !== progressed) next = updatePerson(next, person.id, () => student);
      }
    }
    if (person.graduateAt !== undefined && monthNumber >= person.graduateAt) {
      next = updatePerson(next, person.id, member => withStats({ ...member, graduateAt: undefined, edu: '硕士研究生' }, { skill: 15 }));
      if (canGuide(next, person)) next = note(next, person.name + '完成硕士学业，获得了硕士学历。', person.id);
    }
    if (age === previousAge) continue;
    if (age === retirementAge(person) && !person.workingAfterRetirement && !person.movedOut && !person.nonresident) {
      next = updatePerson(next, person.id, member => ({ ...member, seekingJob: false }));
      if (canGuide(next, person) || person.id === spouseId) {
        const pension = pensionFor(progressed, age);
        next = note(next, person.name + '退休了。' + (pension ? '每月退休金为 ' + money(pension) + '。' : ''), person.id, protagonist.id);
      }
    }
    if (age > 65) next = updateTraits(next, person.id, { health: -1 });
  }
  if (moodBonus > 0) {
    next = { ...next, people: next.people.map(person => !person.movedOut && !person.nonresident && isAlive(next, person) && person.stats?.mood !== 100
      ? withStats(person, { mood: person.depression ? Math.min(1, moodBonus) : moodBonus }) : person) };
  }
  next = receiveAffairGifts(next, game, random);
  next = settleVentures(next, random);
  if (next.money < -2500 && net < 0 && monthNumber - (game.lastHardshipAt ?? 0) >= 4) {
    const student = next.people.find(person => {
      const age = ageIn(next, person);
      return canGuide(next, person) && isAlive(next, person) && age >= 14 && age < 18 && tuitionFor(person, age) > 0;
    });
    if (student) {
      const forced = next.money < -12000 && (student.education?.school?.tier ?? 0) === 0;
      const events = educationQueue.filter(event => event.studentId !== student.id);
      educationQueue.splice(0, educationQueue.length, { kind: 'education-hardship', studentId: student.id, forced }, ...events);
      next = { ...next, lastHardshipAt: monthNumber };
    }
  }
  next = { ...next, deathQueue, educationQueue };
  if (deathQueue.length || educationQueue.length) return continueQueued(next);
  const inspected = housingInspection(next, random);
  if (inspected) return { ...next, event: { kind: 'housing-inspection', homeId: inspected.id }, lastHousingNoticeYear: year };
  next = advanceMoneyFollowups(next, monthNumber, random);
  if (next.event) return next;
  const active = activePerson(next);
  const partner = isAlive(next, active) ? livingPartner(next, active) : undefined;
  const affairs = next.affairs?.filter(contact => ageIn(next, contact) < maxAge) ?? [];
  if (next.affairs && affairs.length < next.affairs.length) next = { ...next, affairs };
  if (partner && affairs.length && random() < affairRisk(affairs.length) / 100) {
    const contact = pick(affairs, random);
    const chance = Math.min(.9, .3 + (100 - intimacy(next, active.id, partner.id)) * .005 + affairs.length * .08);
    return { ...next, event: { kind: 'affair-found', partnerId: partner.id, contactName: contact.name, wantsDivorce: random() < chance } };
  }
  const layoff = monthlyLayoff(next, monthNumber, random);
  if (layoff) return { ...next, event: layoff, lastLayoffAt: monthNumber };
  if (moodNoticeId !== undefined && next.people.some(person => person.id === moodNoticeId && isAlive(next, person))) {
    return { ...next, event: { kind: 'low-mood', personId: moodNoticeId } };
  }
  for (const worker of careerPeople(next)) {
    const promotion = promotionFor(worker, ageIn(next, worker), monthNumber, random);
    if (promotion) return { ...next, event: { kind: 'promotion', workerId: worker.id, ...promotion } };
  }
  next = advancePrivateLives(next, monthNumber, random);
  if (!next.event) next = monthlyFormerContact(next, monthNumber, random);
  if (!next.event) next = monthlySocial(next, monthNumber, random);
  if (next.eventIn === 0 && canAdvance(next)) next = { ...next, event: randomEvent(next, random) };
  return next;
}

export function fastForward(game: Game, random: Random = Math.random): Game {
  let next = game;
  for (let months = 13 - game.month; months > 0 && canAdvance(next); months--) next = advance(next, random);
  return next;
}

export function toggleJobSearch(game: Game, applicantId = game.currentId) {
  const applicant = careerPeople(game).find(person => person.id === applicantId);
  if (game.event || !applicant || !canApplyForJobs(game, applicant)) return game;
  const seekingJob = !applicant.seekingJob;
  const people = game.people.map(person => person.id === applicant.id ? { ...person, seekingJob } : person);
  return note({ ...game, people, eventIn: seekingJob ? Math.min(game.eventIn, 2) : game.eventIn },
    applicant.name + (seekingJob ? '更新了简历，开始等面试消息。' : '暂停了求职。'), applicant.id);
}

export function buyProperty(game: Game, id: PropertyId) {
  const property = properties.find(item => item.id === id);
  if (game.event || !property || game.owned.includes(id) || game.money < property.price) return game;
  return trackOwnedHomes(note({ ...adjust(game, -property.price, 0), owned: [...game.owned, id] }, '家里置办了' + property.name + '。'));
}

export function canSellProperty(game: Game, id: PropertyId) {
  return game.owned.includes(id) && housingCapacity(game, game.owned.filter(item => item !== id)) >= household(game).count;
}

export function sellProperty(game: Game, id: PropertyId): Game {
  const property = properties.find(item => item.id === id);
  if (game.event || !property || !canSellProperty(game, id)) return game;
  const price = propertyResale(game, property);
  return note({ ...adjust(game, price, 0), owned: game.owned.filter(item => item !== id), housing: removeHousingRecords(game, [id]) },
    '家里出售了' + property.name + '，到账 ' + money(price) + '。');
}

export function upgradeHome(game: Game, id: ResidenceId, kind: HousingWork): Game {
  const home = residenceById(id);
  const status = game.housing?.[id];
  if (game.event || !home || !game.owned.includes(id) || (kind === 'expand' ? status?.expanded : status?.renovated)) return game;
  const cost = housingWorkCost(home, kind);
  if (game.money < cost) return game;
  const result = recordHousingWork(adjust(game, -cost, 0), id, kind);
  const change = kind === 'expand' ? '扩建了' + home.name + '，增加 ' + expansionBeds(home) + ' 个居住名额。' : '翻新了' + home.name + '，改善了居住条件。';
  return note(result, '家里花了 ' + money(cost) + '，' + change);
}

export function netWorth(game: Game) {
  const business = game.enterprise ? enterpriseLevels[game.enterprise - 1].capital : 0;
  return game.money + business + properties.reduce((total, item) => game.owned.includes(item.id) ? total + propertyResale(game, item) : total, 0);
}

export function startEnterprise(game: Game): Game {
  const founder = activePerson(game);
  if (game.event || game.enterprise === 2 || !canSeekWork(game, founder)) return game;
  const level = game.enterprise ?? 0;
  const plan = enterpriseLevels[level];
  if (netWorth(game) < plan.threshold || game.money < plan.capital) return game;
  const enterprise = level === 0 ? 1 : 2;
  return note({ ...adjust(game, -plan.capital, 0), enterprise },
    founder.name + '投入 ' + money(plan.capital) + '，' + (enterprise === 1 ? '创办家族企业。' : '成立家族集团并出任董事长。'), founder.id);
}

export function affairRisk(count: number) {
  return count <= 0 ? 0 : Math.min(48, 8 + (count - 1) * 7);
}

export function venueShiftAvailable(game: Game, person: Person) {
  return canApplyForJobs(game, person) && person.lastShift !== game.year * 12 + game.month;
}

export function visitVenue(game: Game, id: VenueId, visitorId: number, action: NightclubScene, random: Random = Math.random): Game {
  const venue = venues[id];
  const visitor = game.people.find(person => person.id === visitorId);
  if (game.event || !visitor || ageIn(game, visitor) < 18 || !canSeekWork(game, visitor)) return game;
  if (action === 'interview') return canApplyForJobs(game, visitor) ? { ...game, event: interviewFor(game, visitor, random, id) } : game;
  const shift = action === 'shift';
  const hosted = action === 'host-man' || action === 'host-woman';
  const cost = hosted ? nightclubHostCost : venue.cost;
  if ((hosted && id !== 'nightclub') || (shift ? !venueShiftAvailable(game, visitor) : game.money < cost)) return game;
  let next = updateTraits(adjust(game, shift ? venue.shift : -cost, 0), visitor.id,
    shift ? { health: -2, skill: 2 } : { mood: hosted ? 16 : venue.mood });
  if (shift) next = updatePerson(next, visitor.id, person => ({ ...person, lastShift: game.year * 12 + game.month }));
  const activity = shift ? '打了一班零工，赚到 ' + money(venue.shift) : hosted
    ? '点了' + (action === 'host-man' ? '男模' : '女模') + '陪聊和游戏，花费 ' + money(cost)
    : venue.activity + '，花费 ' + money(cost);
  next = note(next, visitor.name + '在' + venue.name + activity + '。', visitor.id);
  if (hosted) {
    const person = nightclubHost(next, visitor, action === 'host-man' ? 'man' : 'woman', random);
    return { ...next, event: { kind: 'meeting', actorId: visitor.id, person, scene: action,
      place: venue.name, rematched: true, friendsOnly: true } };
  }
  const scene = id === 'nightclub' ? action : undefined;
  const workplace = workplaceOutlook(game, visitor, ageIn(game, visitor));
  const coworker = workplace && random() < .24 ? workplace.company : undefined;
  if (coworker || random() < .48) {
    return { ...next, event: meeting(next, visitor, venue.name, random, { workplace: coworker, metAt: id, scene,
      friendsOnly: !canStartRelationship(game, visitor) }) };
  }
  return scene ? { ...next, event: { kind: 'nightclub-result', actorId: visitor.id, scene } } : next;
}

export function renameChild(game: Game, id: number, name: string): Game {
  const person = game.people.find(member => member.id === id);
  const normalized = Array.from(name.trim().replace(/\s+/gu, ' ')).slice(0, 18).join('');
  if (game.event || person?.parentId === undefined || !normalized || normalized === person.name ||
      !parentIds(game, person).some(parentId => game.people.some(member => member.id === parentId && canGuide(game, member)))) return game;
  return note(updatePerson(game, id, member => ({ ...member, stats: characterStats(member), name: normalized })),
    person.name + '改名为' + normalized + '。', id);
}

export function nameNewborns(game: Game, names: Record<number, string>): Game {
  if (game.event?.kind !== 'birth') return game;
  return game.event.children.reduce<Game>((current, id) => renameChild(current, id, names[id] ?? ''), { ...game, event: null });
}

export function canTrain(game: Game, person: Person, program: TrainingKind) {
  if (!canSeekWork(game, person) || person.lastTraining === game.year * 12 + game.month) return false;
  if (program === 'graduate') {
    return !person.graduateAt && !inHigherEducation(person) && careerStudy(person).level === 3;
  }
  if (program === 'civil') return !inHigherEducation(person) && !person.graduateAt && !isCivilServant(person) &&
    careerStudy(person).level >= 2;
  return true;
}

export function requestTraining(game: Game, id: number, program: TrainingKind): Game {
  const person = game.people.find(member => member.id === id);
  return !game.event && person && canTrain(game, person, program) ? { ...game, event: { kind: 'training', personId: id, program } } : game;
}

function chanceOfTraining(person: Person, program: TrainingKind) {
  return Math.round(Math.min(92, (program === 'civil' ? 10 : 22) + characterStats(person).skill * .67 + (person.edu?.includes('硕士') ? 9 : 0)));
}

function hadBirthThisYear(game: Game, first: Person, second?: Person) {
  return game.people.some(child => child.birthYear === game.year &&
    parentIds(game, child).some(id => id === first.id || id === second?.id));
}

function createChildren(game: Game, parent: Person, other: Person, random: Random, adopted = false, nonresident = false) {
  const capacity = household(game);
  if (hadBirthThisYear(game, parent, other) || (!nonresident && capacity.count >= capacity.beds)) return game;
  const roll = random();
  const count = nonresident ? 1 : Math.min(capacity.beds - capacity.count, adopted ? 1 : roll < .025 ? 3 : roll < .14 ? 2 : 1);
  const names = new Set([...game.people.map(member => member.name),
    ...Object.values(game.social ?? {}).flatMap(people => people.map(person => person.name))]);
  const firstId = Math.max(...game.people.map(member => member.id)) + 1;
  const children = Array.from({ length: count }, (_, index): Person => {
    const look = random() < .5 ? 'man' : 'woman';
    const name = generatedName(look, names, random, familyName(parent.name));
    names.add(name);
    return { id: firstId + index, name, birthYear: game.year, birthMonth: game.month, wage: 0, look, portrait: look,
      parentId: parent.id, otherParentId: other.id, education: newEducation(), nonresident };
  });
  const next = nonresident ? game : updateTraits(adjust(game, -childCost, 8), parent.id, { mood: 8 });
  return note({ ...next, people: [...next.people, ...children], event: { kind: 'birth', adopted, children: children.map(child => child.id) } },
    children.map(child => child.name).join('、') + (adopted ? '被接回家，成为了家里的新成员。' :
      nonresident ? '出生了，先随另一位家长生活。' : '出生了。'),
    parent.id, other.id, ...children.map(child => child.id));
}

function closePair(game: Game, first: Person, second: Person) {
  const firstPrevious = first.partnerId;
  let prepared = game;
  if (firstPrevious !== undefined && firstPrevious !== second.id) {
    prepared = updatePerson(prepared, firstPrevious, person => ({ ...person, partnerId: undefined,
      formerPartnerIds: [...new Set([...(person.formerPartnerIds ?? []), first.id])] }));
  }
  const linked = updatePerson(prepared, first.id, person => withStats({ ...person, partnerId: second.id, movedOut: false,
    formerPartnerIds: firstPrevious !== undefined && firstPrevious !== second.id
      ? [...new Set([...(person.formerPartnerIds ?? []), firstPrevious])] : person.formerPartnerIds }, { mood: 9 }));
  return updatePerson(linked, second.id, person => withStats({ ...person, partnerId: first.id, movedOut: false, nonresident: false,
    personalEstate: undefined, jointEstateRecorded: true }, { mood: 9 }));
}

function spendTimeWithContact(game: Game, person: Person, contact: Contact, random: Random, date: boolean, cost: number) {
  const bond = contact.affection ?? (isAffair(game, person, contact) ? Math.round(contact.compatibility / 2) : undefined);
  const affection = bond === undefined ? undefined : Math.min(100, bond + Math.round(contact.compatibility / (date ? 4 : 8)));
  const text = person.name + '和' + contact.name + (date ? '约会了，两人又熟悉了一点。' : '见了面，聊了聊近况。');
  const courtship = remember(withStats({ ...contact, affection }, { mood: 4 }), { year: game.year, month: game.month, text });
  const next = note(updateTraits(adjust(game, -cost, date ? 4 : 1), person.id,
    { mood: date ? 4 : 2, charm: 1, communication: 1 }), text, person.id);
  return recordContactVisit(next, person, courtship, random);
}

export function familyMoves(game: Game) {
  const person = activePerson(game);
  const alive = isAlive(game, person);
  const space = household(game);
  const partner = alive ? livingPartner(game, person) : undefined;
  const affairs = game.affairs ?? [];
  const moves: { move: FamilyMove; target: number | `contact:${number}:${string}` | `affair:${string}`; label: string; hint: string; disabled?: boolean }[] = [];
  const full = space.count >= space.beds;
  const month = game.year * 12 + game.month;

  for (const actor of careerPeople(game).filter(member => ageIn(game, member) >= 18)) {
    if (isCivilServant(actor)) {
      moves.push({ move: { type: 'resign-civil-service', id: actor.id }, target: actor.id,
        label: '辞去公务员职务', hint: '确认后离开公职，可以重新投递企业简历' });
    }
    moves.push({ move: { type: 'friends-party', actorId: actor.id }, target: actor.id, label: '参加朋友聚会',
      hint: '聚会预算 ¥160 · 有机会认识几位新朋友', disabled: game.money < gatheringCost });
    if (workplaceOutlook(game, actor, ageIn(game, actor))) {
      moves.push({ move: { type: 'work-party', actorId: actor.id }, target: actor.id, label: '参加公司聚会',
        hint: '公司承担活动费用 · 可能结识其他部门的同事' });
    }
    const companion = livingPartner(game, actor);
    if (companion && (actor.id === person.id || !canGuide(game, companion) || actor.id < companion.id)) {
      const parent = actor.look === 'woman' ? actor : companion;
      const adoption = actor.look === companion.look;
      if (adoption || ageIn(game, parent) < 53) {
        const hadBirth = hadBirthThisYear(game, actor, companion);
        moves.push({ move: { type: 'child', actorId: actor.id }, target: companion.id, label: adoption ? '安排领养' : '迎接新成员',
          hint: hadBirth ? '今年已经迎接过新成员' : full ? '住处已满' : adoption ? '养育准备金 ¥3,800 · 接一位孩子回家' : '养育准备金 ¥3,800 · 有机会迎来双胞胎或三胞胎',
          disabled: hadBirth || full || game.money < childCost });
      }
    }
    const canDate = canStartRelationship(game, actor);
    for (const contact of contactsFor(game, actor.id)) {
      const age = ageIn(game, contact);
      if (age < 18 || age >= maxAge || (actor.id === person.id && affairs.some(known => known.name === contact.name))) continue;
      const target = `contact:${actor.id}:${contact.name}` as const;
      const identity = { actorId: actor.id, contactName: contact.name };
      moves.push({ move: { type: 'meet-contact', ...identity }, target, label: '约见',
        hint: contact.affection === undefined ? '免费 · 散步聊近况' : '免费 · 小幅增加好感' });
      if (isAffair(game, actor, contact)) {
        moves.push({ move: { type: 'date', ...identity }, target, label: '安排约会', hint: '¥180 · 增进感情', disabled: game.money < dateCost });
        moves.push({ move: { type: 'stop-dating', ...identity }, target, label: '结束这段婚外关系', hint: '依然保留联系方式' });
        continue;
      }
      for (const activity of ['dinner', 'hobby'] as const) {
        const details = socialActivities[activity];
        if (canOfferSocial(game, actor, contact, activity)) moves.push({
          move: { type: activity === 'dinner' ? 'invite-dinner' : 'invite-hobby', ...identity }, target,
          label: activity === 'dinner' ? '约一起吃饭' : '约兴趣活动', hint: money(details.cost) + ' · ' + details.effect,
          disabled: game.money < details.cost,
        });
      }
      if (!canDate) {
        if (canReceiveConfession(game, actor, contact)) {
          const visits = recentContactVisits(game, contact).length;
          const talked = contact.lastFeelingsTalkAt === month;
          const ready = visits >= confessionVisits;
          moves.push({ move: { type: 'talk-feelings', ...identity }, target, label: '聊聊彼此的心意',
            hint: talked ? '本月已经聊过这件事' : ready ? '对方可能会表白，接受后可发展为婚外关系' :
              '婚外关系可能从对方表白开始 · 近半年相处进度 ' + visits + ' / ' + confessionVisits + ' 个月',
            disabled: talked || !ready });
        }
        continue;
      }
      if (contact.affection === undefined) {
        moves.push({ move: { type: 'get-to-know', ...identity }, target, label: '进一步了解', hint: '将对方加入正在了解的对象' });
        continue;
      }
      moves.push({ move: { type: 'date', ...identity }, target, label: '安排约会', hint: '¥180 · 增加好感', disabled: game.money < dateCost });
      if (!contact.dating && contact.affection >= 58) moves.push({ move: { type: 'become-couple', ...identity }, target,
        label: '确认恋爱关系', hint: '两人以恋人的身份交往' });
      if (contact.affection >= 70) moves.push({ move: { type: 'marry', ...identity }, target, label: '一起成家',
        hint: full ? '住处已满，先置办其他住宅' : '婚礼预算 ¥6,800 · 其他对象会回到朋友列表', disabled: full || game.money < weddingCost });
      moves.push({ move: { type: 'stop-dating', ...identity }, target, label: '保持朋友关系', hint: '结束进一步了解，仍然可以约见' });
    }
  }

  if (partner) {
    const spent = spentTimeThisMonth(game, person.id, partner.id);
    moves.push({ move: { type: 'partner-time' }, target: partner.id, label: '和' + partner.name + '约会',
      hint: spent ? '本月已安排' : '¥200 · 伴侣亲密度 +7', disabled: spent || game.money < partnerTimeCost });
    moves.push({ move: { type: 'divorce' }, target: partner.id, label: '提出离婚', hint: '确认后会进入财产分配' });
    for (const contact of affairs) {
      moves.push({ move: { type: 'meet-contact', actorId: person.id, contactName: contact.name }, target: `affair:${contact.name}`,
        label: '见一面', hint: '免费 · 小幅增加好感' });
      moves.push({ move: { type: 'date', actorId: person.id, contactName: contact.name }, target: `affair:${contact.name}`,
        label: '安排约会', hint: '¥180 · 增加好感', disabled: game.money < dateCost });
      moves.push({ move: { type: 'end-affair', name: contact.name }, target: `affair:${contact.name}`,
        label: '结束这段婚外关系', hint: '人物档案会保留在认识的人里' });
    }
  }
  if (alive) {
    for (const former of formerPartners(game)) {
      const spent = spentTimeThisMonth(game, person.id, former.id);
      moves.push({ move: { type: 'former-time', id: former.id }, target: former.id, label: '主动联系',
        hint: spent ? '本月已经联系过' : '免费 · 聊聊近况，亲密度 +4', disabled: spent });
      if (canRemarry(game, former)) {
        const block = remarriageBlock(game, former);
        moves.push({ move: { type: 'remarry', id: former.id }, target: former.id, label: '提出复婚',
          hint: block ?? '婚礼预算 ¥6,800 · 对方会考虑是否同意', disabled: Boolean(block) });
      }
    }
    for (const child of childrenAtHome(game, person)) {
      const spent = spentTimeThisMonth(game, person.id, child.id);
      moves.push({ move: { type: 'child-time', id: child.id }, target: child.id, label: '陪伴' + child.name,
        hint: spent ? '本月已安排' : '亲子亲密度 +7', disabled: spent });
    }
  }
  for (const child of game.people.filter(member => member.parentId !== undefined && isAlive(game, member) && canGuide(game, member))) {
    const age = ageIn(game, child);
    if (age >= 6 && age < 18) {
      moves.push({ move: { type: 'training-club', id: child.id }, target: child.id, label: '报名特长培训班', hint: '各项特长可分开累积' });
      moves.push({ move: { type: 'discipline', id: child.id }, target: child.id, label: '管教孩子', hint: '影响性格、表达、主动性和亲子关系' });
      if (age >= 14 && !child.education?.leftSchool) moves.push({ move: { type: 'leave-school', id: child.id }, target: child.id,
        label: '商量提前离校', hint: '停止缴纳学费，开始做社区帮工' });
    }
  }
  for (const member of game.people.filter(member => isAlive(game, member) && canGuide(game, member) && member.depression)) {
    if ((member.supportThrough ?? 0) >= game.year * 12 + game.month) continue;
    moves.push({ move: { type: 'support-person', id: member.id }, target: member.id, label: '安排心理支持', hint: '接下来几个月持续陪伴和寻求专业支持' });
  }
  return moves;
}

export function playFamilyMove(game: Game, move: FamilyMove, random: Random = Math.random): Game {
  if (game.event) return game;
  const protagonist = activePerson(game);
  const actorId = 'actorId' in move ? move.actorId ?? protagonist.id : protagonist.id;
  const contactName = ('contactName' in move ? move.contactName : undefined) ??
    (move.type === 'date' || move.type === 'marry' ? courtshipFor(game, actorId)?.name : undefined);
  const allowed = familyMoves(game).find(item => {
    const current = item.move;
    if (current.type !== move.type) return false;
    if ('id' in current) return 'id' in move && current.id === move.id;
    if ('name' in current) return 'name' in move && current.name === move.name;
    return (!('actorId' in current) || current.actorId === actorId) &&
      (!('contactName' in current) || current.contactName === contactName);
  });
  if (!allowed || allowed.disabled) return game;
  const person = game.people.find(member => member.id === actorId);
  if (!person) return game;
  const contact = contactsFor(game, actorId).find(entry => entry.name === contactName) ??
    (actorId === protagonist.id ? game.affairs?.find(entry => entry.name === contactName) : undefined);
  switch (move.type) {
    case 'partner-time': {
      const partner = livingPartner(game, person);
      if (!partner) return game;
      const next = rememberTimeTogether(adjustIntimacy(adjust(game, -partnerTimeCost, 3), person.id, partner.id, 7), person.id, partner.id);
      return note(next, person.name + '和' + partner.name + '留出了一次两人约会。', person.id, partner.id);
    }
    case 'child-time': {
      const child = game.people.find(member => member.id === move.id);
      if (!child) return game;
      const next = rememberTimeTogether(adjustIntimacy(adjust(game, 0, 3), person.id, child.id, 7), person.id, child.id);
      return note(next, person.name + '给' + child.name + '留了一段一起相处的时间。', person.id, child.id);
    }
    case 'former-time': {
      const former = workSubject(game, move.id);
      if (!former) return game;
      const next = rememberTimeTogether(adjustIntimacy(game, person.id, former.id, 4), person.id, former.id);
      return note(next, person.name + '主动联系了' + former.name + '，两人聊了聊近况。', person.id, former.id);
    }
    case 'divorce': {
      const partner = livingPartner(game, person);
      return partner ? { ...game, event: { kind: 'divorce', partnerId: partner.id, initiatedBy: 'player' } } : game;
    }
    case 'remarry': return { ...game, event: { kind: 'remarriage', partnerId: move.id, initiatedBy: 'player' } };
    case 'friends-party': {
      const next = adjust(game, -gatheringCost, 0);
      return { ...note(next, person.name + '去参加了朋友组织的聚会。', person.id), event: gathering(next, person, random) };
    }
    case 'work-party': {
      const workplace = workplaceOutlook(game, person, ageIn(game, person));
      return workplace ? { ...game, event: gathering(game, person, random, workplace.company) } : game;
    }
    case 'end-affair': return note(finishAffair(game, move.name),
      person.name + '结束了与' + move.name + '的婚外关系。', person.id);
    case 'training-club': return { ...game, event: { kind: 'talent-club', studentId: move.id } };
    case 'resign-civil-service': return { ...game, event: { kind: 'civil-resignation', personId: move.id } };
    case 'discipline': return { ...game, event: { kind: 'discipline', studentId: move.id } };
    case 'leave-school': return { ...game, event: { kind: 'leave-school', studentId: move.id } };
    case 'support-person': return supportPerson(game, move.id);
    case 'invite-dinner':
    case 'invite-hobby': return contact ? openSocialInvitation(game, { actorId, contactName: contact.name,
      activity: move.type === 'invite-dinner' ? 'dinner' : 'hobby' }) : game;
    case 'get-to-know': {
      if (!contact) return game;
      const text = person.name + '想进一步了解' + contact.name + '。';
      const entry = remember({ ...contact, affection: Math.round(contact.compatibility / 2) }, { year: game.year, month: game.month, text });
      return note(saveContact(game, person.id, entry), text, person.id);
    }
    case 'stop-dating': {
      if (!contact) return game;
      const text = person.name + '决定和' + contact.name + '继续做朋友。';
      return note(saveContact(game, person.id, remember({ ...contact, affection: undefined, dating: undefined,
        affair: undefined, declinedConfession: contact.affair || contact.declinedConfession },
        { year: game.year, month: game.month, text })), text, person.id);
    }
    case 'become-couple': {
      if (!contact) return game;
      const text = person.name + '和' + contact.name + '确认了恋爱关系。';
      return note(saveContact(game, person.id, remember({ ...contact, dating: true }, { year: game.year, month: game.month, text })), text, person.id);
    }
    case 'talk-feelings': {
      if (!contact) return game;
      const updated = saveContact(game, person.id, { ...contact, lastFeelingsTalkAt: game.year * 12 + game.month });
      if (random() < .28 + contact.compatibility * .005) return contactConfession(updated, person, contact);
      return note(updated, person.name + '和' + contact.name + '聊起这段关系，对方还需要一点时间。', person.id);
    }
    case 'meet-contact':
    case 'date': {
      if (!contact) return game;
      return spendTimeWithContact(game, person, contact, random, move.type === 'date', move.type === 'date' ? dateCost : 0);
    }
    case 'marry': {
      if (!contact) return game;
      const knownParent = game.people.find(member => member.nonresident && member.name === contact.name);
      const spouse = knownParent ?? initializeWorkHistory({ ...contact, id: Math.max(...game.people.map(member => member.id)) + 1,
        seekingJob: !contact.wage }, game.year * 12 + game.month);
      const joined = closePair({ ...game, people: knownParent ? game.people : [...game.people, spouse] }, person, spouse);
      const gifts = ceremonyGift(game, person, 'wedding', random);
      const savings = contact.savings ?? Math.round(contact.wage * .35 / 100) * 100;
      return note(finishCourtships(adjust(joined, savings + gifts - weddingCost, 9), person.id, contact.name),
        person.name + '与' + contact.name + '结婚了。共同家账并入积蓄 ' + money(savings) + '，收到亲友礼金 ' + money(gifts) + '。', person.id, spouse.id);
    }
    case 'child': {
      const partner = livingPartner(game, person);
      if (!partner) return game;
      return createChildren(game, person, partner, random, person.look === partner.look);
    }
  }
}

function interviewOptions(base: number) {
  const prepared = Math.min(97, base + 18);
  return [
    { label: '直接去面试', detail: '录用概率 ' + base + '%', chance: base, cost: 0 },
    { label: '报名模拟面试再去', detail: '花费 ¥300 · 录用概率 ' + prepared + '%', chance: prepared, cost: 300 },
    { label: '谢绝邀请', detail: '继续等待其他岗位', chance: 0, cost: 0 },
  ];
}

function comparison(person: Person, salary: number) {
  const difference = salary - Math.round(person.wage / 12);
  if (person.wage === 0) return '目前无工作收入';
  if (difference === 0) return '与现职月薪相同';
  return '比现职月薪' + (difference > 0 ? '高 ' : '低 ') + '¥' + Math.abs(difference).toLocaleString('zh-CN');
}

function workSubject(game: Game, id: number) {
  return game.people.find(person => person.id === id);
}

function divisionPlans(game: Game) {
  if (game.event?.kind === 'asset-division' && game.event.share === 0) {
    return [{ properties: [] as PropertyId[], cash: 0, label: '确认裁决，保留家产' }];
  }
  const share = Math.floor(Math.max(0, netWorth(game)) / 2);
  const keep = { properties: [] as PropertyId[], cash: share, label: '保留全部产业，支付补偿' };
  const count = household(game).count - 1;
  let owned = game.owned;
  let cash = share;
  const transferred: PropertyId[] = [];
  for (const item of [...properties].sort((a, b) => propertyResale(game, b) - propertyResale(game, a))) {
    const value = propertyResale(game, item);
    if (!owned.includes(item.id) || value > cash) continue;
    const remaining = owned.filter(id => id !== item.id);
    if (housingCapacity(game, remaining) < count) continue;
    owned = remaining;
    cash -= value;
    transferred.push(item.id);
  }
  return transferred.length ? [keep, { properties: transferred, cash, label: '过户部分产业，补足差额' }] : [keep];
}

function endMarriage(game: Game, partner: Person, plan: ReturnType<typeof divisionPlans>[number]) {
  const active = activePerson(game);
  const bond = intimacy(game, active.id, partner.id);
  const people = game.people.map(person => {
    if (person.id === active.id || person.id === partner.id) {
      const former = person.id === active.id ? partner.id : active.id;
      return { ...person, movedOut: person.id === partner.id, partnerId: undefined,
        personalEstate: person.id === partner.id ? plan.cash + plan.properties.reduce((value, id) => {
          const property = properties.find(item => item.id === id);
          return value + (property ? propertyResale(game, property) : 0);
        }, 0) : undefined,
        formerPartnerIds: [...new Set([...(person.formerPartnerIds ?? []), former])] };
    }
    if (person.parentId !== undefined && person.otherParentId === undefined) {
      const parents = parentIds(game, person);
      if (parents.includes(active.id) && parents.includes(partner.id)) return { ...person, otherParentId: parents[1] };
    }
    return person;
  });
  const transfers = properties.filter(item => plan.properties.includes(item.id)).map(item => item.name);
  const childrenStay = childrenAtHome(game, active).length ? '子女继续留在家中。' : '';
  const separated = { ...adjust(finishPlayerAffairs(game), -plan.cash, -8), people, verifiedInfidelity: undefined, eventIn: 2,
    lastFormerContactAt: { ...game.lastFormerContactAt, [partner.id]: game.year * 12 + game.month },
    housing: removeHousingRecords(game, plan.properties),
    owned: game.owned.filter(id => !plan.properties.includes(id)) };
  return note(adjustIntimacy(separated, active.id, partner.id, bond - intimacy(separated, active.id, partner.id)),
    active.name + '与' + partner.name + '离婚了。' + partner.name + '搬出了家，分得现金 ' + money(plan.cash) +
    (transfers.length ? '及' + transfers.join('、') : '') + '。' + childrenStay, active.id, partner.id);
}

type EventDetails = {
  category: string;
  title: string;
  story: string;
  choices: (EducationChoice & { disabled?: boolean })[];
  courses?: TalentCourse[];
  scene?: NightclubScene;
  person?: Contact;
  people?: Contact[];
  worker?: Person;
  student?: Person;
  relative?: Person;
};

export function eventDetails(game: Game): EventDetails | null {
  const event = game.event;
  if (!event || !playerEvent(game, event)) return null;
  if (isEducationEvent(event)) {
    const student = game.people.find(person => person.id === event.studentId);
    const details = student && educationEventDetails(event, student);
    return details ? { category: '子女培养', ...details, student } : null;
  }
  const dismiss = { label: '改天再说', cost: 0 };
  switch (event.kind) {
    case 'promotion': {
      const worker = workSubject(game, event.workerId);
      if (!worker) return null;
      const civil = isCivilServant(worker);
      return { category: civil ? '公务员晋升' : '职位晋升', title: worker.name + (civil ? '收到了任职通知' : '收到了晋升邀请'), worker,
        story: (civil ? '考核表现和任职年限达到要求，拟任' : '专业能力、沟通表现和在岗经验达到了晋升标准。新职位是') +
          event.title + '，月薪 ' + money(event.salary) + '。',
        choices: [{ label: '接受晋升', cost: 0 }, { label: '暂时留在现岗位', cost: 0 }] };
    }
    case 'civil-resignation': {
      const worker = workSubject(game, event.personId);
      if (!worker) return null;
      return { category: '公务员职业', title: '确认辞去公务员职务？', worker,
        story: worker.name + '离开公职后，当前工资停止计入家账，可以投递企业简历，也可以以后重新参加考公。',
        choices: [{ label: '确认辞职', cost: 0 }, { label: '继续留任', cost: 0 }] };
    }
    case 'low-mood': {
      const relative = workSubject(game, event.personId);
      if (!relative) return null;
      return { category: '身心状态', title: relative.name + '持续感到情绪低落', relative,
        story: '好几个月来，低落的情绪影响了日常生活。专业评估提示可能有抑郁障碍，家里可以安排持续陪伴和专业支持。',
        choices: [{ label: '安排心理支持', cost: 0 }, { label: '先留意近况', cost: 0 }] };
    }
    case 'marital-clue': {
      const relative = workSubject(game, event.partnerId);
      if (!relative) return null;
      return { category: '婚姻变动', title: '相处中发现了一点异常', relative,
        story: '最近有几次聊天让你觉得蹊跷。异常也可能只是误会，你可以和对方把这件事谈清楚。',
        choices: [{ label: '核实刚才发现的线索', cost: 0 }, { label: '先继续观察', cost: 0 }] };
    }
    case 'marital-finding': {
      const relative = workSubject(game, event.partnerId);
      if (!relative) return null;
      return { category: '婚姻变动', title: event.verified ? '伴侣的婚外关系得到确认' : '暂未证实婚外关系', relative,
        story: event.verified ? '伴侣承认了' + (event.contactName ? '与' + event.contactName + '的婚外关系' : '这段关系') +
          '。你可以考虑分开，已核实的事实会影响游戏中的分割裁决。' :
          '现有线索不足以确定发生了什么。这次核实结束。',
        choices: event.verified ? [{ label: '考虑提出离婚', cost: 0 }, { label: '暂时维持婚姻', cost: 0 }] : [{ label: '暂时搁置', cost: 0 }] };
    }
    case 'contact-gift': {
      const actor = workSubject(game, event.actorId);
      const person = contactsFor(game, event.actorId).find(contact => contact.name === event.contactName);
      if (!actor || !person) return null;
      return { category: '人情往来', title: person.name + '送来一份心意', person,
        story: actor.name + '收到对方' + (event.item ? '送来的' + event.item : '发来的 ' + money(event.amount) + ' 转账') + '。',
        choices: [{ label: '收下并道谢', cost: 0 }, { label: '婉拒这份心意', cost: 0 }] };
    }
    case 'nonmarital-child': {
      const actor = workSubject(game, event.actorId);
      const person = contactsFor(game, event.actorId).find(contact => contact.name === event.contactName);
      if (!actor || !person) return null;
      return { category: '家庭消息', title: actor.name + '可能有一个婚姻以外的孩子', person,
        story: person.name + '和' + actor.name + '谈到了共同抚养的安排。可以把孩子接到家里，或者按另一方的安排行事。',
        choices: [{ label: '把孩子接回家', cost: 0, detail: '养育准备金 ' + money(childCost) + ' 会计入家账' },
          { label: '孩子暂随另一方生活', cost: 0 }] };
    }
    case 'interview':
    case 'job-offer': {
      const applicant = workSubject(game, event.applicantId);
      if (!applicant) return null;
      if (isCivilServant(applicant)) return { category: '公务员职业', title: '当前正在公职任期', worker: applicant,
        story: '辞去公职后可以重新申请企业岗位。', choices: [{ label: '关闭', cost: 0 }] };
      const job = jobs[event.job];
      const outlook = employmentOutlook(game, job);
      const match = jobMatch(applicant, event.job, ageIn(game, applicant));
      const offer = event.kind === 'job-offer';
      const salary = '月薪 ¥' + event.salary.toLocaleString('zh-CN') + '（' + comparison(applicant, event.salary) + '）';
      return { category: offer ? '录用通知' : '工作机会',
        title: applicant.name + (offer ? '收到录用通知' : '收到面试邀请'),
        scene: event.job === 'nightclub' ? 'interview' : undefined,
        story: job.company + ' · ' + job.title + '，' + salary + '。' +
          (offer ? '' : match.requirement + (match.highlights.length ? ' · ' + match.highlights.join('、') : '') + '。') +
          '公司目前' + outlook.condition.label + '，裁员风险' + outlook.risk + '。' +
          (offer ? '要接受这份工作吗？' : '人事发来了面试邀约。'),
        worker: applicant,
        choices: offer ? [{ label: '接受录用', cost: 0 }, { label: '婉拒这份工作', cost: 0 }] : interviewOptions(match.chance),
      };
    }
    case 'layoff': {
      const worker = workSubject(game, event.workerId);
      if (!worker) return null;
      if (isCivilServant(worker)) return { category: '公务员职业', title: '公职任期继续', worker,
        story: '本次岗位调整未影响' + worker.name + '的公务员职务。', choices: [{ label: '知道了', cost: 0 }] };
      const compensation = Math.round(worker.wage / 12);
      const outlook = workplaceOutlook(game, worker, ageIn(game, worker));
      return { category: '职场变动', title: worker.name + '遇到裁员', worker,
        story: (outlook ? outlook.company + '发布了人员调整通知。' + outlook.condition.reason : '公司缩减了岗位。') +
          worker.name + '的工作收入将停止，公司会一次性发放 ' +
          '¥' + compensation.toLocaleString('zh-CN') + ' 的补偿。',
        choices: [{ label: '领取补偿，开始求职', cost: 0 }, { label: '领取补偿，先休息', cost: 0 }],
      };
    }
    case 'work-challenge': {
      const worker = workSubject(game, event.workerId);
      if (!worker) return null;
      const civil = event.publicService || isCivilServant(worker);
      const challenge = (civil ? civilWorkChallenges : workChallenges)[event.challenge];
      if (!challenge) return null;
      return { category: civil ? '公职事务' : '职场难题', title: challenge.title, worker, story: worker.name + '在工作中遇到了这件事。' + challenge.story,
        choices: challenge.choices.map(choice => ({ label: choice.label, detail: choice.detail, cost: 0 })),
      };
    }
    case 'meeting': {
      const actor = workSubject(game, event.actorId ?? activePerson(game).id);
      if (!actor) return null;
      const host = event.scene === 'host-man' || event.scene === 'host-woman';
      if (host) return { category: '霓光夜总会', title: actor.name + '认识了' + event.person.name, scene: event.scene,
        story: event.person.name + '陪' + actor.name + '聊了会儿天，还玩了几轮' + event.person.hobby + '。散场时，要交换联系方式吗？',
        person: event.person, choices: [{ label: '交换联系方式', cost: 0 }, { label: '这次不留联系方式', cost: 0 }] };
      return {
      category: '城市偶遇', title: actor.name + '遇见了' + event.person.name, scene: event.scene,
      story: actor.name + '在' + event.place + '遇到' + (event.person.connection === 'coworker' ? '同事' : '') + event.person.name + '。两人聊到了' + event.person.hobby + '。' +
        (event.coworker ? '刚才还和一位同事打了招呼。' : '') + '要不要认识一下？',
      person: event.person,
      choices: [
        { label: '认识一下', cost: 0 },
        ...(!event.rematched && !event.friendsOnly && !event.affair ? [{ label: '再找更合拍的人', detail: '看看另一位匹配度更高的对象', cost: 0 }] : []),
        { label: '先不认识', cost: 0 },
      ],
    }; }
    case 'nightclub-result': {
      const actor = workSubject(game, event.actorId);
      if (!actor) return null;
      const shift = event.scene === 'shift';
      return { category: venues.nightclub.name, scene: event.scene, title: actor.name + (shift ? '下班了' : '看完了今晚的演出'),
        story: shift ? '散场后收拾完桌面和吧台，这班零工的 ' + money(venues.nightclub.shift) + ' 已入账。'
          : '最后一首歌唱完，灯光慢慢亮了起来。入场费用 ' + money(venues.nightclub.cost) + ' 已记入账本。',
        choices: [{ label: '离开夜总会', cost: 0 }] };
    }
    case 'money-request': {
      const actor = workSubject(game, event.actorId);
      if (!actor) return null;
      const cash = money(event.amount);
      const purpose = entertainmentContact(event) ? '想请你先帮忙垫一笔临时开销，说过两天就还。' : '说最近手头紧，想借一笔钱周转。';
      return { category: '往来款', title: event.contactName + '联系了' + actor.name,
        story: event.contactName + purpose + '对方需要 ' + cash + '。',
        person: contactsFor(game, actor.id).find(person => person.name === event.contactName),
        choices: [{ label: '转账 ' + cash, cost: event.amount }, { label: '婉拒这次请求', cost: 0 }] };
    }
    case 'fraud-discovered': return { category: '资金异常', title: '发现一笔款项涉及诈骗',
      story: '账目核对确认，转给' + event.contactName + '的 ' + money(event.amount) + ' 没有按约归还。这笔款项可以交由警方处理。',
      person: contactsFor(game, event.actorId).find(person => person.name === event.contactName),
      choices: [{ label: '报警，交给警方处理', cost: 0 }, { label: '这次不报警', cost: 0 }] };
    case 'police-update': {
      const recovered = event.recovered;
      const title = recovered === event.amount ? '被骗款项已追回' : recovered ? '追回了部分款项' : '这笔钱暂未追回';
      const finding = event.abroad ? '警方反馈，对方已经逃往国外。' : '警方完成了这次追查。';
      const outcome = recovered ? '这次追回了 ' + money(recovered) + '，将退回家账。' : '这次没有追回转出的 ' + money(event.amount) + '。';
      return { category: '警方反馈', title, story: finding + outcome, choices: [{ label: '记入账本', cost: 0 }] };
    }
    case 'gathering': {
      const actor = workSubject(game, event.actorId);
      if (!actor) return null;
      return { category: '聚会', title: actor.name + '在聚会上遇见了几个人',
        story: '在' + event.place + '上，可以选择和谁交换联系方式。之后到「社交」里约见对方。', people: event.people,
        choices: [{ label: '这次先不留联系方式', cost: 0 }] };
    }
    case 'social-invite': {
      const actor = workSubject(game, event.actorId);
      const contact = contactsFor(game, event.actorId).find(person => person.name === event.contactName);
      const activity = socialActivities[event.activity];
      if (!actor || !contact) return { category: '社交', title: '这次邀约已结束', story: '目前无法继续安排这次活动。', choices: [{ label: '关闭', cost: 0 }] };
      if ((event.activity === 'referral' || event.activity === 'freelance') && !canOfferSocial(game, actor, contact, event.activity)) {
        return { category: '工作机会', title: '这次工作邀约暂未匹配', story: '等这次邀约与当前的职业情况匹配后，可以再联系对方。',
          choices: [{ label: '知道了', cost: 0 }] };
      }
      const detail = activity.cost ? money(activity.cost) + ' · ' + activity.effect : activity.effect;
      return { category: activityGroups[activity.group], title: activity.title, story: actor.name + '收到一条消息。' + invitationText(contact, event.activity),
        person: contact, choices: [{ label: event.activity === 'referral' ? '请对方帮忙内推' : event.activity === 'venture' ? '出资合作' : '接受邀约',
          cost: activity.cost, detail }, { label: '这次先不了', cost: 0 }] };
    }
    case 'date':
    case 'marriage': {
      const actor = workSubject(game, event.actorId ?? activePerson(game).id);
      const contact = actor && (courtshipFor(game, actor.id, event.contactName) ??
        (event.kind === 'date' ? contactsFor(game, actor.id).find(person => person.name === event.contactName && isAffair(game, actor, person)) : undefined));
      if (!actor || !contact) return null;
      const date = event.kind === 'date';
      return { category: date ? '关系进展' : '家庭计划', title: actor.name + (date ? '收到约会邀约' : '在考虑一起成家'),
        story: contact.name + (date ? '约' + actor.name + '周末一起吃饭。' : '想和' + actor.name + '结婚。'), person: contact,
        choices: date ?
          [{ label: '去约会', detail: event.hostPays ? '对方买单 · 增进好感' : '分摊 ¥90 · 增进好感', cost: event.hostPays ? 0 : dateCost / 2 },
            { label: '改约去散步', detail: '免费 · 增进好感', cost: 0 }, dismiss] :
          [{ label: '一起成家', detail: '婚礼预算 ¥6,800', cost: weddingCost }, dismiss] };
    }
    case 'couple-weekend':
    case 'couple-dispute':
    case 'child-invitation': {
      const relative = workSubject(game, event.relativeId);
      if (!relative) return null;
      const definition = relationshipEvents[event.kind];
      return { category: event.kind === 'child-invitation' ? '亲子相处' : '伴侣相处',
        title: event.kind === 'child-invitation' ? relative.name + definition.title : definition.title,
        story: event.kind === 'child-invitation' ? relative.name + definition.story : definition.story,
        relative, choices: [...definition.choices] };
    }
    case 'divorce': {
      const relative = workSubject(game, event.partnerId);
      if (!relative) return null;
      const fromPartner = event.initiatedBy === 'partner';
      const chance = reconciliationChance(intimacy(game, game.currentId, relative.id));
      const childrenStay = childrenAtHome(game, activePerson(game)).length ? '子女留在家中。' : '';
      const support = supportForSharedChildren(game, relative);
      const consequences = '确认后需要分配共同财产。' + relative.name + '会搬出去，家账停计对方的收入和生活费。' + childrenStay +
        (support ? relative.name + '每月将支付 ' + money(support) + ' 子女抚养费。' : '');
      return { category: '婚姻变动', title: fromPartner ? relative.name + '提出了离婚' : '确认要和' + relative.name + '离婚吗？',
        story: (fromPartner ? '最近的相处让对方觉得越来越难沟通，想和你谈谈分开的事。' : '') + consequences,
        relative, choices: fromPartner ? [
          { label: '同意离婚', cost: 0 },
          { label: '先认真谈谈', detail: '和好概率 ' + chance + '%。如果沟通失败，对方会坚持离婚。', cost: 0 },
        ] : [{ label: '确认离婚', cost: 0 }, { label: '暂不离婚', cost: 0 }] };
    }
    case 'asset-division': {
      const former = workSubject(game, event.partnerId);
      if (!former) return null;
      const plans = divisionPlans(game);
      return { category: '婚姻变动', title: '分配共同财产', relative: former,
        story: event.share === 0 ? '游戏裁决认定婚外关系一方本次分得 ¥0，现有财产保留在家账内。' :
          '按游戏规则，' + former.name + '可分得家族净资产的一半。房产按含升级成本的价格打八折，企业权益按投入估值。现金不足的部分会计为家账负余额。',
        choices: plans.map(plan => ({ label: plan.label, cost: 0, detail: '支付 ' + money(plan.cash) +
          (plan.properties.length ? ' · 过户' + properties.filter(item => plan.properties.includes(item.id)).map(item => item.name).join('、') : '') })) };
    }
    case 'former-contact': {
      const former = workSubject(game, event.partnerId);
      if (!former) return null;
      return { category: '旧日关系', title: former.name + '主动联系了你', relative: former,
        story: '对方发来一条消息，想问问你最近过得怎么样。',
        choices: [{ label: '和对方聊聊', cost: 0, detail: '亲密度 +5' }, { label: '这次先不回复', cost: 0 }] };
    }
    case 'remarriage': {
      const former = workSubject(game, event.partnerId);
      if (!former) return null;
      const incoming = event.initiatedBy === 'former';
      const chance = reconciliationChance(intimacy(game, activePerson(game).id, former.id));
      const block = remarriageBlock(game, former);
      return { category: '婚姻变动', title: incoming ? former.name + '想和你复婚' : '和' + former.name + '谈复婚', relative: former,
        story: (incoming ? '聊过这些年的变化后，对方问你愿不愿意重新组成家庭。' : '对方会根据你们过去的关系考虑要不要重新组成家庭。') +
          '复婚后，对方的收入和生活费会重新计入家账。',
        choices: [{ label: incoming ? '同意复婚' : '正式提出复婚', cost: weddingCost, disabled: Boolean(block),
          detail: block ?? (incoming ? '婚礼预算 ¥6,800' : '同意概率 ' + chance + '% · 仅成功时花费 ¥6,800') },
        { label: incoming ? '暂不复婚' : '改天再说', cost: 0 }] };
    }
    case 'contact-confession': {
      const contact = contactsFor(game, event.actorId).find(person => person.name === event.contactName);
      const actor = workSubject(game, event.actorId);
      const name = actor?.name ?? '你';
      return { category: '感情变化', title: event.contactName + '向' + name + '表白了', person: contact,
        story: '最近你们常常见面。分别前，' + event.contactName + '说，自己对这段关系有了朋友以外的期待。',
        choices: [{ label: '接受表白，开始婚外关系', detail: '有可能被伴侣发现', cost: 0 },
          { label: '婉拒，继续做朋友', cost: 0 }] };
    }
    case 'affair-found': {
      const partner = workSubject(game, event.partnerId);
      if (!partner) return null;
      return { category: '婚姻变动', title: partner.name + '发现了婚外关系', relative: partner,
        story: partner.name + '发现了你和' + event.contactName + '的来往。伴侣亲密度将下降 24 点。' +
          (event.wantsDivorce ? '对方决定提出离婚。' : '对方愿意先谈一谈。'),
        choices: event.wantsDivorce ? [{ label: '继续处理离婚提议', cost: 0 }] :
          [{ label: '结束被发现的婚外关系', cost: 0 }, { label: '继续这段婚外关系', cost: 0, detail: '还有可能再次被发现' }] };
    }
    case 'training':
    case 'training-result': {
      const worker = workSubject(game, event.personId);
      if (!worker) return null;
      const program = professionalTraining[event.program];
      const detail = event.program === 'skills' ? '能力 +9' : '成功率 ' + chanceOfTraining(worker, event.program) + '%' +
        (event.program === 'graduate' ? ' · 录取后在职学习 24 个月，每月 ¥1,800' : ' · 通过后进入公共服务岗位');
      if (event.kind === 'training-result') return { category: '职业发展', title: worker.name + (event.passed ? '通过了' : '未通过') + program.title,
        story: event.passed ? event.program === 'graduate' ? '正式进入在职研究生阶段，完成学业后取得硕士学历。' :
          '入职公共服务岗，担任' + civilService.ranks[0] + '，月薪 ' + money(civilService.salaries[0]) + '。之后可通过考核在公务员体系内晋升。' :
          '这次没有达到录取要求。可以继续培训提升能力，下月再报名。', worker, choices: [{ label: '知道了', cost: 0 }] };
      return { category: '职业发展', title: '为' + worker.name + '安排' + program.title,
        story: '报名费用 ' + money(program.fee) + '。当月可安排一次职业进修。', worker,
        choices: [{ label: '确认报名', cost: program.fee, detail }, dismiss] };
    }
    case 'death': {
      const person = workSubject(game, event.personId);
      if (!person?.death) return null;
      return { category: '家族消息', title: person.name + '去世了', relative: person,
        story: person.name + '因' + (person.death.cause === '心理危机' ? '严重心理危机自杀' : person.death.cause + '离世') +
          '，享年 ' + personAge(person, game.year, game.month) + ' 岁。' +
          (event.honorarium ? '亲友送来奠仪 ' + money(event.honorarium) + '。' : '') +
          (event.inheritance === undefined ? '' : (event.inheritance ? '你继承了对方的个人财产 ' + money(event.inheritance) + '。' : '') +
            '夫妻共同财产全部由你继承。'),
        choices: [{ label: '记入家谱', cost: 0 }] };
    }
    case 'birth': return { category: '家庭消息', title: event.adopted ? '领养的孩子到家了' : event.children.length === 3 ? '三胞胎出生了' : event.children.length === 2 ? '双胞胎出生了' : '孩子出生了',
      story: '可以给新成员起名字，之后也能在人物详情里修改。', choices: [{ label: '保留现在的名字', cost: 0 }] };
    case 'housing-inspection': {
      const home = residenceById(event.homeId);
      if (!home) return null;
      const cost = housingWorkCost(home, 'renovate');
      return { category: '住宅维护', title: home.name + '需要安全改造',
        story: '例行检查发现线路和管线老化，需要更换后才能继续使用。改造也会改善这处住宅的居住条件。' +
          (game.money < cost ? '现金不足的部分会记入家账欠款，之后可用收入补上。' : ''),
        choices: [{ label: '安排安全改造', cost: 0, detail: '改造费用 ' + money(cost) }] };
    }
    case 'child': {
      const actor = workSubject(game, event.actorId ?? activePerson(game).id);
      const partner = actor && livingPartner(game, actor);
      const adoption = actor && partner?.look === actor.look;
      return { category: '家庭计划', title: (actor?.name ?? '家里') + '想迎接新成员', story: adoption ? '两人商量着领养一个孩子。' : '家里讨论了养育孩子的计划，一年内只会迎来一胎。',
        choices: [{ label: adoption ? '安排领养' : '迎接新成员',
          detail: adoption ? '养育准备金 ¥3,800' : '养育准备金 ¥3,800 · 可能迎来多胞胎', cost: childCost }, dismiss] };
    }
    case 'life': {
      const details = lifeEvents[event.index];
      const person = activePerson(game);
      if (details.privateWork && isCivilServant(person)) return { category: '公务员职业', title: details.title, story: '公职期间暂停接这类有偿委托。',
        choices: [{ label: '婉拒邀请', cost: 0 }] };
      const choices = details.choices.map(choice => {
        const effects = [];
        if (choice.cost > 0) effects.push('花费 ¥' + choice.cost.toLocaleString('zh-CN'));
        if (choice.cost < 0) effects.push('收入 ¥' + (-choice.cost).toLocaleString('zh-CN'));
        if (choice.relations?.partner && livingPartner(game, person)) effects.push('伴侣亲密度 ' +
          (choice.relations.partner > 0 ? '+' : '') + choice.relations.partner);
        if (choice.relations?.children && childrenAtHome(game, person).length) effects.push('亲子亲密度 ' +
          (choice.relations.children > 0 ? '+' : '') + choice.relations.children);
        return { ...choice, detail: effects.join(' · ') || undefined };
      });
      return { category: '城市日常', ...details, choices };
    }
  }
}

export function resolveGathering(game: Game, names: string[], random: Random = Math.random): Game {
  const event = game.event;
  if (event?.kind !== 'gathering') return game;
  const actor = workSubject(game, event.actorId);
  const next = { ...game, event: null, eventIn: eventDelay(random) };
  if (!actor || !isAlive(game, actor) || !canGuide(game, actor)) return next;
  const known = new Set(contactsFor(game, actor.id).map(contact => contact.name));
  const selected = event.people.filter(contact => !known.has(contact.name) && names.includes(contact.name));
  if (!selected.length) return next;
  const text = actor.name + '和' + selected.map(contact => contact.name).join('、') + '交换了联系方式。';
  const connected = selected.reduce<Game>((current, contact) => saveContact(current, actor.id, remember(contact, {
    year: game.year, month: game.month, text: actor.name + '在' + event.place + '和' + contact.name + '交换了联系方式。',
  })), next);
  return note(updateTraits(connected, actor.id, { mood: 3, charm: 2 }), text, actor.id);
}

function resolveSocialInvitation(game: Game, next: Game, invite: SocialInvitation, index: number, random: Random): Game {
  const actor = workSubject(game, invite.actorId);
  const contact = contactsFor(game, invite.actorId).find(person => person.name === invite.contactName);
  if (!actor || !contact || !canOfferSocial(game, actor, contact, invite.activity)) return next;
  const month = game.year * 12 + game.month;
  const responded = { ...next, socialResponses: { ...next.socialResponses, [responseKey(invite)]: month } };
  if (index !== 0) return responded;
  const activity = socialActivities[invite.activity];
  const paid = adjust(responded, -activity.cost, 0);
  const intro = actor.name + '和' + contact.name;
  if (invite.activity === 'referral') {
    const replied = note(saveContact(paid, actor.id, growContactIntimacy(contact, 4)),
      contact.name + '帮' + actor.name + '递交了一份简历。', actor.id);
    const job = referredJob(contact);
    if (random() < .32 + jobMatch(actor, job, ageIn(game, actor)).chance * .005) {
      return { ...replied, event: interviewFor(game, actor, random, job) };
    }
    return note(replied, '这次岗位先招满了，' + actor.name + '没有收到面试邀约。', actor.id);
  }
  const plans: Record<Exclude<SocialActivity, 'referral'>, { traits: Partial<Traits>; story: string }> = {
    dinner: { traits: { mood: 7 }, story: '一起吃了顿饭，聊了聊最近的生活。' },
    hobby: { traits: { mood: 5, skill: 2 }, story: '一起' + hobbyActivity(contact) + '，交换了各自的心得。' },
    walk: { traits: { health: 4, mood: 3 }, story: '在公园散了步。' },
    games: { traits: { mood: 6, charm: 2 }, story: '一起参加了周末桌游局。' },
    freelance: { traits: { skill: 3, health: -3 }, story: '完成了一单短期委托，家账收到 ¥1,800。' },
    mentoring: { traits: { skill: 5 }, story: '交换了工作经验，对怎么做这一行有了新认识。' },
    market: { traits: { skill: 3, mood: 2 }, story: '一起试摆了周末摊。' },
    venture: { traits: { skill: 3 }, story: '出资合作做一门小生意，约定经营 6 个月。' },
  };
  const plan = plans[invite.activity];
  let result = updateTraits(paid, actor.id, plan.traits);
  let description = intro + plan.story;
  if (invite.activity === 'freelance') result = adjust(result, 1800, 0);
  if (invite.activity === 'market') {
    const sales = random() < .25 ? 0 : 300 + Math.floor(random() * 16) * 100;
    result = adjust(result, sales, 0);
    description += '这次摊位营业额 ' + money(sales) + '。';
  }
  if (invite.activity === 'venture') {
    const draw = random();
    const average = draw < .24 + characterStats(actor).skill * .003 ? 3150 : draw < .78 ? 1950 : 540;
    const venture = { actorId: actor.id, contactName: contact.name, startAt: month, monthsLeft: 6, capital: activity.cost, earned: 0, average };
    result = { ...result, ventures: [...(result.ventures ?? []), venture] };
  }
  const memory = remember(contact, { year: game.year, month: game.month, text: description });
  return recordContactVisit(note(result, description, actor.id), actor, memory, random);
}

export function enrollTalentCourses(game: Game, studentId: number, courses: readonly number[]): Game {
  const event = game.event;
  if (event?.kind !== 'talent-club' || event.studentId !== studentId) return game;
  const student = workSubject(game, studentId);
  if (!student || !isAlive(game, student) || !canGuide(game, student)) return game;
  const enrollment = enrollTalents(student, courses);
  if (!enrollment || (enrollment.cost > 0 && enrollment.cost > game.money)) return game;
  const updated = updatePerson(adjust(game, -enrollment.cost, 0), student.id, () => enrollment.person);
  return note(continueQueued(updated), enrollment.note, student.id);
}

export function resolveEvent(game: Game, index: number, random: Random = Math.random): Game {
  const event = game.event;
  const choice = eventDetails(game)?.choices[index];
  if (!event || !choice || choice.disabled || (choice.cost > 0 && game.money < choice.cost)) return game;
  if (event.kind === 'divorce' && event.initiatedBy === 'player' && index === 1) return { ...game, event: null };
  if (event.kind === 'talent-club') return enrollTalentCourses(game, event.studentId, []);
  if (isEducationEvent(event)) {
    const student = game.people.find(person => person.id === event.studentId);
    if (!student) return game;
    const result = resolveEducation(event, student, index, game.year * 12 + game.month);
    let updated = updatePerson(adjust(game, -choice.cost, 0), student.id, () => result.person);
    if (event.kind === 'discipline') {
      for (const id of parentIds(game, student)) {
        const parent = workSubject(game, id);
        if (parent && !parent.movedOut && isAlive(game, parent)) updated = adjustIntimacy(updated, id, student.id, [6, -9, -18, 0][index]);
      }
    }
    return note(result.followUp ? { ...updated, event: result.followUp } : continueQueued(updated), result.note, student.id);
  }
  const next = { ...game, event: null, eventIn: eventDelay(random) };
  switch (event.kind) {
    case 'promotion': {
      const worker = workSubject(game, event.workerId);
      if (!worker) return next;
      const month = game.year * 12 + game.month;
      const change = updatePerson(next, worker.id, member => index ? { ...member, lastPromotion: month } :
        withStats({ ...member, lastPromotion: month, jobRank: event.rank, job: event.title, wage: event.salary * 12 }, { mood: 8, initiative: 2 }));
      return note(change, index ? worker.name + '决定留在现岗位。' :
        worker.name + '升任' + event.title + '，月薪涨到 ' + money(event.salary) + '。', worker.id);
    }
    case 'civil-resignation': {
      const worker = workSubject(game, event.personId);
      if (index !== 0 || !worker || !isCivilServant(worker)) return next;
      const updated = updatePerson(next, worker.id, member => ({ ...member, job: '待业', company: undefined, industry: undefined,
        wage: 0, jobRank: undefined, jobSince: undefined, lastPromotion: undefined, seekingJob: false, workingAfterRetirement: undefined }));
      return note(updated, worker.name + '辞去了公务员职务，可以重新安排求职。', worker.id);
    }
    case 'low-mood': return index === 0 ? supportPerson(next, event.personId) : next;
    case 'marital-clue': {
      const partner = livingPartner(game, activePerson(game));
      if (partner?.id !== event.partnerId) return next;
      const life = game.privateLives?.[partner.id];
      if (!life || index !== 0) return next;
      const verified = !!life.affair && random() < .78;
      const privateLives = { ...next.privateLives, [partner.id]: { ...life, reviewed: verified || !life.affair } };
      const result = { ...next, privateLives, event: { kind: 'marital-finding' as const, partnerId: partner.id, verified,
        contactName: verified ? life.contact?.name : undefined } };
      if (!verified) return result;
      return note(adjustIntimacy({ ...result, verifiedInfidelity: partner.id }, game.currentId, partner.id, -28),
        '核实了伴侣的婚外关系。', game.currentId, partner.id);
    }
    case 'marital-finding': {
      const partner = livingPartner(game, activePerson(game));
      return event.verified && !index && partner?.id === event.partnerId ?
        { ...next, event: { kind: 'divorce', partnerId: partner.id, initiatedBy: 'player' } } : next;
    }
    case 'contact-gift': {
      if (index !== 0) return next;
      const actor = workSubject(game, event.actorId);
      const contact = contactsFor(game, event.actorId).find(person => person.name === event.contactName);
      if (!actor || !contact) return next;
      const gift: ReceivedGift = { actorId: event.actorId, contactName: event.contactName, amount: event.amount, item: event.item };
      const collected = { ...adjust(next, event.amount, 0), gifts: [gift, ...(next.gifts ?? [])].slice(0, 30) };
      const known = contact.affection === undefined ? contact : { ...contact, affection: Math.min(100, contact.affection + 3) };
      return note(saveContact(collected, actor.id, growContactIntimacy(known, 3)), actor.name + '收到了' + contact.name + '送来的' +
        (event.item ?? ' ' + money(event.amount)) + '。', actor.id);
    }
    case 'nonmarital-child': {
      const actor = workSubject(game, event.actorId);
      const contact = contactsFor(game, event.actorId).find(person => person.name === event.contactName);
      if (!actor || !contact || !isAlive(game, actor) || hadBirthThisYear(game, actor)) return next;
      const related = game.people.find(person => person.nonresident && person.name === contact.name);
      const other = related ?? { ...contact, id: Math.max(...game.people.map(person => person.id)) + 1, nonresident: true };
      const withParent = { ...next, people: related ? next.people : [...next.people, other] };
      const result = createChildren(withParent, actor, other, random, false, index === 1);
      return result === withParent ? next : result;
    }
    case 'interview': {
      const applicant = workSubject(game, event.applicantId);
      if (!applicant || isCivilServant(applicant)) return next;
      if (index === 2) return note(next, applicant.name + '谢绝了这次面试，继续等待其他机会。', applicant.id);
      const option = interviewOptions(jobMatch(applicant, event.job, ageIn(game, applicant)).chance)[index];
      const hired = random() * 100 < option.chance;
      const result = updateTraits(adjust(next, -option.cost, 0), applicant.id, { skill: index === 1 ? 3 : 1, mood: hired ? 8 : -5 });
      if (!hired) return note(result, applicant.name + '这次面试未获录用，简历继续投递。', applicant.id);
      return { ...result, event: { ...event, kind: 'job-offer' } };
    }
    case 'job-offer': {
      const applicant = workSubject(game, event.applicantId);
      if (!applicant || isCivilServant(applicant)) return next;
      if (index === 1) return note(next, applicant.name + '通过了面试，决定婉拒这份工作。', applicant.id);
      const job = jobs[event.job];
      const jobTitle = job.company + ' · ' + job.title;
      const people = next.people.map(person => person.id === applicant.id
        ? { ...person, wage: event.salary * 12, job: jobTitle, company: job.company, industry: job.industry, seekingJob: false,
          jobSince: game.year * 12 + game.month, jobRank: 0, lastPromotion: undefined,
          workingAfterRetirement: ageIn(game, applicant) >= retirementAge(applicant) } : person);
      return note({ ...next, people }, applicant.name + '入职' + job.company + '，月薪 ¥' +
        event.salary.toLocaleString('zh-CN') + '。', applicant.id);
    }
    case 'layoff': {
      const worker = workSubject(game, event.workerId);
      if (!worker || isCivilServant(worker)) return next;
      const compensation = Math.round(worker.wage / 12);
      const people = next.people.map(person => person.id === worker.id
        ? withStats({ ...person, wage: 0, job: '待业', company: undefined, industry: undefined, seekingJob: index === 0 }, { mood: -10 }) : person);
      return note({ ...adjust(next, worker.movedOut ? 0 : compensation, 0), people, lastLayoffAt: game.year * 12 + game.month },
        worker.name + '被裁员，收到补偿 ' + money(compensation) + '。', worker.id);
    }
    case 'work-challenge': {
      const worker = workSubject(game, event.workerId);
      if (!worker) return next;
      const challenge = (event.publicService || isCivilServant(worker) ? civilWorkChallenges : workChallenges)[event.challenge];
      if (!challenge) return next;
      const selected = challenge.choices[index];
      return note(familyEffects(updateTraits(adjust(next, worker.movedOut ? 0 : selected.pay, 0), worker.id, selected.stats), worker.id, selected.relations),
        worker.name + '遇到「' + challenge.title + '」，选择了' + selected.label + '。', worker.id);
    }
    case 'meeting': {
      const actor = workSubject(game, event.actorId ?? activePerson(game).id);
      if (!actor || !isAlive(game, actor) || !canGuide(game, actor)) return next;
      if (index === 0) {
        const text = actor.name + '和' + event.person.name + '交换了联系方式。';
        const dating = !event.affair && !event.friendsOnly && canStartRelationship(game, actor);
        const contact = remember({ ...event.person, affection: dating ? Math.round(event.person.compatibility / 2) : undefined },
          { year: game.year, month: game.month, text });
        const existing = contactsFor(game, actor.id).find(entry => entry.name === contact.name);
        const updated = updateTraits(next, actor.id, { mood: 3, charm: 2 });
        if (!existing) return note(saveContact(updated, actor.id, contact), text, actor.id);
        const reunion = actor.name + '与' + existing.name + '聊了聊近况，继续保持联系。';
        const saved = remember(existing, { year: game.year, month: game.month, text: reunion });
        return recordContactVisit(note(updated, reunion, actor.id), actor, saved, random);
      }
      if (index === 1 && !event.affair && !event.rematched && !event.friendsOnly) {
        return { ...game, event: { ...event, person: { ...candidate(game, actor, random, event.place, {
          closer: true, exclude: [event.person.name], workplace: event.person.connection === 'coworker' ? event.person.company : undefined,
        }), metAt: event.person.metAt }, rematched: true } };
      }
      const hosted = event.scene === 'host-man' || event.scene === 'host-woman';
      return note(next, actor.name + (hosted ? '散场后没有留下联系方式。' : '聊了几句后继续忙自己的事。'), actor.id);
    }
    case 'nightclub-result': return next;
    case 'money-request': {
      const month = game.year * 12 + game.month;
      const offered = { ...next, lastMoneyRequestAt: month };
      const actor = workSubject(game, event.actorId);
      if (!actor) return offered;
      if (index !== 0) return note(offered, actor.name + '婉拒了' + event.contactName + '的转账请求。', actor.id);
      const fraud = random() < (entertainmentContact(event) ? .57 : .34);
      const loan = { ...event, kind: 'loan' as const, fraud, dueAt: month + 2 + Math.floor(random() * 3) };
      return note({ ...adjust(offered, -event.amount, 0), moneyFollowups: [...(next.moneyFollowups ?? []), loan] },
        actor.name + '转给了' + event.contactName + ' ' + money(event.amount) + '。', actor.id);
    }
    case 'fraud-discovered': {
      if (index !== 0) return note(next, '这次决定先不报警。', event.actorId);
      const abroad = random() < .3;
      const succeeded = random() < (abroad ? .14 : .62);
      const recovered = !succeeded ? 0 : random() < .36 ? Math.floor(event.amount * .45) : event.amount;
      const dueAt = game.year * 12 + game.month + 2 + Math.floor(random() * 3);
      const report = { ...event, kind: 'police' as const, abroad, recovered, dueAt };
      return note({ ...next, moneyFollowups: [...(next.moneyFollowups ?? []), report] },
        '已将涉及' + event.contactName + '的款项交由警方处理。', event.actorId);
    }
    case 'police-update': return note(adjust(next, event.recovered, 0),
      event.recovered ? '警方追回 ' + money(event.recovered) + '，已退回家账。' : '警方反馈，这笔款项暂未追回。', event.actorId);
    case 'gathering': return resolveGathering(game, [], random);
    case 'social-invite': return resolveSocialInvitation(game, next, event, index, random);
    case 'couple-weekend':
    case 'couple-dispute':
    case 'child-invitation': {
      const relative = workSubject(game, event.relativeId);
      if (!relative) return next;
      const selected = relationshipEvents[event.kind].choices[index];
      const changed = adjustIntimacy(adjust(next, -selected.cost, Math.sign(selected.effect) * 2),
        game.currentId, relative.id, selected.effect);
      return note(changed, (event.kind === 'child-invitation' ? relative.name + '和你：' : '') + selected.text,
        game.currentId, relative.id);
    }
    case 'divorce': {
      const partner = livingPartner(game, activePerson(game));
      if (!partner || partner.id !== event.partnerId) return next;
      if (event.initiatedBy === 'partner' && index === 1 &&
          random() * 100 < reconciliationChance(intimacy(game, game.currentId, partner.id))) {
        const repaired = adjustIntimacy(adjust(next, 0, 3), game.currentId, partner.id, 12);
        return note(repaired, '你和' + partner.name + '谈清了彼此的顾虑，决定再给这段婚姻一次机会。', game.currentId, partner.id);
      }
      const share = game.verifiedInfidelity === partner.id && random() < .85 ? 0 : undefined;
      return { ...next, event: { kind: 'asset-division', partnerId: partner.id, share } };
    }
    case 'asset-division': {
      const partner = livingPartner(game, activePerson(game));
      const plan = divisionPlans(game)[index];
      return partner?.id === event.partnerId && plan ? endMarriage(next, partner, plan) : next;
    }
    case 'former-contact': {
      const active = activePerson(game);
      const former = formerPartners(game).find(person => person.id === event.partnerId);
      if (!former || index !== 0) return next;
      const time = rememberTimeTogether(adjustIntimacy(next, active.id, former.id, 5), active.id, former.id);
      const chatted = note(time, former.name + '主动联系了' + active.name + '，两人聊了聊近况。', active.id, former.id);
      const bond = intimacy(chatted, active.id, former.id);
      return canRemarry(chatted, former) && bond >= remarriageBond && random() < Math.min(.88, .42 + (bond - remarriageBond) * .016)
        ? { ...chatted, event: { kind: 'remarriage', partnerId: former.id, initiatedBy: 'former' } } : chatted;
    }
    case 'remarriage': {
      const active = activePerson(game);
      const former = workSubject(game, event.partnerId);
      const incoming = event.initiatedBy === 'former';
      if (!former) return next;
      if (index !== 0) return incoming ? note(next, active.name + '婉拒了' + former.name + '的复婚提议。', active.id, former.id) : next;
      if (remarriageBlock(game, former)) return next;
      if (!incoming && random() * 100 >= reconciliationChance(intimacy(game, active.id, former.id))) {
        return note(next, former.name + '没有同意复婚。', active.id, former.id);
      }
      const joined = finishCourtships(finishCourtships(closePair(next, active, former), active.id), former.id);
      const estate = former.personalEstate ?? 0;
      const gifts = ceremonyGift(game, active, 'wedding', random);
      return note(adjustIntimacy(adjust(joined, estate + gifts - weddingCost, 7), active.id, former.id, 12),
        active.name + '与' + former.name + '复婚了。并入共同家账 ' + money(estate) + '，收到亲友礼金 ' + money(gifts) + '。', active.id, former.id);
    }
    case 'contact-confession': {
      const actor = workSubject(game, event.actorId);
      const contact = contactsFor(game, event.actorId).find(person => person.name === event.contactName);
      if (!actor || !contact || livingPartner(game, actor)?.id !== event.partnerId || !canReceiveConfession(game, actor, contact)) return next;
      const accepted = index === 0;
      const text = accepted ? actor.name + '接受了' + contact.name + '的表白，两人开始了婚外关系。' :
        actor.name + '婉拒了' + contact.name + '的表白，两人继续做朋友。';
      const protagonist = actor.id === activePerson(game).id;
      const saved = remember({ ...contact, affection: accepted ? contact.affection ?? Math.round(contact.compatibility / 2) : undefined, dating: undefined,
        affair: accepted && !protagonist, declinedConfession: !accepted }, { year: game.year, month: game.month, text });
      const connected = saveContact(next, actor.id, saved);
      return note(accepted && protagonist ? { ...connected, affairs: [...(game.affairs ?? []), saved] } : connected, text, actor.id);
    }
    case 'affair-found': {
      const actor = activePerson(game);
      const partner = livingPartner(game, actor);
      if (partner?.id !== event.partnerId) return next;
      let changed = adjustIntimacy(adjust(next, 0, -8), actor.id, partner.id, -24);
      if (!index) changed = finishAffair(changed, event.contactName);
      if (event.wantsDivorce) changed = { ...changed, event: { kind: 'divorce', partnerId: partner.id, initiatedBy: 'partner' } };
      return note(changed, partner.name + '发现了' + actor.name + '与' + event.contactName + '的婚外关系。', actor.id, partner.id);
    }
    case 'training': {
      const worker = workSubject(game, event.personId);
      if (index !== 0 || !worker || !canTrain(game, worker, event.program)) return next;
      const month = game.year * 12 + game.month;
      const program = event.program;
      const trained = updatePerson(adjust(next, -choice.cost, 0), worker.id, member =>
        withStats({ ...member, lastTraining: month }, { skill: program === 'skills' ? 9 : 2 }));
      if (program === 'skills') return note(trained, worker.name + '上完了职业培训课，能力提升了。', worker.id);
      const passed = random() * 100 < chanceOfTraining(worker, program);
      const prepared = !passed ? trained : updatePerson(trained, worker.id, member => program === 'graduate'
        ? { ...member, graduateAt: month + 24 }
        : { ...member, job: civilService.ranks[0], company: civilService.agency, industry: '公共服务',
          wage: civilService.salaries[0] * 12, seekingJob: false, jobRank: 0, lastPromotion: undefined,
          jobSince: month, workingAfterRetirement: ageIn(game, worker) >= retirementAge(worker) });
      return { ...prepared, event: { kind: 'training-result', personId: worker.id, program, passed } };
    }
    case 'training-result': {
      const worker = workSubject(game, event.personId);
      return worker ? note(next, worker.name + (event.passed ? '通过了' : '未通过') + professionalTraining[event.program].title + '。', worker.id) : next;
    }
    case 'death': {
      const person = workSubject(game, event.personId);
      const closed = continueQueued(adjust(next, event.honorarium ?? 0, 0));
      return person?.death ? note(closed, person.name + '因' + person.death.cause + '离世，享年 ' +
        personAge(person, game.year, game.month) + ' 岁。' + (event.honorarium ? '收到亲友奠仪 ' + money(event.honorarium) + '。' : '') +
        (event.inheritance ? '个人遗产 ' + money(event.inheritance) + ' 已转入家账。' : ''), person.id,
        ...(event.inheritance === undefined ? [] : [activePerson(game).id])) : closed;
    }
    case 'birth': return nameNewborns(game, {});
    case 'housing-inspection': {
      const home = residenceById(event.homeId);
      if (!home || !game.owned.includes(home.id)) return next;
      const cost = housingWorkCost(home, 'renovate');
      return note(recordHousingWork(adjust({ ...next, lastHousingNoticeYear: game.year }, -cost, 0), home.id, 'renovate'),
        home.name + '完成了安全改造，支出 ' + money(cost) + '。');
    }
    case 'date': {
      const actor = workSubject(game, event.actorId ?? activePerson(game).id);
      const contact = actor && (courtshipFor(game, actor.id, event.contactName) ??
        contactsFor(game, actor.id).find(person => person.name === event.contactName && isAffair(game, actor, person)));
      return !actor || !contact || index > 1 ? next : spendTimeWithContact(next, actor, contact, random, index === 0, choice.cost);
    }
    case 'marriage':
    case 'child': {
      if (index !== 0) return note(next, '你打算以后再考虑这件事。');
      const type = event.kind === 'marriage' ? 'marry' : 'child';
      return type === 'child' ? playFamilyMove(next, { type, actorId: event.actorId }, random) :
        playFamilyMove(next, { type, actorId: event.actorId, contactName: 'contactName' in event ? event.contactName : undefined }, random);
    }
    case 'life': {
      const selected = lifeEvents[event.index].choices[index];
      const actor = game.people.find(person => !person.movedOut && isAlive(game, person));
      if (!actor || (lifeEvents[event.index].privateWork && isCivilServant(actor))) return next;
      const result = note(familyEffects(updateTraits(adjust(next, -selected.cost, selected.warmth), actor.id,
        { mood: selected.warmth, ...selected.stats }), actor.id, selected.relations), selected.text, actor.id);
      return selected.gathering && ageIn(game, actor) >= 18 ? { ...result, event: gathering(result, actor, random) } : result;
    }
  }
}
