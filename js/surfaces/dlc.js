// Drifter - the DLC page of a game's properties: the list, and the one picked beside it.
import { shared, quiet, el, btn, locale, CDN } from '../common.js';
import { appName, bytes, byText, capsuleArt, day, fold, openUrl, setImg, shortName, storeItem, walkable } from './helpers.js';
import { S } from '../lang/windows.js';

const page = { id: 0, sel: 0, q: '', sort: 'added', arm: '', timer: 0 };
const asked = new Map(); // what the store says about a DLC, by its id
const wish = new Map(); // switched here, not yet in Steam's own data: id -> [on, until]
const SORTS = {
  added: (a, b) => b.at - a.at || byText(a.name, b.name),
  name: (a, b) => byText(a.name, b.name),
  size: (a, b) => b.size - a.size || byText(a.name, b.name)
};

function describe(o, id) {
  if (asked.has(id)) return asked.get(id);
  asked.set(id, '');
  Promise.resolve(quiet('ask', () => o.StoreItemCache.QueueAppRequest(id, { include_assets: true, include_basic_info: true }))).then(() => {
    asked.set(id, quiet('text', () => storeItem(o, id).GetShortDescription()) || '');
    if (page.sel === id) again();
  }).catch(() => { /* no store: the page does without */ });
  return '';
}
const again = () => quiet('dlc', dlc);

