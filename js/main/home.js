// Drifter - the library home: the game played last, its numbers, the recent games.
import { shared, el, CDN, playGame, fmtHours } from '../common.js';
import { recentGames, achText, whenOf, setImg, heroUrls, openGame, hoursOf, portraitUrls } from './games.js';
import { isOff } from './switches.js';
import { L } from './words.js';

// banner, title, play, stats strip, recent grid
export function homeHeader() {
  const lh = document.querySelector('.LibraryHome');
  const o = shared();
  if (!lh || !o) return;
  const host = lh.parentElement;
  // the switch's file can arrive after the first drawing: what is there goes again
  const games = isOff('--dr-home-banner') ? [] : recentGames(o, 17);
  if (!games.length) {
    const old = host.querySelector(':scope > #dr-home');
    if (old) old.remove();
    document.documentElement.classList.remove('dr-home-on');
    return;
  }
  const app = games[0];
  const key = [app.display_name, app.installed ? 1 : 0, achText(o, app.appid), whenOf(app.rt_last_time_played)].concat(games.map((g) => g.appid + ':' + (g.minutes_playtime_forever || 0) + (g.installed ? '' : '-'))).join(',');
  let box = host.querySelector(':scope > #dr-home');
  if (box && box.dataset.key === key) return;
  if (!box) { box = el('section'); box.id = 'dr-home'; host.insertBefore(box, host.firstChild); }
  box.dataset.key = key;
  box.textContent = '';
  document.documentElement.classList.add('dr-home-on');

  const hero = el('div', 'dr-hero');
  if (!app.installed) hero.dataset.drAway = '';
  const himg = el('img');
  setImg(himg, heroUrls(app));
  hero.append(himg);
  // wide windows: the double-size picture takes over once it is here, if the game has one
  if (window.innerWidth * (window.devicePixelRatio || 1) > 1920) {
    const big = new Image();
    big.onload = () => { himg.onerror = null; himg.src = big.src; himg.style.visibility = ''; };
    big.src = CDN(app.appid) + '/library_hero_2x.jpg';
  }

  const head = el('div', 'dr-head');
  const left = el('div', 'dr-head-left');
  const kick = el('button', 'dr-kicker', '// ' + L.last + ' · ' + L.open);
  kick.onclick = () => openGame(o, app.appid);
  const h1 = el('h1', 'dr-title', app.display_name);
  left.append(kick, h1);
  const actions = el('div', 'dr-actions');
  const play = el('button', 'dr-play', '▶ ' + (app.installed ? L.play : L.install));
  play.onclick = () => playGame(o, app);
  const more = el('button', 'dr-more', '≡');
  more.setAttribute('aria-label', L.open);
  more.onclick = () => openGame(o, app.appid);
  actions.append(play, more);
  head.append(left, actions);

  const stats = el('div', 'dr-stats');
  const cells = [
    [L.playtime, hoursOf(app)],
    [L.lastPlayed, whenOf(app.rt_last_time_played)],
    [L.ach, achText(o, app.appid)],
    [L.two, app.minutes_playtime_last_two_weeks ? fmtHours(app.minutes_playtime_last_two_weeks) + L.h : '-']
  ];
  for (const [k, v] of cells) {
    const c = el('div', 'dr-stat');
    c.append(el('span', 'dr-stat-k', k), el('span', 'dr-stat-v', v));
    stats.append(c);
  }

  const recent = el('div', 'dr-recent');
  const rh = el('div', 'dr-recent-head');
  rh.append(el('h2', null, L.recent));
  recent.append(rh);
  const grid = el('div', 'dr-grid');
  for (const g of games.slice(1)) {
    const card = el('button', 'dr-card');
    if (!g.installed) card.dataset.drAway = '';
    if (grid.childElementCount > 5) card.tabIndex = -1; // may be past the end of the row
    const cimg = el('img');
    setImg(cimg, portraitUrls(o, g));
    const meta = el('div', 'dr-card-meta');
    meta.append(el('span', 'dr-card-name', g.display_name), el('span', 'dr-card-hrs', hoursOf(g)));
    card.append(cimg, meta);
    card.onclick = () => openGame(o, g.appid);
    grid.append(card);
  }
  recent.append(grid);

  box.append(hero, head, stats, recent);
}
