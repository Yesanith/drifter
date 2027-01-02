// Drifter - the library home: the game to go on with, the ones before it, and three lists
// (js/main/home-lists.js). Steam's own shelves follow below.
import { shared, el, btn, playGame, fmtHours, quiet } from '../common.js';
import { recentGames, achText, whenOf, setImg, heroUrls, wideUrls, openGame, hoursOf } from './games.js';
import { classicHome } from './home-classic.js';
import { homeLists } from './home-lists.js';
import { svgOf } from './icons.js';
import { homeHost } from './news.js';
import { isOff } from './switches.js';
import { L } from '../lang/main.js';

let drawnAt = 0, later = 0;
export function homeHeader() {
  const host = homeHost(), o = shared();
  if (!host || !o) return;
  // scrolling the shelves below changes the page all the time: once a second is enough
  if (host.querySelector(':scope > :is(#dr-home, #dr-home-old)') && performance.now() - drawnAt < 1000) {
    if (!later) later = setTimeout(() => { later = 0; if (!document.hidden) quiet('home', homeHeader); }, 1000);
    return;
  }
  drawnAt = performance.now();
  // the switch's file can arrive after the first drawing: what is there goes again
  const old = isOff('--dr-home-new'), games = isOff('--dr-home-banner') ? [] : recentGames(o, old ? 17 : 7), html = document.documentElement;
  html.classList.toggle('dr-home-on', !!games.length && !old);
  html.classList.toggle('dr-home-classic', !!games.length && old);
  let box = host.querySelector(':scope > #dr-home');
  const other = host.querySelector(':scope > #dr-home-old');
  if (box && (old || !games.length)) { box.remove(); box = null; }
  if (other && (!old || !games.length)) other.remove();
  if (!games.length) return;
  if (old) { classicHome(o, host, games); return; }
  if (!box) {
    box = el('section', null, el('div', 'dr-go'), el('div', 'dr-lists'));
    box.id = 'dr-home';
    host.insertBefore(box, host.firstChild);
  }
  const go = box.firstChild;
  const key = achText(o, games[0].appid) + games.map((g) => [g.appid, g.display_name, g.minutes_playtime_forever, g.minutes_playtime_last_two_weeks, whenOf(g.rt_last_time_played), !!g.installed, wideUrls(g)[0]]).join() + heroUrls(games[0])[0];
  if (go.dataset.key !== key) {
    go.dataset.key = key;
    go.replaceChildren(el('h2', null, L.goOn), lastGame(o, games[0]), el('div', 'dr-next', ...games.slice(1).map((g) => nextGame(o, g))));
  }
  homeLists(o, box.lastChild);
}

// the game played last: its art, name, and a bar like the one on a game's page
function lastGame(o, app) {
  const page = () => openGame(o, app.appid);
  const pic = el('img');
  pic.alt = '';
  setImg(pic, heroUrls(app));
  const art = btn('dr-hero', null, page);
  art.append(pic, el('span', 'k a', L.lastOn(whenOf(app.rt_last_time_played))), el('span', 'nm', app.display_name));
  const play = btn('dr-play', null, () => playGame(o, app));
  play.append(svgOf(app.installed ? 'go' : 'down'), app.installed ? L.play : L.install);
  const two = app.minutes_playtime_last_two_weeks, ach = achText(o, app.appid);
  const cell = ([k, v]) => el('div', 'dr-stat', el('span', 'k', k), el('b', null, v));
  const icon = (name, label, fn) => { const b = btn('dr-ic', null, fn); b.title = label; b.setAttribute('aria-label', label); b.append(svgOf(name)); return b; };
  const card = el('div', 'dr-last', art, el('div', 'dr-bar-row', play,
    ...[[L.playtime, hoursOf(app)], two && [L.two, fmtHours(two) + L.h], ach !== '-' && [L.ach, ach]].filter(Boolean).map(cell),
    el('span', 'sp'),
    icon('sliders', L.props, () => o.SteamClient.URL.ExecuteSteamURL('steam://gameproperties/' + app.appid)),
    icon('info', L.open, page)));
  if (!app.installed) card.dataset.drAway = '';
  return card;
}

// the ones before it: the row opens the game's page, the triangle starts it
function nextGame(o, app) {
  const pic = el('img');
  pic.alt = '';
  setImg(pic, wideUrls(app));
  const open = btn('dr-open', null, () => openGame(o, app.appid));
  open.append(pic, el('span', 'tx', el('b', null, app.display_name), el('span', 'k', [whenOf(app.rt_last_time_played), app.minutes_playtime_forever && hoursOf(app)].filter(Boolean).join(' · '))));
  const start = btn('dr-start', null, () => playGame(o, app));
  start.title = app.installed ? L.play : L.install;
  start.setAttribute('aria-label', start.title + ': ' + app.display_name);
  start.append(svgOf(app.installed ? 'go' : 'down'));
  const row = el('div', 'dr-row', open, start);
  if (!app.installed) row.dataset.drAway = '';
  return row;
}
