// Drifter - runtime for what CSS alone cannot reach.
//  1. Game list: the playtime of each game at the end of its row (the HRS column).
//  2. Store pages: Steam's store is a React app with generated class names, so its
//     blue buttons and navy panels are found by their colour and marked
//     (data-dr-bg / data-dr-fg); css/webkit.css paints the marks.
//  3. The stylesheets: fetched once per session, made quick to match, and shared
//     by every window (see «styles»). Web pages get none of them.
//  4. Steam's blue is taken out of Steam's own stylesheets (see «Steam's blue»).
// Nothing is sent anywhere and nothing is stored.
(function () {
  if (window.__drifterLoaded) return;
  window.__drifterLoaded = true;

  /* ─── 0. styles ───
     Millennium turns each readable class name into :is(.Name, ._hash). A browser
     files a rule under its last class, but it cannot file an :is() with several
     names, so it tries such a rule on every element of the window. The sheets are
     therefore rewritten once: «.a :is(.Name, ._hash)» → «.a .Name, .a ._hash».
     A rule that ends in a tag or in * has no class to be filed under. The browser can
     still drop it at a glance when an ancestor is named by one plain class, so there
     the nearest ancestor is split the same way.
     Same matches, same weight. The work is done in the context all of Steam's
     windows share, so the next window gets finished text at once. */
  const onWeb = !!location.hostname && location.hostname !== 'steamloopback.host';
  const self = document.currentScript || document.querySelector('script[src*="/js/drifter.js"]');

  // runs in the shared context: uses nothing from outside itself
  function sheetStore(base) {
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
    // finished text at once when it is there, otherwise a promise of it
    return (name) => done[name] || (asked[name] = asked[name] || fetch(base + name + '.css?t=' + stamp)
      .then((res) => { if (!res.ok) throw new Error(name + ' ' + res.status); return res.text(); })
      .then((t) => (done[name] = quicken(t)))
      .catch((e) => { delete asked[name]; throw e; }));
  }

  const ORDER = ['base', 'bigpicture', 'library', 'surfaces'];
  const BASE = self && self.src ? self.src.replace(/js\/drifter\.js.*$/, 'css/') : 'https://millennium.host/v1/themes/drifter/css/';
  function sheets() {
    let hub = window;
    try { if (window.opener && window.opener.document) hub = window.opener; } catch (e) { /* another origin */ }
    if (!hub.__drSheets) {
      hub.__drSheets = new hub.Function('return ' + sheetStore.toString())()(BASE);
      // the main window is about to ask for this one: fetch them all together
      Promise.resolve(hub.__drSheets('library')).catch(() => { /* wear() tries again */ });
    }
    return hub.__drSheets;
  }
  function putSheet(name, node) {
    if (document.querySelector('[data-dr-css="' + name + '"]')) return;
    node.dataset.drCss = name;
    // where Millennium would have put them: after the theme's switches, before the colours
    const next = ORDER.slice(ORDER.indexOf(name) + 1).map((n) => document.querySelector('[data-dr-css="' + n + '"]')).find(Boolean);
    const at = next || (self && self.isConnected ? self : null);
    if (at) at.before(node); else document.head.append(node);
    // skin.json gives the main window the plain files, so it is dressed at once; the
    // quicker text takes over from them here
    if (node.nodeName === 'STYLE') for (const l of document.querySelectorAll('link[href*="/css/' + name + '.css"]')) if (l.href.startsWith(BASE)) l.remove();
  }
  const asText = (name, css) => { const st = document.createElement('style'); st.textContent = css; putSheet(name, st); };
  let worn = Promise.resolve();
  function wear(name) {
    if (onWeb) return;
    // the slow way, if the quick one fails: the file itself
    const plain = (e) => { window.__drifterErr = 'styles: ' + String(e).slice(0, 200); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + name + '.css'; putSheet(name, l); };
    try {
      const css = sheets()(name);
      if (typeof css === 'string') asText(name, css);
      else { const put = css.then((t) => asText(name, t)).catch(plain); worn = worn.then(() => put); }
    } catch (e) { plain(e); }
  }
  wear('base');
  wear('surfaces');

  /* ─── Steam's blue, at the source ───
     Steam's stylesheets hold blue in hundreds of rules, hover and drag states among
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
  function noBlue() {
    if (onWeb) return;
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
    // the theme's own styles go on first: they cover nearly everything in view
    worn.then(() => requestIdleCallback(all, { timeout: document.hidden ? 2000 : 500 }));
    // parts of Steam bring their styles along when they are first opened
    new MutationObserver((list) => { for (const m of list) for (const n of m.addedNodes) if (own(n)) take(n); }).observe(document.head, { childList: true });
  }
  noBlue();

  const throttle = (fn, ms) => {
    let t = 0;
    return () => { if (!t) t = setTimeout(() => { t = 0; fn(); }, ms); };
  };

  /* ─── 1. hours in the game list ─── */
  function appList() {
    const sources = [window, window.opener, window.top, window.parent];
    for (const w of sources) {
      try {
        const s = w && w.appStore;
        if (s && s.allApps && s.allApps.length) return s.allApps;
      } catch (e) { /* another origin */ }
    }
    return null;
  }

  let byName = null;
  let byId = null;
  let builtAt = 0;
  function hoursIndex() {
    if (byName && Date.now() - builtAt < 60000) return byName;
    const list = appList();
    if (!list) return null;
    byName = new Map();
    byId = new Map();
    for (const a of list) {
      if (!a || !a.display_name) continue;
      byName.set(a.display_name.trim(), a);
      byId.set(String(a.appid), a);
    }
    builtAt = Date.now();
    document.documentElement.classList.add('dr-hrs');
    document.documentElement.style.setProperty('--dr-hrs-label', '"' + L.hrs + '"');
    return byName;
  }
  const fmtHours = (mins) => (mins ? (mins >= 5997 ? Math.round(mins / 60) + '' : Math.max(mins / 60, 0.1).toFixed(1)) : '');

  // The game a row of the list stands for. Its text is not enough: Steam adds the beta
  // branch («Arma 3 [profiling]») or the state of an update to the name.
  function rowApp(row) {
    const key = Object.keys(row).find((k) => k.startsWith('__reactFiber')), text = row.textContent.trim();
    let best = null;
    // rows are reused and React keeps two versions of each, one of them out of date:
    // the right one is the one whose name the row shows
    for (let f of key ? [row[key], row[key].alternate] : []) {
      for (let n = 0; f && n < 12; n++, f = f.return) {
        const id = f.memoizedProps && f.memoizedProps.appid;
        if (!id) continue;
        const app = byId.get(String(id)), name = app && app.display_name.trim();
        if (name && text.startsWith(name) && (!best || name.length > best.display_name.trim().length)) best = app;
        break;
      }
    }
    return best;
  }
  function tagRows() {
    try { tagRowsInner(); } catch (e) { window.__drifterErr = String(e && e.stack || e).slice(0, 300); }
  }
  function tagRowsInner() {
    const idx = hoursIndex();
    if (!idx) return;
    for (const row of document.querySelectorAll('.GameListEntryContainer')) {
      const app = rowApp(row) || idx.get(row.textContent.trim());
      const v = fmtHours(app && app.minutes_playtime_forever);
      if (row.dataset.drHrs !== v) row.dataset.drHrs = v;
    }
  }

  /* ─── 1b. Drifter's layout in the library: home header, game title ─── */
  // the address names the language only until the first page change; after that Steam is asked
  const LANG = (location.href.match(/LANGUAGE=([a-z_]+)/i) || [])[1] || (() => {
    try { return /^tr/.test(window.opener.LocalizationManager.m_rgLocalesToUse[0]) && 'turkish'; } catch (e) { return ''; }
  })() || 'english';
  const T = {
    turkish: { last: 'SON OYNANAN', open: 'OYUN SAYFASI →', play: 'OYNA', install: 'YÜKLE', playtime: 'OYNAMA SÜRESİ', lastPlayed: 'SON OYNAMA', ach: 'BAŞARIMLAR', two: 'SON 2 HAFTA', recent: 'SON AKTİVİTE', library: 'KÜTÜPHANE', never: 'HİÇ', today: 'BUGÜN', yesterday: 'DÜN', daysAgo: (n) => n + ' GÜN ÖNCE', h: ' SA', hrs: 'SAAT', installed: 'YÜKLÜ', downloads: 'İndirmeler', back: 'Geri', forward: 'İleri',
      famFrom: 'KÜTÜPHANE', fam: 'AİLE', famMine: 'SENİN', famUsed: 'KULLANAN', famBy: 'PAYLAŞAN', famCopies: (n) => 'AİLE · ' + n + ' KOPYA',
      downloading: 'İNDİRİLİYOR', paused: 'DURAKLATILDI', pause: 'DURAKLAT', resume: 'DEVAM ET', min: 'DK', hr: 'SA', dayShort: () => 'GÜN', left: (t) => t + ' KALDI', online: (n) => n + ' çevrimiçi', unread: (n) => n + ' okunmamış mesaj',
      coll_all: 'TÜMÜ', coll_installed: 'YÜKLÜ', coll_never: 'HİÇ OYNANMADI', coll_friends: 'ARKADAŞLAR OYNUYOR' },
    english: { last: 'LAST PLAYED', open: 'OPEN GAME PAGE →', play: 'PLAY', install: 'INSTALL', playtime: 'PLAYTIME', lastPlayed: 'LAST PLAYED', ach: 'ACHIEVEMENTS', two: 'LAST 2 WEEKS', recent: 'RECENT_ACTIVITY', library: 'LIBRARY', never: 'NEVER', today: 'TODAY', yesterday: 'YESTERDAY', daysAgo: (n) => n + ' DAYS AGO', h: ' H', hrs: 'HRS', installed: 'INSTALLED', downloads: 'Downloads', back: 'Back', forward: 'Forward',
      famFrom: 'LIBRARY', fam: 'FAMILY', famMine: 'YOURS', famUsed: 'IN USE BY', famBy: 'SHARED BY', famCopies: (n) => 'FAMILY · ' + n + (String(n) === '1' ? ' COPY' : ' COPIES'),
      downloading: 'DOWNLOADING', paused: 'PAUSED', pause: 'PAUSE', resume: 'RESUME', min: 'MIN', hr: 'H', dayShort: (n) => (n === 1 ? 'DAY' : 'DAYS'), left: (t) => t + ' LEFT', online: (n) => n + ' online', unread: (n) => n + (n === 1 ? ' unread message' : ' unread messages'),
      coll_all: 'ALL', coll_installed: 'INSTALLED', coll_never: 'NEVER PLAYED', coll_friends: 'FRIENDS PLAYING' }
  };
  // «Mono labels → no»: the words below lose their capitals too. Millennium puts the
  // switch's file into the page before the theme's scripts, so it is known at once
  const TONGUE = LANG === 'turkish' ? 'tr' : 'en';
  const PLAIN = !!document.querySelector('link[href*="/options/labels-plain.css"]');
  const calm = (v) => {
    if (!PLAIN) return v;
    if (typeof v === 'function') return (...a) => calm(v(...a).toLocaleUpperCase(TONGUE));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, calm(x)]));
    if (typeof v !== 'string' || v !== v.toLocaleUpperCase(TONGUE)) return v;
    const t = v.replace(/_/g, ' ').toLocaleLowerCase(TONGUE);
    return t.charAt(0).toLocaleUpperCase(TONGUE) + t.slice(1);
  };
  const L = calm(T[LANG] || T.english);

  // Steam's own stores live in the shared context that opened this window
  function shared() {
    for (const w of [window.opener, window]) {
      try { if (w && w.appStore && w.SteamClient) return w; } catch (e) { /* another origin */ }
    }
    return null;
  }
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const hoursOf = (app) => { const m = app.minutes_playtime_forever || 0; return m ? fmtHours(m) + L.h : '-'; };
  function whenOf(rt) {
    if (!rt) return L.never;
    // calendar days: last night is yesterday, not today
    const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const days = Math.round((day(new Date()) - day(new Date(rt * 1000))) / 86400000);
    if (days <= 0) return L.today;
    if (days === 1) return L.yesterday;
    if (days < 30) return L.daysAgo(days);
    const locale = LANG === 'turkish' ? 'tr-TR' : 'en-GB'; // dates in the language of the labels
    const date = new Date(rt * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
    return PLAIN ? date : date.toLocaleUpperCase(locale);
  }
  function achOf(o, id) {
    try {
      const e = o.appAchievementProgressCache.m_achievementProgress.mapCache.get(id);
      return e && e.total > 0 ? e : null;
    } catch (e) { return null; }
  }
  const achText = (o, id) => { const a = achOf(o, id); return a ? (a.unlocked != null ? a.unlocked : Math.round((a.percentage || 0) * a.total / 100)) + '/' + a.total : '-'; };
  const CDN = (id) => 'https://shared.steamstatic.com/store_item_assets/steam/apps/' + id;
  function setImg(img, urls) {
    let i = 0;
    const next = () => { if (i >= urls.length) { img.onerror = null; img.style.visibility = 'hidden'; return; } img.src = urls[i++]; };
    img.onerror = next;
    next();
  }
  function portraitUrls(o, app) {
    const out = [];
    for (const fn of ['GetCachedVerticalCapsuleURL', 'GetVerticalCapsuleURLForApp']) {
      try { const v = o.appStore[fn](app); if (v) out.push(...(Array.isArray(v) ? v : [v])); } catch (e) { /* not in this client */ }
    }
    out.push('/assets/' + app.appid + '/library_600x900.jpg', CDN(app.appid) + '/library_600x900.jpg');
    return out;
  }
  const heroUrls = (app) => ['/assets/' + app.appid + '/library_hero.jpg', CDN(app.appid) + '/library_hero.jpg'];
  function openGame(o, id) {
    try { o.SteamUIStore.Navigate('/library/app/' + id); } catch (e) {
      try { o.SteamClient.URL.ExecuteSteamURL('steam://nav/games/details/' + id); } catch (e2) { /* stays */ }
    }
  }
  function playGame(o, app) {
    try {
      if (app.installed) o.SteamClient.Apps.RunGame(String(app.gameid || app.m_gameid || app.appid), '', -1, 100);
      else o.SteamClient.URL.ExecuteSteamURL('steam://install/' + app.appid);
    } catch (e) { window.__drifterErr = 'play: ' + String(e).slice(0, 200); }
  }
  // games the user has hidden, or a family view blocks, are in Steam's list of all
  // games too: they must not turn up on the home page
  const mayShow = (o, id) => { try { return o.collectionStore.BIsVisible(id) !== false; } catch (e) { return true; } };
  function recentGames(o, n) {
    // one pass, not a sort: this runs often, and a library can hold thousands
    const top = [];
    for (const a of o.appStore.allApps || []) {
      const t = a && a.rt_last_time_played;
      if (!t || (top.length === n && t <= top[n - 1].rt_last_time_played)) continue;
      if (a.visible_in_game_list === false || a.app_type === 1073741824 || !mayShow(o, a.appid)) continue;
      let i = top.length;
      while (i && top[i - 1].rt_last_time_played < t) i--;
      top.splice(i, 0, a);
      if (top.length > n) top.pop();
    }
    return top;
  }

  // the home header: banner, title, play, stats strip, recent grid
  // switches are CSS files: a switch turned off sets a variable the script reads
  // asking makes the browser finish its styles first, so an answer is kept for a while
  const switches = {};
  const isOff = (name) => {
    const s = switches[name] || (switches[name] = { at: -1e9 }), now = performance.now();
    if (now - s.at > 5000) { s.at = now; s.off = getComputedStyle(document.documentElement).getPropertyValue(name).trim() === 'off'; }
    return s.off;
  };
  function homeHeader() {
    const lh = document.querySelector('.LibraryHome');
    const o = shared();
    if (!lh || !o) return;
    const host = lh.parentElement;
    // the switch's file can arrive after the first drawing: what is there goes again
    const games = isOff('--dr-home-banner') ? [] : recentGames(o, 17);
    if (!games.length) {
      const old = host.querySelector(':scope > #dr-home');
      if (old) old.remove();
      document.documentElement.classList.remove('dr-home-on');
      return;
    }
    const app = games[0];
    const key = [app.display_name, app.installed ? 1 : 0, achText(o, app.appid), whenOf(app.rt_last_time_played)].concat(games.map((g) => g.appid + ':' + (g.minutes_playtime_forever || 0) + (g.installed ? '' : '-'))).join(',');
    let box = host.querySelector(':scope > #dr-home');
    if (box && box.dataset.key === key) return;
    if (!box) { box = el('section'); box.id = 'dr-home'; host.insertBefore(box, host.firstChild); }
    box.dataset.key = key;
    box.textContent = '';
    document.documentElement.classList.add('dr-home-on');

    const hero = el('div', 'dr-hero');
    if (!app.installed) hero.dataset.drAway = '';
    const himg = el('img');
    setImg(himg, heroUrls(app));
    hero.append(himg);
    // wide windows: the double-size picture takes over once it is here, if the game has one
    if (window.innerWidth * (window.devicePixelRatio || 1) > 1920) {
      const big = new Image();
      big.onload = () => { himg.onerror = null; himg.src = big.src; himg.style.visibility = ''; };
      big.src = CDN(app.appid) + '/library_hero_2x.jpg';
    }

    const head = el('div', 'dr-head');
    const left = el('div', 'dr-head-left');
    const kick = el('button', 'dr-kicker', '// ' + L.last + ' · ' + L.open);
    kick.onclick = () => openGame(o, app.appid);
    const h1 = el('h1', 'dr-title', app.display_name);
    left.append(kick, h1);
    const actions = el('div', 'dr-actions');
    const play = el('button', 'dr-play', '▶ ' + (app.installed ? L.play : L.install));
    play.onclick = () => playGame(o, app);
    const more = el('button', 'dr-more', '≡');
    more.setAttribute('aria-label', L.open);
    more.onclick = () => openGame(o, app.appid);
    actions.append(play, more);
    head.append(left, actions);

    const stats = el('div', 'dr-stats');
    const cells = [
      [L.playtime, hoursOf(app)],
      [L.lastPlayed, whenOf(app.rt_last_time_played)],
      [L.ach, achText(o, app.appid)],
      [L.two, app.minutes_playtime_last_two_weeks ? fmtHours(app.minutes_playtime_last_two_weeks) + L.h : '-']
    ];
    for (const [k, v] of cells) {
      const c = el('div', 'dr-stat');
      c.append(el('span', 'dr-stat-k', k), el('span', 'dr-stat-v', v));
      stats.append(c);
    }

    const recent = el('div', 'dr-recent');
    const rh = el('div', 'dr-recent-head');
    rh.append(el('h2', null, L.recent));
    recent.append(rh);
    const grid = el('div', 'dr-grid');
    for (const g of games.slice(1)) {
      const card = el('button', 'dr-card');
      if (!g.installed) card.dataset.drAway = '';
      if (grid.childElementCount > 5) card.tabIndex = -1; // may be past the end of the row
      const cimg = el('img');
      setImg(cimg, portraitUrls(o, g));
      const meta = el('div', 'dr-card-meta');
      meta.append(el('span', 'dr-card-name', g.display_name), el('span', 'dr-card-hrs', hoursOf(g)));
      card.append(cimg, meta);
      card.onclick = () => openGame(o, g.appid);
      grid.append(card);
    }
    recent.append(grid);

    box.append(hero, head, stats, recent);
  }

  // Steam Families: whose copy this is. Steam writes it as a line under the play bar;
  // here it is a cell with the numbers. The line is recognised by Steam's own texts,
  // so it works in every language and any other message stays where it is.
  let famTexts = null;
  function familyTexts() {
    if (famTexts) return famTexts;
    const loc = window.opener.LocalizationManager;
    const kinds = [
      ['FamilyGroup_GameBorrowerLocked', (n) => [L.famUsed, n]],
      ['FamilyGroup_GameAvailable_Plural', (n) => [L.famFrom, L.famCopies(n)]],
      ['FamilyGroup_GameAvailable', () => [L.famFrom, L.fam]],
      ['AppDetails_SharedPreferred_Owned', () => [L.famFrom, L.famMine]],
      ['AppDetails_SharedPreferred', (n) => [L.famBy, n]]
    ];
    const found = [];
    for (const [token, say] of kinds) {
      const text = loc.m_mapTokens.get(token) || loc.m_mapFallbackTokens.get(token);
      if (text) found.push([new RegExp('^' + text.trim().split('%1$s').map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$'), say]);
    }
    return found.length ? (famTexts = found) : found;
  }
  function familyCell() {
    const row = [...document.querySelectorAll('.MainPanel .GameStatsSection')].find((e) => !e.closest('.AppDetailsMain > .PlayBar.Container'));
    if (!row) return;
    let say = null, line = null;
    for (const r of document.querySelectorAll('.MainPanel .PlayBar .Row')) {
      if (r.querySelector('.GameStatsSection')) continue;
      const text = [...r.childNodes].filter((n) => !(n.matches && n.matches('[role=button]'))).map((n) => n.textContent).join('').trim();
      let hit = null;
      for (const [re, words] of familyTexts()) { const m = text.match(re); if (m) { hit = words(m[1]); break; } }
      if (hit) { r.dataset.drFamily = ''; say = hit; line = r; } else delete r.dataset.drFamily;
    }
    let cell = row.querySelector(':scope > .dr-family');
    if (!say) { if (cell) cell.remove(); return; }
    // more than one copy to choose from: the cell presses Steam's own "change" link
    const change = line.querySelector('[role=button]');
    const key = say.join('|') + (change ? '|' + change.textContent : '');
    if (!cell) cell = el('div', 'dr-family');
    if (cell.dataset.key !== key) {
      cell.dataset.key = key;
      cell.textContent = '';
      cell.append(el('span', 'k', say[0]), el('span', 'v', say[1]));
      cell.title = line.textContent.trim();
      if (change) { cell.title = change.textContent.trim(); cell.tabIndex = 0; cell.setAttribute('role', 'button'); }
      else { cell.removeAttribute('tabindex'); cell.removeAttribute('role'); }
      const press = () => { const b = document.querySelector('.MainPanel .PlayBar [data-dr-family] [role=button]'); if (b) b.click(); };
      cell.onclick = change ? press : null;
      cell.onkeydown = change ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } } : null;
    }
    if (row.lastElementChild !== cell) row.append(cell);
  }

  // the game page: store page, DLC, guides … go up into the play bar when there is
  // room, right after its numbers
  let linksAgain = null;
  const linksWatched = new WeakSet();
  function linksUp() {
    const sec = document.querySelector('.MainPanel .LinksSection');
    if (!sec) return;
    const bar = sec.parentElement.querySelector('.PlayBar, .GameStatsSection');
    const row = bar && sec.parentElement.querySelector('.GameStatsSection'), ends = bar && sec.parentElement.querySelector('.RightControls');
    const links = [...sec.querySelectorAll('.LinkInner')].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
    if (!row || !ends || !links.length) { if (!sec.dataset.drLinks) sec.dataset.drLinks = 'down'; return; }
    if (linksAgain && !linksWatched.has(sec.parentElement)) { linksWatched.add(sec.parentElement); new ResizeObserver(linksAgain).observe(sec.parentElement); }
    // the cloud cell changes its width with its state
    if (linksAgain) for (const c of [row, ...row.children]) if (!linksWatched.has(c)) { linksWatched.add(c); new ResizeObserver(linksAgain).observe(c); }
    const need = Math.ceil(links.reduce((n, r) => n + r.width, 0)) + 4;
    const cells = [...row.children].filter((e) => e.textContent.trim()).map((e) => e.getBoundingClientRect().right);
    const from = Math.max(row.getBoundingClientRect().left, ...cells), to = ends.getBoundingClientRect().left;
    if (to - from < need + 24) { sec.dataset.drLinks = 'down'; return; }
    sec.style.setProperty('--dr-links-w', need + 'px');
    sec.style.setProperty('--dr-links-x', (from - sec.parentElement.getBoundingClientRect().left).toFixed(2) + 'px');
    // from the frame, which keeps its height: the row grows for a moment while a cell loads
    sec.style.setProperty('--dr-links-y', (row.parentElement.getBoundingClientRect().top - sec.parentElement.getBoundingClientRect().top).toFixed(2) + 'px');
    sec.dataset.drLinks = 'up';
    // measured while the page was still settling? look once more after a change
    const at = sec.style.cssText;
    if (linksAgain && linksUp.last !== at) { linksUp.last = at; setTimeout(linksAgain, 500); }
  }

  // the bar that sticks to the top while the page scrolls has no links of its own:
  // copies after the game's name, each pressing the real one
  function stuckLinks() {
    const bar = document.querySelector('.AppDetailsMain > .PlayBar.Container');
    if (!bar) return;
    const texts = [...document.querySelectorAll('.MainPanel .LinksSection .LinkInner .Text')].filter((e) => e.textContent.trim());
    const name = bar.querySelector('.PlayBarGameName'), ends = bar.querySelector('.RightControls');
    // shown in capitals: a Turkish Steam would write "FİREWATCH"
    if (name && name.lang !== 'en') name.lang = 'en';
    let nav = bar.querySelector(':scope > .dr-links');
    if (!name || !ends || !texts.length) { if (nav) nav.remove(); return; }
    const labels = texts.map((e) => e.textContent.trim()), key = JSON.stringify(labels);
    if (!nav) { nav = el('div', 'dr-links'); bar.append(nav); }
    if (nav.dataset.key !== key) {
      nav.dataset.key = key;
      nav.textContent = '';
      for (const label of labels) {
        const b = el('button', null, label);
        b.type = 'button';
        b.onclick = () => { const t = [...document.querySelectorAll('.MainPanel .LinksSection .LinkInner .Text')].find((e) => e.textContent.trim() === label); if (t) t.click(); };
        nav.append(b);
      }
    }
    const cell = name.parentElement;
    if (linksAgain && !linksWatched.has(cell)) { linksWatched.add(cell); new ResizeObserver(linksAgain).observe(cell); }
    const from = cell.getBoundingClientRect().right;
    nav.style.setProperty('--dr-links-x', (from - bar.getBoundingClientRect().left).toFixed(2) + 'px');
    nav.style.visibility = ends.getBoundingClientRect().left - from < nav.offsetWidth + 12 ? 'hidden' : '';
  }

  // the game page: the name as text over the art, with a path above it
  function gameTitle() {
    const cap = document.querySelector('.Header .TopCapsule');
    const nameEl = document.querySelector('.PlayBarGameName');
    if (!cap) return;
    let t = cap.querySelector(':scope > #dr-title');
    if (isOff('--dr-text-title')) {
      if (t) t.remove();
      document.documentElement.classList.remove('dr-title-on');
      return;
    }
    let name = nameEl ? nameEl.textContent.trim() : '';
    // offline Steam draws no bar with the name in it: ask its list of games
    if (!name) try { name = window.opener.appStore.GetAppOverviewByAppID(+hltbAppId(cap)).display_name; } catch (e) { /* not known yet */ }
    if (!name) return;
    if (t && t.dataset.name === name) return;
    if (!t) { t = el('div'); t.id = 'dr-title'; cap.append(t); }
    t.dataset.name = name;
    t.textContent = '';
    t.append(el('span', 'dr-path', L.library + ' / ' + (PLAIN ? name : name.toUpperCase())), el('h1', null, name));
    document.documentElement.classList.add('dr-title-on');
  }

  // HLTB for Steam 2.3.0 stops watching the main window when Steam's login window
  // opens after it, and then shows nothing for the whole session. When its strip is
  // missing, ask the plugin's own backend for the times and draw the same strip.
  const HLTB = 'hltb-for-millennium';
  let hltbApp = '', hltbWait = 0, hltbSet = null;
  async function hltbCall(method, args) {
    const api = window.opener && window.opener.Millennium;
    if (!api || !api.callServerMethod) throw new Error('hltb: no plugin api');
    let r = await api.callServerMethod(HLTB, method, args);
    if (r && typeof r === 'object' && 'returnValue' in r) r = r.returnValue;
    if (typeof r === 'string') r = JSON.parse(r);
    return r && r.success ? r : null;
  }
  function hltbAppId(cap) {
    try {
      // in Big Picture the desktop window's address is an old one: it has its own
      const o = window.opener, big = document.body.matches('.GamepadUIPopupWindowBody');
      const at = big ? o.SteamUIStore.WindowStore.GamepadUIMainWindowInstance.m_locationPathname : o.MainWindowBrowserManager.m_lastLocation.pathname;
      const m = at.match(/\/app\/(\d+)/);
      if (m) return m[1];
    } catch (e) { /* not there: read it off the art */ }
    for (const i of cap.querySelectorAll('img')) { const m = i.src.match(/\/assets\/(\d+)/); if (m) return m[1]; }
    return '';
  }
  function hltbDraw(cap, app, d) {
    const old = document.getElementById(HLTB);
    if (old) old.remove();
    const set = hltbSet || {};
    const box = el('div');
    box.id = HLTB;
    box.lang = 'en';
    box.dataset.dr = app;
    box.style[set.alignRight === false ? 'left' : 'right'] = (Number(set.horizontalOffset) || 0) + 'px';
    box.style[set.alignBottom === false ? 'top' : 'bottom'] = (Number(set.verticalOffset) || 0) + 'px';
    const info = el('div', 'hltb-info'), ul = el('ul');
    const time = (v) => (v == null || v <= 0 ? '--' : v < 1 ? Math.round(60 * v) + 'm' : v + 'h');
    for (const [v, label] of [[d.comp_main, 'Main Story'], [d.comp_plus, 'Main + Extras'], [d.comp_100, 'Completionist']]) {
      const li = el('li');
      li.append(el('p', 'hltb-gametime', time(v)), el('p', 'hltb-label', label));
      ul.append(li);
    }
    if (set.showViewDetails !== false) {
      const li = el('li'), b = el('button', 'hltb-details-btn', d.game_id ? 'View Details' : 'Search HLTB');
      const url = d.game_id ? 'game/' + d.game_id : '?q=' + encodeURIComponent(d.searched_name || '');
      b.addEventListener('click', () => window.opener.SteamClient.URL.ExecuteSteamURL('steam://openurl_external/https://howlongtobeat.com/' + url));
      li.append(b);
      ul.append(li);
    }
    info.append(ul);
    box.append(info);
    cap.append(box);
  }
  async function hltbStrip() {
    if (!document.documentElement.classList.contains(HLTB)) return;
    const cap = document.querySelector('.Header .TopCapsule');
    const nameEl = document.querySelector('.PlayBarGameName');
    if (!cap || !nameEl) { hltbApp = ''; return; }
    const strip = document.getElementById(HLTB);
    if (strip && !strip.dataset.dr) {
      // its labels are English: a Turkish Steam would capitalise them "MAİN STORY"
      if (strip.lang !== 'en') strip.lang = 'en';
      return;
    }
    const app = hltbAppId(cap);
    if (!app) return;
    if (strip && strip.dataset.dr !== app) strip.remove();
    if (app !== hltbApp) { hltbApp = app; hltbWait = 0; }
    // two rounds' grace for the plugin itself, then one try per visit
    if (++hltbWait !== 3) return;
    try {
      const st = await hltbCall('GetSettings', {});
      hltbSet = (st && st.data) || {};
      if (hltbSet.showInLibrary === false) return;
      const ask = (force) => hltbCall('GetHltbData', { app_id: Number(app), fallback_name: nameEl.textContent.trim(), force_refresh: force });
      const show = (r) => {
        const now = document.getElementById(HLTB);
        if (r && r.data && cap.isConnected && hltbApp === app && !(now && !now.dataset.dr)) hltbDraw(cap, app, r.data);
      };
      const r = await ask(false);
      show(r);
      if (r && r.isStale) show(await ask(true));
    } catch (e) { window.__drifterErr = 'hltb: ' + String(e).slice(0, 200); }
  }

  // back / forward: they press Steam's own arrows, which the single top row has no
  // room for. At the start of the link bar on web pages, and of the game list's
  // Home row in the library, which has no link bar.
  const steamArrows = () => document.querySelectorAll('.SuperNavBar .Arrow');
  let arrowsWatched = null;
  function navButtons() {
    const bars = [...document.querySelectorAll('.URLBar, .GameListHomeAndSearch')].filter((bar) => !bar.querySelector(':scope > .dr-nav'));
    if (!bars.length && arrowsWatched && arrowsWatched.isConnected) return;
    const arrows = steamArrows();
    if (arrows.length < 2) return;
    for (const bar of bars) {
      const nav = el('div', 'dr-nav');
      [L.back, L.forward].forEach((label, i) => {
        const b = el('button');
        b.type = 'button';
        b.title = label;
        b.setAttribute('aria-label', label);
        const icon = arrows[i].cloneNode(true);
        icon.removeAttribute('class');
        b.append(icon);
        b.addEventListener('click', () => {
          // looked up again: Steam may have redrawn them since
          const a = steamArrows()[i];
          if (a) a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
        });
        nav.append(b);
      });
      bar.prepend(nav);
    }
    dimArrows();
    const row = arrows[0].parentElement;
    if (row !== arrowsWatched) {
      arrowsWatched = row;
      new MutationObserver(dimArrows).observe(row, { attributes: true, attributeFilter: ['class'], subtree: true });
    }
  }
  // Steam paints an arrow with nowhere to go in a darker grey (#3d4450)
  function dimArrows() {
    steamArrows().forEach((a, i) => {
      const c = rgb(getComputedStyle(a).color);
      const off = !!c && c.r < 80;
      for (const b of document.querySelectorAll('.dr-nav button:nth-child(' + (i + 1) + ')')) b.disabled = off;
    });
  }

  /* ─── the top bar's own cells: add a game, downloads, friends ───
     Steam keeps these in a bar at the bottom. That bar is hidden once the cells are
     drawn (html.dr-bar), but it stays in the page: a cell presses the button Steam
     drew, so its menu and its parental lock still work. */
  const ICON = {
    add: '<path d="M10 4v12M4 10h12"/>',
    down: '<path d="M10 3v9M6 8.5l4 4 4-4M3.5 16.5h13"/>',
    pause: '<path d="M7 4v12M13 4v12" stroke-width="2.4"/>',
    play: '<path d="M6 4l9 6-9 6z"/>',
    people: '<circle cx="7.5" cy="7" r="2.7"/><path d="M2.5 16c0-3 2-4.6 5-4.6s5 1.6 5 4.6M13 4.6a2.5 2.5 0 0 1 0 4.9M15 11.8c1.6.6 2.5 2 2.5 4.2"/>',
    news: '<path d="M3 8v4h3l7 4V4L6 8zM16 8v4"/>',
    bell: '<path d="M4 14h12l-1.6-2.4V8a4.4 4.4 0 0 0-8.8 0v3.6zM8.5 16.8h3"/>',
    screen: '<path d="M2.5 4h15v10h-15zM7 17h6"/>'
  };
  const svgText = (name, color) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="' + color + '" stroke-width="1.6">' + ICON[name] + '</svg>';
  const svgOf = (name) => { const t = document.createElement('template'); t.innerHTML = svgText(name, 'currentColor'); return t.content.firstChild; };
  // only the text node changes: the window's observers look at elements, and stay asleep
  const say = (n, v) => { if (!n.firstChild) n.append(''); if (n.firstChild.nodeValue !== v) n.firstChild.nodeValue = v; };
  const show = (n, on) => { if (n.hidden === on) n.hidden = !on; };
  const only = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const cells = { box: null, tip: null, tick: 0, online: 0, fit: '', timer: 0, paused: false };
  function pressBottom(sel, cell) {
    const b = document.querySelector(sel);
    if (!b) return;
    // Steam opens a menu beside the button pressed: it is put under the cell first
    const r = cell.getBoundingClientRect();
    for (const [k, v] of [['position', 'fixed'], ['left', r.left + 'px'], ['top', r.top + 'px'], ['width', r.width + 'px'], ['height', r.height + 'px'], ['margin', '0'], ['padding', '0'], ['box-sizing', 'border-box']]) b.style.setProperty(k, v, 'important');
    b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: r.left + 4, clientY: r.bottom - 4, screenX: window.screenX + r.left + 4, screenY: window.screenY + r.bottom - 4 }));
  }
  function topCells() {
    const host = document.querySelector('.TopBar .TitleBarControls');
    const from = document.querySelector('.BottomBarContainer .BottomBar');
    if (!host || !from) { // Small Mode has neither
      if (cells.box) { cells.box.remove(); cells.tip.remove(); cells.box = cells.tip = null; }
      document.documentElement.classList.remove('dr-bar');
      return;
    }
    for (const c of host.children) c.toggleAttribute('data-dr-account', !!c.querySelector('.AccountMenu'));
    if (cells.box && cells.box.parentElement === host) return;
    if (cells.box) { cells.box.remove(); cells.tip.remove(); }
    const cell = (id, sel, icon, ...kids) => {
      const b = el('button', 'dr-cell');
      b.id = id; b.type = 'button';
      b.append(svgOf(icon), ...kids);
      b.addEventListener('click', () => { hideTip(0); pressBottom(sel, b); });
      return b;
    };
    const box = el('div'); box.id = 'dr-cells';
    const graph = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    graph.setAttribute('viewBox', '0 0 70 18'); graph.setAttribute('class', 'gr');
    for (const k of ['polygon', 'polyline']) graph.append(document.createElementNS(graph.namespaceURI, k));
    const down = cell('dr-c-down', '.BottomBar .DownloadStatusContent', 'down', el('span', 'pct', ''), graph, el('span', 'spd', ''));
    box.append(
      cell('dr-c-add', '.BottomBar .AddGameButton', 'add'), down,
      cell('dr-c-pals', '.BottomBar .FriendsButton', 'people', el('span', 'cnt', ''), el('b', null, '')));
    for (const [k, icon] of [['news', 'news'], ['bell', 'bell'], ['screen', 'screen']]) host.style.setProperty('--dr-i-' + k, 'url("data:image/svg+xml,' + encodeURIComponent(svgText(icon, '#000')) + '")');
    host.prepend(box);

    // resting on the download cell: the game, how far, how long, and pause
    const tip = el('div'); tip.id = 'dr-dl-tip'; tip.hidden = true;
    const line = el('div', 'bar'); line.append(el('i'));
    const go = el('button', 'go'); go.type = 'button';
    go.append(svgOf('pause'), svgOf('play'), el('span', null, ''));
    go.addEventListener('click', () => {
      try { shared().SteamClient.Downloads.EnableAllDownloads(cells.paused, '0'); } catch (e) { window.__drifterErr = 'pause: ' + String(e).slice(0, 200); }
      setTimeout(refreshCells, 400);
    });
    tip.append(el('span', 'st', ''), el('span', 'nm', ''), line, el('span', 'sz', ''), el('span', 'le', ''), go);
    document.body.append(tip);
    for (const n of [down, tip]) {
      n.addEventListener('mouseenter', () => { clearTimeout(cells.timer); cells.timer = setTimeout(showTip, tip.hidden ? 150 : 0); });
      n.addEventListener('mouseleave', () => hideTip(250));
    }
    Object.assign(cells, { box, tip, fit: '', tick: 0 });
    document.documentElement.classList.add('dr-bar');
    refreshCells();
  }
  function hideTip(ms) {
    clearTimeout(cells.timer);
    cells.timer = setTimeout(() => { if (cells.tip) cells.tip.hidden = true; }, ms);
  }
  // Store pages are drawn over this window and would cover the box: there the cell has a
  // plain tooltip. In the library the link bar is still in the page, in a box not shown.
  function onWebPage() {
    const bar = document.querySelector('.URLBar');
    return !!bar && bar.parentElement.checkVisibility();
  }
  function showTip() {
    const { box, tip } = cells;
    if (!tip || !box.classList.contains('busy') || onWebPage()) return;
    const c = box.querySelector('#dr-c-down').getBoundingClientRect();
    tip.style.left = only(c.left, 0, innerWidth - 290) + 'px';
    tip.style.top = c.bottom + 'px';
    tip.hidden = false;
  }

  const sizeOf = (n) => (n >= 1073741824 ? (n / 1073741824).toFixed(1) + ' GB' : Math.round(n / 1048576) + ' MB');
  function speedOf(o, n) {
    let bits = false; // the «show speed in bits» setting
    try { bits = !!o.settingsStore.m_ClientSettings.download_rate_bits_per_s; } catch (e) { /* bytes */ }
    const v = bits ? n * 8 : n, u = bits ? 'bps' : 'B/s';
    return v >= 1e9 ? (v / 1e9).toFixed(1) + ' G' + u : v >= 1e6 ? (v / 1e6).toFixed(1) + ' M' + u : Math.round(v / 1e3) + ' K' + u;
  }
  function timeLeft(s) {
    if (!(s > 0)) return '';
    const m = Math.ceil(s / 60), h = Math.floor(m / 60);
    if (s < 60) return L.left('<1 ' + L.min);
    const days = Math.round(h / 24);
    return L.left(h >= 24 ? days + ' ' + L.dayShort(days) : h ? h + ' ' + L.hr + (m % 60 ? ' ' + (m % 60) + ' ' + L.min : '') : m + ' ' + L.min);
  }

  // What this computer downloads. Steam keeps one state for each device it can manage;
  // '0' is this one, and older clients have only the one. While everything is paused the
  // state names no game: the first one waiting in the queue is it
  function downloadNow(o) {
    const ds = o.downloadsStore || {}, all = ds.m_DownloadOverview;
    const d = ds.LocalDownloadOverview || (all && all.get ? all.get('0') : all) || {};
    if (d.update_appid || !d.paused) return d;
    const items = ds.m_DownloadItems, list = (items && items.get ? items.get('0') : items) || [];
    const it = [...list].find((x) => x && x.queue_index === 0 && !x.completed);
    if (!it) return d;
    const parts = it.update_type_info || [], u = parts.find((x) => x && x.has_update && !x.completed) || {};
    return { update_appid: it.appid, paused: true, overall_percent_complete: u.overall_percent_complete, progress: u.progress };
  }
  function refreshCells() {
    const { box, tip } = cells;
    if (!box || !box.isConnected) return;
    const o = shared();
    if (!o) return;
    const $ = (s) => box.querySelector(s);
    if (!cells.bottom || !cells.bottom.isConnected) cells.bottom = document.querySelector('.BottomBar');
    const bottom = cells.bottom || box;
    const text = (sel) => { const n = bottom.querySelector(sel); return n ? n.textContent.trim() : ''; };
    const name = (n, v) => { if (n.title !== v) n.title = v; if (n.getAttribute('aria-label') !== v) n.setAttribute('aria-label', v); };

    // downloads
    const d = downloadNow(o), past = (o.downloadsStore || {}).m_DownloadHistory || {};
    const busy = !!d.update_appid, paused = busy && !!d.paused, run = busy && !paused;
    cells.paused = !!d.paused;
    const pct = busy ? only(Math.floor(d.overall_percent_complete || 0), 0, 100) : 0;
    box.classList.toggle('busy', busy);
    box.classList.toggle('run', run);
    const down = $('#dr-c-down'), rate = run ? d.update_network_bytes_per_second || 0 : 0;
    say($('.pct'), busy ? pct + '%' : '');
    say($('.spd'), run ? speedOf(o, rate) : paused ? L.paused : '');
    for (const n of [down, tip]) if (n.style.getPropertyValue('--dr-pct') !== pct + '%') n.style.setProperty('--dr-pct', pct + '%');
    const label = (!busy && text('.DownloadStatusContent')) || L.downloads;
    let game = '', size = '', left = '';
    if (busy) {
      const app = o.appStore.GetAppOverviewByAppID(d.update_appid);
      // Steam leaves the picture out for a game the parental lock hides: so is its name here
      const locked = bottom.querySelector('.DetailedDownloadProgress') && !bottom.querySelector('.DetailedDownloadProgress .Icon');
      game = app && !locked ? app.display_name : '';
      const p = (d.progress || []).find((x) => x && x.bytes_total > 0 && x.bytes_in_progress < x.bytes_total) || (d.progress || []).find((x) => x && x.bytes_total > 0);
      size = p ? sizeOf(p.bytes_in_progress) + ' / ' + sizeOf(p.bytes_total) : '';
      left = run ? timeLeft(d.overall_estimated_time_remaining_sec) : '';
      if (run) {
        const h = ((past.get ? past.get('0') : past.historyItems) || []).slice(-36).map((x) => x.network_bytes_per_second || 0);
        const top = Math.max(1, ...h), pts = h.map((v, i) => (i * 70 / Math.max(1, h.length - 1)).toFixed(1) + ',' + (17 - v / top * 15).toFixed(1)).join(' ');
        $('.gr polyline').setAttribute('points', pts);
        $('.gr polygon').setAttribute('points', '0,18 ' + pts + ' 70,18');
      }
      let state = paused ? L.paused : L.downloading;
      if (run && !/^(Downloading|Updating|None)$/.test(d.update_state || '')) {
        try { state = o.LocalizationManager.LocalizeString('#Downloads_State_' + d.update_state).trim() || state; } catch (e) { /* the plain word */ }
      }
      const t = (s) => tip.querySelector(s);
      say(t('.st'), state); say(t('.nm'), game); say(t('.sz'), size); say(t('.le'), left);
      say(t('.go span'), paused ? L.resume : L.pause);
      tip.classList.toggle('paused', paused);
    } else if (!tip.hidden) tip.hidden = true;
    const web = onWebPage();
    if (web && !tip.hidden) tip.hidden = true;
    name(down, !busy ? label : web ? [game, pct + '%', left].filter(Boolean).join(' · ') : '');
    if (busy) down.setAttribute('aria-label', [label, game, pct + '%', left].filter(Boolean).join(', '));

    // friends: who is online is counted every fifth time, it changes slowly
    if (cells.tick++ % 5 === 0) cells.online = ((o.friendStore && o.friendStore.allFriends) || []).filter((f) => f.persona && f.persona.is_online).length;
    let unread = 0;
    try { unread = o.g_FriendsUIApp.ChatStore.FriendChatStore.GetUnreadFriendMessageCount() || 0; } catch (e) { /* the chat has not started */ }
    const pals = $('#dr-c-pals'), num = (n) => (n > 99 ? '99+' : n ? String(n) : '');
    say($('.cnt'), num(cells.online)); say($('b'), num(unread));
    show($('.cnt'), cells.online > 0); show($('b'), unread > 0);
    pals.classList.toggle('hot', unread > 0);
    name(pals, [text('.FriendsButton .Text'), cells.online && L.online(cells.online), unread && L.unread(unread)].filter(Boolean).join(' · '));
    name($('#dr-c-add'), text('.AddGameButton .Text'));

    // the bell: how many are new
    const bell = document.querySelector('.TopBar .NotificationsButton'), news = num((o.NotificationStore && o.NotificationStore.m_nUnviewedNotifications) || 0);
    if (bell && (bell.dataset.drN || '') !== news) { if (news) bell.dataset.drN = news; else delete bell.dataset.drN; }
    fitBar([busy, paused, num(cells.online).length, num(unread).length, news.length].join());
  }

  // a narrow window: details go one step at a time until the bar fits (css/library.css)
  const STEPS = 7;
  function fitBar(state) {
    const bar = document.querySelector('.TopBar'), end = bar && bar.querySelector('.WindowControls');
    if (!end || !cells.box) return;
    if (state != null) cells.state = state;
    const words = (s) => { const n = bar.querySelector(s); return n ? n.textContent.length : 0; };
    const key = [innerWidth, cells.state, words('.RootMenuBar'), words('.SuperNav'), words('.AccountMenu')].join('|');
    if (key === cells.fit) return;
    cells.fit = key;
    const c = document.documentElement.classList;
    for (let i = 1; i <= STEPS; i++) c.remove('dr-f' + i);
    for (let i = 1; i <= STEPS && end.getBoundingClientRect().right > innerWidth + 0.5; i++) c.add('dr-f' + i);
  }

  // Easy SteamGrid: it opens its artwork window on a double click of the game
  // page header (.easygrid-header). An SGDB button in the header does the same.
  function sgdbButton() {
    const cap = document.querySelector('.Header .TopCapsule.easygrid-header');
    if (!cap || cap.querySelector(':scope > #dr-sgdb')) return;
    const b = el('button', null, 'SGDB');
    b.id = 'dr-sgdb';
    b.type = 'button';
    b.title = 'Easy SteamGrid';
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      cap.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
    });
    b.addEventListener('dblclick', (e) => e.stopPropagation());
    cap.append(b);
  }

  // the game a picture belongs to: its address names it, the user's own artwork included
  function gameOf(node) {
    const img = node.querySelector('img');
    const m = img && (img.currentSrc || img.src).match(/\/(?:assets|apps|customimages)\/(\d+)/);
    return m && byId.get(m[1]);
  }
  // covers: an INSTALLED tag, as on the Collections board
  function installedTags() {
    if (!hoursIndex()) return;
    for (const box of document.querySelectorAll('.LibraryItemBox.Portrait')) {
      const app = gameOf(box);
      const tag = box.querySelector(':scope > .dr-tag');
      if (app && app.installed) { if (!tag) box.append(el('span', 'dr-tag', L.installed)); }
      else if (tag) tag.remove();
    }
  }
  // art of games that are not installed is marked for two switches: «Monochrome artwork»
  // and «Dim games not installed»
  function awayMarks() {
    if (!hoursIndex()) return;
    const mark = (node, app) => node.toggleAttribute('data-dr-away', !!app && !app.installed);
    for (const box of document.querySelectorAll('.LibraryItemBox, .BasicGameCarouselItem, .GameCapsule')) mark(box, gameOf(box));
    // the address of the page is the main window's; Big Picture has only the art to go by
    const cap = document.querySelector('.Header .TopCapsule');
    if (cap) mark(cap, document.body.matches('.DesktopUI') ? byId.get(hltbAppId(cap)) : gameOf(cap));
  }

  /* ─── 1c. the page of one collection ───
     One slim bar (name, count, filters, sorting), covers that fill the row with
     even gaps, and the alphabet on the right.
     Steam draws only the covers in view and works out the rest from a few sizes
     (cover, gap, covers per row), so those are changed, not the styles alone. */

  // Runs in the context all of Steam's windows share, because Steam's own page code
  // lives there and outlives this window: uses nothing from outside itself.
  function collectionCore() {
    const GAP = 14, SHRINK = 0.8; // covers a little smaller than Steam's, so a row holds more
    const core = { want: 'all', key: '', apps: [], grids: new Set(), err: '' };
    const mine = (key) => typeof key === 'string' && key.startsWith('collection-');

    // games friends are in right now
    core.playing = () => {
      const ids = new Set();
      try { for (const f of friendStore.allFriends) { const id = f.persona && f.persona.m_unGamePlayedAppID; if (id) ids.add(id); } } catch (e) { /* no friends list */ }
      return ids;
    };
    core.tests = () => {
      const now = core.playing();
      return {
        installed: (a) => a.installed,
        never: (a) => !a.minutes_playtime_forever && !a.rt_last_time_played,
        friends: (a) => now.has(a.appid)
      };
    };
    core.counts = () => {
      const t = core.tests(), n = { all: core.apps.length, installed: 0, never: 0, friends: 0 };
      for (const a of core.apps) for (const k in t) if (t[k](a)) n[k]++;
      return n;
    };

    // the page hands its games down as one list: hand down the chosen ones instead
    const swap = (node) => {
      if (Array.isArray(node)) { const out = node.map(swap); return out.some((n, i) => n !== node[i]) ? out : node; }
      const p = node && node.props;
      if (!p) return node;
      if (p.appOverviews && 'strCollectionId' in p) {
        core.apps = p.appOverviews;
        if (core.want === 'all') return node;
        return { ...node, props: { ...p, appOverviews: p.appOverviews.filter(core.tests()[core.want]) } };
      }
      const kids = p.children && swap(p.children);
      return kids === p.children ? node : { ...node, props: { ...p, children: kids } };
    };
    core.wearPage = (proto) => {
      if (proto.__drPage) return;
      proto.__drPage = true;
      const render = proto.render;
      proto.render = function () {
        const out = render.apply(this, arguments), key = this.props.strRememberScrollKey;
        if (!mine(key)) return out;
        if (key !== core.key) { core.key = key; core.want = 'all'; }
        try { return swap(out); } catch (e) { core.err = String(e); return out; }
      };
    };

    // the sizes a grid works with, fitted to its width
    const dress = (grid) => {
      if (grid.__drFit) return;
      grid.__drFit = true;
      let raw = grid.props, last = null, lastRaw = null, lastW = 0;
      Object.defineProperty(grid, 'props', {
        configurable: true, enumerable: true,
        set(v) { raw = v; },
        get() {
          const box = grid.m_elGrid.current, w = (box && box.clientWidth) || lastW;
          if (!w) return raw;
          if (raw !== lastRaw || w !== lastW) {
            const own = raw.childWidth * raw.scaleGridItems;
            const n = Math.max(1, Math.floor((w + GAP) / (own * SHRINK + GAP)));
            const width = Math.floor((w - (n - 1) * GAP) / n * 100) / 100;
            last = { ...raw, iItemsPerRow: n, childWidth: width, childHeight: width * raw.childHeight / raw.childWidth, scaleGridItems: 1, gridColumnGap: GAP, gridRowGap: GAP, paddingLeft: 0, paddingRight: 0 };
            lastRaw = raw; lastW = w;
          }
          return last;
        }
      });
      // After every redraw Steam compares the sizes from before with those of now and
      // measures again if they differ. React hands it its own copy of the old ones, never
      // the fitted ones, so they always differed: one redraw set off the next until React
      // gave up and took the library down. Compare fitted with fitted.
      const updated = grid.componentDidUpdate;
      let was = raw;
      grid.componentDidUpdate = function () { const old = was; was = grid.props; return updated.call(grid, old); };
      core.grids.add(grid);
      grid.forceUpdate();
    };
    const onPage = (grid) => {
      const sc = grid.props.scrollElement;
      if (!sc || !sc.ownerDocument.defaultView.__drMain) return false;
      for (let f = grid._reactInternals; f; f = f.return) {
        const p = f.memoizedProps;
        if (p && mine(p.strRememberScrollKey)) return true;
      }
      return false;
    };
    core.wearGrid = (proto) => {
      if (proto.__drGrid) return;
      proto.__drGrid = true;
      const mount = proto.componentDidMount, gone = proto.componentWillUnmount;
      proto.componentDidMount = function () { mount.apply(this, arguments); try { if (onPage(this)) dress(this); } catch (e) { core.err = String(e); } };
      proto.componentWillUnmount = function () { core.grids.delete(this); return gone.apply(this, arguments); };
    };
    core.dress = (grid) => { if (onPage(grid)) dress(grid); };
    core.refit = () => { for (const g of core.grids) g.forceUpdate(); };
    return core;
  }

  const coll = { page: null, sc: null, core: null, key: '', order: null, marks: null };
  const LETTERS = '#ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // the React part a node belongs to, or the nearest one above it that fits
  function partOf(node, fits) {
    const key = Object.keys(node).find((k) => k.startsWith('__reactFiber'));
    let f = key && node[key];
    while (f && !(f.stateNode && !f.stateNode.nodeType && fits(f.stateNode))) f = f.return;
    return f && f.stateNode;
  }
  // the game a cover was made for lies a few layers inside it
  function appIn(cover) {
    for (let n = 0; cover && cover.props && n < 6; n++, cover = cover.props.children) if (cover.props.app) return cover.props.app;
    return null;
  }
  function letterOf(app) {
    const c = (app.sort_as || app.display_name || '').trim().replace(/ı/g, 'i').normalize('NFD').charAt(0).toUpperCase();
    return /[A-Z]/.test(c) ? c : c && c < 'A' ? '#' : '';
  }
  function collectionPage() {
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
        b.type = 'button';
        b.dataset.k = k;
        b.append(el('span'));
        b.addEventListener('click', () => { if (core.want === k) return; core.want = k; coll.sc.scrollTop = 0; coll.page.forceUpdate(); collectionPage(); });
        bar.append(b);
      }
      head.append(bar);
    }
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
        b.type = 'button';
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
      b.type = 'button';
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

  // downloads: the board's title row (with free disk space) and the current
  // download's name, status and progress beside its cover
  let diskText = '';
  let diskAt = 0;
  let diskApp = 0;
  function refreshDisk(o) {
    let app = 0; // the running download's drive counts, else Steam's default one
    try { app = downloadNow(o).update_appid || 0; } catch (e) { /* no downloads yet */ }
    if (app === diskApp && Date.now() - diskAt < 60000) return;
    diskAt = Date.now(); diskApp = app;
    try {
      Promise.resolve(o.SteamClient.InstallFolder.GetInstallFolders()).then((folders) => {
        const f = (app && (folders || []).find((x) => (x.vecApps || []).some((a) => a.nAppID === app))) || (folders || []).find((x) => x.bIsDefaultFolder) || (folders || [])[0];
        if (!f) return;
        const gb = (n) => (Number(n) / 1073741824);
        const free = gb(f.nFreeSpace), cap = gb(f.nCapacity);
        const fmt = (v) => (v >= 1000 ? (v / 1024).toFixed(1) + ' TB' : v.toFixed(0) + ' GB');
        const drive = (f.strDriveName || f.strFolderPath || '').slice(0, 3);
        if (isFinite(free) && isFinite(cap) && cap > 0) diskText = (drive ? drive + ' · ' : '') + fmt(free) + ' / ' + fmt(cap) + calm(LANG === 'turkish' ? ' BOŞ' : ' FREE');
      }).catch(() => {});
    } catch (e) { /* no InstallFolder in this client */ }
  }
  function downloadsLayout() {
    const page = document.querySelector('.DownloadsPage');
    if (!page) return;
    const o = shared();
    if (o) refreshDisk(o);
    let t = page.querySelector(':scope > #dr-dl-title');
    if (!t) {
      t = el('div'); t.id = 'dr-dl-title';
      t.append(el('h1', null, L.downloads), el('span', 'dr-disk', ''));
      page.insertBefore(t, page.firstChild);
    }
    const disk = t.querySelector('.dr-disk');
    if (disk.textContent !== diskText) disk.textContent = diskText;

    const active = page.querySelector('.DownloadSectionActiveItem');
    const graph = active && active.querySelector(':scope > .GraphAndStats');
    if (!graph) return;
    const wrap = active.closest('.SectionItemWrapper');
    let id = '';
    if (wrap) for (const a of wrap.attributes) if (/^\d{2,}$/.test(a.value)) { id = a.value; break; }
    hoursIndex();
    const app = id && byId ? byId.get(id) : null;
    // Steam's status block: its texts in order ("Downloading data", "4.2 GB / 6.9 GB", …);
    // the class names inside it change between running and paused, the text does not
    const st = active.querySelector('.SectionItemStatus');
    const parts = [];
    if (st) {
      const walk = document.createTreeWalker(st, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const v = n.nodeValue.replace(/\s+/g, ' ').trim();
        if (v) parts.push(v);
      }
    }
    const [status = '', detail = ''] = parts;
    let info = graph.querySelector(':scope > #dr-dl-info');
    if (!info) {
      info = el('div'); info.id = 'dr-dl-info';
      info.append(el('span', 'dr-dl-status'), el('span', 'dr-dl-name'), el('span', 'dr-dl-detail'));
      graph.append(info);
    }
    const set = (cls, v) => { const n = info.querySelector(cls); if (n.textContent !== v) n.textContent = v; };
    set('.dr-dl-status', status);
    set('.dr-dl-name', app ? app.display_name : '');
    set('.dr-dl-detail', detail);
  }

  // "Reload to apply" (Millennium's prompt, our theme page) reloads the address Steam's
  // interface is on. After a page change that is /routes/…, which Steam serves as a raw
  // file, so a "Save as" window opened. The address it started with is put back first.
  // The wrapper is made in the shared context: it has to outlive this window.
  function safeReload() {
    const o = shared();
    if (!o || o.__drReload) return;
    o.__drReload = true;
    o.Function(`
      const browser = SteamClient.Browser, reload = browser.RestartJSContext;
      const first = (performance.getEntriesByType('navigation')[0] || {}).name || '';
      const start = first.includes('/index.html') ? first : location.origin + '/index.html' + location.search;
      browser.RestartJSContext = function () {
        try { if (location.pathname.startsWith('/routes/')) history.replaceState(null, '', start); } catch (e) { /* reload anyway */ }
        return reload.apply(browser, arguments);
      };`)();
  }

  function layout() {
    if (document.querySelector('.multiChatDialog')) return; // chat is drawn by js/surfaces.js
    // Big Picture shares the game page's title; the rest is the desktop window's
    if (document.body.matches('.GamepadUIPopupWindowBody')) {
      try { gameTitle(); awayMarks(); } catch (e) { window.__drifterErr = 'bpm title: ' + String(e).slice(0, 200); }
      return;
    }
    if (!document.body.matches('.DesktopUI')) return;
    try { safeReload(); } catch (e) { window.__drifterErr = 'reload: ' + String(e).slice(0, 200); }
    try { familyCell(); } catch (e) { window.__drifterErr = 'family: ' + String(e).slice(0, 200); }
    try { topCells(); } catch (e) { window.__drifterErr = 'cells: ' + String(e && e.stack || e).slice(0, 300); document.documentElement.classList.remove('dr-bar'); }
    try { linksUp(); } catch (e) { window.__drifterErr = 'links: ' + String(e).slice(0, 200); const s = document.querySelector('.LinksSection'); if (s) s.dataset.drLinks = 'down'; }
    try { stuckLinks(); } catch (e) { window.__drifterErr = 'stuck links: ' + String(e).slice(0, 200); }
    try { collectionPage(); } catch (e) { window.__drifterErr = 'collection: ' + String(e && e.stack || e).slice(0, 300); }
    try { navButtons(); homeHeader(); gameTitle(); sgdbButton(); installedTags(); awayMarks(); downloadsLayout(); }
    catch (e) { window.__drifterErr = 'layout: ' + String(e && e.stack || e).slice(0, 300); }
  }

  /* ─── 2. store colours ─── */
  const isStore = /(^|\.)store\.steampowered\.com$/.test(location.hostname);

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
  const once = (fn) => { const known = new Map(); return (s) => { let v = known.get(s); if (v === undefined) known.set(s, v = fn(s)); return v; }; };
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

  /* ─── 3. Big Picture: the Steam menu and Quick Access are views of their own that
     Millennium loads nothing into. They are found through Steam's navigation trees
     and given copies of the theme's stylesheets and colours. ─── */
  function bpmViews() {
    let ui = null;
    for (const w of [window, window.opener]) {
      try { if (w && w.SteamUIStore) { ui = w.SteamUIStore; break; } } catch (e) { /* another origin */ }
    }
    const mgr = ui && ui.WindowStore && ui.WindowStore.m_Parent && ui.WindowStore.m_Parent.m_GamepadNavigationManager;
    const ctxs = (mgr && mgr.m_rgAllContexts) || [];
    if (!document.querySelector('[data-dr-css=surfaces]') || !document.querySelector('[data-dr-css=bigpicture]')) return; // still on their way
    const own = [...document.querySelectorAll('[data-dr-css], link[rel=stylesheet][href*="/themes/drifter/"]:not([data-dr-css]), style#RootColors')];
    for (const c of ctxs) {
      for (const t of (c && c.m_rgGamepadNavigationTrees) || []) {
        const w = t && t.m_window;
        if (!w || w === window) continue;
        let doc;
        try { doc = w.document; } catch (e) { continue; }
        if (!doc || !doc.head || doc.documentElement.classList.contains('dr-bpm-view')) continue;
        doc.documentElement.classList.add('dr-bpm-view');
        for (const n of own) doc.head.appendChild(n.cloneNode(true));
      }
    }
  }

  function start() {
    if (!document.body) return setTimeout(start, 200);
    if (isStore) {
      document.documentElement.classList.add('dr-store');
      scan(document.body);
      markMenu();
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
      return;
    }
    if (onWeb) return;
    // The rest is for two windows only: the main one (js/library.js says so) and Big
    // Picture (a class on its body, which can arrive after this script).
    window.__drOnMain = () => { wear('library'); watch(); };
    if (window.__drMain) window.__drOnMain();
    // matches('.Name'), not classList: Millennium translates only names written as .Name
    const big = () => document.body.matches('.GamepadUIPopupWindowBody');
    const bigPicture = () => {
      wear('bigpicture');
      setInterval(() => { if (!document.hidden) try { bpmViews(); } catch (e) { window.__drifterErr = String(e).slice(0, 300); } }, 2000);
      watch();
    };
    if (big()) bigPicture();
    else {
      const wait = new MutationObserver(() => { if (big()) { wait.disconnect(); bigPicture(); } });
      wait.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
  }

  let watching = false;
  function watch() {
    if (watching) return;
    watching = true;
    // The game list reuses its rows and changes only their text, so it is watched
    // for text changes; the rest of the window only for added and removed elements.
    // While the window is out of sight nothing is redrawn; it catches up when shown.
    let missed = false;
    const seenOnly = (fn) => () => { if (document.hidden) missed = true; else fn(); };
    const rowsLater = throttle(seenOnly(tagRows), 250);
    let listEl = null;
    const listObs = new MutationObserver(rowsLater);
    const changed = () => {
      const list = document.querySelector('.LeftListSizableContainer');
      if (list && list !== listEl) {
        listObs.disconnect();
        listEl = list;
        listObs.observe(list, { childList: true, subtree: true, characterData: true });
        rowsLater();
      }
      layout();
    };
    const later = throttle(seenOnly(changed), 300);
    linksAgain = later;
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && missed) { missed = false; changed(); tagRows(); } });
    changed();
    tagRows();
    setInterval(seenOnly(tagRows), 60000); // hours played meanwhile
    setInterval(seenOnly(hltbStrip), 1000);
    const cellsNow = seenOnly(() => { try { refreshCells(); } catch (e) { window.__drifterErr = 'cells: ' + String(e && e.stack || e).slice(0, 300); } });
    setInterval(cellsNow, 1000);
    addEventListener('resize', throttle(() => { hideTip(0); fitBar(); }, 60));
    document.fonts.ready.then(() => { cells.fit = ''; fitBar(); });
    // moves that no observer reports (animations) would leave the links out of line
    setInterval(() => { if (!document.hidden) try { linksUp(); } catch (e) { /* layout() reports it */ } }, 1000);
    // the downloads page changes only text while it runs: refresh it on a clock
    setInterval(() => { if (!document.hidden && document.querySelector('.DownloadsPage')) layout(); }, 1500);
  }
  start();
})();
