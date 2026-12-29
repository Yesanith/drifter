// Drifter - the pages of a game's properties, one file each in js/surfaces/tabs/.
// The DLC page is in dlc.js. A page that does not find Steam's controls draws
// nothing, and Steam's own page stays.
import { shared, quiet, el } from '../common.js';
import { appOf } from './helpers.js';
import { artwork } from './tabs/artwork.js';
import { controller } from './tabs/controller.js';
import { files } from './tabs/files.js';
import { general } from './tabs/general.js';
import { privacy } from './tabs/privacy.js';
import { recording } from './tabs/recording.js';
import { updates } from './tabs/updates.js';
import { versions } from './tabs/versions.js';

const PAGES = { general, updates, localfiles: files, betas: versions, controller, gamerecording: recording, privacy, customization: artwork };
let kept = {}; // text fields of the page on screen
const again = () => quiet('pages', pages);

export function pages() {
  const pane = document.querySelector('[role=tabpanel][id*="/properties/"]');
  const [, id, tab] = (pane && pane.id.match(/\/app\/(\d+)\/properties\/(\w+)_Content$/)) || [];
  const body = PAGES[tab] && pane.querySelector('.DialogBody');
  const old = document.getElementById('dr-s-tab');
  if (old && old.parentElement !== body) old.remove();
  const o = shared();
  if (!body || !o) return;
  const d = quiet('details', () => o.appDetailsStore.GetAppDetails(Number(id)));
  let box = body.querySelector(':scope > #dr-s-tab');
  if (!box) kept = {};
  const page = d && quiet(tab, () => PAGES[tab]({ o, id: Number(id), d, app: appOf(o, id), body, again, kept }));
  if (!page) { if (box) box.remove(); return; }
  const key = id + tab + JSON.stringify(page.key);
  if (box && box.dataset.key === key) return;
  // noted before drawing: a text field moves over to the new page
  const had = box && box.contains(document.activeElement) ? document.activeElement : null;
  const parts = quiet(tab, () => page.draw());
  if (!parts) { if (box) box.remove(); return; }
  if (!box) { box = el('div', tab); box.id = 'dr-s-tab'; body.prepend(box); }
  // the lists stay where they were, and so does the focus
  const at = [...box.querySelectorAll('.list')].map((x) => x.scrollTop);
  box.dataset.key = key;
  box.replaceChildren(...parts.filter(Boolean));
  box.querySelectorAll('.list').forEach((x, i) => { x.scrollTop = at[i] || 0; });
  if (had) {
    const back = had.isConnected ? had : had.dataset.f && [...box.querySelectorAll('[data-f]')].find((x) => x.dataset.f === had.dataset.f);
    if (back) back.focus({ preventScroll: true });
  }
  if (page.after) page.after();
}