export function dlc() {
  const pane = document.querySelector('[role=tabpanel][id$="/properties/dlc_Content"]');
  const body = pane && pane.querySelector('.DialogBody');
  const id = pane && Number((pane.id.match(/\/app\/(\d+)\//) || [])[1]);
  const old = document.getElementById('dr-s-dlc');
  if (old && old.parentElement !== body) old.remove();
  const o = shared();
  if (!body || !id || !o) return;
  const d = quiet('details', () => o.appDetailsStore.GetAppDetails(id));
  if (!d || !Array.isArray(d.vecDLC) || !d.vecDLC.length || !body.querySelector('[role=table]')) return;
  if (page.id !== id) { Object.assign(page, { id, sel: 0, q: '', arm: '' }); wish.clear(); }

  const game = appName(o, id), now = Date.now();
  const all = d.vecDLC.map((x) => {
    const w = wish.get(x.unAppID);
    if (w && (w[0] === x.bEnabled || now > w[1])) wish.delete(x.unAppID);
    return { id: x.unAppID, full: x.strName, name: shortName(x.strName, game), on: wish.has(x.unAppID) ? w[0] : x.bEnabled, size: Number(x.lDiskUsageBytes) || 0, state: x.strState, at: x.rtPurchaseDate || 0, store: x.bAvailableOnStore !== false, pic: x.strHeaderFilename, stamp: x.rtStoreAssetModifyTime };
  }).sort(SORTS[page.sort]);
  const q = fold(page.q.trim()), list = q ? all.filter((x) => fold(x.full).includes(q)) : all;
  const cur = list.find((x) => x.id === page.sel) || list[0];
  page.sel = cur ? cur.id : 0;
  const text = cur ? describe(o, cur.id) : '';
  const rowsKey = page.sort + '|' + list.map((x) => [x.id, x.on, x.size, x.name]).join('|');
  const key = [id, rowsKey, page.sel, all.filter((x) => x.on).length, all.length, page.arm, text, cur && cur.state].join('|');
  let box = body.querySelector(':scope > #dr-s-dlc');
  if (box && box.dataset.key === key) return;

  const flip = (xs, on) => {
    for (const x of xs) {
      wish.set(x.id, [on, Date.now() + 6000]);
      quiet('switch', () => o.SteamClient.Apps.SetDLCEnabled(id, x.id, on));
    }
    again();
  };
  if (!box) {
    box = el('div'); box.id = 'dr-s-dlc';
    const find = el('input');
    find.placeholder = S.dlcFind;
    find.setAttribute('aria-label', S.dlcFind.replace('_', ''));
    find.spellcheck = false;
    find.value = page.q;
    find.addEventListener('input', () => { page.q = find.value; page.arm = ''; again(); });
    const list = el('div', 'list');
    walkable(list);
    box.append(el('div', 'bar', el('span', 'count'), el('label', null, el('span', 'gt', '>'), find), el('div', 'set')), el('div', 'cols', list, el('aside')));
    body.prepend(box); // Steam's own search and table stay behind it, hidden
  }
  box.dataset.key = key;

  box.querySelector('.count').replaceChildren(el('b', null, String(all.filter((x) => x.on).length)), ' ' + S.dlcOf(all.length).toLocaleLowerCase(locale));
  // every one that is listed; it can start a large download or remove files, so it asks once
  const every = (on) => {
    const xs = list.filter((x) => x.on !== on), arm = on ? 'on' : 'off', sure = page.arm === arm && xs.length > 0;
    const b = btn(sure ? 'sure' : '', sure ? S.dlcSure(on, xs.length) : on ? S.dlcAllOn : S.dlcAllOff, () => {
      clearTimeout(page.timer);
      page.arm = sure ? '' : arm;
      if (sure) { flip(xs, on); return; }
      page.timer = setTimeout(() => { page.arm = ''; again(); }, 5000);
      again();
    });
    b.disabled = !xs.length;
    return b;
  };
  const sorts = Object.keys(SORTS);
  box.querySelector('.set').replaceChildren(
    btn('', S.dlcSort[page.sort], () => { page.sort = sorts[(sorts.indexOf(page.sort) + 1) % sorts.length]; box.querySelector('.list').scrollTop = 0; again(); }),
    every(true), every(false),
    btn('', S.dlcStore, () => openUrl(o, 'steam://openurl/https://store.steampowered.com/dlc/' + id)));

  const wrap = box.querySelector('.list');
  if (wrap.dataset.key !== rowsKey) {
    const had = document.activeElement, row = had && wrap.contains(had) && had.closest('.row'), y = wrap.scrollTop;
    wrap.dataset.key = rowsKey;
    wrap.replaceChildren(...list.map((x) => {
      const s = btn('sw', null, () => flip([x], !x.on)), n = btn('nm', x.name, () => { page.sel = x.id; again(); });
      s.setAttribute('role', 'switch'); s.setAttribute('aria-checked', String(x.on)); s.setAttribute('aria-label', x.name);
      n.title = x.full;
      const r = el('div', 'row' + (x.on ? '' : ' off'), s, n, el('span', 'size', x.size ? bytes(x.size) : ''));
      r.dataset.id = x.id;
      return r;
    }));
    if (!list.length) wrap.append(el('p', null, S.dlcNone));
    wrap.scrollTop = y;
    const back = row && wrap.querySelector('.row[data-id="' + row.dataset.id + '"] .' + (had.classList.contains('sw') ? 'sw' : 'nm'));
    if (back) back.focus({ preventScroll: true });
  }
  for (const r of wrap.querySelectorAll('.row.on')) if (r.dataset.id !== String(page.sel)) r.classList.remove('on');
  const mark = wrap.querySelector('.row[data-id="' + page.sel + '"]');
  if (mark) mark.classList.add('on');

  const side = box.querySelector('aside');
  if (!cur) { side.replaceChildren(); side.dataset.id = ''; return; }
  // the picture stays while the same one is shown: a new one would blink
  let art = side.dataset.id === String(cur.id) && side.querySelector('img');
  if (!art) art = setImg(el('img'), [cur.pic && CDN(cur.id) + '/' + cur.pic + '?t=' + (cur.stamp || 0), ...capsuleArt(o, cur.id)]);
  side.dataset.id = cur.id;
  const kv = (k, v) => el('span', null, k, el('b', null, v));
  const sw = btn('big' + (cur.on ? ' fill' : ''), null, () => flip([cur], !cur.on));
  sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', String(cur.on)); sw.setAttribute('aria-label', cur.name);
  sw.append(el('i', 'sw'), cur.on ? S.dlcOn : S.dlcOff);
  const focused = document.activeElement && document.activeElement.matches('#dr-s-dlc .big');
  side.replaceChildren(art,
    el('div', 'in', el('h2', null, cur.name), text && el('p', null, text),
      el('div', 'kv', cur.at > 0 && kv(S.dlcAdded, day(cur.at)), cur.size > 0 && kv(S.size, bytes(cur.size)), S.dlcState[cur.state] && kv(S.dlcStatus, S.dlcState[cur.state]))),
    el('div', 'acts', sw, cur.store && btn('', S.dlcPage, () => openUrl(o, 'steam://store/' + cur.id))));
  if (focused) sw.focus({ preventScroll: true });
}
