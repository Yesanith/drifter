// Drifter - makes Steam's "Reload" safe after a page change.
import { shared } from '../common.js';

// "Reload to apply" (Millennium's prompt, our theme page) reloads the address Steam's
// interface is on. After a page change that is /routes/…, which Steam serves as a raw
// file, so a "Save as" window opened. The address it started with is put back first.
// The wrapper is made in the shared context: it has to outlive this window.
export function safeReload() {
  const o = shared();
  if (!o || o.__drReload) return;
  o.__drReload = true;
  o.Function(`
    const browser = SteamClient.Browser, reload = browser.RestartJSContext;
    const first = (performance.getEntriesByType('navigation')[0] || {}).name || '';
    const start = first.includes('/index.html') ? first : location.origin + '/index.html' + location.search;
    browser.RestartJSContext = function () {
      try { if (location.pathname.startsWith('/routes/')) history.replaceState(null, '', start); } catch (e) { /* reload anyway */ }
      return reload.apply(browser, arguments);
    };`)();
}
