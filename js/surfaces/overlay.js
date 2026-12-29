// Drifter - the in-game overlay. Steam's own clock, buttons and windows stay and do the
// work; this names the tools, opens the recording timeline from its tile and keeps new
// windows off the console on the left.
import { LANG, TR, calm, quiet } from '../common.js';
import { fiberOf, propsUp } from './helpers.js';

const root = document.documentElement;
const KIND = root.dataset.drOv;
const OWN = /^(?!OverlayTimeline)[^«]*«|^(friendslist|chat)_/; // windows that lie on the overlay
const UID = (window.name.match(/_uid\d+$/) || [''])[0];

// tool: Steam's word for it, ours, and a shorter one for small screens
const NAMES = {
  GameOverview: ['AppSpotlight', 'OVERVIEW', '', 'BAKIŞ'],
  Achievements: ['Achievements', 'ACHIEVEMENTS', 'ACHIEV.', 'BAŞARIMLAR', 'BAŞARIM'],
  Notes: ['Notes', 'NOTES', '', 'NOTLAR'],
  Timer: ['Timer', 'CLOCK', '', 'SAAT'],
  Guides: ['Guides', 'GUIDES', '', 'REHBERLER', 'REHBER'],
  Discussions: ['Discussions', 'DISCUSSIONS', 'FORUM', 'TARTIŞMALAR', 'FORUM'],
  DLC: ['DLC', 'DLC', '', 'DLC'],
  Workshop: ['Workshop', 'WORKSHOP', '', 'ATÖLYE'],
  Screenshots: ['#MediaManager_Dialog_Header', 'SCREENSHOTS', 'SHOTS', 'GÖRÜNTÜLER', 'GÖRÜNTÜ'],
  FriendsList: ['Friends', 'FRIENDS', '', 'ARKADAŞLAR', 'ARKADAŞ'],
  RemotePlayTogether: ['RemotePlayTogether', 'REMOTE PLAY', 'REMOTE', 'REMOTE PLAY', 'REMOTE'],
  Browser: ['Browser', 'BROWSER', '', 'TARAYICI'],
  Controller: ['Controller', 'CONTROLLER', 'PAD', 'KONTROLCÜ', 'KUMANDA'],
  SoundtrackPlayer: ['SoundtrackPlayer', 'SOUNDTRACK', 'MUSIC', 'MÜZİK'],
  AIContentReport: ['AIContentReport', 'REPORT AI', '', 'AI BİLDİR'],
  MultiplayerSessionLinkShare: ['MultiplayerSessionLinkShare', 'INVITE LINK', 'INVITE', 'DAVET LİNKİ', 'DAVET'],
  GameServers: ['GameServerBrowser', 'SERVERS', '', 'SUNUCULAR', 'SUNUCU'],
  Timeline: ['#OverlayButtonHeader_Timeline', 'TIMELINE', '', 'KAYIT'],
  Settings: ['Settings', 'SETTINGS', '', 'AYARLAR'],
  minimize: ['MinimizeWindows', 'HIDE ALL', '', 'TÜMÜNÜ GİZLE'],
  restore: ['RestoreMinimizeWindows', 'BRING BACK', '', 'GERİ GETİR']
};
// [name, short name]; other languages get Steam's own words
function nameOf(o, type) {
  const n = NAMES[type];
  if (!n) return [type || '', type || ''];
  if (TR || LANG === 'english') { const long = TR ? n[3] : n[1]; return [calm(long), calm((TR ? n[4] : n[2]) || long)]; }
  const say = quiet('word', () => o.LocalizationManager.LocalizeString(n[0][0] === '#' ? n[0] : '#AppOverlay_Toolbar_' + n[0])) || type;
  return [say, say];
}

const popups = (o) => [...o.g_PopupManager.m_mapPopups.values()].filter((p) => p.window && !p.window.closed && String(p.m_strName).endsWith(UID));
const popup = (o, start) => { const p = popups(o).find((x) => x.m_strName.startsWith(start)); return p && p.window; };

