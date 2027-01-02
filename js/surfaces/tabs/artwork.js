// Drifter - game properties, Customization: every picture of the game at once, and its sort name.
import { el, quiet } from '../../common.js';
import { setImg } from '../helpers.js';
import { T } from '../../lang/properties.js';
import { act, drawn, field, inside, propsIn } from './parts.js';

const KIND = { 0: 'cover', 1: 'hero', 2: 'logo', 3: 'wide', 7: 'album' };
const SIZE = { 0: '600 × 900', 1: '3840 × 1240', 2: '1280 × 720', 3: '920 × 430', 7: '' };

export function artwork(ctx) {
  const { o, id, app, body } = ctx;
  if (!app) return null;
  const find = () => inside(body, (p) => 'assetType' in p && 'overview' in p).map((f) => {
    const [change, reset] = drawn(f, 'button'), img = drawn(f, 'img')[0];
    const own = propsIn(f, (p) => typeof p.onClick === 'function')[1]; // Steam's Reset works only for a picture of your own
    return { type: f.memoizedProps.assetType, change, reset, src: img ? img.src : '', own: !!own && !own.disabled };
  });
  const list = find(), sort = app.custom_sort_as_display || '';
  const press = (type, k) => { const x = find().find((y) => y.type === type); if (x && x[k]) x[k].click(); };
  const save = (v) => { if (v.trim() !== (app.custom_sort_as_display || '')) quiet('sort', () => o.appStore.SetCustomSortAs(id, v.trim())); };
  return {
    key: [sort, list.map((x) => [x.type, x.src, x.own])],
    draw() {
      const name = field(ctx, 'sort', T.sortName, sort, { change: save });
      name.placeholder = app.display_name;
      name.onkeydown = (e) => { if (e.key === 'Enter') name.blur(); };
      return [
        el('div', 'bar', el('span', 'count', T.sortName), el('label', null, el('span', 'gt', '>'), name), el('span', 'say dim', T.sortNote)),
        el('div', 'arts' + (list.length === 1 ? ' single' : ''), ...list.map((x) => el('div', 'art ' + KIND[x.type],
          el('div', 'pic', x.src && setImg(el('img'), [x.src])),
          el('div', 'lab', el('span', null, T.art[KIND[x.type]], ' ', el('i', null, SIZE[x.type])),
            act('c' + x.type, '', T.artChange, () => press(x.type, 'change')),
            x.own && act('r' + x.type, '', T.artReset, () => press(x.type, 'reset'))))))
      ];
    }
  };
}
