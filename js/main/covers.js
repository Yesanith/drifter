// Drifter - covers: the INSTALLED tag, and the mark for games that are not installed.
import { el } from '../common.js';
import { hoursIndex, gameOf, byId } from './games.js';
import { hltbAppId } from './hltb.js';
import { L } from './words.js';

// covers: an INSTALLED tag, as on the Collections board
export function installedTags() {
  if (!hoursIndex()) return;
  for (const box of document.querySelectorAll('.LibraryItemBox.Portrait')) {
    const app = gameOf(box);
    const tag = box.querySelector(':scope > .dr-tag');
    if (app && app.installed) { if (!tag) box.append(el('span', 'dr-tag', L.installed)); }
    else if (tag) tag.remove();
  }
}
// art of games that are not installed is marked for two switches: «Monochrome artwork»
// and «Dim games not installed»
export function awayMarks() {
  if (!hoursIndex()) return;
  const mark = (node, app) => node.toggleAttribute('data-dr-away', !!app && !app.installed);
  for (const box of document.querySelectorAll('.LibraryItemBox, .BasicGameCarouselItem, .GameCapsule')) mark(box, gameOf(box));
  // the address of the page is the main window's; Big Picture has only the art to go by
  const cap = document.querySelector('.Header .TopCapsule');
  if (cap) mark(cap, document.body.matches('.DesktopUI') ? byId.get(hltbAppId(cap)) : gameOf(cap));
}
