// Drifter - store pages, in full. Steam's store is a React app with generated class
// names, so its blue buttons and navy panels are found by their colour and marked
// (data-dr-bg / data-dr-fg …); css/webkit.css and css/store/ paint the marks.
// This file imports nothing: Millennium must not translate class names on web pages,
// and it cannot tell that an imported file is meant for one.
// Nothing is sent anywhere and nothing is stored.

const isStore = /(^|\.)store\.steampowered\.com$/.test(location.hostname);

const throttle = (fn, ms) => {
  let t = 0;
  return () => { if (!t) t = setTimeout(() => { t = 0; fn(); }, ms); };
};

function rgb(str) {
  const m = str && str.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
  return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
}
// Steam's palette: blues and teals (buttons, links, panels) and its store green
function kind(c) {
  if (!c) return '';
  // Steam's see-through light blues (rgba(103, 193, 245, .1–.3)): secondary buttons, labels
  if (c.a >= 0.06 && c.a < 0.3 && c.b > 200 && c.b > c.r + 60) return 'tint';
  if (c.a < 0.3) return c.a >= 0.06 && blueish(c) ? 'panel' : '';
  // pale blue buttons (#c1e4f9 …)
  if (c.b > 200 && c.b > c.r + 30 && c.r > 120) return 'tint';
  const max = Math.max(c.r, c.g, c.b), min = Math.min(c.r, c.g, c.b);
  const sat = max ? (max - min) / max : 0;
  const blue = c.b > c.r + 25 && c.b >= c.g - 10;
  const green = c.g > c.r + 30 && c.g > c.b + 30;
  if ((blue || green) && max > 150 && sat > 0.45) return 'accent';
  if (blue && max <= 150) return 'panel';
  // Steam's slate navies (#171d25, #1b2838 …): dark, a little bluer than grey
  if (max <= 150 && c.b >= c.r + 10 && c.b >= c.g) return 'panel';
  return '';
}
function blueish(c) {
  const max = Math.max(c.r, c.g, c.b), d = max - Math.min(c.r, c.g, c.b);
  if (c.b !== max || d < 8 || d / max < 0.08) return false;
  const hue = 240 + 60 * (c.r - c.g) / d;
  return hue > 183 && hue < 252;
}
// text, icons and lines: the accent, or a grey about as light as Steam's blue grey
function ink(c) {
  if (!c || c.a < 0.06) return '';
  if (kind(c) === 'accent') return 'accent';
  if (!blueish(c)) return '';
  const l = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) * c.a;
  return l > 165 ? 'soft' : l > 125 ? 'muted' : 'dim';
}

// A gradient: every colour stop is weighed. Mostly bright, saturated blue or green
// stops make a button (accent); any blue or navy stop otherwise makes a panel.
function gradKind(str) {
  const stops = [...str.matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g)]
    .map((m) => ({ r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] }))
    .filter((c) => c.a >= 0.12);
  if (!stops.length) return '';
  const kinds = stops.map((c) => kind({ ...c, a: 1 }));
  const accent = kinds.filter((k) => k === 'accent').length;
  // the demo card in Big Picture's store: deep greens only
  if (stops.every((c) => c.g > 80 && c.g > c.r + 25 && c.g > c.b + 60 && c.g <= 150)) return 'panel';
  if (accent && accent >= stops.length / 2 && stops.every((c) => c.a >= 0.5)) return 'accent';
  if (kinds.some((k) => k === 'tint')) return 'tint';
  if (kinds.some((k) => k)) return 'panel';
  // grey slabs: every stop neutral and see-through (the review box, DLC rows)
  if (stops.every((c) => Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) < 40 && c.a <= 0.5 && Math.max(c.r, c.g, c.b) > 60)) return 'panel';
  return '';
}

// a page has thousands of elements and a few dozen colours: each is weighed once
// (an animation brings new ones all the time: then it starts over)
const once = (fn) => { const known = new Map(); return (s) => { let v = known.get(s); if (v === undefined) { if (known.size > 2000) known.clear(); known.set(s, v = fn(s)); } return v; }; };
const kindOf = once((s) => {
  const c = rgb(s);
  // Steam's deep green (#4c6b22: discounts, the demo box) is a sign as well, when it is a plain colour
  return kind(c) || (c && c.a > 0.5 && c.g > 90 && c.g > c.r + 25 && c.g > c.b + 60 ? 'accent' : '');
});
const inkOf = once((s) => ink(rgb(s)));
const gradOf = once(gradKind);
const edgeOf = once((s) => { const c = rgb(s), k = kind(c); return !c || c.a < 0.06 || !(blueish(c) || k === 'accent') ? '' : k === 'accent' && c.a > 0.5 ? 'accent' : 'line'; });

