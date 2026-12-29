// Drifter - what the windows share: Steam's React data, game art, friends, times.
import { quiet, CDN, locale } from '../common.js';
import { S } from './words.js';

export const root = document.documentElement;
export const openUrl = (o, url) => o.SteamClient.URL.ExecuteSteamURL(url);

// the React element behind a DOM node, and the first ancestor whose props pass a test
export const fiberOf = (n) => { const k = n && Object.keys(n).find((x) => x.startsWith('__reactFiber')); return k ? n[k] : null; };
export function propsUp(n, test, max) {
  for (let f = fiberOf(n), i = 0; f && i < (max || 60); f = f.return, i++) {
    const p = f.memoizedProps;
    if (p && typeof p === 'object' && test(p)) return p;
  }
  return null;
}

export function setImg(img, urls) {
  const list = urls.filter(Boolean);
  let i = 0;
  const next = () => { if (i >= list.length) { img.onerror = null; img.classList.add('dr-noimg'); return; } img.src = list[i++]; };
  img.onerror = next;
  next();
  return img;
}
export const storeItem = (o, id) => quiet('item', () => o.StoreItemCache.GetApp(Number(id))) || null;
export const askStore = (o, id) => quiet('ask', () => {
  const p = o.StoreItemCache.QueueAppRequest(Number(id), { include_assets: true, include_release: true });
  return p && p.then ? p : Promise.resolve();
}) || Promise.resolve();
export function wideArt(o, id) {
  const it = storeItem(o, id), a = it && it.GetAssets && it.GetAssets();
  return [
    '/assets/' + id + '/library_hero.jpg',
    a && quiet('hero', () => a.GetLibraryHeroURL()), a && quiet('main', () => a.GetMainCapsuleURL()),
    CDN(id) + '/library_hero.jpg', a && quiet('hdr', () => a.GetHeaderURL()), CDN(id) + '/header.jpg'
  ];
}
export function capsuleArt(o, id) {
  const it = storeItem(o, id), a = it && it.GetAssets && it.GetAssets();
  return [a && quiet('main', () => a.GetMainCapsuleURL()), a && quiet('hdr', () => a.GetHeaderURL()), CDN(id) + '/header.jpg', CDN(id) + '/library_hero.jpg'];
}
export const appOf = (o, id) => quiet('app', () => o.appStore.GetAppOverviewByAppID(Number(id))) || null;
export const appName = (o, id) => { const a = appOf(o, id), s = !a && storeItem(o, id); return a ? a.display_name : s ? s.GetName() : ''; };
export function friendOf(o, id64) {
  return quiet('friend', () => (o.friendStore.allFriends || []).find((f) => String(f.steamid64 || (f.persona && f.persona.m_steamid && f.persona.m_steamid.ConvertTo64BitString())) === String(id64) || String(f.accountid) === String(id64))) || null;
}
export const friendName = (f) => (f && (f.display_name || (f.persona && f.persona.m_strPlayerName))) || '';
export const friendPic = (f) => (f && f.persona && (f.persona.avatar_url_medium || f.persona.avatar_url)) || '';
// the large picture first (184 px), for places wider than Steam's 64 px one
export const friendPicBig = (f) => { const p = friendPic(f); return [f && f.persona && f.persona.avatar_url_full, /_medium\./.test(p) && p.replace('_medium.', '_full.'), p]; };
export const hrs = (m) => (m ? (m >= 5997 ? Math.round(m / 60) + '' : Math.max(m / 60, 0.1).toFixed(1)) : '0');

export function ago(rt) {
  const d = new Date(rt * 1000), now = new Date();
  const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  const t = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  if (days <= 0) return S.today + ' ' + t;
  if (days === 1) return S.yesterday + ' ' + t;
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
}

// the visible pieces of text inside a Steam element, in order
export function texts(node) {
  const out = [];
  if (!node) return out;
  const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const v = n.nodeValue.replace(/\s+/g, ' ').trim();
    if (v && !n.parentElement.closest('.Timestamp, style, title')) out.push(v);
  }
  return out;
}

// search without accents or case (a Turkish lower case would turn FINAL into fınal)
export const fold = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
export const byText = new Intl.Collator().compare;
export function bytes(n) {
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  while (n >= 1024 && i < 4) { n /= 1024; i++; }
  return n.toLocaleString(locale, { maximumFractionDigits: n >= 100 || i < 3 ? 0 : 1 }) + ' ' + u[i];
}
export const dayKey = (d) => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
