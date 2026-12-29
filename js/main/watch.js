// Drifter - the main window and Big Picture: draws every part, and again when Steam
// changes the page.
import { throttle } from '../common.js';
import { collectionPage } from './collection.js';
import { awayMarks, installedTags } from './covers.js';
import { downloadsLayout } from './downloads.js';
import { familyCell } from './family.js';
import { tagRows } from './game-list.js';
import { gameTitle, sgdbButton } from './game-title.js';
import { hltbStrip } from './hltb.js';
import { homeHeader } from './home.js';
import { linksUp, stuckLinks, whenLinksMove } from './links.js';
import { navButtons } from './nav.js';
import { safeReload } from './reload.js';
import { topCells, refreshCells, hideTip, fitBar, cells } from './top-bar.js';

function layout() {
  if (document.querySelector('.multiChatDialog')) return; // chat is drawn by js/surfaces.js
  // Big Picture shares the game page's title; the rest is the desktop window's
  if (document.body.matches('.GamepadUIPopupWindowBody')) {
    try { gameTitle(); awayMarks(); } catch (e) { window.__drifterErr = 'bpm title: ' + String(e).slice(0, 200); }
    return;
  }
  if (!document.body.matches('.DesktopUI')) return;
  try { safeReload(); } catch (e) { window.__drifterErr = 'reload: ' + String(e).slice(0, 200); }
  try { familyCell(); } catch (e) { window.__drifterErr = 'family: ' + String(e).slice(0, 200); }
  try { topCells(); } catch (e) { window.__drifterErr = 'cells: ' + String(e && e.stack || e).slice(0, 300); document.documentElement.classList.remove('dr-bar'); }
  try { linksUp(); } catch (e) { window.__drifterErr = 'links: ' + String(e).slice(0, 200); const s = document.querySelector('.LinksSection'); if (s) s.dataset.drLinks = 'down'; }
  try { stuckLinks(); } catch (e) { window.__drifterErr = 'stuck links: ' + String(e).slice(0, 200); }
  try { collectionPage(); } catch (e) { window.__drifterErr = 'collection: ' + String(e && e.stack || e).slice(0, 300); }
  try { navButtons(); homeHeader(); gameTitle(); sgdbButton(); installedTags(); awayMarks(); downloadsLayout(); }
  catch (e) { window.__drifterErr = 'layout: ' + String(e && e.stack || e).slice(0, 300); }
}

let watching = false;
export function watch() {
  if (watching) return;
  watching = true;
  // The game list reuses its rows and changes only their text, so it is watched
  // for text changes; the rest of the window only for added and removed elements.
  // While the window is out of sight nothing is redrawn; it catches up when shown.
  let missed = false;
  const seenOnly = (fn) => () => { if (document.hidden) missed = true; else fn(); };
  const rowsLater = throttle(seenOnly(tagRows), 250);
  let listEl = null;
  const listObs = new MutationObserver(rowsLater);
  const changed = () => {
    const list = document.querySelector('.LeftListSizableContainer');
    if (list && list !== listEl) {
      listObs.disconnect();
      listEl = list;
      listObs.observe(list, { childList: true, subtree: true, characterData: true });
      rowsLater();
    }
    layout();
  };
  const later = throttle(seenOnly(changed), 300);
  whenLinksMove(later);
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && missed) { missed = false; changed(); tagRows(); } });
  changed();
  tagRows();
  setInterval(seenOnly(tagRows), 60000); // hours played meanwhile
  setInterval(seenOnly(hltbStrip), 1000);
  const cellsNow = seenOnly(() => { try { refreshCells(); } catch (e) { window.__drifterErr = 'cells: ' + String(e && e.stack || e).slice(0, 300); } });
  setInterval(cellsNow, 1000);
  addEventListener('resize', throttle(() => { hideTip(0); fitBar(); }, 60));
  document.fonts.ready.then(() => { cells.fit = ''; fitBar(); });
  // moves that no observer reports (animations) would leave the links out of line
  setInterval(() => { if (!document.hidden) try { linksUp(); } catch (e) { /* layout() reports it */ } }, 1000);
  // the downloads page changes only text while it runs: refresh it on a clock
  setInterval(() => { if (!document.hidden && document.querySelector('.DownloadsPage')) layout(); }, 1500);
}
