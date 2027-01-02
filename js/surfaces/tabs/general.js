// Drifter - game properties, General: launch options, switches, cloud saves.
import { el, quiet } from '../../common.js';
import { openUrl } from '../helpers.js';
import { T } from '../../lang/properties.js';
import { act, big, field, isMenu, meter, propsIn, radio, setting, toggle, wish, wished } from './parts.js';

const view = { open: '' }; // the row whose choices are shown

// "5.82 MB", "5,82 MB" or "1,024.5 MB" as a number: the last sign is the decimal one, unless
// three digits follow a single sign of its kind and no other is there ("1,024 KB")
const num = (t) => {
  const at = Math.max(t.lastIndexOf('.'), t.lastIndexOf(',')), all = t.replace(/[.,]/g, '');
  const signs = t.length - all.length, tail = t.length - at - 1;
  if (at < 0 || (tail === 3 && new Set(t.replace(/\d/g, '')).size === 1 && !/^0/.test(t))) return Number(all);
  return signs ? Number(t.slice(0, at).replace(/[.,]/g, '') + '.' + t.slice(at + 1)) : Number(all);
};
const size = (t) => {
  const m = String(t || '').match(/([\d.,]+)\s*([KMGT]?)i?B/i);
  return m ? num(m[1]) * 1024 ** ' KMGT'.indexOf((m[2] || ' ').toUpperCase()) : 0;
};

export function general(ctx) {
  const { o, id, d, body, again } = ctx, A = o.SteamClient.Apps;
  const overlayAll = setting(o, 'enable_overlay') !== false, cloudAll = setting(o, 'cloud_enabled') !== false;
  const overlay = overlayAll && wished('overlay' + id, !!d.bOverlayEnabled);
  const cloud = cloudAll && wished('cloud' + id, !!d.bCloudEnabledForApp);
  // Steam's own menus: the language, which version to start, and whatever else it offers
  const menus = propsIn(body, isMenu).map((p, i) => {
    const lang = p.rgOptions.some((x) => typeof x.data === 'string' && x.data === (d.selectedLanguage || {}).strShortName);
    const key = 'menu' + id + '-' + i;
    return { key, title: lang ? T.language : typeof p.label === 'string' ? p.label : T.startWith, now: wished(key, p.selectedOption), list: p.rgOptions.map((x) => [x.data, String(x.label)]), pick: p.onChange };
  });
  // a shared copy: Steam's sentence about the lender, and its link to choose another
  const last = body.lastElementChild, link = last && last.querySelector('[role=link]');
  const note = last && !last.id ? last.textContent.replace(link ? link.textContent : '', '').trim() : '';
  const saved = d.strCloudBytesUsed, free = d.strCloudBytesAvailable;

  return {
    key: [overlay, cloud, overlayAll, cloudAll, d.bCloudAvailable, saved, free, note, !!link, view.open, menus.map((m) => [m.title, m.now, m.list.length])],
    draw() {
      const line = field(ctx, 'launch', T.launch, d.strLaunchOptions || '', { input: (v) => quiet('launch', () => A.SetAppLaunchOptions(id, v)) });
      line.placeholder = T.launchHint;
      const rows = menus.flatMap((m) => {
        const open = view.open === m.key, now = m.list.find((x) => x[0] === m.now);
        const b = act(m.key, 'opt', null, () => { view.open = open ? '' : m.key; again(); });
        b.setAttribute('aria-expanded', String(open));
        b.append(el('i', 'tag', '›'), el('span', 'tx', el('b', null, m.title), el('small', null, now ? now[1] : '')), el('span', 'go', open ? T.close : T.change));
        return [b, open && el('div', 'choices', ...m.list.map(([v, name]) => radio(m.key + v, v === m.now, name, '', () => {
          wish(m.key, v); view.open = '';
          quiet('menu', () => m.pick({ data: v, label: name }));
          again();
        })))];
      });
      const total = size(saved) + size(free);
      const side = el('aside', 'pad', el('span', 'cap', T.cloudSaves));
      if (!d.bCloudAvailable) side.append(el('p', null, T.cloudNone));
      else if (!cloudAll) side.append(el('p', null, T.cloudOffAll), act('cloudset', 'link', T.settings, () => openUrl(o, 'steam://open/settings/cloud')));
      else side.append(big(saved || '0 B'), meter([total ? Math.max(size(saved) / total, 0.012) : 0, 'a']), el('div', 'kv', el('span', null, T.free, el('b', null, free || ''))));
      if (note) side.append(el('div', 'foot', el('p', null, note), link && act('lender', 'link', T.lender, () => { const l = body.lastElementChild.querySelector('[role=link]'); if (l) l.click(); })));
      return [
        el('label', 'bar tall', el('span', 'gt', '>'), line, el('span', 'cap', T.launch)),
        el('div', 'cols', el('div', 'list',
          toggle('overlay', overlay, T.overlay, overlayAll ? T.overlayText : T.overlayOffAll, () => { wish('overlay' + id, !overlay); A.ToggleEnableSteamOverlayForApp(id); again(); }, !overlayAll),
          d.bCloudAvailable && toggle('cloud', cloud, 'Steam Cloud', cloudAll ? T.cloudText : T.cloudOffAll, () => { wish('cloud' + id, !cloud); A.ToggleAppSteamCloudEnabled(id); again(); }, !cloudAll),
          ...rows), side)
      ];
    },
    after() { const i = ctx.kept.launch; if (i && document.activeElement !== i && i.value !== (d.strLaunchOptions || '')) i.value = d.strLaunchOptions || ''; }
  };
}
