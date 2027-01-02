// Drifter - the game page: whose copy a Steam Family game is, as a cell of the play bar.
import { el } from '../common.js';
import { L } from '../lang/main.js';

// Steam Families: whose copy this is. Steam writes it as a line under the play bar;
// here it is a cell with the numbers. The line is recognised by Steam's own texts,
// so it works in every language and any other message stays where it is.
let famTexts = null;
function familyTexts() {
  if (famTexts) return famTexts;
  const loc = window.opener.LocalizationManager;
  const kinds = [
    ['FamilyGroup_GameBorrowerLocked', (n) => [L.famUsed, n]],
    ['FamilyGroup_GameAvailable_Plural', (n) => [L.famFrom, L.famCopies(n)]],
    ['FamilyGroup_GameAvailable', () => [L.famFrom, L.fam]],
    ['AppDetails_SharedPreferred_Owned', () => [L.famFrom, L.famMine]],
    ['AppDetails_SharedPreferred', (n) => [L.famBy, n]]
  ];
  const found = [];
  for (const [token, say] of kinds) {
    const text = loc.m_mapTokens.get(token) || loc.m_mapFallbackTokens.get(token);
    if (text) found.push([new RegExp('^' + text.trim().split('%1$s').map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$'), say]);
  }
  return found.length ? (famTexts = found) : found;
}
export function familyCell() {
  const main = document.querySelector('.AppDetailsMain'); // searched in, not the whole window
  if (!main) return;
  const row = [...main.querySelectorAll('.GameStatsSection')].find((e) => !e.closest('.AppDetailsMain > .PlayBar.Container'));
  if (!row) return;
  let say = null, line = null;
  for (const r of main.querySelectorAll('.PlayBar .Row')) {
    if (r.querySelector('.GameStatsSection')) continue;
    const text = [...r.childNodes].filter((n) => !(n.matches && n.matches('[role=button]'))).map((n) => n.textContent).join('').trim();
    let hit = null;
    for (const [re, words] of familyTexts()) { const m = text.match(re); if (m) { hit = words(m[1]); break; } }
    if (hit) { r.dataset.drFamily = ''; say = hit; line = r; } else delete r.dataset.drFamily;
  }
  let cell = row.querySelector(':scope > .dr-family');
  if (!say) { if (cell) cell.remove(); return; }
  // more than one copy to choose from: the cell presses Steam's own "change" link
  const change = line.querySelector('[role=button]');
  const key = say.join('|') + (change ? '|' + change.textContent : '');
  if (!cell) cell = el('div', 'dr-family');
  if (cell.dataset.key !== key) {
    cell.dataset.key = key;
    cell.textContent = '';
    cell.append(el('span', 'k', say[0]), el('span', 'v', say[1]));
    cell.title = line.textContent.trim();
    if (change) { cell.title = change.textContent.trim(); cell.tabIndex = 0; cell.setAttribute('role', 'button'); }
    else { cell.removeAttribute('tabindex'); cell.removeAttribute('role'); }
    const press = () => { const b = document.querySelector('.MainPanel .PlayBar [data-dr-family] [role=button]'); if (b) b.click(); };
    cell.onclick = change ? press : null;
    cell.onkeydown = change ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } } : null;
  }
  if (row.lastElementChild !== cell) row.append(cell);
}
