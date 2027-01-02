// Drifter - game properties, Updates: every choice in view.
import { el, locale, wish, wished } from '../../common.js';
import { day } from '../helpers.js';
import { T } from '../../lang/properties.js';
import { kv, radio, setting } from './parts.js';

export function updates({ o, id, d, again }) {
  const A = o.SteamClient.Apps, off = !!d.bIsThirdPartyUpdater;
  const all = setting(o, 'default_app_update_behavior'), during = setting(o, 'download_while_app_running');
  const auto = wished('auto' + id, d.eAutoUpdateValue), back = wished('back' + id, d.eBackgroundDownloads);
  const column = (title, name, now, list, set) => {
    const c = el('div', 'list', el('div', 'hd', title), ...list.map(([v, a, b]) => radio(name + v, v === now, a, b, () => {
      if (v === now) return;
      wish(name + id, v); set(v); again();
    }, off)));
    c.setAttribute('role', 'radiogroup'); c.setAttribute('aria-label', title);
    return c;
  };
  return {
    key: [auto, back, all, during, off, d.bHasAnyLocalContent, d.nBuildID, d.rtLastUpdated],
    draw: () => [
      off && el('p', 'warn', T.third),
      el('div', 'cols half' + (d.bHasAnyLocalContent ? '' : ' one'),
        d.bHasAnyLocalContent && column(T.autoTitle, 'auto', auto, [
          [0, T.useGlobal, T.autoNow[all] || ''], [3, T.autoSteam, T.autoSteamText], [1, T.autoLaunch, T.autoLaunchText], [2, T.autoFirst, T.autoFirstText]
        ], (v) => A.SetAppAutoUpdateBehavior(id, v)),
        column(T.backTitle, 'back', back, [
          [0, T.useGlobal, during ? T.backNowOn : T.backNowOff], [1, T.backAlways, T.backAlwaysText], [2, T.backNever, T.backNeverText]
        ], (v) => A.SetAppBackgroundDownloadsBehavior(id, v))),
      el('div', 'bar end', !off && d.rtLastUpdated > 0 && kv(T.updated, day(d.rtLastUpdated) + ', ' + new Date(d.rtLastUpdated * 1000).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })),
        d.nBuildID > 0 && kv(T.build, String(d.nBuildID)), kv(T.appId, String(id)))
    ]
  };
}
