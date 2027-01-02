// Drifter - game properties, Privacy: hidden, private, and which DLC is.
import { el, quiet } from '../../common.js';
import { appName, shortName } from '../helpers.js';
import { T } from '../../lang/properties.js';
import { act, drawn, inside, isSwitch, propsIn, toggle, wish, wished } from './parts.js';

let opened = null; // the page whose DLC list was asked for

export function privacy({ o, id, body, again }) {
  // Steam's switches in their order: hide, then private (once it has asked the servers)
  const [hide, priv] = propsIn(body, (p) => isSwitch(p) && !('details' in p));
  if (!hide) return null;
  // Steam draws the DLC rows only when they are unfolded
  const part = inside(body, (p) => 'rgDLCAppIDs' in p && 'details' in p)[0];
  const fold = part && drawn(part, 'button')[0];
  if (fold && fold.getAttribute('aria-expanded') === 'false' && opened !== body) { opened = body; fold.click(); }
  const game = appName(o, id);
  const dlc = !part ? [] : inside(part, (p) => 'dlc' in p && 'details' in p).map((f) => {
    const box = propsIn(f, (p) => 'checked' in p && typeof p.onChange === 'function')[0];
    const x = f.memoizedProps.dlc;
    return box && { id: x.unAppID, full: x.strName, name: shortName(x.strName, game), on: wished('pdlc' + x.unAppID, !!box.checked), off: !!box.disabled, set: box.onChange };
  }).filter(Boolean);
  const hidden = wished('hide' + id, !!hide.checked), secret = priv && wished('priv' + id, !!priv.checked);
  return {
    key: [hidden, !!priv, secret, priv && priv.disabled, dlc.map((x) => [x.id, x.on, x.off])],
    draw: () => [
      el('div', 'cols' + (dlc.length ? '' : ' one'),
        el('div', 'list',
          priv && toggle('priv', secret, T.priv, priv.disabled ? T.privOffline : dlc.length ? T.privText + ' ' + T.privDlc : T.privText, () => {
            wish('priv' + id, !secret);
            for (const x of dlc) wish('pdlc' + x.id, !secret); // Steam does the same to them
            quiet('private', () => priv.onChange(!secret)); again();
          }, priv.disabled),
          toggle('hide', hidden, T.hide, T.hideText, () => { wish('hide' + id, !hidden); quiet('hide', () => hide.onChange(!hidden)); again(); }),
          el('div', 'opt still', el('i', 'tag'), el('span', 'tx', el('b', null, T.ovl), el('small', null, T.ovlText)),
            act('ovl', 'box', T.ovlDelete, () => {
              // Steam asks before it deletes
              const f = inside(body, (p) => 'label' in p && !('checked' in p) && typeof p.onClick === 'function').pop(), b = f && drawn(f, 'button')[0];
              if (b) b.click();
            }))),
        dlc.length > 0 && el('aside', null, el('div', 'hd', el('span', null, T.privList), el('span', null, el('b', null, String(dlc.filter((x) => x.on).length)), ' ' + T.of(dlc.length))),
          el('div', 'list', ...dlc.map((x) => {
            const b = act('d' + x.id, 'mini' + (x.on ? ' yes' : ''), null, () => { wish('pdlc' + x.id, !x.on); quiet('dlc', () => x.set(!x.on)); again(); });
            b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(x.on)); b.disabled = x.off; b.title = x.full;
            b.append(el('i', 'sw'), el('span', null, x.name));
            return b;
          }))))
    ]
  };
}
