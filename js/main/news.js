// Drifter - the news: Steam's What's New list, and the cards that the «RSS feed in
// what's new» plugin puts into Steam's row. Both are read where they already are.
import { LANG, quiet, fiberOf, mayShow } from '../common.js';
import { heroUrls, wideUrls } from './games.js';

// Steam's numbers for the kinds of events
const KIND = { 10: 'update', 12: 'update', 13: 'update', 14: 'update', 15: 'update', 16: 'update', 29: 'update', 30: 'update', 32: 'update', 33: 'update', 20: 'sale', 21: 'sale', 31: 'sale', 1: 'news', 28: 'news', 34: 'news' };
const SPEECH = { english: 0, german: 1, french: 2, italian: 3, koreana: 4, spanish: 5, schinese: 6, tchinese: 7, russian: 8, thai: 9, japanese: 10, portuguese: 11, polish: 12, danish: 13, dutch: 14, finnish: 15, norwegian: 16, swedish: 17, hungarian: 18, czech: 19, romanian: 20, turkish: 21, brazilian: 22, bulgarian: 23, greek: 24, ukrainian: 26, latam: 27, vietnamese: 28 };
const lang = SPEECH[LANG] || 0;

// the box Steam's home page scrolls in; nothing when another page is open
export const homeHost = () => { const lh = document.querySelector('.LibraryHome'); return lh && lh.parentElement; };
const steamRow = () => document.querySelector('.UpdatesContainer');
const CARD = '[data-rss-feed-whats-new="news-block"]';
const cards = () => { const r = steamRow(); return r ? [...r.querySelectorAll(CARD)] : []; };

// "01.01.2027 17:00 | example.com", as the plugin writes it
function fromCard(c) {
  const img = c.querySelector('img'), kids = c.children;
  const m = (kids[0] ? kids[0].textContent : '').match(/^(?:(\d+)\.(\d+)\.(\d+) (\d+):(\d+) \| )?(.*)$/);
  const title = kids[2] && kids[2].textContent.trim();
  if (!m || !title) return null;
  return {
    id: 'rss' + m[0] + title, kind: 'site', title, from: m[6], text: '', card: c,
    at: m[1] ? new Date(+m[3], m[2] - 1, +m[1], +m[4], +m[5]).getTime() / 1000 : 0,
    pics: img && /^https?:/.test(img.src) ? [img.src] : []
  };
}
const fromSteam = new WeakMap(); // event -> story; the texts are long to work out
function fromEvent(o, e) {
  let s = fromSteam.get(e);
  if (s) return s;
  const known = o.appStore.GetAppOverviewByAppID(e.appid), app = known || { appid: e.appid };
  const now = Date.now() / 1000, start = e.GetStartTimeAndDateUnixSeconds();
  const pic = (kind) => quiet('pic', () => [e.GetImageURL(kind, lang), e.GetImageURL(kind, 0)]) || [];
  s = {
    id: e.GID, event: e, app, from: app.display_name || 'Steam',
    kind: KIND[e.type] || 'event',
    title: e.GetNameWithFallback(lang) || '',
    // an event that is still to come is listed under the day it was announced
    at: start && start <= now ? start : Math.min(e.postTime || now, now),
    pics: [...new Set([...pic('capsule'), ...pic('background'), ...wideUrls(app)].filter(Boolean))],
    big: [...new Set([...pic('background'), ...pic('capsule'), ...heroUrls(app)].filter(Boolean))],
    get text() { return quiet('text', () => e.GetSummaryWithFallback(lang)) || ''; }
  };
  if (known) fromSteam.set(e, s); // right after the start the list of games may not be there
  return s;
}

// newest first; empty while Steam is still asking for them
export function stories(o) {
  const w = quiet('news', () => o.libraryEventStore.GetWhatsNewEvents());
  const events = w ? [...w.takeoverEvents, ...w.eventsToShow] : [];
  return [...events.filter((e) => mayShow(o, e.appid)).map((e) => fromEvent(o, e)), ...cards().map(fromCard)]
    .filter((s) => s && s.title).sort((a, b) => b.at - a.at);
}

// opens a story the way a click on Steam's own card does
export function openStory(o, s) {
  if (s.card) {
    // the plugin draws its cards again now and then: the same story, as it is now
    const c = s.card.isConnected ? s.card : cards().find((x) => { const n = fromCard(x); return n && n.id === s.id; });
    const img = c && c.querySelector('img');
    if (img) img.click();
    return;
  }
  const at = o.MainWindowBrowserManager.m_history;
  quiet('seen', () => o.libraryEventStore.TrackEventClickedByUser(s.event, 2));
  at.push({ pathname: '/library/home', search: at.location.search, state: { event_to_show: { appid: s.app.appid, eventid: s.id } } });
}

// Steam's own menu for a story (fewer or more from this game, remove): it belongs to
// Steam's card, which is asked to open it here
export function storyMenu(s, e) {
  e.preventDefault();
  const row = s.event && steamRow();
  if (!row) return;
  for (const n of row.querySelectorAll('.PartnerEventRowCapsule')) {
    for (let f = fiberOf(n), i = 0; f && i < 12; f = f.return, i++) {
      const p = f.memoizedProps;
      if (!p || !p.event) continue;
      if (p.event.GID !== s.id) break;
      n.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY, button: 2 }));
      return;
    }
  }
}

// asks for the news again: Steam's list and the plugin's
export function askAgain(o) {
  quiet('again', () => o.libraryEventStore.UpdateBestEventsForCurrentUser());
  const r = steamRow(), b = r && r.querySelector('[data-rss-feed-whats-new="update-button"]');
  if (b) b.dispatchEvent(new MouseEvent('click', { bubbles: true, view: window }));
}
// Steam's settings for What's New: the gear of its own row
export function newsOptions() {
  const r = steamRow(), svg = r && [...r.querySelectorAll('.SVGIcon_Settings')].find((x) => !x.closest('[data-rss-feed-whats-new]'));
  if (svg) svg.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
}
