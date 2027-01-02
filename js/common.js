// Drifter - small tools shared by every script of a Steam window: the language, labels,
// elements and the way to Steam's own data.

// the languages of js/lang, by Steam's name for them, and how each writes dates and capitals
const LOCALES = { english: 'en-GB', turkish: 'tr-TR' };
// the address names the language only until the first page change; after that Steam is asked
export const LANG = (location.href.match(/LANGUAGE=([a-z_]+)/i) || [])[1] || (() => {
  try {
    const tag = window.opener.LocalizationManager.m_rgLocalesToUse[0];
    return Object.keys(LOCALES).find((l) => LOCALES[l].slice(0, 2) === tag.slice(0, 2)) || tag; // another language stays itself
  } catch (e) { return ''; }
})() || 'english';
export const SPOKEN = LOCALES[LANG] ? LANG : 'english'; // the language of Drifter's own words
export const locale = LOCALES[SPOKEN];
// «Mono labels → no»: the words below lose their capitals too. Millennium puts the
// switch's file into the page before the theme's scripts, so it is known at once
export const PLAIN = !!document.querySelector('link[href*="/options/labels-plain.css"]');
export const calm = (v) => {
  if (!PLAIN) return v;
  if (typeof v === 'function') return (...a) => calm(v(...a).toLocaleUpperCase(locale));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, calm(x)]));
  if (typeof v !== 'string' || v !== v.toLocaleUpperCase(locale)) return v;
  const t = v.replace(/_/g, ' ').toLocaleLowerCase(locale);
  return t.charAt(0).toLocaleUpperCase(locale) + t.slice(1);
};

// Steam's stores live in the context that opened this window
export function shared() {
  for (const w of [window.opener, window]) {
    try { if (w && w.appStore && w.SteamClient) return w; } catch (e) { /* another origin */ }
  }
  return null;
}
export const el = (tag, cls, ...kids) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (tag === 'button') e.type = 'button';
  for (const k of kids) if (k != null && k !== false) e.append(k);
  return e;
};
export const btn = (cls, text, fn) => { const b = el('button', cls, text); b.addEventListener('click', fn); return b; };
export const quiet = (name, fn) => { try { return fn(); } catch (e) { window.__drifterErr = name + ': ' + String((e && e.stack) || e).slice(0, 400); return undefined; } };
// the React element behind a DOM node
export const fiberOf = (n) => { const k = n && Object.keys(n).find((x) => x.startsWith('__reactFiber')); return k ? n[k] : null; };
// the pieces of text inside an element, in order; skip leaves some of them out
export function textsIn(node, skip) {
  const out = [], walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const v = n.nodeValue.replace(/\s+/g, ' ').trim();
    if (v && !(skip && n.parentElement.closest(skip))) out.push(v);
  }
  return out;
}
export const CDN = (id) => 'https://shared.steamstatic.com/store_item_assets/steam/apps/' + id;
// games the user has hidden, or a family view blocks, are in Steam's list of all
// games too: they must not turn up on the home page
export const mayShow = (o, id) => { try { return o.collectionStore.BIsVisible(id) !== false; } catch (e) { return true; } };

// starts a game, or installs one that is not here yet
export const playGame = (o, app) => quiet('play', () => (app.installed
  ? o.SteamClient.Apps.RunGame(String(app.gameid || app.m_gameid || app.appid), '', -1, 100)
  : o.SteamClient.URL.ExecuteSteamURL('steam://install/' + app.appid)));
// 1.5, in Turkish 1,5 (toLocaleString is slow for a whole game list, so it is asked for the sign only)
const POINT = (1.5).toLocaleString(locale, { minimumFractionDigits: 1 }).replace(/\d/g, '') || '.';
export const dec = (v) => v.toFixed(1).replace('.', POINT);
export const fmtHours = (mins) => (mins ? (mins >= 5997 ? Math.round(mins / 60) + '' : dec(Math.max(mins / 60, 0.1))) : '');
// Millennium's own page of this theme's options, for when the theme's box cannot do its work
export const plainSettings = (o) => {
  const core = o.PLUGIN_LIST && o.PLUGIN_LIST.core, theme = core && core.activeTheme;
  const old = () => o.SteamClient.URL.ExecuteSteamURL('steam://millennium/settings/themes');
  if (theme && theme.data && o.Millennium && o.Millennium.openQuickAccess) Promise.resolve(quiet('options', () => o.Millennium.openQuickAccess({ theme: theme.data.name }))).catch(old); else old();
};
// calendar days: last night is yesterday, not today
export function daysSince(date) {
  const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((day(new Date()) - day(date)) / 86400000);
}
// the first letter a game is sorted under, without its accent
export const firstLetter = (app) => (app.sort_as || app.display_name || '').trim().replace(/ı/g, 'i').normalize('NFD').charAt(0).toUpperCase();

export const throttle = (fn, ms) => {
  let t = 0;
  return () => { if (!t) t = setTimeout(() => { t = 0; fn(); }, ms); };
};

// changed here and not yet in Steam's own data: shown at once, for six seconds at most
const wishes = new Map();
export const wish = (key, value) => wishes.set(key, [value, Date.now() + 6000]);
export function wished(key, real) {
  const w = wishes.get(key);
  if (!w) return real;
  if (w[0] === real || Date.now() > w[1]) { wishes.delete(key); return real; }
  return w[0];
}
