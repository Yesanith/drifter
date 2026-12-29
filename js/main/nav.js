// Drifter - the back and forward buttons.
import { el } from '../common.js';
import { L } from './words.js';

function rgb(str) {
  const m = str && str.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
  return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
}

// back / forward: they press Steam's own arrows, which the single top row has no
// room for. At the start of the link bar on web pages, and of the game list's
// Home row in the library, which has no link bar.
const steamArrows = () => document.querySelectorAll('.SuperNavBar .Arrow');
let arrowsWatched = null;
export function navButtons() {
  const bars = [...document.querySelectorAll('.URLBar, .GameListHomeAndSearch')].filter((bar) => !bar.querySelector(':scope > .dr-nav'));
  if (!bars.length && arrowsWatched && arrowsWatched.isConnected) return;
  const arrows = steamArrows();
  if (arrows.length < 2) return;
  for (const bar of bars) {
    const nav = el('div', 'dr-nav');
    [L.back, L.forward].forEach((label, i) => {
      const b = el('button');
      b.type = 'button';
      b.title = label;
      b.setAttribute('aria-label', label);
      const icon = arrows[i].cloneNode(true);
      icon.removeAttribute('class');
      b.append(icon);
      b.addEventListener('click', () => {
        // looked up again: Steam may have redrawn them since
        const a = steamArrows()[i];
        if (a) a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      });
      nav.append(b);
    });
    bar.prepend(nav);
  }
  dimArrows();
  const row = arrows[0].parentElement;
  if (row !== arrowsWatched) {
    arrowsWatched = row;
    new MutationObserver(dimArrows).observe(row, { attributes: true, attributeFilter: ['class'], subtree: true });
  }
}
// Steam paints an arrow with nowhere to go in a darker grey (#3d4450)
function dimArrows() {
  steamArrows().forEach((a, i) => {
    const c = rgb(getComputedStyle(a).color);
    const off = !!c && c.r < 80;
    for (const b of document.querySelectorAll('.dr-nav button:nth-child(' + (i + 1) + ')')) b.disabled = off;
  });
}
