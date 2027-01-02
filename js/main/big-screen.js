// Drifter - Big Picture: draws one screen of the theme's own: the pages at the top, one large
// picture with a name, a bar with what can be done and a few numbers, and a row of six cells.
// js/main/big-home.js says what is on it.
import { btn, el, locale, quiet } from '../common.js';
import { setImg } from './games.js';
import { svgOf } from './icons.js';

export const SHOWN = 6;
const pad = (name) => el('i', 'pad', name);
// nothing here is reached by Tab, and the mouse must not take the focus from Steam's row
const still = (part) => { for (const b of part.querySelectorAll('button')) b.tabIndex = -1; };
// a part is drawn again only when its content changed
function put(part, key, make) {
  key = JSON.stringify(key);
  if (part.dataset.key === key) return false;
  part.dataset.key = key;
  part.replaceChildren(...make().filter(Boolean));
  still(part);
  return true;
}

// tabs: [name, text, press]
export function buildScreen(tabs) {
  const box = el('section', null,
    el('nav', null, pad('LB'), ...tabs.map(([name, text, press]) => { const b = btn('tab', text, press); b.dataset.page = name; return b; }), pad('RB')),
    el('div', 'pic'), el('div', 'name'),
    el('div', 'bar', el('div', 'do'), el('div', 'nums'), el('div', 'side')),
    el('div', 'row'));
  box.id = 'dr-bph';
  box.addEventListener('mousedown', (e) => e.preventDefault());
  still(box);
  return box;
}

// view: { page, title, kicker, art, icon, word, go, stats, side: [text, press], pct, graph, face }
// cards: { key, name, sub, hot, pics, face, away, icon }; at: the one chosen; first: the first in view
export function drawScreen(box, view, cards, at, first, pick) {
  const $ = (s) => box.querySelector(s);
  for (const t of box.querySelectorAll('.tab')) t.classList.toggle('on', t.dataset.page === view.page);
  const pct = view.pct == null ? '' : view.pct;
  if (put($('.name'), [view.title, view.kicker, pct], () => [
    view.kicker && el('span', 'k a', view.kicker), el('h1', null, view.title), pct !== '' && el('b', 'pct', (pct / 100).toLocaleString(locale, { style: 'percent' }))
  ])) fitName(box);
  box.style.setProperty('--pct', pct === '' ? '0' : pct + '%');

  // what is pressed is asked for at the press: the numbers go on while the button stays
  box.drView = view;
  put($('.do'), [view.icon, view.word], () => {
    const b = btn('play', null, () => box.drView.go());
    b.append(svgOf(view.icon), view.word);
    return [b];
  });
  put($('.nums'), [view.stats, view.graph], () => [
    ...view.stats.filter((s) => s && s[1]).map(([k, v]) => el('div', 'stat', el('span', 'k', k), el('b', null, v))),
    view.graph && view.graph.length > 1 && graphOf(view.graph)
  ]);
  put($('.side'), [view.side && view.side[0]], () => {
    if (!view.side) return [];
    const b = btn('page', null, () => box.drView.side[1]());
    b.append(pad('Y'), view.side[0]);
    return [b];
  });

  const few = cards.slice(first, first + SHOWN);
  box.drPick = pick;
  put($('.row'), few.map((c) => [c.key, c.name, c.sub, c.hot, c.face, c.away, c.pics && c.pics[0]]), () => few.map((c) => {
    const b = btn('game', null, () => box.drPick(c.key));
    const shot = el('span', 'shot' + (c.face ? ' face' : ''));
    if (c.pics && c.pics.length) { const i = el('img'); i.alt = ''; setImg(i, c.pics); shot.append(i); } else shot.append(svgOf(c.icon || 'right'));
    b.append(shot, el('b', null, c.name), el('span', c.hot ? 'k a' : 'k', c.sub || ''));
    b.toggleAttribute('data-dr-away', !!c.away);
    return b;
  }));
  [...$('.row').children].forEach((b, k) => b.classList.toggle('on', first + k === at));
  picture($('.pic'), view.art || []);
}

function graphOf(list) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), top = Math.max(1, ...list);
  const pts = list.map((v, i) => (i * 100 / (list.length - 1)).toFixed(1) + ',' + (30 - v / top * 28).toFixed(1)).join(' ');
  svg.setAttribute('viewBox', '0 0 100 30');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'graph');
  for (const [name, p] of [['polygon', '0,30 ' + pts + ' 100,30'], ['polyline', pts]]) { const n = document.createElementNS(NS, name); n.setAttribute('points', p); svg.append(n); }
  return svg;
}

// the new picture comes in over the old one once it is there, and not for every game passed on the way
let later = 0;
function picture(part, urls) {
  const key = urls[0] || '';
  if (part.dataset.key === key) return;
  part.dataset.key = key;
  clearTimeout(later);
  later = setTimeout(() => quiet('bp picture', () => {
    const old = [...part.children], clear = () => { for (const x of old) x.remove(); };
    if (!urls.length) { clear(); return; }
    const pic = el('img');
    pic.alt = '';
    pic.addEventListener('load', () => { pic.classList.add('in'); setTimeout(clear, 350); }, { once: true });
    setImg(pic, urls);
    const miss = pic.onerror;
    pic.onerror = () => { miss(); if (pic.style.visibility === 'hidden') clear(); };
    part.append(pic);
  }), part.firstChild ? 140 : 0);
}

// one line, as large as the screen lets it be
export function fitName(box) {
  const h = box.querySelector('h1');
  if (!h) return;
  h.style.fontSize = '';
  const size = parseFloat(getComputedStyle(h).fontSize), room = h.clientWidth;
  if (room && h.scrollWidth > room) h.style.fontSize = Math.max(size * .42, Math.floor(size * room / h.scrollWidth * .99)) + 'px';
}
