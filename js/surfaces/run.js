// Drifter - draws a window's parts, and again when Steam changes it.
import { quiet } from '../common.js';

const jobs = []; // filled by js/surfaces.js
let queued = false, ranAt = -1e9;
export const run = () => { queued = false; for (const j of jobs) quiet(j.name, j); ranAt = performance.now(); };
// A pop-up or menu is redrawn before it is painted, so Steam's own version never
// shows; when changes keep coming they are gathered, longer in the big main window.
const later = () => {
  // out of sight, the main window waits; coming back into view calls this again
  if (queued || (window.__drMain && document.hidden)) return;
  queued = true;
  const wait = (window.__drMain ? 200 : 30) - (performance.now() - ranAt);
  if (wait > 0) setTimeout(run, wait); else Promise.resolve().then(run);
};
export function start(...list) {
  if (!document.body) { setTimeout(start, 30, ...list); return; }
  jobs.push(...list);
  const obs = new MutationObserver((ms) => {
    for (const m of ms) if (!(m.target.nodeType === 1 && m.target.closest('[id^=dr-]'))) { later(); return; }
  });
  obs.observe(document.body, { childList: true, subtree: true });
  document.addEventListener('visibilitychange', later);
  setInterval(() => { if (!document.hidden) run(); }, 1500);
  run();
}
