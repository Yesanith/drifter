// Drifter - Big Picture: the Steam menu and Quick Access.

/* The Steam menu and Quick Access are views of their own that
   Millennium loads nothing into. They are found through Steam's navigation trees
   and given copies of the theme's stylesheets and colours. */
import { menuClock } from './big-around.js';
const ROOT = new URL('../../', import.meta.url).href; // the theme's folder, whatever it is called
const on = () => document.documentElement.classList.contains('dr-bp');
export function bpmViews() {
  let ui = null;
  for (const w of [window, window.opener]) {
    try { if (w && w.SteamUIStore) { ui = w.SteamUIStore; break; } } catch (e) { /* another origin */ }
  }
  const mgr = ui && ui.WindowStore && ui.WindowStore.m_Parent && ui.WindowStore.m_Parent.m_GamepadNavigationManager;
  const ctxs = (mgr && mgr.m_rgAllContexts) || [];
  if (!document.querySelector('[data-dr-css=surfaces]') || !document.querySelector('[data-dr-css=bigpicture]')) return; // still on their way
  let own = null;
  for (const c of ctxs) {
    for (const t of (c && c.m_rgGamepadNavigationTrees) || []) {
      const w = t && t.m_window;
      if (!w || w === window) continue;
      let doc;
      try { doc = w.document; } catch (e) { continue; }
      if (!doc || !doc.head) continue;
      doc.documentElement.classList.toggle('dr-bp', on());
      if (on()) menuClock(doc);
      if (doc.documentElement.classList.contains('dr-bpm-view')) continue;
      doc.documentElement.classList.add('dr-bpm-view');
      own = own || [...document.querySelectorAll('[data-dr-css], link[rel=stylesheet], style#RootColors')].filter((n) => n.localName === 'style' || n.dataset.drCss || n.href.startsWith(ROOT));
      for (const n of own) doc.head.appendChild(n.cloneNode(true));
    }
  }
}
