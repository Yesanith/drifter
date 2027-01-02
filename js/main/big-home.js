// Drifter - Big Picture's home and the screens beside it: friends, downloads, the store.
// Steam's own row of games stays underneath, unseen: it holds the controller's focus and goes
// on taking its moves. On the home the screen shows where that row is; on the other screens
// the buttons are taken before Steam's row gets them.
import { shared, playGame, fmtHours, quiet, fiberOf } from '../common.js';
import { downloads, friends, go, openPage, store } from './big-pages.js';
import { buildScreen, drawScreen, fitName, SHOWN } from './big-screen.js';
import { achText, gameOf, heroUrls, hoursIndex, hoursOf, whenOf, wideUrls } from './games.js';
import { isOff } from './switches.js';
import { L } from '../lang/main.js';

const ON = 'dr-bph';
// Steam's numbers for the controller's buttons; the keyboard's arrows and Enter come the same way
const PAD = { a: 1, b: 2, y: 4, lb: 5, rb: 6, down: 10, left: 11, right: 12 };
const PAGES = ['home', 'friends', 'down', 'store', 'library'];
const now = { row: null, box: null, seen: new Map(), page: 'home', at: {}, cur: null, first: {}, list: [], view: null, listening: false };
const html = document.documentElement;
const here = () => html.classList.contains(ON);
const again = () => { if (here()) quiet('bp home', bigHome); };

// the game of one of Steam's cells; the last one leads to the library and has none
function appOf(cell) {
  let f = fiberOf(cell.querySelector('.LibraryItemBox') || cell.querySelector('img') || cell.firstElementChild);
  for (let i = 0; f && i < 30 && f.stateNode !== cell; i++, f = f.return) {
    const a = f.memoizedProps && f.memoizedProps.app;
    if (a && a.appid) return a;
  }
  return gameOf(cell) || null;
}
const placeOf = (cell) => parseFloat(cell.style.left) || 0;
const cellOf = (node) => { let n = node; while (n && n.parentElement !== now.row) n = n.parentElement; return n || null; };

// Steam keeps only the cells near the focus: the ones seen before are remembered by their place
function readRow() {
  const cells = [...now.row.children].filter((c) => c.textContent.trim() || c.querySelector('img'));
  const found = cells.map((c) => { const app = appOf(c); return [placeOf(c), { app, id: app ? app.appid : 0, name: app ? app.display_name : c.textContent.trim() }]; });
  // a game at another place than before: the row is a new one
  const places = new Map([...now.seen].map(([p, g]) => [g.id, p]));
  if (found.some(([p, g]) => (places.has(g.id) && places.get(g.id) !== p) || (now.seen.has(p) && now.seen.get(p).id !== g.id))) now.seen.clear();
  for (const [p, g] of found) now.seen.set(p, g);
  return [...now.seen].sort((a, b) => a[0] - b[0]);
}

const isRunning = (o, app) => !!quiet('running', () => (o.SteamUIStore.RunningApps || []).some((a) => a && a.appid === app.appid));
function home(o, games) {
  return {
    cards: games.map(([p, { app, name }]) => ({ key: p, name, app, pics: app && wideUrls(app), away: !!app && !app.installed, sub: app ? (app.installed ? whenOf(app.rt_last_time_played) : L.install) : '' })),
    view: ({ name, app }) => {
      if (!app) return { title: name, art: heroUrls(games[0][1].app || {}), icon: 'right', word: L.library, go: () => go('/library'), stats: [] };
      const two = app.minutes_playtime_last_two_weeks, ach = achText(o, app.appid), running = isRunning(o, app), page = () => openPage(o, app.appid);
      return {
        title: name, kicker: app.rt_last_time_played ? L.lastOn(whenOf(app.rt_last_time_played)) : '', art: heroUrls(app),
        // a game that runs: Steam's page has the way back into it
        icon: running ? 'right' : app.installed ? 'go' : 'down', word: running ? L.bpRunning : app.installed ? L.play : L.install, go: running ? page : () => playGame(o, app),
        stats: [[L.playtime, hoursOf(app)], two && [L.two, fmtHours(two) + L.h], ach !== '-' && [L.ach, ach.replace('/', ' / ')]],
        side: [L.open, page]
      };
    }
  };
}

