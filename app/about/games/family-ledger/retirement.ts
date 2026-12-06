import type { Person } from './game';

export type WorkHistory = { months: number; totalPay: number };

type Worker = Pick<Person, 'look' | 'wage' | 'death' | 'education' | 'workingAfterRetirement'>;

export function retirementAge(person: Pick<Person, 'look'>) {
  return person.look === 'woman' ? 60 : 65;
}

export function workingWage(person: Worker, age: number) {
  if (person.death || age < 14 || (age < 18 && !person.education?.leftSchool) ||
      (age >= retirementAge(person) && !person.workingAfterRetirement)) return 0;
  return person.wage;
}

export function initializeWorkHistory(person: Person, month: number): Person {
  if (person.workHistory) return person;
  const birth = person.birthYear * 12 + person.birthMonth;
  const last = Math.min(month, birth + retirementAge(person) * 12,
    person.death ? person.death.year * 12 + person.death.month : month);
  // Older saves have a wage and sometimes a hire date, but no month-by-month history.
  const first = person.jobSince ?? birth + (person.edu?.includes('本科') ? 22 : 18) * 12;
  const months = person.wage > 0 ? Math.max(0, last - Math.max(first, birth + 14 * 12)) : 0;
  return { ...person, workHistory: { months, totalPay: Math.round(person.wage / 12) * months } };
}

export function recordWorkMonth(person: Person, age: number, month: number): Person {
  const worker = initializeWorkHistory(person, month);
  const paid = Math.round(workingWage(worker, age) / 12);
  if (!paid || age >= retirementAge(worker) || worker.movedOut || worker.nonresident) return worker;
  const history = worker.workHistory ?? { months: 0, totalPay: 0 };
  return { ...worker, workHistory: { months: history.months + 1, totalPay: history.totalPay + paid } };
}

export function pensionFor(person: Pick<Person, 'look' | 'death' | 'workHistory'>, age: number) {
  const history = person.workHistory;
  if (person.death || age < retirementAge(person) || !history?.months) return 0;
  const average = history.totalPay / history.months;
  const rate = Math.min(.8, .02 * history.months / 12);
  return Math.round(average * rate);
}
