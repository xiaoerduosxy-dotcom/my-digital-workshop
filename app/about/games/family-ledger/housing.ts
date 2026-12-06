import { properties, type Property, type PropertyId, type Residence, type ResidenceId } from './content';
import type { Game } from './game';

export const residences = properties.filter(property => property.category === 'home').sort((a, b) => a.price - b.price);
export const inspectionAge = 8;
export type HousingWork = 'expand' | 'renovate';
export type ResidenceStatus = { servicedAt: number; expanded?: boolean; renovated?: boolean };

function currentMonth(game: Pick<Game, 'year' | 'month'>) {
  return game.year * 12 + game.month;
}

export function residenceById(id: PropertyId) {
  return residences.find(property => property.id === id);
}

export function expansionBeds(home: Residence) {
  return Math.max(1, Math.round(home.capacity * .25));
}

export function housingWorkCost(home: Residence, kind: HousingWork) {
  const ratio = kind === 'expand' ? .22 : .12;
  return Math.round(home.price * ratio / 100) * 100;
}

export function residenceCapacity(home: Residence, status?: ResidenceStatus) {
  return home.capacity + (status?.expanded ? expansionBeds(home) : 0);
}

export function housingCapacity(game: Game, owned = game.owned) {
  return Math.max(2, residences.reduce((capacity, property) => owned.includes(property.id)
    ? capacity + residenceCapacity(property, game.housing?.[property.id]) : capacity, 0));
}

export function renovatedCapacity(game: Game) {
  return residences.reduce((capacity, home) => {
    const status = game.housing?.[home.id];
    return game.owned.includes(home.id) && status?.renovated ? capacity + residenceCapacity(home, status) : capacity;
  }, 0);
}

export function propertyResale(game: Game, property: Property) {
  const status = property.category === 'home' ? game.housing?.[property.id] : undefined;
  let value: number = property.price;
  if (property.category === 'home') {
    if (status?.expanded) value += housingWorkCost(property, 'expand');
    if (status?.renovated) value += housingWorkCost(property, 'renovate');
  }
  return Math.round(value * .8);
}

export function trackOwnedHomes(game: Game): Game {
  const untracked = residences.filter(home => game.owned.includes(home.id) && !game.housing?.[home.id]);
  if (!untracked.length) return game;
  const housing = { ...game.housing };
  for (const home of untracked) {
    const record = game.log.find(entry => entry.text === '家里置办了' + home.name + '。');
    const purchased = record ? currentMonth(record) : currentMonth(game);
    housing[home.id] = { servicedAt: Math.min(currentMonth(game), purchased) };
  }
  return { ...game, housing };
}

export function recordHousingWork(game: Game, id: ResidenceId, kind: HousingWork): Game {
  const status = { ...game.housing?.[id], servicedAt: currentMonth(game) };
  if (kind === 'expand') status.expanded = true;
  else status.renovated = true;
  return { ...game, housing: { ...game.housing, [id]: status } };
}

export function removeHousingRecords(game: Game, transferred: PropertyId[]): Game['housing'] {
  if (!game.housing || !transferred.some(id => residenceById(id))) return game.housing;
  const housing = { ...game.housing };
  for (const id of transferred) {
    const home = residenceById(id);
    if (home) delete housing[home.id];
  }
  return housing;
}

export function housingInspection(game: Game, random: () => number) {
  if (game.lastHousingNoticeYear === game.year) return undefined;
  return residences.find(home => {
    const status = game.housing?.[home.id];
    if (!status || !game.owned.includes(home.id)) return false;
    const months = currentMonth(game) - status.servicedAt;
    if (months < inspectionAge * 12 || months % 12 !== 0) return false;
    const years = months / 12;
    return random() < Math.min(.23, .1 + (years - inspectionAge) * .025);
  });
}
