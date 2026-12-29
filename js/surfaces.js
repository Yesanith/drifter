// Drifter - the windows with a layout of their own, one file each in js/surfaces/.
// Each one is drawn from the data Steam's own window already holds; Steam's
// controls stay underneath and do the work. If the data is not where it is
// expected, nothing is drawn and Steam's own layout stays.
// Nothing is sent anywhere and nothing is stored.
import { lanes } from './surfaces/bell.js';
import { chat } from './surfaces/chat.js';
import { dlc } from './surfaces/dlc.js';
import { overlay } from './surfaces/overlay.js';
import { toast } from './surfaces/popups.js';
import { pages } from './surfaces/properties-pages.js';
import { props } from './surfaces/properties.js';
import { recordings } from './surfaces/recordings.js';
import { start } from './surfaces/run.js';
import { servers } from './surfaces/servers.js';
import { smallMode } from './surfaces/small-mode.js';
import { millennium } from './surfaces/themes-page.js';

if (!window.__drSurfaces && (!location.hostname || location.hostname === 'steamloopback.host')) {
  window.__drSurfaces = true;
  start(toast, lanes, props, dlc, pages, recordings, servers, smallMode, millennium, chat, overlay);
}
