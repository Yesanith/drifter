// Drifter - a game's page: what the first tiles show when they are open. Each gives the
// title, a count, the buttons beside them, and the content.
import { btn, el } from '../common.js';
import { dayName } from './dates.js';
import { act, face, faces, head, img, openUrl, press } from './game-stock.js';
import { poster } from './game-data.js';
import { svgOf } from './icons.js';
import { G } from '../lang/game.js';

/* achievements */
const MANY = 500; // a few games have thousands
const pct = (x) => Math.max(0.1, Math.round((x.flAchieved || 0) * 10) / 10);
export function achPanel({ ach: a, rows, showStock }) {
  const row = (x, text) => el('div', 'ln', img('ic', [x.strImage]), el('span', 'tx', el('b', null, x.strName), el('span', 'd', x.strDescription || G.hidden)), el('span', 'k', text));
  const open = a.left.filter((x) => !x.bHidden);
  const grid = el('div', 'dr-gicons', ...[...a.got, ...a.left].slice(0, MANY).map((x) => {
    const i = img(x.bAchieved ? '' : 'no', [x.strImage]);
    i.title = [x.bHidden && !x.bAchieved ? G.hidden : x.strName + (x.strDescription ? '\n' + x.strDescription : ''), x.flAchieved > 0 && G.havePct(pct(x))].filter(Boolean).join('\n');
    return i;
  }));
  return {
    title: G.ach, count: a.have + ' ' + G.of(a.total), cls: 'three',
    tools: [act(G.allAch, () => { if (!press('AppDetails_ViewAllAchievements')) showStock(); })],
    body: [
      el('section', null, head(G.latest), ...a.got.slice(0, rows).map((x) => row(x, dayName(x.rtUnlocked))), !a.got.length && el('p', null, !a.have ? G.none : a.known ? G.noPosts : G.waiting)),
      open.length > 0 && el('section', null, head(G.goodNext), ...open.slice(0, rows).map((x) => row(x, x.flAchieved > 0 ? pct(x) + '%' : ''))),
      el('section', null, head(G.every), grid)
    ]
  };
}

/* screenshots and clips */
const clock = (ms) => { const t = Math.round(ms / 1000); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
export function shotsPanel({ o, app, media: m }) {
  const card = (x, i) => {
    const b = btn('dr-shot', null, () => openUrl(o, 'steam://open/' + x.url));
    b.append(img('', i ? [x.small, x.pic] : [x.pic, x.small]));
    b.title = dayName(x.at);
    if (x.clip) b.append(el('span', 'k', svgOf('go'), G.clip + ' ' + clock(x.ms)));
    else if (isNew(x, app)) b.append(el('span', 'k new', G.newTag));
    return b;
  };
  return {
    title: G.shotsLong, count: [m.shots && G.shotsN(m.shots), m.clips && G.clipsN(m.clips)].filter(Boolean).join(', '),
    tools: [
      m.list.some((x) => x.local) && act(G.folder, () => o.SteamClient.Screenshots.ShowScreenshotsOnDisk(m.game)),
      m.list.length > 0 && act(G.viewCaps(m.shots + m.clips), () => openUrl(o, 'steam://open/screenshots/' + m.game))
    ],
    body: m.list.length ? [el('div', 'dr-shots n' + Math.min(7, m.list.length), ...m.list.slice(0, 7).map(card))] : [el('p', null, G.shotsHow)]
  };
}
// from the last time the game was played: its session had ended within half a day
export const isNew = (x, app) => app.rt_last_time_played > 0 && x.at > app.rt_last_time_played - 12 * 3600;

/* friends' activity */
let box = null; // what is being written stays when the page is drawn again
function sayBox(id, stockOf) {
  if (box && box.id === id) return box.node;
  const field = el('input'), send = el('button', 'dr-b', G.post), node = el('form', 'dr-say', field, send);
  field.placeholder = G.say;
  field.maxLength = 1000;
  field.setAttribute('aria-label', G.say);
  send.type = 'submit';
  send.disabled = true;
  field.addEventListener('input', () => { send.disabled = !field.value.trim(); });
  node.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = field.value.trim(), post = poster(stockOf());
    if (!text || !post || send.disabled) return;
    send.disabled = true;
    try { await post(text); field.value = ''; field.placeholder = G.posted; } catch (x) { send.disabled = false; window.__drifterErr = 'post: ' + String(x).slice(0, 200); }
  });
  box = { id, node };
  return node;
}
const did = (e) => (typeof G.did[e.did] === 'function' ? G.did[e.did](e.n) : G.did[e.did] || G.did.some);
export const sayOf = (e) => e.who.name + (e.did === 'status' ? ': ' + e.said : ' ' + did(e));
export function friendsPanel({ id, acts, friends: f, fresh, rows, stockOf, showStock }) {
  const group = (name, list) => list.length > 0 && el('div', 'grp', head(name, el('span', 'more', String(list.length))), faces(list, 7));
  const row = (e) => el('div', 'ln', face(e.who),
    el('span', 'tx one', el('b', null, e.who.name), e.did === 'status' ? ': ' + e.said : ' ' + did(e)),
    ...e.pics.slice(0, 3).map((u, i) => { const p = img(e.did === 'ach' ? 'ic' : 'shot', [u]); if (e.titles[i]) p.title = e.titles[i]; return p; }),
    el('span', 'k', dayName(e.at)));
  const nobody = ![f.now, f.lately, f.before, f.own, f.wish].some((x) => x.length);
  return {
    title: G.act, count: fresh ? fresh + ' ' + G.isNew : '', cls: 'wide',
    tools: [act(G.allAct, showStock)],
    body: [
      el('section', null, poster(stockOf()) && sayBox(id, stockOf), ...acts.events.slice(0, rows > 4 ? rows - 1 : rows).map(row), !acts.events.length && el('p', null, G.quiet + '.')),
      el('section', null, group(G.playing, f.now), group(G.before, [...f.lately, ...f.before]), group(G.own, f.own), group(G.wish, f.wish), nobody && el('p', null, f.known ? G.noFriends : G.waiting))
    ]
  };
}
