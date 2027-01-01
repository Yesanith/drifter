// Drifter - a game's page: what Steam knows about the game. Steam's own page is still there
// behind the new one and has asked for most of it; it is read where Steam keeps it.
import { fiberOf, quiet, TR } from '../common.js';
import { steamService } from '../surfaces/ask-steam.js';
import { hltbCall } from './hltb.js';

let again = () => {}; // draws the page again once an answer is here
export const whenKnown = (fn) => { again = fn; };
const kept = new Map(); // answers by game: { at, value }
// asks once, and again when the answer is older than the given time; meanwhile the old one is shown
function ask(key, minutes, fn) {
  let k = kept.get(key);
  if (!k || Date.now() - k.at > minutes * 60e3) {
    k = { at: Date.now(), value: k && k.value };
    kept.delete(key);
    kept.set(key, k);
    if (kept.size > 80) kept.delete(kept.keys().next().value); // the oldest: a long evening can visit many games
    const keep = (v) => { k.value = v === undefined ? null : v; again(); };
    Promise.resolve(quiet(key, fn)).then(keep, (e) => { window.__drifterErr = key + ': ' + String(e).slice(0, 200); k.at = Date.now() - minutes * 60e3 + 60e3; if (k.value === undefined) keep(null); });
  }
  return k.value;
}

// the answers Steam's page has got from its servers
let client = null;
function answers(head, test) {
  if (!client) {
    for (let f = fiberOf(document.querySelector('.MainPanel .PlayBar')); f && !client; f = f.return) {
      const p = f.memoizedProps;
      for (const v of p ? [p.client, p.value] : []) if (v && typeof v === 'object' && typeof v.getQueryCache === 'function') client = v;
    }
  }
  const all = client ? client.getQueryCache().findAll({ queryKey: head }).filter((q) => test(q.queryKey)) : [];
  const hit = all.find((q) => q.state.data !== undefined);
  return hit ? hit.state.data : all.some((q) => q.state.status === 'error') ? null : undefined; // null: Steam asked and got nothing
}

export const detailsOf = (o, id) => quiet('details', () => o.appDetailsStore.GetAppDetails(id)) || null;
export const isShortcut = (app) => !!app && app.app_type === 1073741824;

// every achievement of the game: the rarest last
export function achievements(o, id) {
  const d = detailsOf(o, id), a = d && d.achievements;
  if (!a || !a.nTotal) return null;
  const all = ask('ach' + id + ':' + a.nAchieved, 30, async () => {
    const r = await o.SteamClient.Apps.GetMyAchievementsForApp(String(id));
    return (r && r.data && r.data.rgAchievements) || [];
  });
  const list = all || [];
  return {
    known: all !== undefined,
    total: a.nTotal, have: a.nAchieved,
    got: list.filter((x) => x.bAchieved).sort((x, y) => y.rtUnlocked - x.rtUnlocked),
    left: list.filter((x) => !x.bAchieved).sort((x, y) => (y.flAchieved || 0) - (x.flAchieved || 0))
  };
}

// friends and this game: { now, lately, before, own, wish }, each a list of { id, name, pic, min }
export function friendsOf(o, id) {
  const answer = answers(['FriendsGameplayInfo'], (k) => k.includes(id)), r = answer || {};
  const people = new Map();
  for (const f of (o.friendStore && o.friendStore.allFriends) || []) {
    const p = f.persona;
    if (!p || !p.m_steamid) continue;
    const sid = p.m_steamid.ConvertTo64BitString();
    people.set(sid, { id: sid, name: f.display_name || p.m_strPlayerName || '', pic: p.avatar_url_medium || p.avatar_url || '', here: Number(p.m_unGamePlayedAppID) === id });
  }
  const now = [...people.values()].filter((f) => f.here), seen = new Set(now.map((f) => f.id));
  const pick = (list, field) => (list || []).map((x) => {
    const f = people.get(String(x.steamid));
    if (!f || seen.has(f.id)) return null;
    seen.add(f.id);
    return { ...f, min: x[field] || 0, all: x.minutes_played_forever || 0 };
  }).filter(Boolean).sort((a, b) => b.min - a.min);
  const lately = pick(r.played_recently, 'minutes_played'), before = pick(r.played_ever, 'minutes_played_forever');
  return { known: answer !== undefined, now, lately, before, own: pick(r.owns), wish: pick(r.in_wishlist), people };
}

// what friends did in the game, newest first, and the game's news
const DID = { 2: 'ach', 3: 'got', 9: 'wish', 10: 'rec', 13: 'shot', 14: 'video', 16: 'status', 30: 'first' };
export function activity(o, id, people) {
  const a = quiet('activity', () => o.appActivityStore.GetAppActivity(id)), events = [], news = [];
  for (const day of (a && a.appActivityByDay) || []) {
    for (const e of day.allEvents || []) {
      if (e.eEventType > 1000) {
        const p = e.m_preview;
        if (p && p.strTitle) news.push({ id: p.gid, title: p.strTitle, at: p.rtPostTime || e.rtEventTime, text: p.strSummary || p.strSubTitle || '', pics: [...new Set(p.rgCapsuleImages || [])] });
        continue;
      }
      const who = e.steamIDActor && people.get(e.steamIDActor.ConvertTo64BitString()), did = e.bIsGameActivity ? 'cards' : DID[e.eEventType];
      if (!who || !did) continue;
      const shots = e.m_rgScreenshots || [], ach = e.m_rgAchievements || [];
      const said = did === 'status' && quiet('status', () => e.GetUserStatus().statusText);
      if (did === 'status' && !said) continue;
      events.push({
        who, did, said, at: e.rtEventTime, n: shots.length || ach.length || 1,
        pics: (shots.length ? shots.map((s) => s.preview && (s.preview.preview_url || s.preview.previewURL || s.preview.strPreviewURL)) : ach.map((x) => x.strImage)).filter(Boolean),
        titles: ach.map((x) => x.strName).filter(Boolean)
      });
    }
  }
  const late = (x, y) => y.at - x.at;
  return { events: events.sort(late), news: news.sort(late) };
}
// Steam's own box for a word to friends, which does the posting
export function poster(stock) {
  for (let f = stock && fiberOf(stock.querySelector('textarea')), i = 0; f && i < 60; f = f.return, i++) {
    if (f.stateNode && typeof f.stateNode.OnPostStatusClicked === 'function') return (text) => f.stateNode.OnPostStatusClicked(text);
  }
  return null;
}

