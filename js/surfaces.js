// Drifter - the windows with a layout of their own, one file each in js/surfaces/.
// Each one is drawn from the data Steam's own window already holds; Steam's
// controls stay underneath and do the work. If the data is not where it is
// expected, nothing is drawn and Steam's own layout stays.
// Nothing is sent anywhere and nothing is stored.
import { quiet } from './common.js';
import { lanes } from './surfaces/bell.js';
import { toast } from './surfaces/popups.js';
import { start } from './surfaces/run.js';

// Steam makes a dozen menus as it starts and a window for every pop-up. They need the two
// above and no more; a whole window gets the rest, asked for all at once (files that only
// others import are named too, or they would load level by level). Steam's main window draws
// only Small Mode itself: everything else here opens in a window of its own
const REST = {
  properties: 'props', dlc: 'dlc', 'properties-pages': 'pages', recordings: 'recordings', servers: 'servers',
  'small-mode': 'smallMode', chat: 'chat', overlay: 'overlay',
  'chat-parts': '', 'tabs/artwork': '', 'tabs/controller': '', 'tabs/files': '', 'tabs/general': '', 'tabs/parts': '',
  'tabs/privacy': '', 'tabs/recording': '', 'tabs/updates': '', 'tabs/versions': '', '../lang/properties': '',
  '../lang/en/properties': '', '../lang/tr/properties': '', '../lang/en/overlay': '', '../lang/tr/overlay': ''
};
const part = (file) => import('./surfaces/' + file + '.js').catch((e) => { window.__drifterErr = file + ': ' + String(e).slice(0, 200); return {}; });

// the theme's settings open in a menu window: their file is asked for by the first one that shows them
let box = null;
function settings() {
  if (!document.getElementById('dr-s-set')) return;
  if (!box) box = part('settings-box');
  box.then((m) => { if (m.settingsBox) quiet('settings', m.settingsBox); });
}

if (!window.__drSurfaces && (!location.hostname || location.hostname === 'steamloopback.host')) {
  window.__drSurfaces = true;
  if (window.__drSmall) start(toast, lanes, settings);
  else if (/^SP Desktop_/.test(window.name)) part('small-mode').then((m) => start(...[m.smallMode].filter(Boolean)));
  else {
    const files = Object.keys(REST);
    Promise.all(files.map(part)).then((got) => start(toast, lanes, ...files.map((f, i) => got[i][REST[f]]).filter(Boolean)));
  }
}
