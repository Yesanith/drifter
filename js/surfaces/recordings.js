// Drifter - Recordings: a stage and one track per day.
import { shared, el, quiet, btn, locale } from '../common.js';
import { propsUp, root, dayKey, appName, bytes, setImg } from './helpers.js';
import { S, many } from './words.js';

const rec = { sel: null, game: '', grid: false, asked: 0 };
export function recordings() {
  let box = document.querySelector('#dr-s-rec');
  const page = document.querySelector('#root-clipmanager');
  if (!page) return;
  const grid = page.querySelector('[role=grid]');
  const o = shared();
  const p = grid && o && (propsUp(grid, (x) => Array.isArray(x.items) && x.renderItem && 'bHasNextPage' in x) || propsUp(grid.querySelector('[role=gridcell]'), (x) => Array.isArray(x.items) && x.renderItem && 'bHasNextPage' in x));
  if (!p) { if (box) box.remove(); root.classList.remove('dr-rec-on'); return; } // a clip is open, or nothing to show
  // under Steam's own filter bar, which stays
  const r = page.getBoundingClientRect();
  let top = r.top;
  for (let n = grid; n && n !== page; n = n.parentElement) {
    for (let b = n.previousElementSibling; b; b = b.previousElementSibling) {
      const q = b.getBoundingClientRect();
      if (q.height && q.height < 220 && q.bottom < 300) top = Math.max(top, q.bottom);
    }
  }
  if (!box) { box = el('div'); box.id = 'dr-s-rec'; (document.querySelector('.PopupFullWindow') || document.body).append(box); }
  // Steam's grid is one press away; the days cover it otherwise
  box.classList.toggle('off', rec.grid);
  root.classList.toggle('dr-rec-on', !rec.grid);
  Object.assign(box.style, { left: r.left + 'px', top: top + 'px', width: r.width + 'px', height: Math.max(r.bottom - top, 0) + 'px' });

  const all = p.items.filter((x) => x.type === 'screenshot' || x.type === 'clip').map((x) => {
    const s = x.summary || {};
    const shot = x.type === 'screenshot';
    return { raw: x, id: x.id, shot, game: String(shot ? x.strGameID : s.game_id), at: new Date((shot ? x.rtCreated : s.date_recorded) * 1000), ms: Number(s.duration_ms || 0), size: Number(s.file_size || 0), w: x.nWidth || s.thumbnail_width, h: x.nHeight || s.thumbnail_height, pic: shot ? x.strUrl : s.thumbnail_url, title: (shot ? x.local && x.local.strCaption : s.name) || '' };
  });
  // the last clip of the chosen game is gone: all games again, or the page stays empty
  if (rec.game && !all.some((x) => x.game === rec.game)) rec.game = '';
  const list = all.filter((x) => !rec.game || x.game === rec.game);
  const sel = list.find((x) => x.id === rec.sel) || list[0] || null;
  const key = [all.map((x) => x.id), dayKey(new Date()), rec.game, sel && sel.id, rec.grid, top, p.bHasNextPage, p.bFetchingNextPage].join('|');
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  const again = () => { box.dataset.key = ''; quiet('recordings', recordings); };
  const y = (box.querySelector('.tracks') || {}).scrollTop || 0;
  const more = () => { if (p.bHasNextPage && !p.bFetchingNextPage && p.onRequestLoad) quiet('more', () => p.onRequestLoad()); };
  const open = (x, ev) => quiet('open', () => p.renderItem(x.raw, 0).props.onClick(ev));
  const nameOf = (g) => appName(o, g) || (all.find((x) => x.game === g) || { raw: {} }).raw.strShortcutName || S.game;
  if (rec.grid) { box.replaceChildren(el('nav', null, btn('on', S.days, () => { rec.grid = false; again(); }))); return; }
  if (!sel) { box.replaceChildren(el('div', 'none', el('b', null, S.noMedia))); return; }

  const clock = (ms) => { const t = Math.round(ms / 1000), h = Math.floor(t / 3600); return (h ? h + ':' : '') + String(Math.floor((t % 3600) / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  const info = [
    !sel.shot && [S.len, clock(sel.ms)], sel.size && [S.size, bytes(sel.size)], sel.w && [S.res, sel.w + ' × ' + sel.h],
    [S.when, sel.at.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + sel.at.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })]
  ].filter(Boolean);
  const step = (n) => { const i = list.indexOf(sel) + n; if (list[i]) { rec.sel = list[i].id; again(); } };
  const pic = el('button', 'shot', setImg(el('img'), [sel.pic]));
  pic.setAttribute('aria-label', sel.shot ? S.openShot : S.openClip);
  pic.addEventListener('click', (e) => open(sel, e));
  const go = el('button', 'go', sel.shot ? '⤢' : '▶');
  go.setAttribute('aria-label', sel.shot ? S.openShot : S.openClip);
  go.addEventListener('click', (e) => open(sel, e));
  const prev = btn('', '←', () => step(-1)), next = btn('', '→', () => step(1));

  // days, newest first; a track covers midnight to midnight, narrowed to the hours in use
  const days = new Map();
  for (const x of list) { const k = dayKey(x.at); if (!days.has(k)) days.set(k, []); days.get(k).push(x); }
  const hour = (x) => x.at.getHours() + x.at.getMinutes() / 60;
  const from = Math.min(Math.floor(Math.min(...list.map(hour)) / 2) * 2, 18); // six hours at least, none past 24:00
  const to = Math.max(from + 6, Math.min(24, Math.ceil(Math.max(...list.map((x) => hour(x) + x.ms / 3600000)) / 2) * 2));
  const at = (h) => ((h - from) / (to - from)) * 100;
  const ruler = [];
  for (let h = from; h <= to; h += 2) ruler.push(el('span', null, String(h).padStart(2, '0') + ':00'));
  const tracks = [...days.values()].map((xs) => {
    const c = xs.filter((x) => !x.shot).length, n = xs.length - c;
    const d = xs[0].at, today = new Date(), yest = new Date(Date.now() - 86400000);
    const label = dayKey(d) === dayKey(today) ? S.today : dayKey(d) === dayKey(yest) ? S.yesterday : d.toLocaleDateString(locale, d.getFullYear() === today.getFullYear() ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
    const line = el('div', 'line', ...xs.slice().reverse().map((x) => {
      const m = btn((x.shot ? 'tick' : 'clip') + (x === sel ? ' on' : ''), null, (e) => { if (x === sel && e.detail > 1) open(x, e); else { rec.sel = x.id; again(); } });
      m.style.left = Math.min(at(hour(x)), 99) + '%';
      if (!x.shot) { m.style.width = Math.max((x.ms / 3600000 / (to - from)) * 100, 0) + '%'; m.append(setImg(el('img'), [x.pic])); }
      m.setAttribute('aria-label', (x.shot ? S.shot : S.clipOne) + ', ' + nameOf(x.game) + ', ' + x.at.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }));
      m.title = nameOf(x.game) + ' · ' + x.at.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
      return m;
    }));
    return el('div', 'day' + (xs.includes(sel) ? ' on' : ''), el('span', 'd', el('b', null, label), el('i', null, [c && many(c, S.clips), n && many(n, S.shots)].filter(Boolean).join(' · '))), line);
  });
  const count = new Map();
  for (const x of all) count.set(x.game, (count.get(x.game) || 0) + 1);
  const games = [...count].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const scroll = el('div', 'tracks', ...tracks, p.bHasNextPage && btn('older', S.older, more));
  scroll.addEventListener('scroll', () => { if (scroll.scrollTop + scroll.clientHeight > scroll.scrollHeight - 200) more(); });
  box.replaceChildren(
    el('div', 'stage',
      el('div', 'view', pic, el('div', 'bar', go, el('span', 'm', sel.shot ? S.shot : clock(sel.ms)), el('span', 'sp'), prev, next)),
      el('div', 'info', el('h1', null, sel.title || nameOf(sel.game)), el('span', 'sub', sel.title ? nameOf(sel.game) : sel.shot ? S.shot : S.clipOne),
        el('dl', null, ...info.map(([k, v]) => el('div', null, el('dt', null, k), el('dd', null, v)))),
        (() => { const b = el('button', 'fill', sel.shot ? S.openShot : S.openClip); b.addEventListener('click', (e) => open(sel, e)); return b; })())),
    el('div', 'ruler', el('span', null, many(list.length, S.items)), el('div', null, ...ruler)),
    scroll,
    el('nav', null, btn(rec.game ? '' : 'on', S.allGames, () => { rec.game = ''; again(); }), ...games.map(([g]) => { const b = btn(rec.game === g ? 'on' : '', nameOf(g), () => { rec.game = g; rec.sel = null; again(); }); b.lang = 'en'; return b; }), el('span', 'sp'), btn('', S.list, () => { rec.grid = true; again(); }))
  );
  scroll.scrollTop = y;
  if (scroll.scrollHeight <= scroll.clientHeight && rec.asked < 6) { rec.asked++; more(); }
}
