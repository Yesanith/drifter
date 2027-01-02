// Drifter - asks Steam's own services a question, the way its pages do.
import { quiet } from '../common.js';

const kits = new Map();

// Steam's message types for a question, found by their names in the code it has already loaded
async function parts(o, service, name) {
  const id = service + '_' + name;
  if (kits.has(id)) return kits.get(id);
  const load = new o.Function('u', 'return import(u)'), got = {};
  const is = new RegExp('return.C' + id + '_(Request|Response)\\W');
  for (const l of o.document.querySelectorAll('link[rel=modulepreload]')) {
    const all = await load(l.href);
    for (const k of Object.keys(all)) {
      const v = quiet('part', () => all[k]);
      if (typeof v !== 'function') continue;
      if (!got.Msg && typeof v.InitFromObject === 'function' && typeof v.InitFromMsg === 'function') got.Msg = v;
      else if (typeof v.deserializeBinary === 'function') { const m = is.exec(String(v)); if (m) got[m[1]] = v; }
    }
    if (got.Msg && got.Request && got.Response) { kits.set(id, got); return got; }
  }
  throw new Error(id + ': not found in this Steam');
}

export async function askSteam(o, service, name, question, how) {
  const { Msg, Request, Response } = await parts(o, service, name);
  const a = await o.StoreItemCache.GetServiceTransport().SendMsg(service + '.' + name + '#1', Msg.InitFromObject(Request, question), Response, how);
  if (!a.BSuccess()) throw new Error(service + '.' + name + ': ' + a.GetEResult());
  return a.Body().toObject();
}

// one of Steam's services by a function it has: they answer what the way above may not
const found = new Map();
function steamService(o, fn) {
  // the search is long: two that ask at once share it
  if (!found.has(fn)) { found.set(fn, findService(o, fn)); found.get(fn).catch(() => found.delete(fn)); }
  return found.get(fn);
}
async function findService(o, fn) {
  const load = new o.Function('u', 'return import(u)');
  for (const l of o.document.querySelectorAll('link[rel=modulepreload]')) {
    const all = await load(l.href);
    for (const k of Object.keys(all)) {
      const v = quiet('part', () => all[k]);
      if (v && typeof v === 'object' && quiet('part', () => typeof v[fn] === 'function' && typeof v[fn + 'Handler'] === 'object')) return v;
    }
  }
  throw new Error(fn + ': not found in this Steam');
}

// the clips of one game
export async function clipsOf(o, game) {
  const a = await (await steamService(o, 'GetClips')).GetClips({ game_id: game });
  if (!a.BSuccess()) throw new Error('clips: ' + a.GetEResult());
  return (a.Body().toObject().clip || []).filter((x) => !x.temporary).map((x) => ({ at: x.date_recorded || x.date_clipped, pic: x.thumbnail_url, ms: Number(x.duration_ms) || 0, clip: true, url: 'clip/' + x.clip_id }));
}
