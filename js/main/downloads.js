// Drifter - the downloads page.
import { calm, LANG, shared, el } from '../common.js';
import { hoursIndex, byId } from './games.js';
import { downloadNow } from './top-bar.js';
import { L } from './words.js';

// downloads: the board's title row (with free disk space) and the current
// download's name, status and progress beside its cover
let diskText = '';
let diskAt = 0;
let diskApp = 0;
function refreshDisk(o) {
  let app = 0; // the running download's drive counts, else Steam's default one
  try { app = downloadNow(o).update_appid || 0; } catch (e) { /* no downloads yet */ }
  if (app === diskApp && Date.now() - diskAt < 60000) return;
  diskAt = Date.now(); diskApp = app;
  try {
    Promise.resolve(o.SteamClient.InstallFolder.GetInstallFolders()).then((folders) => {
      const f = (app && (folders || []).find((x) => (x.vecApps || []).some((a) => a.nAppID === app))) || (folders || []).find((x) => x.bIsDefaultFolder) || (folders || [])[0];
      if (!f) return;
      const gb = (n) => (Number(n) / 1073741824);
      const free = gb(f.nFreeSpace), cap = gb(f.nCapacity);
      const fmt = (v) => (v >= 1000 ? (v / 1024).toFixed(1) + ' TB' : v.toFixed(0) + ' GB');
      const drive = (f.strDriveName || f.strFolderPath || '').slice(0, 3);
      if (isFinite(free) && isFinite(cap) && cap > 0) diskText = (drive ? drive + ' · ' : '') + fmt(free) + ' / ' + fmt(cap) + calm(LANG === 'turkish' ? ' BOŞ' : ' FREE');
    }).catch(() => {});
  } catch (e) { /* no InstallFolder in this client */ }
}
export function downloadsLayout() {
  const page = document.querySelector('.DownloadsPage');
  if (!page) return;
  const o = shared();
  if (o) refreshDisk(o);
  let t = page.querySelector(':scope > #dr-dl-title');
  if (!t) {
    t = el('div'); t.id = 'dr-dl-title';
    t.append(el('h1', null, L.downloads), el('span', 'dr-disk', ''));
    page.insertBefore(t, page.firstChild);
  }
  const disk = t.querySelector('.dr-disk');
  if (disk.textContent !== diskText) disk.textContent = diskText;

  const active = page.querySelector('.DownloadSectionActiveItem');
  const graph = active && active.querySelector(':scope > .GraphAndStats');
  if (!graph) return;
  const wrap = active.closest('.SectionItemWrapper');
  let id = '';
  if (wrap) for (const a of wrap.attributes) if (/^\d{2,}$/.test(a.value)) { id = a.value; break; }
  hoursIndex();
  const app = id && byId ? byId.get(id) : null;
  // Steam's status block: its texts in order ("Downloading data", "4.2 GB / 6.9 GB", …);
  // the class names inside it change between running and paused, the text does not
  const st = active.querySelector('.SectionItemStatus');
  const parts = [];
  if (st) {
    const walk = document.createTreeWalker(st, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const v = n.nodeValue.replace(/\s+/g, ' ').trim();
      if (v) parts.push(v);
    }
  }
  const [status = '', detail = ''] = parts;
  let info = graph.querySelector(':scope > #dr-dl-info');
  if (!info) {
    info = el('div'); info.id = 'dr-dl-info';
    info.append(el('span', 'dr-dl-status'), el('span', 'dr-dl-name'), el('span', 'dr-dl-detail'));
    graph.append(info);
  }
  const set = (cls, v) => { const n = info.querySelector(cls); if (n.textContent !== v) n.textContent = v; };
  set('.dr-dl-status', status);
  set('.dr-dl-name', app ? app.display_name : '');
  set('.dr-dl-detail', detail);
}
