// Drifter - reads the theme's css files and rewrites their selectors, so that a browser
// finds the right rules sooner (js/drifter.js hands the result to the windows).

// Millennium turns each readable class name into :is(.Name, ._hash). A browser
// files a rule under its last class, but it cannot file an :is() with several
// names, so it tries such a rule on every element of the window. The sheets are
// therefore rewritten once: «.a :is(.Name, ._hash)» → «.a .Name, .a ._hash».
// A rule that ends in a tag or in * has no class to be filed under. The browser can
// still drop it at a glance when an ancestor is named by one plain class, so there
// the nearest ancestor is split the same way.
// Same matches, same weight. The work is done in the context all of Steam's
// windows share, so the next window gets finished text at once.

// runs in the shared context: uses nothing from outside itself
export function sheetStore(base) {
  const stamp = Date.now(), done = {}, asked = {};
  const split = (t) => {
    const out = []; let depth = 0, from = 0;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') depth--;
      else if (c === ',' && !depth) { out.push(t.slice(from, i)); from = i + 1; }
    }
    out.push(t.slice(from));
    return out;
  };
  const closing = (t, i) => { let d = 0; for (; i < t.length; i++) { if (t[i] === '(') d++; else if (t[i] === ')' && !--d) return i; } return -1; };
  // the names in an :is() made of plain class names only (nested ones too), else null
  const names = (inside) => {
    const out = [];
    for (const a of split(inside)) {
      const v = a.trim();
      if (/^\.[\w-]+$/.test(v)) out.push(v);
      else if (v.startsWith(':is(') && closing(v, 3) === v.length - 1) { const n = names(v.slice(4, -1)); if (!n) return null; out.push(...n); }
      else return null;
    }
    return out;
  };
  const widen = (raw) => {
    const sel = raw.trim();
    let depth = 0, at = 0;
    for (let i = 0; i < sel.length; i++) {
      const c = sel[i];
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') depth--;
      else if (!depth && /[\s>+~]/.test(c)) at = i + 1;
    }
    const head = sel.slice(0, at), last = sel.slice(at);
    let pick = null;
    for (let i = 0; i < last.length; i++) {
      if (last[i] === '#' || last[i] === '.') return [sel]; // already filed under a name
      if (last[i] === '[') { i = last.indexOf(']', i); if (i < 0) return [sel]; }
      if (last[i] === '(') {
        const end = closing(last, i);
        if (end < 0) return [sel];
        if (!pick && last.slice(0, i).endsWith(':is')) { const n = names(last.slice(i + 1, end)); if (n) pick = { from: i - 3, end: end + 1, n }; }
        i = end;
      }
    }
    return pick ? pick.n.map((n) => head + last.slice(0, pick.from) + n + last.slice(pick.end)) : ancestor(sel, at);
  };
  // sel[from..] is the last part, which has no class of its own
  const ancestor = (sel, from) => {
    for (let end = from; ;) {
      const stop = end;
      while (end > 0 && /[\s>+~]/.test(sel[end - 1])) end--;
      if (end <= 0) return [sel];
      let start = end, depth = 0;
      for (; start > 0; start--) {
        const c = sel[start - 1];
        if (c === ')' || c === ']') depth++;
        else if (c === '(' || c === '[') depth--;
        else if (!depth && /[\s>+~]/.test(c)) break;
      }
      // what stands before + or ~ is a sibling, not an ancestor
      if (!/[+~]/.test(sel.slice(end, stop))) {
        const part = sel.slice(start, end), open = part.search(/[(.#]/);
        if (open >= 0 && part[open] !== '(') return [sel]; // it has a plain name already
        if (open >= 0 && part.slice(0, open).endsWith(':is')) {
          const shut = closing(part, open), n = shut < 0 ? null : names(part.slice(open + 1, shut));
          if (n) return n.map((x) => sel.slice(0, start) + part.slice(0, open - 3) + x + part.slice(shut + 1) + sel.slice(end));
        }
      }
      end = start;
    }
  };
  const quicken = (css) => {
    css = css.replace(/\/\*[\s\S]*?\*\//g, '');
    // «:where(:root:not(…SteamBrowser)) { & … }» keeps the plain files off web pages. This
    // text never gets there, and the wrapper made the browser climb to the top of the
    // window for each element and rule: its rules go out bare, its own values on :root.
    const WRAP = /^:where\(:root:not\(\.MillenniumWindow_SteamBrowser\)\)$/;
    const open = []; // the blocks around this place: 'wrap', 'at' or 'rule'
    const bare = () => open[0] === 'wrap' && !open.includes('rule');
    let out = '', from = 0;
    for (let i = 0; i < css.length; i++) {
      const c = css[i];
      if (c === '"' || c === "'") { for (i++; i < css.length && css[i] !== c; i++) if (css[i] === '\\') i++; }
      else if (c === ';' || c === '}') {
        const text = css.slice(from, i + 1);
        from = i + 1;
        if (c === ';') out += open[open.length - 1] === 'wrap' ? '\n:where(:root) {' + text + ' }' : text;
        else if (open.pop() !== 'wrap') out += text;
        else if (text.trim() !== '}') out += '\n:where(:root) {' + text;
      }
      else if (c === '{') {
        const pre = css.slice(from, i), at = pre.trim()[0] === '@';
        from = i + 1;
        if (WRAP.test(pre.trim())) { open.push('wrap'); continue; }
        out += (at ? pre : '\n' + split(pre).map((x) => (bare() ? x.trim().replace(/^&\s+/, '') : x)).flatMap(widen).join(',\n') + ' ') + '{';
        open.push(at ? 'at' : 'rule');
      }
    }
    return out + css.slice(from);
  };
  const read = (file) => fetch(base + file + '?t=' + stamp).then((res) => { if (!res.ok) throw new Error(file + ' ' + res.status); return res.text(); })
    // the text leaves its file: what it names beside itself (the fonts) needs the full address
    .then((t) => t.replace(/url\("(\.\.?\/[^"]+)"\)/g, (m, to) => 'url("' + new URL(to, base + file).href + '")'));
  // css/library.css and the like only list their parts (@import url("…")), in order
  const whole = (t) => {
    const parts = [...t.matchAll(/@import url\("([^"]+)"\);/g)].map((m) => m[1]);
    return parts.length ? Promise.all(parts.map(read)).then((all) => all.join('\n')) : t;
  };
  // finished text at once when it is there, otherwise a promise of it
  return (name) => done[name] || (asked[name] = asked[name] || read(name + '.css').then(whole)
    .then((t) => (done[name] = quicken(t)))
    .catch((e) => { delete asked[name]; throw e; }));
}
