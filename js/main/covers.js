// Drifter - covers: the INSTALLED tag, and the mark for games that are not installed.
import { el } from '../common.js';
import { hoursIndex, gameOf, byId } from './games.js';
import { hltbAppId } from './hltb.js';
import { L } from '../lang/main.js';

// Covers get an INSTALLED tag, as on the Collections board (the desktop window only), and
// art of games that are not installed a mark for two switches: «Monochrome artwork» and
// «Dim games not installed»
export function coverMarks(tags) {
  if (!hoursIndex()) return;
  const mark = (node, app) => node.toggleAttribute('data-dr-away', !!app && !app.installed);
  for (const box of document.querySelectorAll('.LibraryItemBox, .BasicGameCarouselItem, .GameCapsule')) {
    const app = gameOf(box);
    mark(box, app);
    if (!tags || !box.matches('.LibraryItemBox.Portrait')) continue;
    const tag = box.querySelector(':scope > .dr-tag');
    if (app && app.installed) { if (!tag) box.append(el('span', 'dr-tag', L.installed)); }
    else if (tag) tag.remove();
  }
  // the address of the page is the main window's; Big Picture has only the art to go by
  const cap = document.querySelector('.Header .TopCapsule');
  if (cap) mark(cap, document.body.matches('.DesktopUI') ? byId.get(hltbAppId(cap)) : gameOf(cap));
}
