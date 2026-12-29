// Drifter - the bell menu: which games of the wishlist are on sale.
import { quiet } from '../common.js';

const FRESH = 15 * 60e3, AGAIN = 60e3; // asked again after this long; sooner when it failed
const NAME = 'GetWishlistSortedFiltered';
let ids = null, askedAt = -1e9, busy = false, kit = null;

// Steam's own message types for this question, found by their names in the code it has already loaded
async function parts(o) {
  if (kit) return kit;
  const load = new o.Function('u', 'return import(u)'), got = {};
  const is = new RegExp('return.CWishlist_' + NAME + '_(Request|Response)\\W');
  for (const l of o.document.querySelectorAll('link[rel=modulepreload]')) {
    const all = await load(l.href);
    for (const k of Object.keys(all)) {
      const v = quiet('part', () => all[k]);
      if (typeof v !== 'function') continue;
      if (!got.Msg && typeof v.InitFromObject === 'function' && typeof v.InitFromMsg === 'function') got.Msg = v;
      else if (typeof v.deserializeBinary === 'function') { const m = is.exec(String(v)); if (m) got[m[1]] = v; }
    }
    if (got.Msg && got.Request && got.Response) return (kit = got);
  }
  throw new Error('wishlist: not found in this Steam');
}

async function ask(o) {
  const { Msg, Request, Response } = await parts(o);
  const country = (o.location.href.match(/COUNTRY=([A-Z]{2})/) || location.href.match(/COUNTRY=([A-Z]{2})/) || [])[1];
  const q = Msg.InitFromObject(Request, {
    steamid: o.App.m_CurrentUser.strSteamID,
    context: { language: 'english', steam_realm: 1, ...(country && { country_code: country }) },
    filters: { min_discount_percent: 1 },
    sort_order: 3 // the deepest cuts first
  });
  const a = await o.StoreItemCache.GetServiceTransport().SendMsg('Wishlist.' + NAME + '#1', q, Response, { bConstMethod: true, ePrivilege: 2 });
  if (!a.BSuccess()) throw new Error('wishlist: ' + a.GetEResult());
  return (a.Body().toObject().items || []).map((x) => x.appid).filter(Boolean);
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
