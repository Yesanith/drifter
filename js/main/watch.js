// Drifter - the main window and Big Picture: draws every part, and again when Steam
// changes the page.
import { throttle } from '../common.js';
import { bigAround } from './big-around.js';
import { bigHome } from './big-home.js';
import { collectionPage } from './collection.js';
import { coverMarks } from './covers.js';
import { downloadsLayout } from './downloads.js';
import { familyCell } from './family.js';
import { tagRows } from './game-list.js';
import { gamePage } from './game-page.js';
import { gameTitle, sgdbButton } from './game-title.js';
import { hltbStrip } from './hltb.js';
import { homeHeader } from './home.js';
import { linksUp, stuckLinks, whenLinksMove } from './links.js';
import { navButtons } from './nav.js';
import { newsPage } from './news-page.js';
import { safeReload } from './reload.js';
import { topCells, refreshCells, hideTip, fitBar, cells } from './top-bar.js';

// each part on its own: one that fails leaves the others standing
function part(name, fn, failed) {
  try { fn(); } catch (e) {
    window.__drifterErr = name + ': ' + String((e && e.stack) || e).slice(0, 300);
    if (failed) failed();
  }
}
function layout() {
  if (document.querySelector('.multiChatDialog')) return; // chat is drawn by js/surfaces.js
  // Big Picture shares the game page's title; the rest is the desktop window's
  if (document.body.matches('.GamepadUIPopupWindowBody')) {
    part('bpm title', gameTitle);
    part('bpm covers', () => coverMarks(false));
    part('bpm home', bigHome);
    part('bpm around', bigAround);
    return;
  }
  if (!document.body.matches('.DesktopUI')) return;
  part('reload', safeReload);
  part('family', familyCell);
  part('cells', topCells, () => document.documentElement.classList.remove('dr-bar'));
  part('game page', gamePage);
  part('links', linksUp, () => { const s = document.querySelector('.LinksSection'); if (s) s.dataset.drLinks = 'down'; });
  part('stuck links', stuckLinks);
  part('collection', collectionPage);
  part('nav', navButtons);
  part('home', homeHeader);
  part('news', newsPage);
  part('title', gameTitle);
  part('sgdb', sgdbButton);
  part('covers', () => coverMarks(true));
  part('downloads', downloadsLayout);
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
  const cellsNow = seenOnly(() => part('cells', refreshCells));
  setInterval(cellsNow, 1000);
  addEventListener('resize', throttle(() => { hideTip(0); fitBar(); }, 60));
  document.fonts.ready.then(() => { cells.fit = ''; fitBar(); });
  // friends start and stop playing without a change on the page
  setInterval(seenOnly(() => { if (document.body.matches('.DesktopUI')) { part('home', homeHeader); part('game page', gamePage); part('collection', collectionPage); } }), 10000);
  // Big Picture: hours, friends and what is running change without a change on the page
  setInterval(seenOnly(() => { if (document.body.matches('.GamepadUIPopupWindowBody')) layout(); }), 5000);
  // moves that no observer reports (animations) would leave the links out of line
  setInterval(() => { if (!document.hidden) try { linksUp(); } catch (e) { /* layout() reports it */ } }, 1000);
  // the downloads page changes only text while it runs: refresh it on a clock
  setInterval(() => { if (!document.hidden && document.body.matches('.DesktopUI')) part('downloads', downloadsLayout); }, 1500);
}
