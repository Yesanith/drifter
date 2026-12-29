// Drifter - the game list: the playtime of each game at the end of its row (HRS).
import { fiberOf, fmtHours, quiet } from '../common.js';
import { byId, hoursIndex } from './games.js';

// The game a row of the list stands for. Its text is not enough: Steam adds the beta
// branch («Arma 3 [profiling]») or the state of an update to the name.
function rowApp(row) {
  const fiber = fiberOf(row), text = row.textContent.trim();
  let best = null;
  // rows are reused and React keeps two versions of each, one of them out of date:
  // the right one is the one whose name the row shows
  for (let f of fiber ? [fiber, fiber.alternate] : []) {
    for (let n = 0; f && n < 12; n++, f = f.return) {
      const id = f.memoizedProps && f.memoizedProps.appid;
      if (!id) continue;
      const app = byId.get(String(id)), name = app && app.display_name.trim();
      if (name && text.startsWith(name) && (!best || name.length > best.display_name.trim().length)) best = app;
      break;
    }
  }
  return best;
}
export const tagRows = () => quiet('rows', () => {
  const idx = hoursIndex();
  if (!idx) return;
  for (const row of document.querySelectorAll('.GameListEntryContainer')) {
    const app = rowApp(row) || idx.get(row.textContent.trim());
    const v = fmtHours(app && app.minutes_playtime_forever);
    if (row.dataset.drHrs !== v) row.dataset.drHrs = v;
  }
});
