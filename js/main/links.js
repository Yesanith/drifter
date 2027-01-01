// Drifter - the game page: store page, DLC, guides … in the play bar and the stuck bar.
import { el } from '../common.js';

// the game page: store page, DLC, guides … go up into the play bar when there is
// room, right after its numbers
let linksAgain = null;
export const whenLinksMove = (fn) => { linksAgain = fn; };
const linksWatched = new WeakSet();
export function linksUp() {
  const sec = document.querySelector('.MainPanel .LinksSection');
  if (!sec) return;
  if (document.documentElement.classList.contains('dr-game-on')) { sec.dataset.drLinks = 'menu'; return; } // js/main/game-page.js has them in a menu
  const bar = sec.parentElement.querySelector('.PlayBar, .GameStatsSection');
  const row = bar && sec.parentElement.querySelector('.GameStatsSection'), ends = bar && sec.parentElement.querySelector('.RightControls');
  const links = [...sec.querySelectorAll('.LinkInner')].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
  if (!row || !ends || !links.length) { if (!sec.dataset.drLinks) sec.dataset.drLinks = 'down'; return; }
  if (linksAgain && !linksWatched.has(sec.parentElement)) { linksWatched.add(sec.parentElement); new ResizeObserver(linksAgain).observe(sec.parentElement); }
  // the cloud cell changes its width with its state
  if (linksAgain) for (const c of [row, ...row.children]) if (!linksWatched.has(c)) { linksWatched.add(c); new ResizeObserver(linksAgain).observe(c); }
  const need = Math.ceil(links.reduce((n, r) => n + r.width, 0)) + 4;
  const cells = [...row.children].filter((e) => e.textContent.trim()).map((e) => e.getBoundingClientRect().right);
  const from = Math.max(row.getBoundingClientRect().left, ...cells), to = ends.getBoundingClientRect().left;
  if (to - from < need + 24) { sec.dataset.drLinks = 'down'; return; }
  // measured first, written after: a change in between makes the browser lay out again.
  // The height is the frame's, which keeps it: the row grows for a moment while a cell loads
  const page = sec.parentElement.getBoundingClientRect(), top = row.parentElement.getBoundingClientRect().top;
  sec.style.setProperty('--dr-links-w', need + 'px');
  sec.style.setProperty('--dr-links-x', (from - page.left).toFixed(2) + 'px');
  sec.style.setProperty('--dr-links-y', (top - page.top).toFixed(2) + 'px');
  sec.dataset.drLinks = 'up';
  // measured while the page was still settling? look once more after a change
  const at = sec.style.cssText;
  if (linksAgain && linksUp.last !== at) { linksUp.last = at; setTimeout(linksAgain, 500); }
}

export function linkTexts() {
  const sec = document.querySelector('.MainPanel .LinksSection');
  return sec ? [...sec.querySelectorAll('.LinkInner .Text')] : [];
}
// the bar that sticks to the top while the page scrolls has no links of its own:
// copies after the game's name, each pressing the real one
export function stuckLinks() {
  const bar = document.querySelector('.AppDetailsMain > .PlayBar.Container');
  if (!bar) return;
  const texts = linkTexts().filter((e) => e.textContent.trim());
  const name = bar.querySelector('.PlayBarGameName'), ends = bar.querySelector('.RightControls');
  // shown in capitals: a Turkish Steam would write "FİREWATCH"
  if (name && name.lang !== 'en') name.lang = 'en';
  let nav = bar.querySelector(':scope > .dr-links');
  if (!name || !ends || !texts.length) { if (nav) nav.remove(); return; }
  const labels = texts.map((e) => e.textContent.trim()), key = JSON.stringify(labels);
  if (!nav) { nav = el('div', 'dr-links'); bar.append(nav); }
  if (nav.dataset.key !== key) {
    nav.dataset.key = key;
    nav.textContent = '';
    for (const label of labels) {
      const b = el('button', null, label);
      b.onclick = () => { const t = linkTexts().find((e) => e.textContent.trim() === label); if (t) t.click(); };
      nav.append(b);
    }
  }
  const cell = name.parentElement;
  if (linksAgain && !linksWatched.has(cell)) { linksWatched.add(cell); new ResizeObserver(linksAgain).observe(cell); }
  // measured first, and written only when it changed: each writing makes the browser lay out again
  const from = cell.getBoundingClientRect().right, x = (from - bar.getBoundingClientRect().left).toFixed(2) + 'px';
  const see = ends.getBoundingClientRect().left - from < nav.offsetWidth + 12 ? 'hidden' : '';
  if (nav.style.getPropertyValue('--dr-links-x') !== x) nav.style.setProperty('--dr-links-x', x);
  if (nav.style.visibility !== see) nav.style.visibility = see;
}
