// Drifter - a game's page: the tiles for DLC and the soundtrack, the Workshop, and trading cards.
import { btn, CDN, el, quiet } from '../common.js';
import { shortName } from '../surfaces/helpers.js';
import { dayName } from './dates.js';
import { openGame, wideUrls } from './games.js';
import { storeDlc } from './game-data.js';
import { act, head, img, openUrl, press, toggle, web } from './game-stock.js';
import { G } from './game-words.js';

// switched here and not yet in Steam's own data: shown at once, for six seconds at most
const wishes = new Map();
const wish = (key, v) => wishes.set(key, [v, Date.now() + 6000]);
function wished(key, real) {
  const w = wishes.get(key);
  if (!w) return real;
  if (w[0] === real || Date.now() > w[1]) { wishes.delete(key); return real; }
  return w[0];
}

/* DLC and the soundtrack */
export function dlcState({ id, app, d }) {
  const mine = ((d && d.vecDLC) || []).map((x) => ({ id: x.unAppID, full: x.strName, name: shortName(x.strName, app.display_name), on: wished('dlc' + x.unAppID, x.bEnabled), here: x.strState === 'installed', pic: x.strHeaderFilename && CDN(x.unAppID) + '/' + x.strHeaderFilename }));
  const songs = (d && d.vecMusicAlbums) || [], have = new Set([...mine.map((x) => x.id), ...songs.map((x) => x.unAppID)]);
  return { mine, songs, rest: storeDlc(id).filter((x) => !have.has(x.GetAppID())) };
}
const price = (x) => quiet('price', () => {
  const p = x.GetBestPurchaseOption && x.GetBestPurchaseOption();
  return (p && p.formatted_final_price) || (x.BIsFree && x.BIsFree() && G.free);
}) || G.view;
export function dlcPanel({ o, id, app, dlc: { mine, rest, songs }, rows, again }) {
  const all = mine.length + rest.length, art = (n, url) => img('wide', [url, ...wideUrls({ appid: n })]);
  const alone = [mine, rest, songs].filter((x) => x.length).length === 1, most = alone ? rows * 3 : rows; // a list with the page to itself has three columns
  const list = (name, xs, row) => xs.length > 0 && el('section', null, head(name, xs.length > most && el('span', 'more', String(xs.length))), el('div', 'rows' + (xs.length > most ? ' long' : ''), ...xs.map(row)));
  return {
    title: songs.length ? G.dlcLong : G.dlcOnly, count: all ? mine.length + ' ' + G.of(all) : '', cls: alone ? 'alone' : 'three',
    tools: [
      mine.length > 0 && act(G.manage, () => openUrl(o, 'steam://gameproperties/' + id + '/dlc')),
      all > 0 && act(G.store, () => { if (!press('AppDetails_ViewStoreDLC')) web(o, 'https://store.steampowered.com/dlc/' + id); })
    ],
    body: [
      list(G.yours, mine, (x) => {
        const row = el('div', 'ln', art(x.id, x.pic), el('span', 'tx', el('b', null, x.name), el('span', 'd', !x.on ? G.off : x.here ? G.installed : G.notInstalled)),
          toggle(x.on, G.switchIt(x.name), () => { wish('dlc' + x.id, !x.on); quiet('switch', () => o.SteamClient.Apps.SetDLCEnabled(id, x.id, !x.on)); again(); }));
        row.title = x.full;
        return row;
      }),
      list(G.notYours, rest, (x) => {
        const row = el('div', 'ln', art(x.GetAppID(), quiet('pic', () => x.GetAssets().GetHeaderURL())), el('span', 'tx', el('b', null, shortName(x.GetName(), app.display_name))), act(price(x), () => openUrl(o, 'steam://store/' + x.GetAppID())));
        row.title = x.GetName();
        return row;
      }),
      list(G.track, songs, (x) => el('div', 'ln song', img('cover', ['/assets/' + x.unAppID + '/library_600x900.jpg', ...wideUrls({ appid: x.unAppID })]),
        el('span', 'tx', el('b', null, shortName(x.strName || '', app.display_name)), act(G.openAlbum, () => openGame(o, x.unAppID), 'fill'))))
    ]
  };
}

/* Workshop */
export function shopState(items) {
  const list = items.map((x) => ({ id: String(x.publishedfileid), d: x.details || {}, on: wished('ws' + x.publishedfileid, !x.disabled_locally) }));
  return { list, on: list.filter((x) => x.on).length };
}
export function shopPanel({ o, id, shop: { list, on }, rows, again }) {
  const most = rows > 6 ? 8 : 4;
  const card = (x) => {
    const name = x.d.title || x.id, open = btn('pic', null, () => web(o, 'https://steamcommunity.com/sharedfiles/filedetails/?id=' + x.id));
    open.append(img('', [x.d.preview_url]));
    open.setAttribute('aria-label', name);
    return el('div', 'card' + (x.on ? '' : ' no'), open, el('div', 'ln', el('span', 'tx', el('b', null, name), el('span', 'd', !x.on ? G.off : x.d.time_updated ? G.updated(dayName(x.d.time_updated)) : '')),
      toggle(x.on, G.switchIt(name), () => { wish('ws' + x.id, !x.on); quiet('switch', () => o.SteamClient.Apps.SetWorkshopItemsDisabledLocally(id, [x.id], x.on)); again(); })));
  };
  return {
    title: G.shop, count: list.length ? G.shopCount(on, list.length - on) : '',
    tools: [
      list.length > 0 && act(G.yourItems, () => { if (!press('AppDetails_ViewSubscribedItems')) openUrl(o, 'steam://gameproperties/' + id + '/workshop'); }),
      act(G.browse, () => { if (!press('AppDetails_WorkshopVisit')) web(o, 'https://steamcommunity.com/app/' + id + '/workshop/'); })
    ],
    body: list.length ? [
      el('div', 'dr-cards four', ...list.slice(0, most).map(card)),
      list.length > most && act(G.moreN(list.length - most), () => openUrl(o, 'steam://gameproperties/' + id + '/workshop'), 'link')
    ] : [el('p', null, G.shopNone)]
  };
}

/* trading cards */
export function cardsPanel({ o, id, badge: b }) {
  const all = b.rgCards, have = all.filter((x) => x.nOwned > 0).length, bar = el('i');
  bar.style.width = have / all.length * 100 + '%';
  const cards = el('div', 'dr-cards eight', ...all.map((x) => el('div', 'card tc' + (x.nOwned ? '' : ' no'), el('div', 'pic', img('', [x.strImgURL, x.strArtworkURL])), el('div', 'ln', el('b', null, x.strTitle), x.nOwned > 1 && el('span', 'k', 'x' + x.nOwned)))));
  cards.style.setProperty('--n', Math.max(8, Math.min(15, all.length))); // all in one row
  const next = b.nLevel >= b.nMaxLevel ? G.maxed : have === all.length ? G.ready : G.moreCards(all.length - have);
  return {
    title: G.cards, count: have + ' ' + G.of(all.length),
    tools: [
      act(G.badge, () => { if (!press('AppDetails_ViewTradingCards')) web(o, 'https://steamcommunity.com/my/gamecards/' + id); }),
      act(G.market, () => web(o, 'https://steamcommunity.com/market/search?appid=753&category_753_Game%5B%5D=tag_app_' + id + '&category_753_item_class%5B%5D=tag_item_class_2'))
    ],
    body: [
      cards,
      el('div', 'dr-prog', el('b', null, next), el('div', 'track', bar), el('span', 'd', b.nLevel ? G.level(b.nLevel, b.strName) : G.noBadge))
    ]
  };
}
