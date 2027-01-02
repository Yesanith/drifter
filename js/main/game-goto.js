// Drifter - a game's page: the menu at the end of the bar.
import { btn, el } from '../common.js';
import { G } from '../lang/game.js';
import { linkTexts } from './links.js';

// the page links in a menu at the end of the bar: store page, DLC, guides …. Each presses Steam's
const links = () => linkTexts().filter((e) => e.textContent.trim());
export let shut = () => {}; // closes the menu that is open
export function goTo(bar) {
  const ends = bar.querySelector('.RightControls'), names = links().map((e) => e.textContent.trim());
  let cell = ends && ends.querySelector(':scope > #dr-goto');
  if (!ends || !names.length) { if (cell) { shut(); cell.remove(); } return; }
  const key = names.join('|');
  if (cell && cell.dataset.key === key) return;
  if (!cell) { cell = el('div'); cell.id = 'dr-goto'; ends.prepend(cell); }
  shut();
  cell.dataset.key = key;
  const list = el('div', 'list'), b = btn(null, G.goTo, () => show(list.hidden));
  const outside = (e) => { if (!cell.contains(e.target)) show(false); };
  const show = (on) => {
    list.hidden = !on;
    b.setAttribute('aria-expanded', String(on));
    document[on ? 'addEventListener' : 'removeEventListener']('mousedown', outside, true);
    if (on) list.firstChild.focus();
  };
  shut = () => { if (!list.hidden) show(false); };
  list.hidden = true;
  b.setAttribute('aria-haspopup', 'menu');
  b.setAttribute('aria-expanded', 'false');
  list.setAttribute('role', 'menu');
  list.append(...names.map((name) => {
    const x = btn(null, name, () => { show(false); const t = links().find((e) => e.textContent.trim() === name); if (t) t.click(); });
    x.setAttribute('role', 'menuitem');
    return x;
  }));
  cell.onkeydown = (e) => {
    if (list.hidden) return;
    const all = [...list.children], step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (e.key === 'Escape') { show(false); b.focus(); } else if (step) all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus(); else return;
    e.preventDefault();
    e.stopPropagation();
  };
  cell.onfocusout = (e) => { if (!list.hidden && e.relatedTarget && !cell.contains(e.relatedTarget)) show(false); };
  cell.replaceChildren(b, list);
}
