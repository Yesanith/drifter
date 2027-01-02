// Drifter - the top bar's own cells: add a game, downloads, friends, this theme's settings.
import { dec, el, plainSettings, shared } from '../common.js';
import { svgOf, svgText, clamp, say, show } from './icons.js';
import { L } from '../lang/main.js';

/* Steam keeps these in a bar at the bottom. That bar is hidden once the cells are
   drawn (html.dr-bar), but it stays in the page: a cell presses the button Steam
   drew, so its menu and its parental lock still work. */
export const cells = { box: null, tip: null, set: null, tick: 0, online: 0, fit: '', timer: 0, paused: false };
function pressBottom(sel, cell) {
  const b = document.querySelector(sel);
  if (!b) return;
  // Steam opens a menu beside the button pressed: it is put under the cell first
  const r = cell.getBoundingClientRect();
  for (const [k, v] of [['position', 'fixed'], ['left', r.left + 'px'], ['top', r.top + 'px'], ['width', r.width + 'px'], ['height', r.height + 'px'], ['margin', '0'], ['padding', '0'], ['box-sizing', 'border-box']]) b.style.setProperty(k, v, 'important');
  b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: r.left + 4, clientY: r.bottom - 4, screenX: window.screenX + r.left + 4, screenY: window.screenY + r.bottom - 4 }));
}
// The box is one of Steam's own menus: a window of its own, closed when it loses the focus.
// Without Millennium's way to open one or to save, Millennium's own options open instead
function settingsButton(b) {
  let menu = null, shutAt = -1e9, skip = false;
  const shut = () => { menu = null; shutAt = performance.now(); b.classList.remove('open'); };
  // the press that closes the box must not open it again
  b.addEventListener('mousedown', () => { skip = !!menu || performance.now() - shutAt < 200; });
  b.addEventListener('keydown', () => { skip = false; }); // a press let go of elsewhere never became a click
  b.addEventListener('click', () => {
    hideTip(0);
    if (skip) { skip = false; if (menu) menu.Hide(); return; }
    const o = shared();
    try {
      const core = o.PLUGIN_LIST && o.PLUGIN_LIST.core;
      if (!core || !core.activeTheme || !o.Millennium || !o.Millennium.callServerMethod) throw new Error('not the Millennium this box knows');
      const box = o.SP_REACT.createElement('div', { id: 'dr-s-set', style: { width: 660, height: Math.min(470, (screen.availHeight || 900) - 120) } });
      menu = o.MILLENNIUM_API.showContextMenu(box, b, { bOverlapHorizontal: true, bPreferPopLeft: true, bForcePopup: true });
      menu.SetOnHideCallback(shut);
      b.classList.add('open');
    } catch (e) { window.__drifterErr = 'settings: ' + String(e).slice(0, 200); plainSettings(o); }
  });
}
const drop = () => { for (const n of [cells.box, cells.tip, cells.set]) n.remove(); };
export function topCells() {
  const host = document.querySelector('.TopBar .TitleBarControls');
  const from = document.querySelector('.BottomBarContainer .BottomBar');
  if (!host || !from) { // Small Mode has neither
    if (cells.box) { drop(); cells.box = cells.tip = cells.set = null; }
    document.documentElement.classList.remove('dr-bar');
    return;
  }
  for (const c of host.children) c.toggleAttribute('data-dr-account', !!c.querySelector('.AccountMenu'));
  if (cells.box && cells.box.parentElement === host) return;
  if (cells.box) drop();
  const cell = (id, sel, icon, ...kids) => {
    const b = el('button', 'dr-cell');
    b.id = id;
    b.append(svgOf(icon), ...kids);
    b.addEventListener('click', () => { hideTip(0); pressBottom(sel, b); });
    return b;
  };
  const box = el('div'); box.id = 'dr-cells';
  const graph = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  graph.setAttribute('viewBox', '0 0 70 18'); graph.setAttribute('class', 'gr');
  for (const k of ['polygon', 'polyline']) graph.append(document.createElementNS(graph.namespaceURI, k));
  const down = cell('dr-c-down', '.BottomBar .DownloadStatusContent', 'down', el('span', 'pct', ''), graph, el('span', 'spd', ''));
  box.append(
    cell('dr-c-add', '.BottomBar .AddGameButton', 'add'), down,
    cell('dr-c-pals', '.BottomBar .FriendsButton', 'people', el('span', 'cnt', ''), el('b', null, '')));
  for (const [k, icon] of [['news', 'news'], ['bell', 'bell'], ['screen', 'screen']]) host.style.setProperty('--dr-i-' + k, 'url("data:image/svg+xml,' + encodeURIComponent(svgText(icon, '#000')) + '")');
  host.prepend(box);
  // the theme's settings (js/surfaces/settings-box.js). Last, beside the account
  const set = el('div'), sb = el('button', 'dr-cell'); // in a box: Steam takes the padding of what stands here
  set.id = 'dr-set'; sb.title = L.themeSet; sb.setAttribute('aria-label', L.themeSet);
  sb.append(svgOf('sliders'));
  set.append(sb);
  settingsButton(sb);
  host.append(set);

  // resting on the download cell: the game, how far, how long, and pause
  const tip = el('div'); tip.id = 'dr-dl-tip'; tip.hidden = true;
  const line = el('div', 'bar'); line.append(el('i'));
  const go = el('button', 'go');
  go.append(svgOf('pause'), svgOf('play'), el('span', null, ''));
  go.addEventListener('click', () => {
    try { shared().SteamClient.Downloads.EnableAllDownloads(cells.paused, '0'); } catch (e) { window.__drifterErr = 'pause: ' + String(e).slice(0, 200); }
    setTimeout(refreshCells, 400);
  });
  tip.append(el('span', 'st', ''), el('span', 'nm', ''), line, el('span', 'sz', ''), el('span', 'le', ''), go);
  document.body.append(tip);
  for (const n of [down, tip]) {
    n.addEventListener('mouseenter', () => { clearTimeout(cells.timer); cells.timer = setTimeout(showTip, tip.hidden ? 150 : 0); });
    n.addEventListener('mouseleave', () => hideTip(250));
  }
  Object.assign(cells, { box, tip, set, fit: '', tick: 0 });
  document.documentElement.classList.add('dr-bar');
  refreshCells();
}
export function hideTip(ms) {
  clearTimeout(cells.timer);
  cells.timer = setTimeout(() => { if (cells.tip) cells.tip.hidden = true; }, ms);
}
// Store pages are drawn over this window and would cover the box: there the cell has a
// plain tooltip. In the library the link bar is still in the page, in a box not shown.
function onWebPage() {
  const bar = document.querySelector('.URLBar');
  return !!bar && bar.parentElement.checkVisibility();
}
function showTip() {
  const { box, tip } = cells;
  if (!tip || !box.classList.contains('busy') || onWebPage()) return;
  const c = box.querySelector('#dr-c-down').getBoundingClientRect();
  tip.style.left = clamp(c.left, 0, innerWidth - 290) + 'px';
  tip.style.top = c.bottom + 'px';
  tip.hidden = false;
}