// First every element is read, then the marks are written: a mark changes the
// page's styles, so mixing the two would make the browser work them out again
// for each element.
const seen = new WeakSet();
function scan(root, again) {
  const els = Array.isArray(root) ? root : root === document.body ? root.querySelectorAll('*') : [root, ...root.querySelectorAll('*')];
  const marks = [];
  let n = 0, at = -1;
  for (const el of els) {
    at++;
    if (!again && seen.has(el)) continue;
    // a very long page: the rest in the next quiet moment
    if (++n > 6000) { scanSlowly([...els].slice(at), again); break; }
    seen.add(el);
    const cs = getComputedStyle(el), m = {};
    const bgi = cs.backgroundImage;
    let k = kindOf(cs.backgroundColor);
    // a gradient seen only through the letters (the Points Shop's headline) is no ground
    const clip = bgi !== 'none' && cs.webkitBackgroundClip === 'text';
    if (clip) { k = ''; if (gradOf(bgi)) m.drClip = '1'; }
    if (!k && !clip && bgi.includes('gradient')) k = gradOf(bgi);
    if (k) m.drBg = k;
    const w = el.offsetWidth || 0;
    // big background pictures behind whole pages (the cart's pattern, a game's art)
    if (!k && bgi.startsWith('url') && w > innerWidth * 0.6 && el.offsetHeight > 300) m.drBgimg = '1';
    // headings of the store's own sections: short text, 18–24 px
    if (el.childElementCount === 0) {
      const fs = parseFloat(cs.fontSize);
      if (fs >= 18 && fs <= 24) {
        const len = el.textContent.trim().length;
        if (len > 2 && len < 60 && !el.closest('a, button, .apphub_AppName, #appHubAppName')) m.drH = '1';
      }
    }
    if (!k && !clip) {
      const fg = inkOf(cs.color);
      // greys only where the text itself is, or every wrapper would be marked
      if (fg === 'accent' || (fg && [...el.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim()))) m.drFg = fg;
    }
    if (el instanceof SVGElement) {
      if (el.localName !== 'svg') {
        const fill = inkOf(cs.fill), line = inkOf(cs.stroke);
        if (fill) m.drFill = fill;
        if (line) m.drStroke = line;
      }
    } else if (cs.borderWidth !== '0px') {
      for (const side of ['Top', 'Left', 'Bottom', 'Right']) {
        if (cs['border' + side + 'Width'] === '0px' || cs['border' + side + 'Style'] === 'none') continue;
        const edge = edgeOf(cs['border' + side + 'Color']);
        if (edge) { m.drBd = edge; break; }
      }
    }
    // bars and panels Steam paints on a pseudo-element (the store menu, carousels)
    if (w > 300 || (el.localName === 'a' && el.parentElement && el.parentElement.closest('nav, .supernav_container'))) {
      for (const [pseudo, key] of [['::before', 'drPb'], ['::after', 'drPa']]) {
        const ps = getComputedStyle(el, pseudo);
        if (ps.content === 'none' || ps.content === 'normal') continue;
        let pk = kindOf(ps.backgroundColor);
        if (!pk && ps.backgroundImage.includes('gradient')) pk = gradOf(ps.backgroundImage);
        if (pk) m[key] = pk;
      }
    }
    for (const any in m) { marks.push([el, m]); break; }
  }
  // parents come before their children here, as they do in the page
  for (const [el, m] of marks) {
    if (m.drFg || m.drBg || m.drFill || m.drStroke) {
      const up = el.parentElement && el.parentElement.closest('[data-dr-bg=accent], [data-dr-bg=tint]');
      // on a painted button the text takes the button's ink, and a plain part its ground
      if (up) { delete m.drFg; delete m.drFill; delete m.drStroke; }
      if (up && m.drBg && up.dataset.drBg === 'tint' && /^(SPAN|DIV)$/.test(el.tagName)) delete m.drBg;
    }
    for (const key in m) el.dataset[key] = m[key];
  }
}