// the overlay's own state (open windows, timeline), from the React data behind a button
let store = null;
function storeOf(node) {
  for (let f = fiberOf(node), i = 0; !store && f && i < 90; f = f.return, i++) {
    for (let c = f.dependencies && f.dependencies.firstContext; c; c = c.next) {
      const v = c.memoizedValue, s = v && (v.DesktopOverlay || (v.m_context && v.m_context.DesktopOverlay));
      if (s) { store = s; break; }
    }
  }
  return store;
}

/* ─── the console ─── */
let heard = false;
let shown = false; // the timeline: out of sight until its tile is pressed
function showLine(o, on) {
  shown = on;
  const line = popup(o, 'OverlayTimeline');
  if (line) line.document.documentElement.toggleAttribute('data-dr-show', on);
  names(o);
}
function names(o) {
  const all = [...document.querySelectorAll('.ToolbarContainer .ToolbarButton')];
  // React's data can be one step behind; an open tool has a hashed class the others do not
  const hashed = (b) => [...b.classList].filter((c) => c.endsWith('-'));
  const base = all.length ? hashed(all[0]).filter((c) => all.every((b) => b.classList.contains(c))) : [];
  for (const b of all) {
    const p = propsUp(b, (x) => x.windowType, 14);
    const type = p ? p.windowType : storeOf(b) && store.has_minimized_windows ? 'restore' : 'minimize';
    b.toggleAttribute('data-dr-on', type === 'Timeline' ? shown : !!p && hashed(b).some((c) => !base.includes(c)));
    if (b.dataset.drTool === type) continue;
    b.dataset.drTool = type;
    [b.dataset.drName, b.dataset.drShort] = nameOf(o, type);
  }
}
// 9:41 fills the console's width; 10:41 PM has to as well
function clock() {
  const c = document.querySelector('.TimeStats .CurrentTime');
  if (c) root.style.setProperty('--dr-chars', Math.max(5, c.textContent.trim().length));
}
function listen(o) {
  heard = true;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dr-tool]');
    if (!b) return;
    if (b.dataset.drTool === 'Timeline') {
      showLine(o, !shown);
      // Steam opens its player with the same press; both go the same way
      setTimeout(() => quiet('timeline', () => {
        const line = popup(o, 'OverlayTimeline');
        if (storeOf(b) && line && line.document.querySelector('.GameOverlayPlayer') && store.timeline_expanded !== shown) store.ChangeTimelineExpansion(shown);
      }), 60);
    }
  }, true);
  const reg = o.SteamClient.Overlay.RegisterForOverlayActivated((pid, app, on) => { if (!on && UID === '_uid' + pid) showLine(o, false); });
  window.addEventListener('unload', () => reg.unregister());
}
function dress(o) {
  const top = document.querySelector('.ToolbarContainer') && document.querySelector('.TimeStats');
  const deck = top && top.parentElement && top.parentElement.parentElement;
  if (!deck) return;
  if (!deck.dataset.drDeck) {
    deck.dataset.drDeck = '1'; // Steam builds a new one each time the overlay opens
    if (!heard) listen(o);
    // a tool opening or closing only changes a class
    new MutationObserver(() => quiet('names', () => names(o))).observe(document.querySelector('.ToolbarContainer'), { attributes: true, attributeFilter: ['class'], subtree: true });
    const tick = document.querySelector('.TimeStats .CurrentTime');
    if (tick) new MutationObserver(() => quiet('clock', clock)).observe(tick.parentElement, { childList: true, characterData: true, subtree: true });
  }
  const key = document.querySelector('.BackToGame .KBShortcut');
  if (key) { const t = key.textContent.replace(/^\s*\(|\)\s*$/g, ''); if (key.dataset.drKey !== t) key.dataset.drKey = t; }
  clock();
  names(o);
}