const sizeOf = (n) => (n >= 1073741824 ? dec(n / 1073741824) + ' GB' : Math.round(n / 1048576) + ' MB');
function speedOf(o, n) {
  let bits = false; // the «show speed in bits» setting
  try { bits = !!o.settingsStore.m_ClientSettings.download_rate_bits_per_s; } catch (e) { /* bytes */ }
  const v = bits ? n * 8 : n, u = bits ? 'bps' : 'B/s';
  return v >= 1e9 ? dec(v / 1e9) + ' G' + u : v >= 1e6 ? dec(v / 1e6) + ' M' + u : Math.round(v / 1e3) + ' K' + u;
}
function timeLeft(s) {
  if (!(s > 0)) return '';
  const m = Math.ceil(s / 60), h = Math.floor(m / 60);
  if (s < 60) return L.left('<1 ' + L.min);
  const days = Math.floor(h / 24);
  return L.left(days ? days + ' ' + L.dayShort(days) + (h % 24 ? ' ' + (h % 24) + ' ' + L.hr : '') : h ? h + ' ' + L.hr + (m % 60 ? ' ' + (m % 60) + ' ' + L.min : '') : m + ' ' + L.min);
}

// What this computer downloads. Steam keeps one state for each device it can manage;
// '0' is this one, and older clients have only the one. While everything is paused the
// state names no game: the first one waiting in the queue is it
export function downloadNow(o) {
  const ds = o.downloadsStore || {}, all = ds.m_DownloadOverview;
  const d = ds.LocalDownloadOverview || (all && all.get ? all.get('0') : all) || {};
  if (d.update_appid || !d.paused) return d;
  const items = ds.m_DownloadItems, list = (items && items.get ? items.get('0') : items) || [];
  const it = [...list].find((x) => x && x.queue_index === 0 && !x.completed);
  if (!it) return d;
  const parts = it.update_type_info || [], u = parts.find((x) => x && x.has_update && !x.completed) || {};
  return { update_appid: it.appid, paused: true, overall_percent_complete: u.overall_percent_complete, progress: u.progress };
}
export function refreshCells() {
  const { box, tip } = cells;
  if (!box || !box.isConnected) return;
  const o = shared();
  if (!o) return;
  const $ = (s) => box.querySelector(s);
  if (!cells.bottom || !cells.bottom.isConnected) cells.bottom = document.querySelector('.BottomBar');
  const bottom = cells.bottom || box;
  const text = (sel) => { const n = bottom.querySelector(sel); return n ? n.textContent.trim() : ''; };
  const name = (n, v) => { if (n.title !== v) n.title = v; if (n.getAttribute('aria-label') !== v) n.setAttribute('aria-label', v); };

  // downloads
  const d = downloadNow(o), past = (o.downloadsStore || {}).m_DownloadHistory || {};
  const busy = !!d.update_appid, paused = busy && !!d.paused, run = busy && !paused;
  cells.paused = !!d.paused;
  const pct = busy ? clamp(Math.floor(d.overall_percent_complete || 0), 0, 100) : 0;
  box.classList.toggle('busy', busy);
  box.classList.toggle('run', run);
  const down = $('#dr-c-down'), rate = run ? d.update_network_bytes_per_second || 0 : 0;
  say($('.pct'), busy ? pct + '%' : '');
  say($('.spd'), run ? speedOf(o, rate) : paused ? L.paused : '');
  for (const n of [down, tip]) if (n.style.getPropertyValue('--dr-pct') !== pct + '%') n.style.setProperty('--dr-pct', pct + '%');
  const label = (!busy && text('.DownloadStatusContent')) || L.downloads;
  let game = '', size = '', left = '';
  if (busy) {
    const app = o.appStore.GetAppOverviewByAppID(d.update_appid);
    // Steam leaves the picture out for a game the parental lock hides: so is its name here
    const locked = bottom.querySelector('.DetailedDownloadProgress') && !bottom.querySelector('.DetailedDownloadProgress .Icon');
    game = app && !locked ? app.display_name : '';
    const p = (d.progress || []).find((x) => x && x.bytes_total > 0 && x.bytes_in_progress < x.bytes_total) || (d.progress || []).find((x) => x && x.bytes_total > 0);
    size = p ? sizeOf(p.bytes_in_progress) + ' / ' + sizeOf(p.bytes_total) : '';
    left = run ? timeLeft(d.overall_estimated_time_remaining_sec) : '';
    if (run) {
      const h = ((past.get ? past.get('0') : past.historyItems) || []).slice(-36).map((x) => x.network_bytes_per_second || 0);
      const top = Math.max(1, ...h), pts = h.map((v, i) => (i * 70 / Math.max(1, h.length - 1)).toFixed(1) + ',' + (17 - v / top * 15).toFixed(1)).join(' ');
      $('.gr polyline').setAttribute('points', pts);
      $('.gr polygon').setAttribute('points', '0,18 ' + pts + ' 70,18');
    }
    let state = paused ? L.paused : L.downloading;
    if (run && !/^(Downloading|Updating|None)$/.test(d.update_state || '')) {
      try { state = o.LocalizationManager.LocalizeString('#Downloads_State_' + d.update_state).trim() || state; } catch (e) { /* the plain word */ }
    }
    const t = (s) => tip.querySelector(s);
    say(t('.st'), state); say(t('.nm'), game); say(t('.sz'), size); say(t('.le'), left);
    say(t('.go span'), paused ? L.resume : L.pause);
    tip.classList.toggle('paused', paused);
  } else if (!tip.hidden) tip.hidden = true;
  const web = onWebPage();
  if (web && !tip.hidden) tip.hidden = true;
  name(down, !busy ? label : web ? [game, pct + '%', left].filter(Boolean).join(' · ') : '');
  if (busy) down.setAttribute('aria-label', [label, game, pct + '%', left].filter(Boolean).join(', '));

  // friends: who is online is counted every fifth time, it changes slowly
  if (cells.tick++ % 5 === 0) cells.online = ((o.friendStore && o.friendStore.allFriends) || []).filter((f) => f.persona && f.persona.is_online).length;
  let unread = 0;
  try { unread = o.g_FriendsUIApp.ChatStore.FriendChatStore.GetUnreadFriendMessageCount() || 0; } catch (e) { /* the chat has not started */ }
  const pals = $('#dr-c-pals'), num = (n) => (n > 99 ? '99+' : n ? String(n) : '');
  say($('.cnt'), num(cells.online)); say($('b'), num(unread));
  show($('.cnt'), cells.online > 0); show($('b'), unread > 0);
  pals.classList.toggle('hot', unread > 0);
  name(pals, [text('.FriendsButton .Text'), cells.online && L.online(cells.online), unread && L.unread(unread)].filter(Boolean).join(' · '));
  name($('#dr-c-add'), text('.AddGameButton .Text'));

  // the bell: how many are new
  const bell = document.querySelector('.TopBar .NotificationsButton'), news = num((o.NotificationStore && o.NotificationStore.m_nUnviewedNotifications) || 0);
  if (bell && (bell.dataset.drN || '') !== news) { if (news) bell.dataset.drN = news; else delete bell.dataset.drN; }
  fitBar([busy, paused, num(cells.online).length, num(unread).length, news.length].join());
}

// a narrow window: details go one step at a time until the bar fits (css/library.css)
const STEPS = 7;
export function fitBar(state) {
  const bar = document.querySelector('.TopBar'), end = bar && bar.querySelector('.WindowControls');
  if (!end || !cells.box) return;
  if (state != null) cells.state = state;
  const words = (s) => { const n = bar.querySelector(s); return n ? n.textContent.length : 0; };
  const key = [innerWidth, cells.state, words('.RootMenuBar'), words('.SuperNav'), words('.AccountMenu')].join('|');
  if (key === cells.fit) return;
  cells.fit = key;
  const c = document.documentElement.classList;
  for (let i = 1; i <= STEPS; i++) c.remove('dr-f' + i);
  for (let i = 1; i <= STEPS && end.getBoundingClientRect().right > innerWidth + 0.5; i++) c.add('dr-f' + i);
}
