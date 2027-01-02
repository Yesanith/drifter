// Drifter - the page of one collection: its bar, the alphabet, the foot of a cover.
import { shared, throttle, el, fiberOf, playGame, firstLetter } from '../common.js';
import { collectionCore } from './collection-core.js';
import { hoursIndex, byId, gameOf, hoursOf } from './games.js';
import { say } from './icons.js';
import { L } from '../lang/main.js';

const coll = { page: null, sc: null, core: null, key: '', order: null, marks: null };
const LETTERS = '#ABCDEFGHIJKLMNOPQRSTUVWXYZ';
// the React part a node belongs to, or the nearest one above it that fits
function partOf(node, fits) {
  let f = fiberOf(node);
  while (f && !(f.stateNode && !f.stateNode.nodeType && fits(f.stateNode))) f = f.return;
  return f && f.stateNode;
}
// the game a cover was made for lies a few layers inside it
function appIn(cover) {
  for (let n = 0; cover && cover.props && n < 6; n++, cover = cover.props.children) if (cover.props.app) return cover.props.app;
  return null;
}
function letterOf(app) {
  const c = firstLetter(app);
  return /[A-Z]/.test(c) ? c : c && c < 'A' ? '#' : '';
}
export function collectionPage() {
  const o = shared();
  if (coll.sc && !coll.sc.isConnected) { coll.sc = coll.page = null; }
  if (!coll.sc) {
    let where = '';
    try { where = o.MainWindowBrowserManager.m_lastLocation.pathname; } catch (e) { /* another kind of client */ }
    if (!where.startsWith('/library/collection/')) return;
    let view = null;
    for (const n of document.querySelectorAll('.CSSGrid_Measure, .DialogDropDown')) if ((view = partOf(n, (s) => s.props && s.props.collectionId && s.state && 'elContainerRef' in s.state))) break;
    const sc = view && view.state.elContainerRef;
    if (!sc) return;
    const core = coll.core = o.__drColl || (o.__drColl = o.Function('return (' + collectionCore + ')()')());
    const page = partOf(sc, (s) => s.CheckScrollPosition && s.props.strRememberScrollKey);
    if (!page) return;
    core.wearPage(Object.getPrototypeOf(page));
    // Big Picture has no bar to undo a filter with
    if (!coll.leave) { coll.leave = true; addEventListener('pagehide', () => { core.want = 'all'; }); }
    page.forceUpdate(); // the first page of a session was drawn before this ran
    coll.sc = sc; coll.page = page;
    sc.dataset.drColl = 'page';
    sc.addEventListener('scroll', () => { if (!coll.tick) coll.tick = requestAnimationFrame(() => { coll.tick = 0; markLetter(); }); }, { passive: true });
    sc.addEventListener('mouseover', coverFoot);
    new ResizeObserver(throttle(() => { if (coll.sc === sc) { core.refit(); collectionPage(); } }, 60)).observe(sc);
  }
  const { sc, core } = coll;
  for (const m of sc.querySelectorAll('.CSSGrid_Measure')) {
    const grid = m.nextElementSibling && partOf(m.nextElementSibling, (s) => s.ComputeLayout && s.m_elGrid);
    if (grid) { core.wearGrid(Object.getPrototypeOf(grid)); core.dress(grid); }
  }
  collectionBar();
  letters();
}
function collectionBar() {
  const { sc, core } = coll, inner = sc.firstElementChild, head = inner && inner.firstElementChild;
  if (!head) return; // not drawn yet
  const drop = [...sc.querySelectorAll('.DialogDropDown')].find((d) => !head.contains(d));
  if (!drop) return;
  // the sorting row is a child of the list below the head
  let sort = drop, list = inner.lastElementChild;
  while (sort.parentElement !== list) { sort = sort.parentElement; if (!sort || sort === inner) return; }
  head.dataset.drColl = 'head';
  inner.dataset.drColl = 'inner';
  sort.dataset.drColl = 'sort';
  // in it: the words before the menu, and at the end a note, unless that is a button
  for (const c of sort.children) {
    const note = c === sort.lastElementChild && !c.matches('.easygrid-button') && !c.querySelector('button');
    if (note) c.dataset.drSort = 'note'; else delete c.dataset.drSort;
    const word = c.firstElementChild;
    if (word && !word.matches('.DialogDropDown') && [...c.children].some((x) => x.matches('.DialogDropDown'))) word.dataset.drSort = 'label';
  }
  for (const c of head.children) {
    if (c.classList.contains('dr-filters')) continue;
    const m = c.textContent.match(/^\s*\((\d+)(?:\/(\d+))?\)\s*$/);
    if (m) { c.dataset.drColl = 'count'; const t = m[2] ? m[1] + ' / ' + m[2] : m[1]; if (c.dataset.drN !== t) c.dataset.drN = t; }
    else if (!c.childElementCount && !c.textContent) c.dataset.drColl = 'line';
    else if (c.id) c.dataset.drColl = 'name';
  }
  // what lies between the head and the sorting row (rules of a dynamic collection)
  // measured from the page, not from the head: that one moves along when scrolling
  const up = Math.round(list.getBoundingClientRect().top - inner.getBoundingClientRect().top) - inner.clientTop;
  if (up > 0 && sc.drUp !== up) { sc.drUp = up; sc.style.setProperty('--dr-coll-up', up + 'px'); }

  let bar = head.querySelector(':scope > .dr-filters');
  if (!bar) {
    bar = el('div', 'dr-filters');
    for (const k of ['all', 'installed', 'never', 'friends']) {
      const b = el('button', null, L['coll_' + k]);
      b.dataset.k = k;
      b.append(el('span'));
      b.addEventListener('click', () => { if (core.want === k) return; core.want = k; coll.sc.scrollTop = 0; coll.page.forceUpdate(); collectionPage(); });
      bar.append(b);
    }
    head.append(bar);
  }
  // «friends playing»: Steam draws the covers again only when asked
  const now = core.want === 'friends' ? [...core.playing()].sort().join() : null;
  if (now !== coll.now) { const drawn = now !== null && coll.now != null; coll.now = now; if (drawn) coll.page.forceUpdate(); }
  const n = core.counts();
  for (const b of bar.children) {
    const k = b.dataset.k, on = core.want === k;
    b.classList.toggle('on', on);
    b.hidden = !on && k !== 'all' && (!n[k] || n[k] === n.all); // a filter that would change nothing
    const t = k === 'all' ? '' : String(n[k]);
    if (b.lastChild.textContent !== t) b.lastChild.textContent = t;
  }
}

