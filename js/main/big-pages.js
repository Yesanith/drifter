// Drifter - Big Picture: what its friends, downloads and store screens show. Each answers
// { cards, view(card) } for js/main/big-screen.js; all of it is what Steam already knows.
import { PLAIN, quiet, shared, fmtHours } from '../common.js';
import { openUrl, appName, askStore, capsuleArt, friendPicBig, storeItem, wideArt } from '../surfaces/helpers.js';
import { wishSales } from '../surfaces/wishlist.js';
import { dayName } from './dates.js';
import { heroUrls, wideUrls } from './games.js';
import { playing } from './home-lists.js';
import { downloadNow, sizeOf, speedOf, timeLeft } from './top-bar.js';
import { L } from '../lang/main.js';

export const win = (o) => quiet('bp window', () => o.SteamUIStore.WindowStore.GamepadUIMainWindowInstance);
export const go = (path) => quiet('bp go', () => win(shared()).Navigate(path));
export const openPage = (o, id) => { try { win(o).Navigate('/library/app/' + id); } catch (e) { openUrl(o, 'steam://nav/games/details/' + id); } };
export const openStore = (o, url = 'https://store.steampowered.com/') => { try { win(o).NavigateToSteamWeb(url); } catch (e) { openUrl(o, 'steam://openurl/' + url); } };
const gameBy = (o, id) => (id ? quiet('game', () => o.appStore.GetAppOverviewByAppID(id)) : null) || null;

// in capitals here, as the styles would write a Turkish Exile as EXİLE
const caps = (t) => (PLAIN ? t : String(t).toUpperCase());

// friends: the ones in a game, then the others who are here
export function friends(o) {
  const inGame = new Map(playing(o).map((p) => [p.id, p])), cards = [];
  for (const f of (o.friendStore && o.friendStore.allFriends) || []) {
    const p = f.persona;
    if (!p || !p.is_online || !p.m_steamid) continue;
    const id = p.m_steamid.ConvertTo64BitString(), g = inGame.get(id), away = p.m_ePersonaState === 3 || p.m_ePersonaState === 4;
    cards.push({ key: id, name: f.display_name || p.m_strPlayerName || '', sub: g ? caps(g.game) || L.bpPlaying : away ? L.bpAway : L.bpOnline, hot: !!g, face: true, pics: friendPicBig(f).filter(Boolean), icon: 'people', rank: g ? 0 : away ? 2 : 1, g });
  }
  cards.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
  const all = ((o.friendStore && o.friendStore.allFriends) || []).length, busy = cards.filter((c) => c.g).length;
  const counts = [[L.bpPlaying, String(busy)], [L.bpOnline, String(cards.length)], [L.bpAll, String(all)]];
  const openList = () => openUrl(o, 'steam://open/friends');
  return {
    cards,
    view: (c) => {
      if (!c) return { title: L.bpNobody, kicker: '', icon: 'people', word: L.bpFriends, go: openList, stats: counts };
      const mine = c.g && gameBy(o, c.g.app), m = mine && mine.minutes_playtime_forever;
      return {
        title: c.name, kicker: c.g ? L.bpPlayingNow(caps(c.g.game)) : c.sub, art: c.g && c.g.app ? [...(mine ? heroUrls(mine) : []), ...wideArt(o, c.g.app)].filter(Boolean) : [],
        icon: 'people', word: L.bpMessage, go: () => openUrl(o, 'steam://friends/message/' + c.key),
        stats: [m && [L.bpYourTime, fmtHours(m) + L.h], ...counts],
        side: [L.bpProfile, () => openUrl(o, 'steam://url/SteamIDPage/' + c.key)]
      };
    }
  };
}

