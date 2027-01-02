// Drifter - a game's page: under the art and the play bar, the news, friends and hours,
// and a row of tiles that open in their place. Steam's own sections stay behind it, hidden:
// «All activity» and «All details» show them.
import { btn, el, quiet, shared } from '../common.js';
import { toBeat, whenKnown } from './game-data.js';
import { facts, TILES } from './game-facts.js';
import { goTo, shut } from './game-goto.js';
import { overview } from './game-overview.js';
import { stockArea } from './game-stock.js';
import { G } from '../lang/game.js';
import { artRatio, gameArt } from './game-art.js';
import { hltbAppId } from './hltb.js';
import { dayName } from './dates.js';
import { isOff } from './switches.js';

const html = document.documentElement;
const view = { id: 0, open: '', stock: false, timers: [] };
let at = {}; // what was found and drawn last: bar, box, stock, time
let later = 0, missing = 0;
const REST = 700; // ms between two drawings that nobody asked for
const KINDS = [1, 2, 4, 8, 32, 1073741824]; // games, programs, tools, demos, betas, added by hand: not soundtracks or videos

function showStock() { view.stock = true; redraw(); const s = scroller(); if (s) s.scrollTop = 0; }
const scroller = () => { let n = document.getElementById('dr-game'); while (n && !/auto|scroll/.test(getComputedStyle(n).overflowY)) n = n.parentElement; return n; };
function open(key) { view.open = view.open === key ? '' : key; redraw(); }
const redraw = () => gamePage(true);

function off() {
  if (!html.classList.contains('dr-game-on')) return;
  html.classList.remove('dr-game-on', 'dr-game-stock');
  html.style.removeProperty('--dr-hero-h');
  shut();
  for (const n of document.querySelectorAll('#dr-game, #dr-goto')) n.remove();
  for (const n of document.querySelectorAll('[data-dr-stock], [data-dr-bar]')) { delete n.dataset.drStock; delete n.dataset.drBar; }
  view.id = 0;
  at = {};
  if (sized) { sized.obs.disconnect(); sized = null; }
}

let sized = null;
function room(box) { // the page fills the window: its height is what the art and the bar leave
  if (sized && sized.box === box) return;
  if (sized) sized.obs.disconnect();
  const s = scroller();
  if (!s) return;
  const fit = () => {
    if (!s.clientHeight) return;
    box.style.setProperty('--dr-game-room', s.clientHeight + 'px');
    // the same sizes as in css/library/game-tiles.css and game-small.css: the bar, the tiles, the space around a
    // list, one row. What does not fit in a small window is scrolled to
    const small = matchMedia('(max-height: 940px), (max-width: 1500px)').matches;
    const low = matchMedia('(max-height: 800px)').matches;
    const [play, dock, around, line] = low ? [60, 64, 106, 50] : small ? [60, 116, 114, 54] : [72, 168, 150, 68];
    const art = Math.round(s.clientWidth / artRatio()), free = s.clientHeight - art - play - dock - 2 - around;
    const was = [view.rows, view.more].join();
    html.style.setProperty('--dr-hero-h', art + 'px');
    box.style.setProperty('--dr-game-list', Math.max(200, free) + 'px');
    view.rows = Math.max(3, Math.min(8, Math.floor(free / line)));
    // older news under the newest, whose picture takes this much
    const pic = (s.clientWidth * 3 / 7 - 80) * .55 * 9 / 16;
    view.more = small ? 0 : Math.max(0, Math.min(5, Math.floor((free + 54 - pic - 24) / line)));
    if (was !== [view.rows, view.more].join()) setTimeout(() => quiet('game page', redraw), 0);
  };
  sized = { box, fit, obs: new ResizeObserver(fit) };
  sized.obs.observe(s);
  fit();
}