/* ─── a tool's window: its name in the title bar ─── */
const WINDOWS = {
  GameOverview: 'GameOverview', Achievements: 'Achievements', GameNotes: 'Notes', OverlayTimer: 'Timer', ScreenshotManager: 'Screenshots',
  OverlayRemotePlayTogether: 'RemotePlayTogether', SoundtrackPlayer: 'SoundtrackPlayer', OverlaySoundtrackLibrary: 'SoundtrackPlayer', Settings: 'Settings',
  AIContentReportDialog: 'AIContentReport', OverlayMultiplayerSessionLinkShare: 'MultiplayerSessionLinkShare'
};
function title(o) {
  const type = WINDOWS[window.name.split('_')[0]], bar = type && document.querySelector('.PopupFullWindow > .WindowControls .TitleBar');
  root.toggleAttribute('data-dr-pinned', !!document.querySelector('.PopupFullWindow > .WindowControls') && !document.querySelector('.TitleBar .closeButton'));
  if (bar && !bar.dataset.drTitle) bar.dataset.drTitle = nameOf(o, type)[0];
}

// a window as big as its content (the clock): Steam can miss the theme's own sizes
let sized = false;
function fit() {
  const box = !sized && document.querySelector('.PopupFullWindow.FitToContent');
  if (!box) return;
  sized = true;
  new ResizeObserver(() => window.opener.setTimeout(() => {
    if (window.closed) return;
    const w = Math.ceil(box.offsetWidth), h = Math.ceil(box.offsetHeight);
    if (w && h && (w !== window.innerWidth || h !== window.innerHeight)) quiet('fit', () => window.SteamClient.Window.ResizeTo(w, h, true));
  }, 250)).observe(box);
}

// Steam does not tell a window that it was moved from here: its last place is kept on it
const at = (w) => { const m = w.__drAt; return m && m.x === w.screenX && m.y === w.screenY ? m.to : [w.screenX, w.screenY]; };

/* ─── and its place: Steam puts new ones in the top left corner, on the console ─── */
let placed = false, looks = 0;
function place(o) {
  const main = popup(o, 'desktopoverlay'), box = main && main.document.querySelector('[data-dr-deck]');
  if (placed || !box) return;
  placed = true;
  // a new window is at 0,0 for a moment, then Steam puts it where it was last time
  if (!window.screenX && !window.screenY && !window.__drAt && looks++ < 8) {
    main.setTimeout(() => { if (!window.closed) { placed = false; quiet('place', () => place(o)); } }, 200);
    return;
  }
  // the game changed its size: Steam moves the windows, perhaps onto the console again
  if (!root.dataset.drPlaced) {
    root.dataset.drPlaced = '1';
    let wait = 0;
    const again = () => { main.clearTimeout(wait); wait = main.setTimeout(() => { if (!window.closed) { placed = false; quiet('place', () => place(o)); } }, 600); };
    main.addEventListener('resize', again);
    window.addEventListener('unload', () => { main.clearTimeout(wait); main.removeEventListener('resize', again); });
  }
  const deck = box.getBoundingClientRect(), W = main.innerWidth, H = main.innerHeight, w = window.innerWidth, h = window.innerHeight, gap = 20;
  const [x, y] = at(window), left = Math.round(deck.right) + 2 * gap;
  const lost = x > W - 120 || y > H - 36; // out of reach after the game got smaller
  if (!lost && (x >= deck.right || y >= deck.bottom)) return;
  // the first free place to the right of it, row by row
  const taken = popups(o).filter((p) => p.window !== window && OWN.test(p.m_strName) && at(p.window)[0] + at(p.window)[1] > 0)
    .map(({ window: p }) => { const [l, t] = at(p); return { l, t, r: l + p.innerWidth, b: t + p.innerHeight }; });
  const top = Math.round(deck.top), free = (l, t) => !taken.some((r) => l < r.r + gap && l + w + gap > r.l && t < r.b + gap && t + h + gap > r.t);
  let to = null;
  for (let t = top; !to && t + h <= H; t += gap) for (let l = left; !to && l + w <= W; l += gap) if (free(l, t)) to = [l, t];
  const step = 30 * (taken.length % 6);
  to = to || [Math.max(0, Math.min(left + step, W - w)), Math.max(0, Math.min(top + step, H - h))];
  window.__drAt = { x: window.screenX, y: window.screenY, to };
  window.SteamClient.Window.MoveTo(to[0], to[1], 1);
}

export function overlay() {
  const o = window.opener;
  if (!KIND || !o) return;
  if (KIND === 'main') dress(o);
  else if (KIND === 'tool') { title(o); fit(); place(o); }
  else if (KIND === 'people') place(o);
}
