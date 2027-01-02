// Drifter - a game's page: the way to Steam's own sections. They stay in the page, hidden
// behind the new one, and the buttons here press theirs.
import { btn, el, locale, quiet } from '../common.js';
import { setImg } from './games.js';
import { G } from '../lang/game.js';

export const stockArea = () => document.querySelector('[data-dr-stock]');
// Steam's words for a button, as a pattern: «Manage My %1$s DLC»
function pattern(token) {
  const loc = window.opener.LocalizationManager;
  const text = loc.m_mapTokens.get(token) || loc.m_mapFallbackTokens.get(token);
  return text && new RegExp('^' + text.trim().split(/%\d\$s/).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$', 'i');
}
// the button of Steam's page with one of these words on it
export function stockButton(...tokens) {
  const stock = stockArea();
  if (!stock) return null;
  const all = [...stock.querySelectorAll('button, [role=button], [role=link], .Focusable')].filter((n) => n.textContent.length < 80);
  for (const t of tokens) {
    const re = quiet('words', () => pattern(t));
    const hit = re && all.filter((n) => re.test(n.textContent.trim())).pop(); // the innermost
    if (hit) return hit;
  }
  return null;
}
export const press = (...tokens) => { const b = stockButton(...tokens); if (b) b.click(); return !!b; };
// one with words that are not Steam's, such as the name of a note
export function pressText(text) {
  const stock = stockArea();
  const b = stock && [...stock.querySelectorAll('.Focusable')].filter((n) => n.textContent.trim() === text).pop();
  if (b) b.click();
  return !!b;
}

export const openUrl = (o, url) => o.SteamClient.URL.ExecuteSteamURL(url);
export const web = (o, url) => openUrl(o, 'steam://openurl/' + url);

// small pieces the page's parts share
export const img = (cls, urls) => { const i = el('img', cls); i.alt = ''; i.loading = 'lazy'; setImg(i, urls.filter(Boolean)); return i; };
export const act = (text, fn, cls) => btn('dr-b' + (cls ? ' ' + cls : ''), text, fn);
export const face = (f) => { const i = img('face', [f.pic]); i.title = f.name; return i; };
export const faces = (list, n) => el('div', 'dr-faces', ...list.slice(0, n).map(face), list.length > n && el('span', 'k', '+' + (list.length - n)));
export const head = (text, right) => el('header', null, el('h2', null, text), right);
export function toggle(on, label, fn) {
  const b = btn('dr-sw' + (on ? ' on' : ''), null, fn);
  b.setAttribute('role', 'switch');
  b.setAttribute('aria-checked', String(on));
  b.setAttribute('aria-label', label);
  return b;
}
export const time = (min) => (min < 60 ? G.min(Math.round(min)) : G.hour((min / 60).toLocaleString(locale, { maximumFractionDigits: min < 6000 ? 1 : 0, useGrouping: false })));
