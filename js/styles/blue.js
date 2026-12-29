// Drifter - Steam's blue, taken out of Steam's own stylesheets.

/* Steam's stylesheets hold blue in hundreds of rules, hover and drag states among
   them. They are recoloured where they stand: bright blue becomes the accent, blue
   greys become plain greys of the same lightness. No class names are involved, so a
   renamed class changes nothing. A file is worked out once per session; the other
   windows get the finished list. */
function blueStore() {
  const plans = {};
  function read(s) {
    if (s[0] === '#') {
      let h = s.slice(1);
      if (h.length < 5) h = h.replace(/./g, '$&$&');
      if (h.length !== 6 && h.length !== 8) return null;
      const n = (i) => parseInt(h.slice(i, i + 2), 16);
      return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
    }
    const v = s.match(/[\d.]+%?/g);
    if (!v || v.length < 3) return null;
    const a = v[3] === undefined ? 1 : v[3].endsWith('%') ? parseFloat(v[3]) / 100 : +v[3];
    return [+v[0], +v[1], +v[2], a];
  }
  // '' for a colour that stays
  function plain(s, bright) {
    const c = read(s);
    if (!c) return '';
    const [r, g, b, a] = c, max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    if (b !== max || d < 5 || d / max < 0.06) return '';
    const hue = 240 + 60 * (r - g) / d;
    if (hue < 183 || hue > 252) return '';
    if (max >= 150 && d / max >= 0.5) {
      return a > 0.98 ? bright : 'color-mix(in srgb, ' + bright + ' ' + Math.round(a * 100) + '%, transparent)';
    }
    const l = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
    return 'rgba(' + l + ', ' + l + ', ' + l + ', ' + +a.toFixed(3) + ')';
  }
  function work(rules, path, plan) {
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      if (r.style && r.style.length) {
        const old = r.style.cssText;
        if (old.includes('#') || old.includes('rgb') || old.includes('workshopbackground')) {
          let button = false;
          // a friend who is online: blue at Steam, plain here (the accent means «in game»)
          const bright = /\.online\b/.test(r.selectorText || '') ? 'var(--dr-text)' : 'var(--dr-accent)';
          const now = old.replace(/([\w-]+)(\s*:\s*)((?:url\([^)]*\)|[^;])*)/g, (all, prop, mid, value) => {
            const v = value.replace(/url\([^)]*\)|#[0-9a-f]{3,8}\b|rgba?\([\d.,\s%\/]+\)/gi, (x) => (x[0] !== 'u' ? plain(x, bright) || x : x.includes('workshopbackground') ? 'none' : x));
            if (v !== value && /^background(-color|-image)?$/.test(prop) && v.includes('var(--dr-accent)') && !v.includes('color-mix')) button = true;
            return prop + mid + v;
          });
          // white text would be lost on the accent
          if (now !== old) plan.push([path.concat(i), button && !/::?(before|after)/.test(r.selectorText || '') ? now + '; color: var(--dr-accent-ink);' : now]);
        }
      }
      if (r.cssRules && r.cssRules.length) work(r.cssRules, path.concat(i), plan);
    }
    return plan;
  }
  return (sheet) => {
    const plan = plans[sheet.href] || (plans[sheet.href] = work(sheet.cssRules, [], []));
    for (const [path, text] of plan) {
      let r = sheet;
      for (const i of path) r = r && r.cssRules[i];
      if (r && r.style) r.style.cssText = text;
    }
    return plan.length;
  };
}
export function noBlue() {
  let hub = window;
  try { if (window.opener && window.opener.document) hub = window.opener; } catch (e) { /* another origin */ }
  if (!hub.__drBlue) hub.__drBlue = new hub.Function('return ' + blueStore.toString())()();
  const done = new WeakSet();
  const paint = (link) => {
    const sheet = link.sheet;
    if (!sheet || done.has(sheet)) return;
    done.add(sheet);
    try { hub.__drBlue(sheet); } catch (e) { window.__drifterErr = 'blue: ' + String(e).slice(0, 200); }
  };
  const own = (n) => n.nodeName === 'LINK' && n.rel === 'stylesheet' && n.href.startsWith('https://steamloopback.host/');
  const take = (link) => { if (link.sheet) paint(link); else link.addEventListener('load', () => paint(link), { once: true }); };
  // one file per quiet moment, so the window never waits for all of them
  const all = () => {
    const files = [...document.querySelectorAll('link[rel=stylesheet]')].filter(own);
    const next = () => { const l = files.shift(); if (l) { take(l); requestIdleCallback(next, { timeout: 300 }); } };
    next();
  };
  requestIdleCallback(all, { timeout: document.hidden ? 2000 : 500 });
  // parts of Steam bring their styles along when they are first opened
  new MutationObserver((list) => { for (const m of list) for (const n of m.addedNodes) if (own(n)) take(n); }).observe(document.head, { childList: true });
}
