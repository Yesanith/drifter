// Drifter - game properties: a header sheet with tabs across the top.
import { shared, quiet, locale, el } from '../common.js';
import { appOf, bytes, hrs, root, setImg, wideArt, appName } from './helpers.js';
import { S } from '../lang/windows.js';

export function props() {
  const dlg = document.querySelector('.PagedSettingsDialog.AppProperties') || document.querySelector('html.MillenniumWindow_GameProperties .PagedSettingsDialog');
  // in Big Picture this is a page of the main window: the layout goes when the page does
  if (!dlg && root.classList.contains('dr-props-on')) {
    root.classList.remove('dr-props-on');
    for (const n of document.querySelectorAll('#dr-s-props, #dr-s-dlc, #dr-s-tab')) n.remove();
  }
  const tab = dlg && dlg.querySelector('[role=tab][id*="/app/"]');
  const id = tab && (tab.id.match(/\/app\/(\d+)\/properties/) || [])[1];
  const o = shared();
  if (!id || !o) return;
  const app = appOf(o, id), d = quiet('details', () => o.appDetailsStore.GetAppDetails(Number(id))) || {};
  const disk = Number(d.lDiskUsageBytes || (app && app.size_on_disk) || 0);
  const facts = [
    [S.onDisk, disk ? bytes(disk) : S.notInst],
    disk && d.strInstallFolder ? [S.drive, d.strInstallFolder.slice(0, 2)] : null,
    d.strSelectedBeta ? [S.version, d.strSelectedBeta === 'public' ? S.pub : d.strSelectedBeta] : null,
    app && app.rt_last_time_played ? [S.played, new Date(app.rt_last_time_played * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'short' })] : null,
    app ? [S.hours, hrs(app.minutes_playtime_forever) + S.h] : null
  ].filter(Boolean);
  const key = id + JSON.stringify(facts);
  let box = dlg.querySelector(':scope > #dr-s-props');
  if (box && box.dataset.key === key) return;
  if (!box) { box = el('div'); box.id = 'dr-s-props'; dlg.prepend(box); root.classList.add('dr-props-on'); }
  box.dataset.key = key;
  box.replaceChildren(
    setImg(el('img', 'art'), wideArt(o, id)),
    el('div', 'foot', el('h1', null, appName(o, id) || document.title), el('div', 'facts', ...facts.map(([k, v]) => el('span', null, el('i', null, k), el('b', null, v)))))
  );
  if (window.innerWidth < 980 && !window.__drPropSized) {
    window.__drPropSized = true;
    quiet('size', () => window.SteamClient.Window.ResizeTo(1000, 680, true));
  }
}
