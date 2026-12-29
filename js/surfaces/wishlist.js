// Drifter - the bell menu: which games of the wishlist are on sale.
import { askSteam } from './ask-steam.js';

const FRESH = 15 * 60e3, AGAIN = 60e3; // asked again after this long; sooner when it failed
let ids = null, askedAt = -1e9, busy = false;

async function ask(o) {
  const country = (o.location.href.match(/COUNTRY=([A-Z]{2})/) || location.href.match(/COUNTRY=([A-Z]{2})/) || [])[1];
  const a = await askSteam(o, 'Wishlist', 'GetWishlistSortedFiltered', {
    steamid: o.App.m_CurrentUser.strSteamID,
    context: { language: 'english', steam_realm: 1, ...(country && { country_code: country }) },
    filters: { min_discount_percent: 1 },
    sort_order: 3 // the deepest cuts first
  }, { bConstMethod: true, ePrivilege: 2 });
  return (a.items || []).map((x) => x.appid).filter(Boolean);
}

// the app ids as far as they are known (null: not yet); done() is called when there is news
export function wishSales(o, done) {
  if (!busy && Date.now() - askedAt > FRESH) {
    busy = true;
    ask(o).then((list) => { ids = list; askedAt = Date.now(); }, (e) => {
      window.__drifterErr = String(e).slice(0, 200);
      ids = ids || [];
      askedAt = Date.now() - FRESH + AGAIN;
    }).then(() => { busy = false; done(); });
  }
  return ids;
}
