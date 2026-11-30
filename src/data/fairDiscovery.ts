import type { Fair } from '../types';

export const FAIR_PARTICIPATION_KEY = 'tramas-fair-participation';
export const NEARBY_FAIR_KM = 100;

function searchable(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
}

export function matchesFairLocation(fair: Fair, query: string) {
  const haystack = searchable(`${fair.name} ${fair.city} ${fair.state} ${fair.region} ${fair.description}`);
  return searchable(query).trim().split(/[\s,/]+/).every(word => haystack.includes(word));
}

export function nextFairDate(fair: Fair, from: Date) {
  if (fair.scheduledDate) return fair.scheduledDate;
  const previousDate = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(fair.date);
  if (previousDate) return `${previousDate[3]}-${previousDate[2]}-${previousDate[1]}`;
  if (!['f1', 'f2', 'f3', 'f4', 'f5'].includes(fair.id)) return undefined;
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12);
  for (let day = 0; day <= 370; day++, cursor.setDate(cursor.getDate() + 1)) {
    const weekend = cursor.getDay() === 6 || cursor.getDay() === 0;
    const matches = fair.id === 'f1' ? weekend :
      fair.id === 'f2' ? cursor.getDay() === 6 && cursor.getDate() <= 7 :
      fair.id === 'f3' ? weekend && cursor.getMonth() === 10 :
      fair.id === 'f4' ? cursor.getDay() === 0 && new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 7).getMonth() !== cursor.getMonth() :
      cursor.getDay() === 6;
    if (matches) return localDateKey(cursor);
  }
  return undefined;
}

export function localDateKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
