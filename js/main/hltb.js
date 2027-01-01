// Drifter - the How Long To Beat strip, when the plugin does not draw it itself.
import { el } from '../common.js';

// HLTB for Steam 2.3.0 stops watching the main window when Steam's login window
// opens after it, and then shows nothing for the whole session. When its strip is
// missing, ask the plugin's own backend for the times and draw the same strip.
const HLTB = 'hltb-for-millennium';
let hltbApp = '', hltbWait = 0, hltbSet = null;
export async function hltbCall(method, args) {
  const api = window.opener && window.opener.Millennium;
  if (!api || !api.callServerMethod) throw new Error('hltb: no plugin api');
  let r = await api.callServerMethod(HLTB, method, args);
  if (r && typeof r === 'object' && 'returnValue' in r) r = r.returnValue;
  if (typeof r === 'string') r = JSON.parse(r);
  return r && r.success ? r : null;
}
export function hltbAppId(cap) {
  try {
    // in Big Picture the desktop window's address is an old one: it has its own
    const o = window.opener, big = document.body.matches('.GamepadUIPopupWindowBody');
    const at = big ? o.SteamUIStore.WindowStore.GamepadUIMainWindowInstance.m_locationPathname : o.MainWindowBrowserManager.m_lastLocation.pathname;
    const m = at.match(/\/app\/(\d+)/);
    if (m) return m[1];
  } catch (e) { /* not there: read it off the art */ }
  for (const i of cap.querySelectorAll('img')) { const m = i.src.match(/\/assets\/(\d+)/); if (m) return m[1]; }
  return '';
}
function hltbDraw(cap, app, d) {
  const old = document.getElementById(HLTB);
  if (old) old.remove();
  const set = hltbSet || {};
  const box = el('div');
  box.id = HLTB;
  box.lang = 'en';
  box.dataset.dr = app;
  box.style[set.alignRight === false ? 'left' : 'right'] = (Number(set.horizontalOffset) || 0) + 'px';
  box.style[set.alignBottom === false ? 'top' : 'bottom'] = (Number(set.verticalOffset) || 0) + 'px';
  const info = el('div', 'hltb-info'), ul = el('ul');
  const time = (v) => (v == null || v <= 0 ? '--' : v < 1 ? Math.round(60 * v) + 'm' : v + 'h');
  for (const [v, label] of [[d.comp_main, 'Main Story'], [d.comp_plus, 'Main + Extras'], [d.comp_100, 'Completionist']]) {
    const li = el('li');
    li.append(el('p', 'hltb-gametime', time(v)), el('p', 'hltb-label', label));
    ul.append(li);
  }
  if (set.showViewDetails !== false) {
    const li = el('li'), b = el('button', 'hltb-details-btn', d.game_id ? 'View Details' : 'Search HLTB');
    const url = d.game_id ? 'game/' + d.game_id : '?q=' + encodeURIComponent(d.searched_name || '');
    b.addEventListener('click', () => window.opener.SteamClient.URL.ExecuteSteamURL('steam://openurl_external/https://howlongtobeat.com/' + url));
    li.append(b);
    ul.append(li);
  }
  info.append(ul);
  box.append(info);
  cap.append(box);
}
export async function hltbStrip() {
  // the theme's own game page has the hours in it
  if (!document.documentElement.classList.contains(HLTB) || document.documentElement.classList.contains('dr-game-on')) return;
  const cap = document.querySelector('.Header .TopCapsule');
  const nameEl = document.querySelector('.PlayBarGameName');
  if (!cap || !nameEl) { hltbApp = ''; return; }
  const strip = document.getElementById(HLTB);
  if (strip && !strip.dataset.dr) {
    // its labels are English: a Turkish Steam would capitalise them "MAİN STORY"
    if (strip.lang !== 'en') strip.lang = 'en';
    return;
  }
  const app = hltbAppId(cap);
  if (!app) return;
  if (strip && strip.dataset.dr !== app) strip.remove();
  if (app !== hltbApp) { hltbApp = app; hltbWait = 0; }
  // two rounds' grace for the plugin itself, then one try per visit
  if (++hltbWait !== 3) return;
  try {
    const st = await hltbCall('GetSettings', {});
    hltbSet = (st && st.data) || {};
    if (hltbSet.showInLibrary === false) return;
    const ask = (force) => hltbCall('GetHltbData', { app_id: Number(app), fallback_name: nameEl.textContent.trim(), force_refresh: force });
    const show = (r) => {
      const now = document.getElementById(HLTB);
      if (r && r.data && cap.isConnected && hltbApp === app && !(now && !now.dataset.dr)) hltbDraw(cap, app, r.data);
    };
    const r = await ask(false);
    show(r);
    if (r && r.isStale) show(await ask(true));
  } catch (e) { window.__drifterErr = 'hltb: ' + String(e).slice(0, 200); }
}
