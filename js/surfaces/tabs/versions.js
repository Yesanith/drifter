// Drifter - game properties, Game versions & betas: a list, and the one picked beside it.
import { el, quiet, wish, wished } from '../../common.js';
import { day, walkable } from '../helpers.js';
import { T } from '../../lang/properties.js';
import { act, field, kv } from './parts.js';

const view = { id: 0, sel: '', code: '', say: '' };

export function versions(ctx) {
  const { o, id, d, again } = ctx, A = o.SteamClient.Apps;
  if (!Array.isArray(d.vecBetas)) return null;
  if (view.id !== id) Object.assign(view, { id, sel: '', code: '', say: '' });
  const used = wished('beta' + id, d.strSelectedBeta || 'public');
  // Steam lists the public version first and joins it by an empty name
  const list = d.vecBetas.map((b, i) => ({ key: b.strName, join: i === 0 || b.strName === 'public' ? '' : b.strName, name: b.strName === 'public' ? T.verPublic : b.strName, text: b.strName === 'public' ? T.verPublicText : b.strDescription, at: b.rtLastUpdated }))
    .sort((a, b) => (a.join ? 1 : 0) - (b.join ? 1 : 0) || b.at - a.at); // the newest first after it
  const cur = list.find((x) => x.key === view.sel) || list.find((x) => x.key === used) || list[0];
  const check = () => {
    const code = view.code;
    if (!code.trim()) return;
    view.say = T.verChecking; again();
    Promise.resolve(quiet('code', () => A.JoinAppContentBetaByPassword(id, code))).then((r) => {
      if (!r || !r.strName) throw new Error('code');
      if (view.id !== id) return;
      view.sel = r.strName; view.say = T.verFound; view.code = ''; if (ctx.kept.code) ctx.kept.code.value = '';
      again();
    }).catch(() => { if (view.id !== id) return; view.say = T.verWrong; again(); });
  };
  return {
    key: [used, cur && cur.key, view.say, list.map((x) => [x.key, x.text, x.at])],
    draw() {
      const code = field(ctx, 'code', T.verCode, '', { input: (v) => { view.code = v; if (view.say) { view.say = ''; again(); } }, change: () => {} });
      code.placeholder = T.verCodeHint;
      code.onkeydown = (e) => { if (e.key === 'Enter') check(); };
      const rows = el('div', 'list', ...list.map((x) => {
        const n = act('v' + x.key, 'nm', x.name, () => { view.sel = x.key; again(); });
        return el('div', 'row' + (cur === x ? ' on' : ''), n, x.key === used && el('span', 'use', T.verUsed), el('span', 'size', x.at > 0 ? day(x.at) : ''));
      }));
      walkable(rows);
      const mine = cur && cur.key === used;
      const go = cur && act('switch', mine ? '' : 'fill', mine ? T.verUsed : T.verSwitch, () => { wish('beta' + id, cur.key); A.JoinAppContentBeta(id, cur.join); again(); });
      if (go) go.disabled = mine;
      return [
        el('div', 'bar', el('span', 'count', el('b', null, String(list.length)), ' ' + T.verCount), el('label', null, el('span', 'gt', '>'), code), view.say && el('span', 'say', view.say), el('div', 'set', act('check', '', T.verCheck, check))),
        el('div', 'cols', rows, cur && el('aside', null,
          el('div', 'in', el('h2', null, cur.name), cur.text && el('p', null, cur.text), cur.at > 0 && el('div', 'kv', kv(T.updated, day(cur.at))), el('p', 'foot', T.verNote)),
          el('div', 'acts', go)))
      ];
    }
  };
}
