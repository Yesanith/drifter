// Drifter - the bell menu: three lanes.
import { shared, quiet, el, btn } from '../common.js';
import { propsUp, texts, storeItem, friendName, dayKey, root, openUrl, askStore, appName, setImg, capsuleArt, friendOf, friendPic, ago } from './helpers.js';
import { S } from './words.js';
import { wishSales } from './wishlist.js';

const SALES = new Set([6, 7, 8]);
const CARDS = 4; // games in the sales lane: one big, one wide, two small
const PEOPLE = new Set([2, 3, 5, 9, 12, 13, 16, 17, 18, 19]);
const PINNED_PEOPLE = new Set(['pending_gifts', 'pending_invites', 'comments', 'offline_messages', 'family_invites']);
let trayHook = null;
const asked = new Set();

export function lanes() {
  const head = document.querySelector('.NotificationHeader');
  const host = head && head.parentElement;
  const o = shared();
  if (!host || !o || !o.NotificationStore) return;
  const store = o.NotificationStore;
  if (!trayHook) {
    trayHook = quiet('tray', () => store.m_cbkNotificationTray.Register(() => setTimeout(lanesSoon, 50))) || { Unregister() {} };
    window.addEventListener('unload', () => trayHook.Unregister()); // the store outlives this window
  }
  // Steam's own rows, by notification: a press on a card is passed to its row
  const rows = new Map();
  for (const r of document.querySelectorAll('.NotificationMenuItem')) {
    const p = propsUp(r, (x) => x.group && x.group.notifications, 6) || (r.firstElementChild && propsUp(r.firstElementChild, (x) => x.group && x.group.notifications, 6));
    if (p) rows.set(String(p.group.notifications[0].notificationID), r);
  }
  const list = [];
  for (const g of store.m_rgNotificationTray || []) {
    const n = g.notifications[0];
    const item = n && n.data && n.data.item;
    if (!n || n.eSource !== 2 || !item) continue; // the client's own: Steam leaves them out as well
    let body = {};
    try { body = JSON.parse(item.body_data || '{}'); } catch (e) { /* not JSON */ }
    const row = rows.get(String(n.notificationID));
    list.push({ id: String(n.notificationID), type: n.data.type || item.notification_type, body, fresh: !item.read && !!n.bNewIndicator, at: item.timestamp || n.rtCreated, row, lines: texts(row) });
  }
  // what still waits for an answer (friend requests, gifts, trade offers, messages):
  // Steam keeps a row with a count for each kind, above the notifications
  const waiting = [];
  for (const r of document.querySelectorAll('.NotificationsMenuScrollable > *')) {
    if (r.matches('.NotificationsMenuEntriesContainer') || r.querySelector('.NotificationMenuItem')) continue;
    const p = propsUp(r, (x) => typeof x.countItem === 'string' && x.fnLocalizeBody, 8);
    const text = p && r.textContent.trim();
    if (text) waiting.push({ kind: p.countItem, text, row: r });
  }
  const idsOf = (x) => (Array.isArray(x.body.appids) && x.body.appids.length ? x.body.appids : [x.body.appid]).filter(Boolean);
  const priceKey = (x) => (SALES.has(x.type) ? idsOf(x).filter((id) => storeItem(o, id)).length : 0);
  const nameKey = (x) => (x.type === 5 && x.body.requestor_id ? friendName(quiet('player', () => o.friendStore.GetFriendState(Number(x.body.requestor_id)))) : '');
  const wishes = wishSales(o, () => setTimeout(lanesSoon, 0));
  const key = list.map((x) => [x.id, x.fresh ? 1 : 0, x.lines.length, priceKey(x), nameKey(x)].join(':')).concat(waiting.map((w) => w.kind + ':' + w.text)).join('|') + '|' + (wishes ? wishes.map((id, i) => id + (i < CARDS && storeItem(o, id) ? '+' : '')) : '?') + '|' + dayKey(new Date()); // the rows say «Today»
  let box = host.querySelector(':scope > #dr-lanes');
  if (box && box.dataset.key === key) return;
  if (!box) { box = el('div'); box.id = 'dr-lanes'; host.append(box); }
  box.dataset.key = key;
  box.textContent = '';
  root.classList.add('dr-lanes-on');

  const press = (x, url) => () => {
    const t = x.row && (x.row.querySelector('[role=button], .Focusable, a, button') || x.row.firstElementChild);
    if (t) t.click(); else openUrl(o, url || 'steam://openurl/https://steamcommunity.com/my/notifications');
  };
  const sales = [], people = [], other = [];
  for (const x of list) (SALES.has(x.type) ? sales : PEOPLE.has(x.type) ? people : other).push(x);

  // sales: one card per game, the deepest cuts first
  const deals = [];
  const deal = (id, x) => {
    const it = storeItem(o, id), p = it && quiet('price', () => it.GetBestPurchaseOption());
    if (!it && !asked.has(id)) { asked.add(id); askStore(o, id).then(() => setTimeout(lanesSoon, 100)); }
    const l = x ? x.lines : [];
    return { x, id: String(id), name: appName(o, id) || l[1] || l[0] || '', cut: (p && p.discount_pct) || 0, now: (p && p.formatted_final_price) || '', was: (p && p.discount_pct && p.formatted_original_price) || '' };
  };
  for (const x of sales) {
    const ids = idsOf(x);
    if (!ids.length) { other.push(x); continue; }
    for (const id of ids) {
      if (!deals.some((d) => d.id === String(id))) deals.push(deal(id, x));
    }
  }
  // then what else of the wishlist is on sale, told or not
  const more = (wishes || []).filter((id) => !deals.some((d) => d.id === String(id)));
  const onSaleAll = deals.length + more.length;
  for (const id of more.slice(0, Math.max(0, CARDS - deals.length))) deals.push(deal(id));
  deals.sort((a, b) => b.cut - a.cut);

  // all three always show; an empty one says so
  const lane = (title, n, cls, kids) => el('section', 'dr-lane ' + cls + (n ? '' : ' empty'), el('header', null, el('h2', null, title), el('span', null, String(n))), ...(n ? kids : [el('p', null, cls === 'sales' && !wishes ? '…' : S.none)]));
  const dealCards = deals.slice(0, CARDS).map((d, i) => {
    const c = btn('dr-deal' + (i === 0 ? ' big' : i > 1 ? ' half' : '') + (d.x && d.x.fresh ? ' fresh' : ''), null, d.x && d.x.row && deals.filter((q) => q.x === d.x).length === 1 ? press(d.x) : () => openUrl(o, 'steam://store/' + d.id));
    c.append(setImg(el('img'), capsuleArt(o, d.id)));
    if (d.cut) c.append(el('span', 'dr-cut', '−' + d.cut + '%'));
    c.append(el('span', 'dr-deal-foot', el('span', 'nm', d.name), el('span', 'pr', d.was && el('s', null, d.was), d.now)));
    return c;
  });
  const onSale = lane(S.sale, onSaleAll, 'sales', [el('div', 'dr-deals', ...dealCards)]);
  onSale.querySelector('h2').after(btn('dr-more', S.wishlist, () => openUrl(o, 'steam://openurl/https://store.steampowered.com/wishlist/profiles/' + o.App.m_CurrentUser.strSteamID)));
  const pin = (w) => btn('dr-sys fresh', el('span', null, el('i', null, S.waiting), el('b', null, w.text)), () => {
    // the row as it is now: Steam may have drawn it again since
    const r = [...document.querySelectorAll('.NotificationsMenuScrollable > *')].find((e) => e.textContent.trim() === w.text) || w.row;
    r.click();
  });
  const asking = waiting.filter((w) => PINNED_PEOPLE.has(w.kind)), rest = waiting.filter((w) => !PINNED_PEOPLE.has(w.kind));
  const personCards = people.slice(0, 8).map((x) => {
    const b = x.body;
    const from = b.requestor_id || b.gifter_account || b.account_id || b.steamid || '';
    const f = friendOf(o, from) || (Number(from) > 0 && Number(from) < 4294967296 && quiet('player', () => o.friendStore.GetFriendState(Number(from)))) || null;
    if (f && f.LoadIfNecessary) quiet('load', () => f.LoadIfNecessary());
    const own = x.row && x.row.querySelector('img');
    const pic = el('span', 'pic', friendPic(f) ? setImg(el('img'), [friendPic(f)]) : own && own.src ? setImg(el('img'), [own.src]) : null);
    const what = x.type === 5 ? S.friendAsk : x.type === 2 ? S.gift : x.type === 3 ? (b.title || S.comment) : (x.lines[1] || '');
    const card = el('div', 'dr-person' + (x.fresh ? ' fresh' : ''), el('div', 'who', pic, el('span', 'tx', el('b', null, friendName(f) || (x.lines[0] || '').replace(/ (sent you|wants|size|seni|sana|arkadaş).*$/i, '') || S.people), el('span', null, what))));
    const acts = el('div', 'acts');
    const real = x.row ? [...x.row.querySelectorAll('button')].filter((q) => q.textContent.trim()) : [];
    if (real.length) real.slice(0, 2).forEach((q, i) => acts.append(btn(i === 0 ? 'go' : '', q.textContent.trim(), (e) => { e.stopPropagation(); q.click(); })));
    else acts.append(btn('', S.open, press(x, x.type === 5 ? 'steam://openurl/https://steamcommunity.com/my/friends/pending' : '')));
    card.append(acts);
    return card;
  });
  const persons = lane(S.people, people.length + asking.length, 'people', [...asking.map(pin), ...personCards]);
  const fromSteam = lane(S.steam, other.length + rest.length, 'steam', rest.map(pin).concat(other.slice(0, 10).map((x) => {
    const l = x.lines.length ? x.lines : [x.body.title || x.body.body || 'Steam'];
    return btn('dr-sys' + (x.fresh ? ' fresh' : ''), el('span', null, el('i', null, ago(x.at)), el('b', null, l[0]), l[1] && el('span', null, l.slice(1).join(' · '))), press(x));
  })));
  root.style.setProperty('--dr-lanes-h', Math.min(414, (screen.availHeight || 900) - 160) + 'px'); // four games high; longer lanes scroll
  const all = document.querySelector('.AllNotificationsButton');
  // «view all» presses Steam's own button
  fromSteam.querySelector('h2').after(btn('dr-more', S.readAll, () => { if (all) all.click(); else openUrl(o, 'steam://openurl/https://steamcommunity.com/my/notifications'); }));
  box.append(el('div', 'dr-lanes-row', onSale, persons, fromSteam));
}
let laneT = 0;
const lanesSoon = () => { clearTimeout(laneT); laneT = setTimeout(() => quiet('lanes', lanes), 0); };
