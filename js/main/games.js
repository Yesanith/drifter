// Drifter - Steam's list of games: finding one, its numbers, its pictures, opening it.
import { PLAIN, CDN, shared, quiet, mayShow, fmtHours, daysSince, locale } from '../common.js';
import { L } from '../lang/main.js';

function appList() {
  const sources = [window, window.opener, window.top, window.parent];
  for (const w of sources) {
    try {
      const s = w && w.appStore;
      if (s && s.allApps && s.allApps.length) return s.allApps;
    } catch (e) { /* another origin */ }
  }
  return null;
}

const listed = (a) => (a.visible_in_game_list === false ? 0 : 1);
const played = (a) => a.minutes_playtime_forever || 0;
let byName = null;
export let byId = null;
let builtAt = 0;
export function hoursIndex() {
  if (byName && Date.now() - builtAt < 60000) return byName;
  const list = appList();
  if (!list) return null;
  byName = new Map();
  byId = new Map();
  for (const a of list) {
    if (!a || !a.display_name) continue;
    // two with the same name: the one in the list, then the one played more
    const name = a.display_name.trim(), had = byName.get(name);
    if (!had || listed(a) - listed(had) > 0 || (listed(a) === listed(had) && played(a) > played(had))) byName.set(name, a);
    byId.set(String(a.appid), a);
  }
  builtAt = Date.now();
  document.documentElement.classList.add('dr-hrs');
  document.documentElement.style.setProperty('--dr-hrs-label', '"' + L.hrs + '"');
  return byName;
}
export const hoursOf = (app) => { const m = app.minutes_playtime_forever || 0; return m ? fmtHours(m) + L.h : '-'; };
export function whenOf(rt) {
  if (!rt) return L.never;
  const days = daysSince(new Date(rt * 1000));
  if (days <= 0) return L.today;
  if (days === 1) return L.yesterday;
  if (days < 30) return L.daysAgo(days);
  const date = new Date(rt * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  return PLAIN ? date : date.toLocaleUpperCase(locale);
}
function achOf(o, id) {
  try {
    const e = o.appAchievementProgressCache.m_achievementProgress.mapCache.get(id);
    return e && e.total > 0 ? e : null;
  } catch (e) { return null; }
}
export const achText = (o, id) => { const a = achOf(o, id); return a ? (a.unlocked != null ? a.unlocked : Math.round((a.percentage || 0) * a.total / 100)) + '/' + a.total : '-'; };
export function setImg(img, urls) {
  let i = 0;
  const next = () => { if (i >= urls.length) { img.onerror = null; img.style.visibility = 'hidden'; return; } img.src = urls[i++]; };
  img.onerror = next;
  next();
}
// Steam's own addresses first: the user's own artwork, then the store's newest
export const heroUrls = (app) => [
  quiet('hero', () => shared().appDetailsStore.GetHeroImage(app).strHeroURL),
  '/assets/' + app.appid + '/library_hero.jpg', CDN(app.appid) + '/library_hero.jpg'
].filter(Boolean);
// a wide picture with the game's name on it
export const wideUrls = (app) => [
  // a game that is not in the library is known by its number only
  ...(app.display_name && quiet('wide', () => shared().appDetailsStore.GetHeaderImages(app)) || []),
  '/assets/' + app.appid + '/header.jpg', CDN(app.appid) + '/header.jpg'
];
export function openGame(o, id) {
  try { o.SteamUIStore.Navigate('/library/app/' + id); } catch (e) {
    try { o.SteamClient.URL.ExecuteSteamURL('steam://nav/games/details/' + id); } catch (e2) { /* stays */ }
  }
}
export function recentGames(o, n) {
  // one pass, not a sort: this runs often, and a library can hold thousands
  const top = [];
  for (const a of o.appStore.allApps || []) {
    const t = a && a.rt_last_time_played;
    if (!t || (top.length === n && t <= top[n - 1].rt_last_time_played)) continue;
    if (a.visible_in_game_list === false || a.app_type === 1073741824 || !mayShow(o, a.appid)) continue;
    let i = top.length;
    while (i && top[i - 1].rt_last_time_played < t) i--;
    top.splice(i, 0, a);
    if (top.length > n) top.pop();
  }
  return top;
}

// the game a picture belongs to: its address names it, the user's own artwork included
export function gameOf(node) {
  const img = node.querySelector('img');
  const m = img && (img.currentSrc || img.src).match(/\/(?:assets|apps|customimages)\/(\d+)/);
  return m && byId && byId.get(m[1]);
}
