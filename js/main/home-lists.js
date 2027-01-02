// Drifter - the library home's three lists: the last two weeks, friends playing, what's new.
import { el, btn, quiet, mayShow, fmtHours } from '../common.js';
import { openGame, setImg, wideUrls } from './games.js';
import { stories, openStory, storyMenu } from './news.js';
import { showNews } from './news-page.js';
import { dayName } from './dates.js';
import { isOff } from './switches.js';
import { L } from '../lang/main.js';

const ROWS = 4;
// a heading with something on its right; drawn again only when its content changed
function list(box, name, key, draw) {
  let sec = box.querySelector(':scope > .' + name);
  if (!sec) { sec = el('section', name); box.append(sec); }
  if (sec.dataset.key === key) return;
  sec.dataset.key = key;
  sec.replaceChildren(...draw());
}
const heading = (text, right) => el('header', null, el('h2', null, text), right);

// the games played most; the home page is drawn once a second while it is scrolled, the
// hours change far less often
let hours = { at: -1e9 };
function mostPlayed(o) {
  if (performance.now() - hours.at < 5000) return hours;
  const most = (f) => (o.appStore.allApps || []).filter((a) => a && a[f] && a.visible_in_game_list !== false && a.app_type !== 1073741824 && mayShow(o, a.appid)).sort((a, b) => b[f] - a[f]);
  let field = 'minutes_playtime_last_two_weeks', top = most(field);
  if (!top.length) { field = 'minutes_playtime_forever'; top = most(field); }
  return (hours = { at: top.length ? performance.now() : -1e9, field, sum: top.reduce((n, a) => n + a[field], 0), rows: top.slice(0, ROWS) });
}

export function homeLists(o, box) {
  // the games with the most hours in two weeks; after a long break, the most of all time
  const { field, sum, rows } = mostPlayed(o);
  list(box, 'dr-weeks', field + sum + rows.map((a) => a.appid + ':' + a[field]), () => [
    heading(field.includes('two') ? L.weeks : L.most, el('span', 'k', fmtHours(sum) + L.h)),
    ...rows.map((a) => {
      const bar = el('i');
      bar.style.width = Math.max(2, a[field] / rows[0][field] * 100) + '%';
      const row = btn('ln', null, () => openGame(o, a.appid));
      row.append(el('span', 'nm', a.display_name), el('span', 'track', bar), el('span', 'k', fmtHours(a[field])));
      return row;
    })
  ]);

  const pals = playing(o), all = ((o.friendStore && o.friendStore.allFriends) || []).length;
  list(box, 'dr-pals', all + pals.map((p) => [p.id, p.app, p.name, p.game, p.pic, p.art[0]]).join(), () => {
    const every = btn('ln more k', L.allFriends(all), () => { const b = document.querySelector('.BottomBar .FriendsButton'); if (b) b.click(); });
    return [
      heading(L.pals, el('span', 'k', String(pals.length))),
      ...pals.slice(0, ROWS - 1).map((p) => {
        const face = el('img', 'face'), art = el('img', 'art');
        face.alt = art.alt = '';
        setImg(face, [p.pic]);
        setImg(art, p.art);
        const row = btn('ln', null, () => o.SteamClient.URL.ExecuteSteamURL('steam://friends/message/' + p.id));
        row.title = L.chat;
        row.append(face, el('span', 'tx', el('b', null, p.name), el('span', 'a', p.game)), art);
        return row;
      }),
      pals.length ? null : el('p', null, L.nobody),
      all ? every : null
    ].filter(Boolean);
  });

  const news = isOff('--dr-home-news') ? null : stories(o);
  const old = box.querySelector(':scope > .dr-new');
  box.classList.toggle('two', !news);
  if (!news) { if (old) old.remove(); return; }
  const few = news.slice(0, ROWS);
  list(box, 'dr-new', few.map((s) => s.id + dayName(s.at)).join(), () => [
    heading(L.news, few.length ? btn('k', L.viewAll, () => showNews(o)) : null),
    ...few.map((s) => {
      const row = btn('ln', null, () => openStory(o, s));
      row.title = s.from + ': ' + s.title;
      row.addEventListener('contextmenu', (e) => storyMenu(s, e));
      row.append(el('span', 'k a', dayName(s.at)), el('span', 'nm', s.title));
      return row;
    }),
    few.length ? null : el('p', null, L.noNews)
  ].filter(Boolean));
}

// friends in a game now, by name: the list must not jump around
export function playing(o) {
  const out = [];
  for (const f of (o.friendStore && o.friendStore.allFriends) || []) {
    const p = f.persona, app = p && p.m_unGamePlayedAppID, other = p && p.m_strGameExtraInfo;
    if (!app && !other) continue;
    const mine = app && quiet('game', () => o.appStore.GetAppOverviewByAppID(app));
    const item = app && !mine && quiet('item', () => o.StoreItemCache.GetApp(app));
    if (app && !mine && !item) askName(o, app);
    out.push({
      id: p.m_steamid.ConvertTo64BitString(), app,
      name: f.display_name || p.m_strPlayerName || '',
      game: other || (mine && mine.display_name) || (item && quiet('name', () => item.GetName())) || '',
      pic: p.avatar_url_medium || p.avatar_url || '',
      art: app ? [item && quiet('art', () => item.GetAssets().GetHeaderURL()), ...wideUrls(mine || { appid: app })].filter(Boolean) : []
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
// a game that is not in the library: its name comes from the store, once
const asked = new Set();
function askName(o, app) {
  if (asked.has(app)) return;
  asked.add(app);
  quiet('ask', () => o.StoreItemCache.QueueAppRequest(app, { include_assets: true }));
}
