// Drifter - a game's page with no tile open: the news, friends, and the hours.
import { btn, el, locale, quiet } from '../common.js';
import { dayName } from './dates.js';
import { heroUrls } from './games.js';
import { toBeat } from './game-data.js';
import { act, face, faces, head, img, openUrl, press, time, web } from './game-stock.js';
import { G } from './game-words.js';
import { isOff } from './switches.js';

export const overview = (c) => [newsPart(c), !c.shortcut && friendsPart(c), hoursPart(c)].filter(Boolean);

// Steam sends some texts as a web page
const plain = (t) => new DOMParser().parseFromString(String(t), 'text/html').body.textContent;
function newsPart({ o, id, app, acts, more }) {
  const s = isOff('--dr-home-news') ? null : acts.news[0];
  if (!s) {
    const about = quiet('about', () => (o.appDetailsStore.GetAppData(id).descriptionsData || {}).strSnippet);
    const box = el('section', 'dr-gnews', head(about ? G.about : app.display_name), img('pic', heroUrls(app)));
    if (about) box.append(el('p', 'sum', plain(about)));
    return box;
  }
  const story = (cls, x) => btn(cls, null, () => o.MainWindowBrowserManager.m_history.push({ pathname: '/library/app/' + id, state: { event_to_show: { appid: id, eventid: x.id } } }));
  const open = story('dr-gstory', s);
  const older = acts.news.slice(1, 1 + more).map((x) => {
    const row = story('ln', x);
    row.append(img('wide', [...x.pics, ...heroUrls(app)]), el('span', 'tx', el('b', null, x.title)), el('span', 'k', dayName(x.at)));
    return row;
  });
  for (const n of [img('pic', [...s.pics, ...heroUrls(app)]), el('span', 'k a', dayName(s.at)), el('b', null, s.title), s.text && el('span', 'sum', plain(s.text))]) if (n) open.append(n);
  return el('section', 'dr-gnews', head(G.news, btn('more', G.viewAll, () => web(o, 'https://store.steampowered.com/news/app/' + id))), open, older.length > 0 && el('div', 'older', ...older));
}

function friendsPart({ o, friends: f, rows: room, showStock }) {
  const show = Math.max(3, room - 2); // the small faces below need two
  const rows = [
    ...f.now.map((x) => [x, G.playing, true]), ...f.lately.map((x) => [x, G.lately(time(x.min))]),
    ...f.before.map((x) => [x, G.total(time(x.min))])
  ];
  const rest = [...rows.slice(show).map((r) => r[0]), ...f.own], all = rows.length + f.own.length;
  return el('section', 'dr-gpals', head(G.friends, all > 0 && btn('more', G.viewN(all), () => { if (!press('AppDetails_Friends_ViewAll')) showStock(); })),
    ...rows.slice(0, show).map(([x, text, now]) => el('div', 'ln', face(x), el('span', 'tx', el('b', null, x.name), el('span', now ? 'a' : 'd', text)),
      now && act(G.chat, () => openUrl(o, 'steam://friends/message/' + x.id)))),
    rest.length > 0 && faces(rest, 6),
    !all && el('p', null, f.known ? G.noFriends : G.waiting));
}

const line = (k, v) => el('div', 'ln', el('span', 'd', k), el('b', null, v));
const day = (t) => new Date(t * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
function hoursPart({ o, id, app, d, rows }) {
  const played = app.minutes_playtime_forever || 0, b = app.app_type !== 2 && toBeat(id, app.display_name); // programs have no story
  const big = (...more) => el('p', 'big', el('b', null, time(played)), ...more);
  const mine = [
    line(G.two, time(app.minutes_playtime_last_two_weeks || 0)),
    line(G.last, app.rt_last_time_played ? day(app.rt_last_time_played) : G.never),
    d && d.rtPurchased > 0 && line(G.bought, day(d.rtPurchased))
  ];
  if (b) {
    const bar = el('i'), h = (n) => G.hour(Math.round(n));
    bar.style.width = Math.min(100, played / 60 / b.comp_main * 100) + '%';
    return el('section', 'dr-ghours', head(G.story, b.game_id ? btn('more', G.beat, () => openUrl(o, 'steam://openurl_external/https://howlongtobeat.com/game/' + b.game_id)) : el('span', 'more', G.beat)),
      big(' ', G.about2(h(b.comp_main))), el('div', 'track', bar),
      b.comp_plus > 0 && line(G.extras, h(b.comp_plus)), b.comp_100 > 0 && line(G.all, h(b.comp_100)),
      ...(rows > 5 ? [el('div', 'gap'), head(G.time), ...mine] : []));
  }
  return el('section', 'dr-ghours', head(G.time), big(), ...mine);
}
