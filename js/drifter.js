// Drifter - starts in every window of Steam (web pages get js/store.js instead).
//   js/styles/    the theme's stylesheets, and Steam's own blue
//   js/main/      the main window and Big Picture
//   js/surfaces/  windows with a layout of their own (started by js/surfaces.js)
// skin.json lists the files too, so that a window asks for all of them at once.
// This one imports nothing up front: a pop-up has a few quiet milliseconds before Steam
// draws it, and the styles have to be in by then.
// Nothing is sent anywhere and nothing is stored.
const failed = (e) => { window.__drifterErr = 'start: ' + String((e && e.stack) || e).slice(0, 300); };

/* ─── the stylesheets: fetched once per session, made quick to match, and shared by
   every window ─── */
const ORDER = ['base', 'bigpicture', 'library', 'small', 'surfaces'];
const BASE = new URL('../css/', import.meta.url).href;
// finished text at once when it is there, otherwise a promise of it
function sheet(name) {
  let hub = window;
  try { if (window.opener && window.opener.document) hub = window.opener; } catch (e) { /* another origin */ }
  if (hub.__drSheets) return hub.__drSheets(name);
  return import('./styles/quicken.js').then(({ sheetStore }) => {
    if (!hub.__drSheets) {
      hub.__drSheets = new hub.Function('return ' + sheetStore.toString())()(BASE);
      // the main window is about to ask for this one: fetch them all together
      Promise.resolve(hub.__drSheets('library')).catch(() => { /* wear() tries again */ });
    }
    return hub.__drSheets(name);
  });
}
function putSheet(name, node) {
  if (document.querySelector('[data-dr-css="' + name + '"]')) return;
  node.dataset.drCss = name;
  // where Millennium would have put them: after the theme's switches, before the colours
  const next = ORDER.slice(ORDER.indexOf(name) + 1).map((n) => document.querySelector('[data-dr-css="' + n + '"]')).find(Boolean);
  const at = next || document.querySelector('script[src*="/js/drifter.js"]');
  if (at) at.before(node); else document.head.append(node);
  // skin.json gives the windows the plain files, so they are dressed at once; the
  // quicker text takes over from them here
  if (node.nodeName === 'STYLE') for (const l of document.querySelectorAll('link[href*="/css/' + name + '.css"]')) if (l.href.startsWith(BASE)) l.remove();
}
const asText = (name, css) => { const st = document.createElement('style'); st.textContent = css; putSheet(name, st); };
let worn = Promise.resolve();
function wear(name) {
  // the slow way, if the quick one fails: the file itself
  const plain = (e) => { window.__drifterErr = 'styles: ' + String(e).slice(0, 200); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + name + '.css'; putSheet(name, l); };
  try {
    const css = sheet(name);
    if (typeof css === 'string') asText(name, css);
    else { const put = css.then((t) => asText(name, t)).catch(plain); worn = worn.then(() => put); }
  } catch (e) { plain(e); }
}

/* ─── the rest is for two windows only: the main one (js/library.js says so) and Big
   Picture (a class on its body, which can arrive after this script) ─── */
function start() {
  if (!document.body) { setTimeout(start, 200); return; }
  const watch = () => import('./main/watch.js').then((m) => m.watch()).catch(failed);
  window.__drOnMain = () => { wear('library'); watch(); };
  if (window.__drMain) window.__drOnMain();
  // matches('.Name'), not classList: Millennium translates only names written as .Name
  const big = () => document.body.matches('.GamepadUIPopupWindowBody');
  const bigPicture = () => {
    wear('bigpicture');
    import('./main/big-picture.js').then(({ bpmViews }) => {
      setInterval(() => { if (!document.hidden) try { bpmViews(); } catch (e) { window.__drifterErr = String(e).slice(0, 300); } }, 2000);
    }).catch(failed);
    watch();
  };
  if (big()) bigPicture();
  else {
    const wait = new MutationObserver(() => { if (big()) { wait.disconnect(); bigPicture(); } });
    wait.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
}

const onWeb = !!location.hostname && location.hostname !== 'steamloopback.host';
if (!onWeb && !window.__drifterLoaded) {
  window.__drifterLoaded = true;
  // the in-game overlay: its screen, the recording timeline over it, each tool's window, and friends.
  // Told by the names Steam gives them, before the styles: the timeline covers the whole
  // screen, and with a background of ours nothing else could be seen or clicked
  if (/_uid[1-9]\d*$/.test(window.name)) {
    document.documentElement.dataset.drOv = /^desktopoverlay_/.test(window.name) ? 'main' : /^OverlayTimeline_/.test(window.name) ? 'line' : /^gamepadoverlay_/.test(window.name) ? 'pad' : /«/.test(window.name) ? 'tool' : /^(friendslist|chat)_/.test(window.name) ? 'people' : 'ask';
  }
  // menus and pop-ups open often and need little: css/small.css and two scripts (js/surfaces.js)
  window.__drSmall = /^(contextmenu|notificationtoasts)_/.test(window.name) && !document.documentElement.dataset.drOv;
  wear('base');
  wear(window.__drSmall ? 'small' : 'surfaces');
  // the theme's own styles go on first: they cover nearly everything in view
  worn.then(() => import('./styles/blue.js')).then((m) => m.noBlue()).catch(failed);
  start();
}
