// Drifter - Big Picture away from the home: the bar under the library's covers, the row of
// numbers on a game's page, and the clock of the Steam menu.
import { el, fmtHours, locale, quiet, shared } from '../common.js';
import { bytes } from '../surfaces/helpers.js';
import { achText, byId, gameOf, hoursIndex, hoursOf, whenOf } from './games.js';
import { achievements, activity, badge, detailsOf, friendsOf } from './game-data.js';
import { sayOf } from './game-panels.js';
import { hltbAppId } from './hltb.js';
import { isOff } from './switches.js';
import { G } from '../lang/game.js';
import { L } from '../lang/main.js';

const html = document.documentElement;
export function bigAround() {
  const on = !isOff('--dr-bp');
  html.classList.toggle('dr-bp', on);
  libraryBar(on);
  gameTiles(on);
}

/* ─── the library: the game the controller is on ─── */
let bar = null, scroller = null, at = null, listening = false;
function libraryBar(on) {
  const lib = on && document.querySelector('.GamepadLibrary');
  if (!lib || !hoursIndex()) { if (bar) { bar.remove(); bar = null; } free(null); return; }
  if (!listening) {
    listening = true;
    document.addEventListener('focusin', (e) => { if (bar) quiet('bp library', () => look(e.target)); });
    document.addEventListener('mouseover', (e) => { if (bar) quiet('bp library', () => look(e.target)); });
  }
  if (!bar || bar.parentElement !== lib) { if (bar) bar.remove(); bar = el('div'); bar.id = 'dr-bp-lib'; at = null; lib.append(bar); }
  const foot = document.querySelector('.BasicFooter'), high = foot ? Math.max(0, Math.round(innerHeight - foot.getBoundingClientRect().top)) : 0;
  if (high < innerHeight * .2) bar.style.setProperty('--dr-foot', high + 'px');
  look(at && at.isConnected ? at : document.activeElement);
  bar.hidden = !bar.firstChild;
}
// the covers scroll above the bar, not behind it: the box that scrolls gives up that much room
function free(box) {
  if (box === scroller) return;
  if (scroller) scroller.classList.remove('dr-bp-free');
  scroller = box;
  if (box) box.classList.add('dr-bp-free');
}
function look(node) {
  const cover = node && node.closest && (node.closest('.LibraryItemBox') || (node.matches('.Panel') && node.querySelectorAll('.LibraryItemBox').length === 1 && node.querySelector('.LibraryItemBox')));
  const app = cover && bar.parentElement.contains(cover) && gameOf(cover);
  if (!app) return;
  at = cover;
  let box = cover.parentElement;
  while (box && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight + 4)) box = box.parentElement;
  free(box && bar.parentElement.contains(box) ? box : null);
  const ach = achText(shared(), app.appid), key = [app.appid, app.minutes_playtime_forever, !!app.installed, ach, whenOf(app.rt_last_time_played)].join();
  if (bar.dataset.key === key) return;
  bar.dataset.key = key;
  bar.hidden = false;
  bar.replaceChildren(el('b', 'nm', app.display_name), ...[[L.playtime, hoursOf(app)], [L.lastPlayed, whenOf(app.rt_last_time_played)], ach !== '-' && [L.ach, ach.replace('/', ' / ')]].filter(Boolean).map(([k, v]) => stat(k, v)),
    el('span', 'state' + (app.installed ? ' on' : ''), app.installed ? L.installed : L.bpAbsent));
}
const stat = (k, v) => el('div', 'stat', el('span', 'k', k), el('b', null, v));

/* ─── a game's page: up to six numbers under the bar with the play button ─── */
function gameTiles(on) {
  const play = document.querySelector('.AppDetailsOverviewPanel .PlayBar') || document.querySelector('.PlayBar'), old = document.querySelector('#dr-bp-tiles');
  const o = shared(), id = on && play && o && hoursIndex() ? Number(hltbAppId(play)) : 0, app = id && byId.get(String(id));
  if (!app) { if (old) old.remove(); return; }
  const ach = achievements(o, id), pals = friendsOf(o, id), acts = activity(o, id, pals.people).events, b = badge(o, id), d = detailsOf(o, id);
  const lately = acts.filter((e) => e.at > Date.now() / 1000 - 30 * 86400).length, two = app.minutes_playtime_last_two_weeks;
  const size = app.installed && d && Number(d.lDiskUsageBytes) > 0 ? bytes(Number(d.lDiskUsageBytes)).split(' ') : null;
  const tiles = [
    ach && [G.ach, ach.have, G.of(ach.total), ach.have === ach.total ? G.done : L.bpToGo(ach.total - ach.have)],
    [L.bpTwo, two ? fmtHours(two) : '0', L.h.trim().toLowerCase(), whenOf(app.rt_last_time_played)],
    [G.playing, pals.now.length, '', pals.now.slice(0, 3).map((f) => f.name).join(', ')],
    acts.length && [G.act, lately, G.lastMonth, sayOf(acts[0])],
    b && [G.cards, b.rgCards.filter((x) => x.nOwned > 0).length, G.of(b.rgCards.length), b.nLevel ? G.level(b.nLevel, '') : G.noBadge],
    size && [L.bpDisk, size[0], size[1], d.strInstallFolder ? G.onDrive(String(d.strInstallFolder).slice(0, 2)) : '']
  ].filter(Boolean);
  let box = old;
  if (!box || box.parentElement !== play) { if (box) box.remove(); box = el('div'); box.id = 'dr-bp-tiles'; play.append(box); }
  const key = JSON.stringify([id, tiles]);
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  box.replaceChildren(...tiles.map(([name, big, of, sub]) => el('div', null, el('span', 'nm', name), el('span', 'big', el('b', null, String(big)), of && ' ' + of), el('span', 'sub', sub || ''))));
}

/* ─── the Steam menu: a view of its own, so its clock is written on it and drawn by the styles ─── */
export function menuClock(doc) {
  const menu = doc.querySelector('#MainNavMenuContainer .Menu');
  if (!menu) return;
  const t = new Date(), time = t.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }), day = t.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  if (menu.dataset.drTime !== time) menu.dataset.drTime = time;
  if (menu.dataset.drDay !== day) menu.dataset.drDay = day;
}
