// Drifter - game properties, Controller: Steam Input for this game, and what each controller gets.
import { el, quiet, wish, wished } from '../../common.js';
import { T } from '../../lang/properties.js';
import { act, inside, isMenu, propsIn, toggle } from './parts.js';

const BIT = { PlayStation: 1, Xbox: 2, Generic: 4, NintendoSwitch: 8 };

// Steam's own order of reasons: always on, this game's choice, your setting, the developer's
function state(p) {
  if (p.controller === 'Steam' || p.controller === 'Remote') return [true, T.whyAlways];
  if (p.perGameSupport !== 1) return [p.perGameSupport === 2, T.whyGame];
  if (p.globalMask & BIT[p.controller]) return [true, T.whyYours];
  if (p.appMask & BIT[p.controller]) return [true, T.whyMaker];
  return [false, T.whyYours];
}

export function controller({ o, id, d, body, again }) {
  const A = o.SteamClient.Apps, menu = propsIn(body, isMenu)[0];
  const cells = propsIn(body, (p) => 'controller' in p && 'globalMask' in p);
  const names = inside(body, (p) => 'strType' in p && Array.isArray(p.rgConnected));
  if (!menu || !cells.length) return null;
  const now = wished('input' + id, menu.selectedOption);
  const pads = cells.map((p, i) => {
    const [on, why] = state({ ...p, perGameSupport: now });
    const host = names[i] && names[i].child; // Steam names a connected one in its tooltip
    return { name: T.pads[p.controller] || p.controller, on, why, here: !!(host && host.memoizedProps && host.memoizedProps.title) };
  });
  const desk = d.strShortcutExe ? wished('desk' + id, !!d.bEnableAllowDesktopConfiguration) : null;
  return {
    key: [now, pads, desk],
    draw() {
      const pick = el('div', 'pick', el('span', 'cap', 'Steam Input'), ...[[1, T.inDefault], [2, T.inOn], [0, T.inOff]].map(([v, name]) => {
        const b = act('in' + v, v === now ? 'fill' : '', name, () => {
          if (v === now) return;
          wish('input' + id, v); quiet('input', () => menu.onChange({ data: v })); again();
        });
        b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(v === now));
        return b;
      }));
      pick.setAttribute('role', 'radiogroup'); pick.setAttribute('aria-label', 'Steam Input');
      return [
        pick,
        el('div', 'pads', ...pads.map((p) => el('div', p.on ? '' : 'off', el('span', 'hdr', el('b', null, p.name), p.here && el('em', null, T.connected)), el('strong', null, p.on ? T.on : T.off), el('small', null, p.why)))),
        desk !== null && toggle('desk', desk, T.desktop, '', () => { wish('desk' + id, !desk); A.ToggleAllowDesktopConfiguration(id); again(); }),
        el('div', 'bar end', el('p', null, T.inputNote), el('div', 'set', act('layout', '', T.layout, () => quiet('layout', () => A.ShowControllerConfigurator(id)))))
      ];
    }
  };
}
