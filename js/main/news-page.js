// Drifter - the News page: every story, day by day. It is a page of Steam's history
// (/library/home?news), so back and forward work, and it is drawn in place of the home page.
import { shared, el, btn } from '../common.js';
import { dayName, dayTitle, dayDate, clockOf } from './dates.js';
import { setImg } from './games.js';
import { svgOf } from './icons.js';
import { homeHost, stories, openStory, storyMenu, askAgain, newsOptions } from './news.js';
import { L } from '../lang/main.js';

const AT = '?news', KINDS = ['all', 'news', 'update', 'event', 'sale', 'site'];
let kind = 'all', homeScroll = 0, heard = null;

export function showNews(o) {
  const host = homeHost();
  homeScroll = host ? host.scrollTop : 0;
  kind = 'all';
  o.MainWindowBrowserManager.m_history.push('/library/home' + AT);
  newsPage();
}

export function newsPage() {
  const o = shared(), host = homeHost(), hist = o && o.MainWindowBrowserManager && o.MainWindowBrowserManager.m_history;
  if (!hist) return;
  // going back changes nothing on the page that could be noticed: Steam's history tells
  if (!heard) {
    heard = hist.listen(() => { if (window.closed) heard(); else setTimeout(newsPage, 0); });
    addEventListener('unload', () => heard());
  }
  const on = !!host && hist.location.pathname === '/library/home' && hist.location.search === AT;
  const html = document.documentElement, was = html.classList.contains('dr-news-on');
  let box = host && host.querySelector(':scope > #dr-news');
  if (on !== was) html.classList.toggle('dr-news-on', on);
  if (!on) {
    if (box) { box.remove(); host.scrollTop = homeScroll; }
    return;
  }
  const all = stories(o);
  if (!box) {
    box = el('section', null, el('nav'), el('div', 'dr-days'));
    box.id = 'dr-news';
    host.insertBefore(box, host.firstChild); // the style sheet hides what comes after it
    host.scrollTop = 0;
  }
  const count = (k) => (k === 'all' ? all.length : all.filter((s) => s.kind === k).length);
  if (!count(kind)) kind = 'all';
  const key = kind + all.map((s) => s.id + dayName(s.at) + s.pics[0]).join();
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  const tabs = KINDS.filter((k) => k === 'all' || count(k)).map((k) => {
    const b = btn('k' + (k === kind ? ' on' : ''), L.kinds[k], () => { kind = k; newsPage(); host.scrollTop = 0; });
    b.append(el('span', null, String(count(k))));
    b.setAttribute('aria-pressed', k === kind);
    return b;
  });
  const again = btn('ic', null, () => { askAgain(o); again.classList.add('busy'); setTimeout(() => again.classList.remove('busy'), 1500); });
  again.title = L.refresh;
  again.setAttribute('aria-label', L.refresh);
  again.append(svgOf('again'));
  const opts = btn('k', null, newsOptions);
  opts.append(svgOf('sliders'), L.options);
  box.firstChild.replaceChildren(el('h1', null, L.newsPage), ...tabs, el('span', 'sp'), again, opts);
  box.lastChild.replaceChildren(...days(o, all.filter((s) => kind === 'all' || s.kind === kind)));
}

function days(o, list) {
  if (!list.length) return [el('p', null, L.noNews)];
  // the newest story with a picture of its own leads the page
  const lead = list.slice(0, 8).find((s) => s.event && s.big.length) || list[0];
  const out = [first(o, lead)], groups = new Map();
  for (const s of list) {
    if (s === lead) continue;
    const t = dayTitle(s.at);
    if (!groups.has(t)) groups.set(t, []);
    groups.get(t).push(s);
  }
  for (const [title, group] of groups) {
    const more = dayTitle(lead.at) === title;
    out.push(el('section', 'dr-day',
      el('header', null, el('h2', null, title), el('span', 'k', [dayDate(group[0].at), (more ? L.moreStories : L.someStories)(group.length)].filter(Boolean).join(' · '))),
      el('div', null, ...group.map((s) => storyRow(o, s)))));
  }
  return out;
}
const pressable = (o, s, cls) => {
  const b = btn(cls, null, () => openStory(o, s));
  b.addEventListener('contextmenu', (e) => storyMenu(s, e));
  return b;
};
function first(o, s) {
  const b = pressable(o, s, 'dr-lead'), pic = el('img'), text = s.text, read = el('span', 'k', L.read);
  pic.alt = '';
  setImg(pic, s.big || s.pics);
  read.append(svgOf('right'));
  b.append(pic, el('span', 'tx', el('span', 'k', el('span', 'a', dayName(s.at)), s.from), el('b', null, s.title), text && el('span', 'sum', text), read));
  return b;
}
function storyRow(o, s) {
  const b = pressable(o, s, 'dr-story'), pic = el('img');
  pic.alt = '';
  pic.loading = 'lazy';
  setImg(pic, s.pics);
  b.append(pic, el('span', 'tx', el('span', 'k', s.kind === 'site' ? L.kinds.site + ' · ' + s.from : s.from), el('b', null, s.title)),
    el('span', 'k', L.kindOf[s.kind]), el('span', 'k t', s.at ? clockOf(s.at) : ''));
  return b;
}
