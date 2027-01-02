// Drifter - days in words, for the news.
import { PLAIN, locale, daysSince } from '../common.js';
import { L } from '../lang/main.js';

const caps = (t) => (PLAIN ? t : t.toLocaleUpperCase(locale));
const makers = new Map(); // making one is slow, using it is not
const at = (t, how) => {
  const key = Object.keys(how).join();
  if (!makers.has(key)) makers.set(key, new Intl.DateTimeFormat(locale, how));
  return makers.get(key).format(t * 1000);
};
const year = (t) => (new Date(t * 1000).getFullYear() === new Date().getFullYear() || daysSince(new Date(t * 1000)) < 180 ? {} : { year: 'numeric' });
// short, for a small label: TODAY, YESTERDAY, 30 DEC. Some news of other sites have no date
export function dayName(t) {
  if (!t) return '';
  const d = daysSince(new Date(t * 1000));
  return d <= 0 ? L.today : d === 1 ? L.yesterday : caps(at(t, { day: 'numeric', month: 'short', ...year(t) }));
}
// long, for a heading: Today, Yesterday, Wednesday, 17 December
export function dayTitle(t) {
  if (!t) return L.earlier;
  const d = daysSince(new Date(t * 1000));
  return d <= 0 ? L.todayLong : d === 1 ? L.yesterdayLong : d < 7 ? at(t, { weekday: 'long' }) : at(t, { day: 'numeric', month: 'long', ...year(t) });
}
export const dayDate = (t) => t && caps(at(t, { day: 'numeric', month: 'long' }));
export const clockOf = (t) => new Date(t * 1000).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