// the alphabet: shown when the covers really are in its order
function letters() {
  const { sc, core } = coll, grids = [...core.grids].filter((g) => g.m_elGrid.current && sc.contains(g.m_elGrid.current));
  let nav = sc.parentElement.querySelector(':scope > .dr-az');
  const kids = grids.length === 1 && grids[0].props.childElements;
  if (kids && kids !== coll.order) {
    coll.order = kids;
    const first = {};
    let at = 0, wrong = 0;
    coll.of = kids.map((c, i) => {
      const app = appIn(c), l = app ? letterOf(app) : '', r = LETTERS.indexOf(l);
      if (!l) return '';
      if (r < at) wrong++; else { at = r; if (!(l in first)) first[l] = i; }
      return l;
    });
    coll.marks = wrong <= kids.length * 0.02 && Object.keys(first).length > 2 ? first : null;
  }
  const show = !!(kids && coll.marks && sc.scrollHeight > sc.clientHeight * (sc.hasAttribute('data-dr-az') ? 1.2 : 1.5)); // two limits: its own width changes the height
  if (sc.hasAttribute('data-dr-az') !== show) { sc.toggleAttribute('data-dr-az', show); core.refit(); } // the covers get its room, or make room
  if (!show) { if (nav) nav.hidden = true; return; }
  coll.grid = grids[0];
  if (!nav) {
    nav = el('nav', 'dr-az');
    for (const l of LETTERS) {
      const b = el('button', null, l);
      b.addEventListener('click', () => {
        coll.jump = l;
        const p = coll.grid.props, row = Math.floor(coll.marks[l] / p.iItemsPerRow);
        const top = coll.grid.m_elGrid.current.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
        sc.scrollTop = row ? top + row * (p.childHeight + p.gridRowGap) - 60 - p.gridRowGap : 0;
      });
      nav.append(b);
    }
    sc.parentElement.append(nav);
  }
  nav.hidden = false;
  for (const b of nav.children) b.disabled = !(b.textContent in coll.marks);
  markLetter();
}
function markLetter() {
  const { sc, grid } = coll, nav = sc && sc.parentElement && sc.parentElement.querySelector(':scope > .dr-az');
  if (!nav || nav.hidden || !grid || !grid.m_elGrid.current || !coll.of) return;
  const p = grid.props, past = sc.getBoundingClientRect().top + 60 - grid.m_elGrid.current.getBoundingClientRect().top;
  // the row that lies at the top for the most part
  let i = Math.max(0, Math.round(past / (p.childHeight + p.gridRowGap))) * p.iItemsPerRow;
  while (i > 0 && !coll.of[i]) i--;
  const row = coll.of.slice(i, i + p.iItemsPerRow);
  // a letter just jumped to may begin in the middle of this row
  // or, at the very end of the page, further down than it can scroll
  const end = sc.scrollTop + sc.clientHeight > sc.scrollHeight - 2;
  const now = coll.jump && (row.includes(coll.jump) || (end && LETTERS.indexOf(coll.jump) > LETTERS.indexOf(row[0]))) ? coll.jump : row[0];
  for (const b of nav.children) b.classList.toggle('on', b.textContent === now);
}

// pointing at a cover: hours and a play button on its foot
function coverFoot(e) {
  const box = e.target.closest && e.target.closest('.LibraryItemBox');
  if (!box || !coll.sc.contains(box)) return;
  if (!coll.foot) {
    const f = coll.foot = el('div', 'dr-foot'), b = el('button');
    f.append(el('span'), b);
    for (const t of ['mousedown', 'pointerdown', 'dblclick']) b.addEventListener(t, (ev) => ev.stopPropagation());
    b.addEventListener('click', (ev) => { ev.stopPropagation(); ev.preventDefault(); if (f.app) playGame(shared(), f.app); });
  }
  // asked again each time: the game may have been installed or played since
  const f = coll.foot;
  hoursIndex();
  const app = byId && gameOf(box);
  if (!app) { f.remove(); return; }
  f.app = app;
  say(f.firstChild, app.minutes_playtime_forever ? hoursOf(app) : L.never);
  say(f.lastChild, app.installed ? L.play : L.install);
  f.lastChild.className = app.installed ? 'on' : '';
  if (f.parentElement !== box) box.append(f);
}
