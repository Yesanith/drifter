// Drifter - the game page: its name over the art, and Easy SteamGrid's button.
import { el, PLAIN } from '../common.js';
import { hltbAppId } from './hltb.js';
import { isOff } from './switches.js';
import { L } from './words.js';

// the game page: the name as text over the art, with a path above it
export function gameTitle() {
  const cap = document.querySelector('.Header .TopCapsule');
  const nameEl = document.querySelector('.PlayBarGameName');
  if (!cap) return;
  let t = cap.querySelector(':scope > #dr-title');
  if (isOff('--dr-text-title')) {
    if (t) t.remove();
    document.documentElement.classList.remove('dr-title-on');
    return;
  }
  let name = nameEl ? nameEl.textContent.trim() : '';
  // offline Steam draws no bar with the name in it: ask its list of games
  if (!name) try { name = window.opener.appStore.GetAppOverviewByAppID(+hltbAppId(cap)).display_name; } catch (e) { /* not known yet */ }
  if (!name) return;
  if (t && t.dataset.name === name) return;
  if (!t) { t = el('div'); t.id = 'dr-title'; cap.append(t); }
  t.dataset.name = name;
  t.textContent = '';
  t.append(el('span', 'dr-path', L.library + ' / ' + (PLAIN ? name : name.toUpperCase())), el('h1', null, name));
  document.documentElement.classList.add('dr-title-on');
}

// Easy SteamGrid: it opens its artwork window on a double click of the game
// page header (.easygrid-header). An SGDB button in the header does the same.
export function sgdbButton() {
  const cap = document.querySelector('.Header .TopCapsule.easygrid-header');
  if (!cap || cap.querySelector(':scope > #dr-sgdb')) return;
  const b = el('button', null, 'SGDB');
  b.id = 'dr-sgdb';
  b.type = 'button';
  b.title = 'Easy SteamGrid';
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    cap.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
  });
  b.addEventListener('dblclick', (e) => e.stopPropagation());
  cap.append(b);
}
