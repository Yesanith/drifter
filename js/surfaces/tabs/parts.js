// Drifter - what the pages of a game's properties share. Steam's own controls stay
// mounted behind each page, hidden: they hold the state and do the work.
import { btn, el, fiberOf, quiet } from '../../common.js';

// React keeps two copies of every element, one of them old: walk down from the
// root to the one on screen
function current(f) {
  const path = [];
  let top = f;
  for (; top.return; top = top.return) path.push(top);
  let at = top.stateNode && top.stateNode.current;
  for (const n of path.reverse()) {
    let k = at && at.child;
    while (k && k !== n && k !== n.alternate) k = k.sibling;
    if (!k) return f;
    at = k;
  }
  return at;
}
// the outermost React elements under a node whose props pass a test
export function inside(node, test) {
  const out = [], start = node && (node.nodeType ? fiberOf(node) && current(fiberOf(node)) : node);
  const walk = (f) => {
    for (; f; f = f.sibling) {
      const p = f.memoizedProps;
      if (p && typeof p === 'object' && typeof f.type !== 'string' && test(p)) out.push(f); else walk(f.child);
    }
  };
  if (start) walk(start.child);
  return out;
}
export const propsIn = (node, test) => inside(node, test).map((f) => f.memoizedProps);
// the page elements of one kind that a React element has drawn
export function drawn(f, tag) {
  const out = [];
  const walk = (x) => { for (; x; x = x.sibling) { if (x.type === tag && x.stateNode) out.push(x.stateNode); walk(x.child); } };
  walk(f.child);
  return out;
}
export const isSwitch = (p) => 'checked' in p && 'label' in p && typeof p.onChange === 'function';
export const isMenu = (p) => Array.isArray(p.rgOptions) && typeof p.onChange === 'function';

// changed here and not yet in Steam's own data: shown at once, for six seconds at most
const wishes = new Map();
export const wish = (key, value) => wishes.set(key, [value, Date.now() + 6000]);
export function wished(key, real) {
  const w = wishes.get(key);
  if (!w) return real;
  if (w[0] === real || Date.now() > w[1]) { wishes.delete(key); return real; }
  return w[0];
}
export const setting = (o, name) => quiet('setting', () => o.settingsStore.m_ClientSettings[name]);

// a button that comes back with the focus after its page is drawn again
export const act = (name, cls, text, fn) => { const b = btn(cls, text, fn); b.dataset.f = name; return b; };
export const kv = (k, v) => el('span', null, k, el('b', null, v));
export function toggle(name, on, title, text, fn, off) {
  const b = act(name, 'opt' + (on ? ' yes' : ''), null, fn);
  b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!!on));
  b.disabled = !!off;
  b.append(el('i', 'sw'), el('span', 'tx', el('b', null, title), text && el('small', null, text)));
  return b;
}
export function radio(name, on, title, text, fn, off) {
  const b = act(name, 'opt' + (on ? ' yes on' : ''), null, fn);
  b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(!!on));
  b.disabled = !!off;
  b.append(el('i', 'rad'), el('span', 'tx', el('b', null, title), text && el('small', null, text)));
  return b;
}
export function meter(...parts) { // [share of the whole, its class]
  return el('div', 'meter', ...parts.map(([share, cls]) => { const i = el('i', cls); i.style.width = Math.min(Math.max(share, 0), 1) * 100 + '%'; return i; }));
}
export const big = (text) => { const [n, ...unit] = String(text).trim().split(/\s+/); return el('div', 'num', n, el('i', null, unit.join(' '))); };
// a text field that stays the same element while its page is drawn again
export function field(ctx, name, label, value, on) {
  let i = ctx.kept[name];
  if (!i) {
    i = ctx.kept[name] = el('input');
    i.spellcheck = false;
    i.value = value;
    for (const k of Object.keys(on)) i.addEventListener(k, () => i.on[k](i.value));
  }
  i.on = on;
  i.setAttribute('aria-label', label);
  if (document.activeElement !== i && !on.input) i.value = value;
  return i;
}
