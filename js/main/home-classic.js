// Drifter - the library home as it was until 0.9.3 (switch «Library home → Classic»): a
// wide banner of the game played last, its numbers, and one row of recent games.
import { el, CDN, playGame, fmtHours } from '../common.js';
import { achText, whenOf, setImg, heroUrls, openGame, hoursOf } from './games.js';
import { L } from '../lang/main.js';

function portraitUrls(o, app) {
  const out = [];
  for (const fn of ['GetCachedVerticalCapsuleURL', 'GetVerticalCapsuleURLForApp']) {
    try { const v = o.appStore[fn](app); if (v) out.push(...(Array.isArray(v) ? v : [v])); } catch (e) { /* not in this client */ }
  }
  out.push('/assets/' + app.appid + '/library_600x900.jpg', CDN(app.appid) + '/library_600x900.jpg');
  return out;
}

export function classicHome(o, host, games) {
  const app = games[0];
  const key = [app.display_name, app.installed ? 1 : 0, achText(o, app.appid), whenOf(app.rt_last_time_played)].concat(games.map((g) => g.appid + ':' + (g.minutes_playtime_forever || 0) + (g.installed ? '' : '-'))).join(',');
  let box = host.querySelector(':scope > #dr-home-old');
  if (box && box.dataset.key === key) return;
  if (!box) { box = el('section'); box.id = 'dr-home-old'; host.insertBefore(box, host.firstChild); }
  box.dataset.key = key;
  box.textContent = '';

  const hero = el('div', 'dr-hero');
  if (!app.installed) hero.dataset.drAway = '';
  const himg = el('img');
  himg.alt = '';
  setImg(himg, heroUrls(app));
  hero.append(himg);

  const head = el('div', 'dr-head');
  const left = el('div', 'dr-head-left');
  const kick = el('button', 'dr-kicker', '// ' + L.last + ' · ' + L.openOld);
  kick.onclick = () => openGame(o, app.appid);
  const h1 = el('h1', 'dr-title', app.display_name);
  left.append(kick, h1);
  const actions = el('div', 'dr-actions');
  const play = el('button', 'dr-play', '▶ ' + (app.installed ? L.play : L.install));
  play.onclick = () => playGame(o, app);
  const more = el('button', 'dr-more', '≡');
  more.setAttribute('aria-label', L.openOld);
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
    const cimg = el('img');
    cimg.alt = '';
    setImg(cimg, portraitUrls(o, g));
    const meta = el('div', 'dr-card-meta');
    meta.append(el('span', 'dr-card-name', g.display_name), el('span', 'dr-card-hrs', hoursOf(g)));
    card.append(cimg, meta);
    card.onclick = () => openGame(o, g.appid);
    grid.append(card);
  }
  recent.append(grid);
  // the cards past the end of the row are cut off: the keyboard passes over them
  new ResizeObserver(() => { const cs = [...grid.children], top = cs.length && cs[0].offsetTop; for (const c of cs) c.tabIndex = c.offsetTop > top ? -1 : 0; }).observe(grid);

  box.append(hero, head, stats, recent);
}