// screenshots on this computer and on Steam, and clips: newest first
export function media(o, id, app) {
  const game = String((app && app.gameid) || id), list = [], seen = new Set();
  const here = answers(['screenshots', 'local'], () => true), there = answers(['screenshots', 'remote'], (k) => k[2] && k[2].listSource && String(k[2].listSource.gameid) === game);
  for (const x of Object.values((here && here.screenshots) || {})) {
    if (String(x.strGameID) !== game || !x.local) continue;
    if (x.local.bUploaded) seen.add(String(x.local.ugcHandle));
    list.push({ at: x.rtCreated || x.local.nCreated, pic: x.local.strUrl, local: true, url: 'screenshots/' + game + '/' + (x.local.bUploaded && x.local.ugcHandle ? x.local.ugcHandle : game + '_' + x.local.hHandle) });
  }
  for (const page of (there && there.pages) || []) {
    for (const x of Object.values(page.screenshots || {})) {
      if (seen.has(String(x.id)) || !x.remote) continue;
      list.push({ at: x.rtCreated || x.remote.time_created, pic: x.strUrl || x.remote.file_url, small: x.remote.preview_url, url: 'screenshots/' + game + '/' + x.id });
    }
  }
  const shots = Math.max(list.length, Number(there && there.pages && there.pages[0] && there.pages[0].cTotal) || 0);
  const clips = ask('clips' + game, 5, async () => {
    const a = await (await steamService(o, 'GetClips')).GetClips({ game_id: game });
    if (!a.BSuccess()) throw new Error('clips: ' + a.GetEResult());
    return (a.Body().toObject().clip || []).filter((x) => !x.temporary).map((x) => ({ at: x.date_recorded || x.date_clipped, pic: x.thumbnail_url, ms: Number(x.duration_ms) || 0, clip: true, url: 'clip/' + x.clip_id }));
  }) || [];
  return { game, shots, clips: clips.length, list: [...list, ...clips].sort((a, b) => b.at - a.at) };
}

// the DLC the store has for the game, as Steam's page asks for it
export function storeDlc(id) {
  const r = answers(['StoreQueryStore'], (k) => { const f = k[1] && k[1].filters; return f && f.type_filters && f.type_filters.include_dlc && f.parent_appids && f.parent_appids[0] === id; });
  const items = (r && (r.m_Items || (r.GetItems && quiet('items', () => r.GetItems())))) || [];
  return items.filter((x) => x && x.GetAppID && x.GetName());
}

export const workshop = (o, id) => quiet('workshop', () => o.workshopStore.GetSubscribedItems(id)) || [];
export function badge(o, id) {
  const b = quiet('badge', () => o.badgeStore.GetBadgeData(id));
  return b && b.rgCards && b.rgCards.length ? b : null;
}
export const notes = (app, id) => answers(['GameNotes'], (k) => k[1] === 'NotesByAppID' ? k[2] === id : isShortcut(app) && k[1] === 'NotesForShortcut' && String(k[2]).trim() === app.display_name.trim()) || [];
export const review = (o, id) => quiet('review', () => o.appReviewStore.GetStoredReview(id)) || null;

// popular posts from the game's community, as Steam's page asks for them
export function posts(id) {
  const lang = TR ? 'turkish' : 'english';
  return ask('posts' + id, 20, async () => {
    const q = new URLSearchParams({ origin: 'https://steamloopback.host', p: 1, filterLanguage: lang, languageTag: lang, nMaxInappropriateScore: 1 });
    for (const s of [2, 4, 3, 9]) q.append('rgSections[]', s);
    const r = await fetch('https://steamcommunity.com/library/appcommunityfeed/' + id + '?' + q, { credentials: 'include' });
    if (!r.ok) throw new Error('posts: ' + r.status);
    return ((await r.json()).hub || []).filter((x) => x.published_file_id && !x.spoiler_tag && !x.maybe_inappropriate_sex && !x.maybe_inappropriate_violence);
  });
}

// hours to finish the game, when the HLTB plugin is there
export function toBeat(id, name) {
  if (!document.documentElement.classList.contains('hltb-for-millennium')) return null;
  const r = ask('hltb' + id, 24 * 60, async () => {
    const get = (force) => hltbCall('GetHltbData', { app_id: id, fallback_name: name, force_refresh: force }), had = await get(false);
    return had && had.isStale ? (await get(true).catch(() => null)) || had : had;
  });
  return r && r.data && r.data.comp_main > 0 ? r.data : null;
}