// Steam changes its page many times while it loads and the theme hears of each. Without
// «now» the page is drawn at most every 700 ms, the last change always included
export function gamePage(now) {
  const o = shared();
  gameArt(() => { if (sized) sized.fit(); });
  if (!now && view.id && performance.now() - at.time < REST && at.bar.isConnected && at.box.isConnected && at.stock.isConnected && Number(hltbAppId(at.cap)) === view.id) {
    if (!later) later = setTimeout(() => { later = 0; if (!document.hidden) quiet('game page', gamePage); }, REST);
    return;
  }
  const bar = [...document.querySelectorAll('.MainPanel .PlayBar')].find((e) => !e.closest('.AppDetailsMain > .PlayBar.Container'));
  const cap = document.querySelector('.Header .TopCapsule');
  const id = o && bar && cap && Number(hltbAppId(cap)), app = id && o.appStore.GetAppOverviewByAppID(id);
  if (!app || !KINDS.includes(app.app_type) || isOff('--dr-game-page')) { off(); return; }
  // Steam's sections: beside the bar, in the same frame
  let stock = stockArea();
  if (!stock || !stock.isConnected) {
    const col = document.querySelector('.MainPanel .RightColumn');
    for (let n = col; n && n.parentElement; n = n.parentElement) if (n.parentElement.contains(bar)) { stock = n; break; }
    if (!stock) { // not drawn yet; a page that never has them stays Steam's
      if (!missing) { missing = performance.now(); setTimeout(() => quiet('game page', gamePage), 2000); } else if (performance.now() - missing > 1500) off();
      return;
    }
    stock.dataset.drStock = '';
  }
  missing = 0;
  const top = [...stock.parentElement.children].find((n) => n.contains(bar));
  if (top && !('drBar' in top.dataset)) top.dataset.drBar = ''; // its menu lies over what follows
  let box = stock.parentElement.querySelector(':scope > #dr-game');
  if (!box) {
    box = el('section', null, el('div', 'dr-mid'), el('nav', 'dr-dock'));
    box.id = 'dr-game';
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && view.open) { const k = view.open; open(k); const t = box.querySelector('[data-tile=' + k + ']'); if (t) t.focus(); } });
    stock.before(box);
  }
  if (view.id !== id) {
    Object.assign(view, { id, open: '', stock: false });
    // Steam's answers come one by one and change nothing that an observer would see
    view.timers.forEach(clearTimeout);
    view.timers = [400, 1200, 2500, 5000, 10000].map((t) => setTimeout(() => { if (view.id === id && !document.hidden) quiet('game page', redraw); }, t));
  }
  html.classList.add('dr-game-on');
  html.classList.toggle('dr-game-stock', view.stock);
  room(box);
  goTo(bar);
  draw(box, facts(o, id, app, { open: view.open, rows: view.rows || 4, more: view.more || 0, again: redraw, showStock }));
  at = { bar, box, stock, cap, time: performance.now() };
}
// answers come in bunches: one drawing for those that arrive together
let soon = 0;
whenKnown(() => { if (!soon) soon = setTimeout(() => { soon = 0; if (!document.hidden && html.classList.contains('dr-game-on')) quiet('game page', redraw); }, 120); });

function draw(box, c) {
  const [mid, dock] = box.children;
  const tiles = Object.entries(TILES).map(([k, f]) => { const t = quiet('tile ' + k, () => f(c)); return t && { k, ...t }; }).filter(Boolean);
  const cur = tiles.find((t) => t.k === view.open);
  const dockKey = JSON.stringify([c.id, view.open, tiles.map((t) => [t.k, t.name, t.big, t.of, t.sub])]);
  if (dock.dataset.key !== dockKey) {
    dock.dataset.key = dockKey;
    const had = document.activeElement && document.activeElement.dataset.tile;
    dock.style.setProperty('--n', tiles.length);
    dock.replaceChildren(...tiles.map((t) => {
      const on = t === cur, b = btn('dr-tile' + (on ? ' on' : ''), null, () => open(t.k));
      b.dataset.tile = t.k;
      b.setAttribute('aria-expanded', String(on));
      b.append(el('span', 'nm', t.name), el('span', 'num', el('b', null, String(t.big)), t.of ? ' ' + t.of : ''), el('span', 'sub', t.sub));
      return b;
    }));
    if (had) { const t = dock.querySelector('[data-tile=' + had + ']'); if (t) t.focus({ preventScroll: true }); }
  }
  const beat = toBeat(c.id, c.app.display_name), news = c.acts.news[0];
  const midKey = JSON.stringify([c.id, view.stock, c.rows, c.more, new Date().toDateString(), cur ? [cur.k, cur.big, cur.sub, cur.key] : [isOff('--dr-home-news'), news && [c.acts.news.slice(0, 1 + c.more).map((x) => x.id), dayName(news.at)], c.pals, c.friends.known, c.app.minutes_playtime_forever, c.app.minutes_playtime_last_two_weeks, c.app.rt_last_time_played, !!beat, !!c.d, c.d && c.d.rtPurchased, !!quiet('about', () => c.o.appDetailsStore.GetAppData(c.id).descriptionsData)]]);
  if (mid.dataset.key === midKey) return;
  mid.dataset.key = midKey;
  if (view.stock) {
    mid.className = 'dr-mid back';
    mid.replaceChildren(btn('dr-b', G.back, () => { view.stock = false; redraw(); }));
    return;
  }
  mid.className = 'dr-mid' + (cur ? ' open' : '') + (c.shortcut ? ' few' : '');
  if (!cur) { mid.replaceChildren(...overview(c)); return; }
  const was = mid.contains(document.activeElement) && document.activeElement.tagName === 'BUTTON' && document.activeElement, name = (b) => b.getAttribute('aria-label') || b.textContent;
  const p = cur.panel(c), close = btn('dr-x', null, () => open(cur.k));
  const typing = document.activeElement && mid.contains(document.activeElement) && document.activeElement.tagName === 'INPUT' && document.activeElement;
  close.title = G.close;
  close.setAttribute('aria-label', G.close);
  const long = () => [...mid.querySelectorAll('.rows.long')], down = mid.dataset.open === c.id + cur.k ? long().map((x) => x.scrollTop) : [];
  mid.dataset.open = c.id + cur.k;
  mid.replaceChildren(el('div', 'dr-top', el('h2', null, p.title), el('span', 'd', p.count), el('span', 'sp'), ...p.tools.filter(Boolean), close),
    el('div', 'dr-body ' + (p.cls || ''), ...p.body.filter(Boolean)));
  long().forEach((x, i) => { x.scrollTop = down[i] || 0; });
  const back = typing || (was && [...mid.querySelectorAll('button')].find((b) => name(b) === name(was)));
  if (back) back.focus({ preventScroll: true });
}