export function bigHome() {
  const o = shared(), host = document.querySelector('.RecentGamesContainer');
  const row = host && host.querySelector('.ReactVirtualized__Grid__innerScrollContainer');
  const off = !o || !row || isOff('--dr-bp') || !hoursIndex();
  if (row !== now.row) { Object.assign(now, { row, page: 'home', at: {}, first: {} }); now.seen.clear(); }
  const games = off ? [] : readRow();
  if (!games.some(([, g]) => g.app)) {
    html.classList.remove(ON, 'dr-bph-row');
    if (now.box) { now.box.remove(); now.box = null; }
    return;
  }
  if (!now.box || now.box.parentElement !== host) {
    if (now.box) now.box.remove();
    now.box = buildScreen(PAGES.map((p) => [p, { home: L.bpHome, friends: L.bpFriends, down: L.downloads, store: L.bpStore, library: L.library }[p], () => turnTo(p)]));
    host.append(now.box);
  }
  html.classList.add(ON);
  listen();
  fit(host);
  const cell = cellOf(document.activeElement);
  html.classList.toggle('dr-bph-row', !!cell);
  if (cell) now.at.home = placeOf(cell);
  show(o, games);
}

function show(o, games) {
  const p = now.page, page = p === 'friends' ? friends(o) : p === 'down' ? downloads(o) : p === 'store' ? store(o, again) : home(o, games);
  const cards = now.list = page.cards;
  const i = Math.max(0, cards.findIndex((c) => c.key === now.at[p]));
  now.cur = cards.length ? cards[i].key : null; // what was not chosen may still change as answers come in
  // the row moves only when the one chosen would be out of sight
  let first = Math.max(0, Math.min(now.first[p] || 0, i, cards.length - SHOWN));
  if (i >= first + SHOWN) first = i - SHOWN + 1;
  now.first[p] = first;
  now.view = { page: p, ...page.view(cards[i]) };
  drawScreen(now.box, now.view, cards, i, first, pick);
}

// down to Steam's bar at the foot, whose height follows Steam's own scale
function fit(host) {
  const foot = document.querySelector('.BasicFooter');
  const free = foot ? foot.getBoundingClientRect().top - host.getBoundingClientRect().top : 0;
  const px = free > innerHeight * .6 && free <= innerHeight ? Math.floor(free) + 'px' : '';
  if (host.style.getPropertyValue('--dr-bph-high') !== px) host.style.setProperty('--dr-bph-high', px);
}

function turnTo(page) {
  if (page === 'library') { go('/library'); return; }
  now.page = page;
  again();
}
function step(by) {
  const i = now.list.findIndex((c) => c.key === now.cur), c = now.list[Math.max(0, Math.min(now.list.length - 1, i + by))];
  if (c) now.at[now.page] = c.key;
  again();
}
// the mouse: a press chooses, a press on the one chosen goes on
function pick(key) {
  if (now.cur === key) { const v = now.view; if (v.page === 'home' && v.side) v.side[1](); else v.go(); return; }
  now.at[now.page] = key;
  if (now.page === 'home') { // Steam's own row follows, so that the controller goes on from here
    const cell = [...now.row.children].find((x) => placeOf(x) === key), spot = cell && (cell.querySelector('[tabindex]') || cell.querySelector('.Panel'));
    if (spot) spot.focus({ preventScroll: true });
    now.at.home = key;
  }
  again();
}

function listen() {
  if (now.listening) return;
  now.listening = true;
  document.addEventListener('focusin', again);
  addEventListener('resize', () => { if (here()) { now.seen.clear(); again(); if (now.box) fitName(now.box); } });
  setInterval(() => { if (!document.hidden && now.page === 'down') again(); }, 1000);
  // A goes on, Y is the second way, LB and RB turn the pages, B comes back to the home. There
  // is nothing under the row, so down stays where it is. All else is Steam's
  const held = new Set(), stop = (e) => { e.stopImmediatePropagation(); e.preventDefault(); };
  const turn = (by) => turnTo(PAGES[(PAGES.indexOf(now.page) + by + PAGES.length) % PAGES.length]);
  addEventListener('vgp_onbuttondown', (e) => {
    const d = e.detail || {};
    if (!here() || !now.row || !now.row.contains(e.target)) return;
    const atHome = now.page === 'home', v = now.view || {};
    const act = {
      [PAD.down]: () => { /* stays */ },
      [PAD.lb]: () => turn(-1),
      [PAD.rb]: () => turn(1),
      [PAD.a]: v.go,
      [PAD.y]: v.side && v.side[1],
      [PAD.b]: !atHome && (() => turnTo('home')),
      [PAD.left]: !atHome && (() => step(-1)),
      [PAD.right]: !atHome && (() => step(1))
    }[d.button];
    if (!act) return;
    held.add(d.button);
    stop(e);
    if (!d.is_repeat || d.button === PAD.left || d.button === PAD.right) act();
  }, true);
  addEventListener('vgp_onbuttonup', (e) => { if (e.detail && held.delete(e.detail.button)) stop(e); }, true);
}
