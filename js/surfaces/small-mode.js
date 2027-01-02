// Drifter - Small Mode: a launcher.
import { shared, quiet, mayShow, el, btn, PLAIN, playGame, firstLetter } from '../common.js';
import { root, fold, byText, friendPic, dayKey, openUrl, ago, hrs, setImg, wideArt } from './helpers.js';
import { S } from '../lang/windows.js';

const mini = { mode: 'recent', q: '', sel: 0, steam: false };
// every game by name: put in order again every half minute, or when one comes or goes
let shelf = { at: 0 };
function gamesOf(o) {
  const all = o.appStore.allApps || [];
  if (shelf.n === all.length && Date.now() - shelf.at < 30000) return shelf;
  const games = all.filter((a) => a && a.visible_in_game_list !== false && a.app_type !== 4 && a.app_type !== 1073741824 && a.display_name && mayShow(o, a.appid))
    .sort((a, b) => byText(a.sort_as || a.display_name, b.sort_as || b.display_name));
  return (shelf = { at: Date.now(), n: all.length, games, folded: null });
}
export function smallMode() {
  if (!document.body.matches('.DesktopUI')) return;
  const o = shared();
  if (!o || !o.settingsStore) return;
  const on = !!(quiet('small', () => o.settingsStore.GetClientSetting('small_mode')) || [])[0];
  let box = document.querySelector('#dr-s-mini');
  const grid = on && document.querySelector('.ReactVirtualized__List');
  if (!on || !grid) { if (box) box.remove(); root.classList.remove('dr-mini-on'); return; }
  // the whole area under the title bar
  let area = grid;
  while (area.parentElement && area.parentElement !== document.body && area.parentElement.getBoundingClientRect().top > 20) area = area.parentElement;
  const top = Math.round(area.getBoundingClientRect().top);
  const store = gamesOf(o), games = store.games;
  const q = fold(mini.q.trim());
  // each name is folded once, not again at every comparison
  const folded = q ? store.folded || (store.folded = new Map(games.map((a) => [a, fold(a.display_name)]))) : null;
  let list = q ? games.filter((a) => folded.get(a).includes(q)) : mini.mode === 'recent' ? games.filter((a) => a.rt_last_time_played) : mini.mode === 'installed' ? games.filter((a) => a.installed) : games;
  if (q) list.sort((a, b) => (folded.get(b).startsWith(q) - folded.get(a).startsWith(q)) || (b.rt_last_time_played || 0) - (a.rt_last_time_played || 0));
  else if (mini.mode === 'recent') list = list.sort((a, b) => b.rt_last_time_played - a.rt_last_time_played).slice(0, 40);
  const pals = quiet('pals', () => o.friendStore.allFriends.filter((f) => f.persona && f.persona.is_online)) || [];
  const dl = quiet('dl', () => o.downloadsStore.LocalDownloadOverview || o.downloadsStore.m_DownloadOverview) || {};
  const pct = dl.update_appid ? Math.floor(dl.overall_percent_complete || 0) : 0;
  const line = dl.update_appid && !dl.paused ? '↓ ' + pct + '%' : '↓ ' + S.idle;
  mini.sel = Math.max(0, Math.min(mini.sel, list.length - 1));
  const key = [q, mini.mode, mini.sel, mini.steam, games.length, list.length, list.reduce((n, a) => (n * 31 + a.appid) % 1000000007, 7), list.reduce((n, a) => n + (a.installed ? 1 : 0), 0), list.reduce((n, a) => n + (a.minutes_playtime_forever || 0), 0), pals.length, pals.slice(0, 3).map(friendPic), dayKey(new Date()), line, top].join('|');
  if (box && box.dataset.key === key) return;
  const again = () => quiet('mini', smallMode);
  const play = (a) => { if (a) playGame(o, a); };
  if (!box) {
    box = el('div'); box.id = 'dr-s-mini';
    const input = el('input');
    input.placeholder = S.launch;
    input.setAttribute('aria-label', S.findGame);
    input.spellcheck = false;
    input.addEventListener('input', () => { mini.q = input.value; mini.sel = 0; again(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { mini.sel += e.key === 'ArrowDown' ? 1 : -1; e.preventDefault(); again(); const r = box.querySelector('.g.on'); if (r) r.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') play(box.drList[mini.sel]);
      else if (e.key === 'Escape') { input.value = mini.q = ''; again(); }
      e.stopPropagation();
    });
    box.append(el('div', 'hero'), el('div', 'find', input, el('nav')), el('div', 'mid', el('div', 'list'), el('div', 'az')), el('footer'));
    document.body.append(box);
    root.classList.add('dr-mini-on');
  }
  box.dataset.key = key;
  box.drList = list;
  box.style.top = top + 'px';
  root.classList.toggle('dr-mini-steam', mini.steam);
  const cur = list[mini.sel];
  const hero = box.querySelector('.hero');
  const today = cur && cur.rt_last_time_played && dayKey(new Date(cur.rt_last_time_played * 1000)) === dayKey(new Date());
  const label = cur ? [today ? S.playedToday : cur.rt_last_time_played ? ago(cur.rt_last_time_played) : '', hrs(cur.minutes_playtime_forever) + S.h].filter(Boolean).join(' · ') : '';
  const shown = cur ? cur.appid + ':' + cur.installed + ':' + label : '';
  if (cur && hero.dataset.id !== shown) {
    hero.dataset.id = shown;
    const go = btn('go', cur.installed ? '▶' : '↓', () => play(cur));
    go.setAttribute('aria-label', (cur.installed ? S.play : S.install) + ' ' + cur.display_name);
    hero.replaceChildren(setImg(el('img'), wideArt(o, cur.appid)), el('div', 'nm', el('h1', null, cur.display_name), el('span', null, label)), go);
  }
  const modes = [['recent', S.byRecent], ['all', S.byAll], ['installed', S.byInstalled], ['steam', PLAIN ? 'Steam' : 'STEAM']];
  box.querySelector('nav').replaceChildren(...modes.map(([m, t]) => btn((m === 'steam' ? mini.steam : !mini.steam && mini.mode === m) ? 'on' : '', t, () => { mini.steam = m === 'steam'; if (m !== 'steam') { mini.mode = m; mini.sel = 0; box.querySelector('.list').scrollTop = 0; } again(); })));
  const max = Math.max(1, ...list.map((a) => a.minutes_playtime_forever || 0));
  const wrap = box.querySelector('.list'), y = wrap.scrollTop;
  // the rows are drawn again only when the games change; picking one moves the mark
  const rows = list.map((a) => a.appid + ':' + (a.installed ? 1 : 0) + ':' + (a.minutes_playtime_forever || 0)).join();
  if (wrap.drRows !== rows) {
    wrap.drRows = rows;
    wrap.replaceChildren(...list.map((a, i) => {
      const b = btn('g' + (i === mini.sel ? ' on' : '') + (a.installed ? '' : ' away'), null, () => { mini.sel = i; again(); });
      b.addEventListener('dblclick', () => play(a));
      const bar = el('i'); bar.style.width = ((a.minutes_playtime_forever || 0) / max) * 100 + '%';
      b.append(bar, el('span', 'n', String(i + 1)), el('span', 't', a.display_name), el('span', 'h', hrs(a.minutes_playtime_forever)));
      return b;
    }));
  } else {
    const was = wrap.querySelector('.g.on'), now = wrap.children[mini.sel];
    if (was && was !== now) was.classList.remove('on');
    if (now) now.classList.add('on');
  }
  wrap.scrollTop = y;
  const first = (a) => { const c = firstLetter(a); return /[A-Z]/.test(c) ? c : '#'; };
  const have = new Set(games.map(first));
  box.querySelector('.az').replaceChildren(...'#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c) => {
    const b = btn('', c, () => {
      mini.steam = false; mini.q = ''; box.querySelector('input').value = ''; if (mini.mode === 'recent') mini.mode = 'all'; again();
      let i = box.drList.findIndex((a) => first(a) === c);
      if (i < 0) { mini.mode = 'all'; again(); i = box.drList.findIndex((a) => first(a) === c); }
      if (i >= 0) { mini.sel = i; again(); wrap.scrollTop = wrap.children[i].offsetTop; }
    });
    b.disabled = !have.has(c);
    return b;
  }));
  box.querySelector('footer').replaceChildren(btn('pals', null, () => openUrl(o, 'steam://open/friends')), btn('dl', line, () => openUrl(o, 'steam://open/downloads')));
  box.querySelector('.pals').append(...pals.slice(0, 3).map((f) => setImg(el('img'), [friendPic(f)])), el('span', null, S.friendsOn(pals.length)));
}