// downloads: the one running, the queue behind it, and what is finished
export function downloads(o) {
  const ds = o.downloadsStore || {}, d = downloadNow(o), all = ds.m_DownloadItems, now = Number(d.update_appid) || 0;
  const list = [...((all && all.get ? all.get('0') : all) || [])].filter((x) => x && x.appid && x.appid !== now);
  const wait = list.filter((x) => !x.completed && x.queue_index >= 0).sort((a, b) => a.queue_index - b.queue_index);
  const done = list.filter((x) => x.completed).sort((a, b) => (b.completed_time || 0) - (a.completed_time || 0)).slice(0, 12);
  const card = (id, sub, hot, more) => { const a = gameBy(o, id); return { key: id, name: a ? a.display_name : appName(o, id), sub, hot, pics: wideUrls(a || { appid: id }), app: a, ...more }; };
  const cards = [
    now && card(now, d.paused ? L.paused : L.downloading, true, { now: true }),
    ...wait.map((x, i) => card(x.appid, L.bpQueue(i + 1))),
    ...done.map((x) => card(x.appid, x.completed_time ? L.bpDone + ' · ' + dayName(x.completed_time) : L.bpDone))
  ].filter(Boolean);
  return {
    cards,
    view: (c) => {
      if (!c) return { title: L.bpNoDownloads, kicker: '', icon: 'down', word: L.library, go: () => go('/library'), stats: [] };
      const art = c.app ? heroUrls(c.app) : wideArt(o, c.key).filter(Boolean), page = () => openPage(o, c.key);
      if (!c.now) return { title: c.name, kicker: c.sub, art, icon: 'right', word: L.open, go: page, stats: [c.app && [L.playtime, fmtHours(c.app.minutes_playtime_forever || 0) + L.h]] };
      const run = !d.paused, parts = d.progress || [], p = parts.find((x) => x && x.bytes_total > 0 && x.bytes_in_progress < x.bytes_total) || parts.find((x) => x && x.bytes_total > 0);
      const past = ds.m_DownloadHistory || {}, left = run ? timeLeft(d.overall_estimated_time_remaining_sec) : '';
      return {
        title: c.name, kicker: [c.sub, left].filter(Boolean).join(' · '), art, pct: Math.max(0, Math.min(100, Math.floor(d.overall_percent_complete || 0))),
        icon: run ? 'pause' : 'go', word: run ? L.pause : L.resume, go: () => quiet('pause', () => o.SteamClient.Downloads.EnableAllDownloads(!!d.paused, '0')),
        stats: [run && [L.bpSpeed, speedOf(o, d.update_network_bytes_per_second || 0)], p && [L.bpSize, sizeOf(p.bytes_in_progress) + ' / ' + sizeOf(p.bytes_total)]],
        graph: run ? ((past.get ? past.get('0') : past.historyItems) || []).slice(-36).map((x) => x.network_bytes_per_second || 0) : null,
        side: [L.open, page]
      };
    }
  };
}

// the store: games of the wishlist that are on sale, the deepest cuts first; the last cell is
// the store itself, which is Steam's own web page
const asked = new Set();
export function store(o, again) {
  const ids = wishSales(o, again) || [], cards = [];
  for (const id of ids.slice(0, 18)) {
    const it = storeItem(o, id);
    if (!it) { if (!asked.has(id)) { asked.add(id); askStore(o, id).then(() => setTimeout(again, 100), () => { /* it stays out */ }); } continue; }
    const p = quiet('price', () => it.GetBestPurchaseOption()) || {};
    if (!p.discount_pct) continue;
    cards.push({ key: id, name: appName(o, id), sub: '−' + p.discount_pct + '% · ' + (p.formatted_final_price || ''), hot: true, pics: capsuleArt(o, id).filter(Boolean), p });
  }
  cards.sort((a, b) => b.p.discount_pct - a.p.discount_pct);
  cards.push({ key: 'store', name: L.bpAllStore, sub: '', icon: 'right' });
  return {
    cards,
    view: (c) => (!c || !c.p
      ? { title: L.bpAllStore, kicker: cards.length > 1 ? '' : L.bpNoSales, art: cards[0].p ? wideArt(o, cards[0].key).filter(Boolean) : [], icon: 'right', word: L.bpOpen, go: () => openStore(o), stats: [[L.bpSales, String(cards.length - 1)]] }
      : {
        title: c.name, kicker: L.bpOnSale(c.p.discount_pct), art: wideArt(o, c.key).filter(Boolean), icon: 'right', word: L.bpSeeStore, go: () => openStore(o, 'https://store.steampowered.com/app/' + c.key),
        stats: [[L.bpPrice, c.p.formatted_final_price], [L.bpWas, c.p.formatted_original_price]],
        side: [L.bpAllStore, () => openStore(o)]
      })
  };
}