// a long list in small pieces, one per quiet moment, so scrolling never waits for it
function scanSlowly(els, again) {
  let at = 0;
  const next = () => {
    scan(els.slice(at, at + 600).filter((e) => e.isConnected), again);
    at += 600;
    if (at < els.length) requestIdleCallback(next, { timeout: 1000 });
  };
  requestIdleCallback(next, { timeout: 2000 });
}

// a part inside another part of the list is read with it
const outer = (set) => [...set].filter((r) => {
  if (!r.isConnected) return false;
  for (let p = r.parentElement; p; p = p.parentElement) if (set.has(p)) return false;
  return true;
});
const pending = new Set();
let due = false;
function paintNew() {
  due = false;
  const roots = outer(pending);
  pending.clear();
  for (const r of roots) scan(r);
  // parts that load while scrolling can get their own styles a moment later
  for (const r of roots) late.add(r);
  scanLate();
  watchList();
}
// before the next frame is drawn, so new parts never show Steam's colours first
function flush() {
  if (due) return;
  due = true;
  if (document.hidden) setTimeout(paintNew, 400); else requestAnimationFrame(paintNew);
}
const late = new Set();
const scanLate = throttle(() => requestIdleCallback(() => {
  const roots = outer(late);
  late.clear();
  for (const r of roots) scan(r, true);
}), 1500);

function markMenu() {
  const form = document.querySelector('form input[type=text], form input:not([type])');
  let bar = form && form.closest('form');
  while (bar && bar.parentElement && bar.offsetHeight < 40) bar = bar.parentElement;
  while (bar && bar.parentElement && bar.parentElement.offsetHeight <= 60 && bar.parentElement.offsetWidth > bar.offsetWidth) bar = bar.parentElement;
  if (bar && !bar.dataset.drMenu && bar.offsetHeight <= 60) bar.dataset.drMenu = '1';
}

// The wishlist has a fixed height, worked out before add-ons put their lines (other
// shops' prices) into the rows: the last games end up under the footer. The list may
// grow to where its rows really end.
let list = null;
const fitList = () => {
  const box = list && list.parentElement;
  if (!box) return;
  const end = Math.ceil((parseFloat(list.style.top) || 0) + list.offsetHeight);
  const min = end > Math.ceil(parseFloat(box.style.height)) ? end + 'px' : '';
  if (box.style.minHeight !== min) box.style.minHeight = min;
};
const listSize = new ResizeObserver(fitList), listMoves = new MutationObserver(fitList);
function watchList() {
  if (!location.pathname.startsWith('/wishlist') || (list && list.isConnected)) return;
  list = [...document.querySelectorAll('div[style*="position: absolute"][style*="width: 100%"]')]
    .find((e) => e.parentElement.style.height && e.parentElement.style.position === 'relative') || null;
  listSize.disconnect();
  listMoves.disconnect();
  if (!list) return;
  listSize.observe(list);
  for (const e of [list, list.parentElement]) listMoves.observe(e, { attributes: true, attributeFilter: ['style'] });
}

function start() {
  if (!document.body) { setTimeout(start, 200); return; }
  document.documentElement.classList.add('dr-store');
  scan(document.body);
  markMenu();
  watchList();
  // «Blur mature images»: Steam's own notice is gone from the page, but the game's tags
  // are listed in a script with numbers that are the same in every language
  const tags = [...document.scripts].map((x) => x.textContent).find((x) => x.includes('InitAppTagModal')) || '';
  if (/"tagid":(?:6650|12095|4345|5611|24904|9130)\b/.test(tags)) document.documentElement.classList.add('dr-mature');
  setTimeout(markMenu, 1500);
  // the store paints some buttons only once its scripts have run: everything once more
  setTimeout(() => scanSlowly([...document.body.querySelectorAll('*')], true), 2500);
  // big sections get their colours only once they come into view: when scrolling
  // rests, look at what lies under a few points of the screen
  let rest = 0;
  const inView = () => {
    const under = new Set();
    for (const x of [0.3, 0.5, 0.7]) for (const y of [0.15, 0.4, 0.65, 0.9]) for (const e of document.elementsFromPoint(innerWidth * x, innerHeight * y)) under.add(e);
    scan([...under], true);
  };
  addEventListener('scroll', () => { clearTimeout(rest); rest = setTimeout(inView, 250); }, { passive: true, capture: true });
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1) pending.add(n);
    if (pending.size) flush();
  }).observe(document.body, { childList: true, subtree: true });
}
if (isStore && !window.__drStore) {
  window.__drStore = true;
  start();
}
