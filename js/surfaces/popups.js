// Drifter - pop-ups: posters.
import { shared, quiet, PLAIN, locale, el, fiberOf } from '../common.js';
import { propsUp, texts, friendOf, friendName, friendPic, appName, storeItem, setImg, wideArt, friendPicBig, root } from './helpers.js';
import { S } from '../lang/windows.js';

// with game art: the art across the pop-up, the text on a strip below;
// without: the picture as a square on the left, name and text beside it
const PW = 340, PH = 132, STEAM_W = 283;

// Steam lines its pop-ups up from a list it keeps: the record for this window
// is given the poster's height, so the next pop-up clears it
function toastRecord() {
  const start = fiberOf(document.querySelector('.DesktopToastPopup'));
  for (let f = start, i = 0; f && i < 14; f = f.return, i++) {
    for (const v of [f, f.alternate]) {
      for (let h = v && v.memoizedState, n = 0; h && typeof h === 'object' && 'memoizedState' in h && n < 16; h = h.next, n++) {
        const m = h.memoizedState;
        if (!m || typeof m !== 'object' || typeof m.find !== 'function') continue;
        const rec = m.find((x) => x && x.m_popup === window);
        if (rec) return rec;
      }
    }
  }
  return null;
}

// the shortcut that opens the overlay, as set in Steam
function overlayKey(o) {
  const k = (quiet('key', () => o.settingsStore.GetClientSetting('overlay_key')) || [])[0];
  return (k && k.display_name) || '';
}

export function toast() {
  const pop = document.querySelector('.DesktopToastPopup');
  if (!pop || pop.parentElement.querySelector(':scope > #dr-poster')) return;
  const p = propsUp(pop, (x) => x.notification && x.notification.eType != null, 8);
  const o = shared();
  if (!p || !o) return;
  const n = p.notification, d = n.data || {};
  const get = (k) => quiet('get', () => (typeof d[k] === 'function' ? d[k]() : d[k]));
  const lines = texts(document.querySelector('.DesktopToastTemplate') || pop);
  const pics = [...pop.querySelectorAll('img')].map((i) => i.currentSrc || i.src).filter(Boolean);
  let body = {};
  if (n.eSource === 2) { try { body = JSON.parse(d.item.body_data || '{}'); } catch (e) { /* not JSON */ } }

  let tag = '', title = lines[1] || lines[0] || '', sub = lines.length > 1 ? lines[0] : '', app = body.appid || 0, pic = '';
  const type = n.eSource === 2 ? 's' + d.type : 'c' + n.eType;
  const friend = friendOf(o, get('steamid') || get('steamid_sender') || body.requestor_id || body.gifter_account || '');
  if (type === 'c3') {
    const game = get('game_name') || lines[lines.length - 1] || '';
    app = (friend && friend.persona && friend.persona.m_unGamePlayedAppID) || 0;
    const own = (o.appStore.allApps || []).find((a) => a.display_name === game);
    if (own) app = own.appid;
    tag = S.playing; title = game; sub = friendName(friend) || lines[0] || ''; pic = friendPic(friend) || pics[0];
  } else if (type === 'c4') { tag = S.online; title = friendName(friend) || lines[0] || ''; sub = lines.slice(1).join(' '); pic = friendPic(friend) || pics[0]; }
  else if (type === 'c8' || type === 'c9') { tag = S.message; title = lines.slice(1).join(type === 'c9' ? ': ' : ' ') || lines[0]; sub = lines[0]; pic = friendPic(friend) || pics[0]; }
  else if (type === 'c1') { tag = S.ready; app = get('appid') || 0; title = appName(o, app) || lines[1] || lines[0]; sub = lines.filter((l) => l !== title).join(' · '); }
  else if (type === 'c5') { tag = S.ach; pic = pics[0]; title = lines[0]; sub = lines.slice(1).join(' · '); }
  else if (type === 'c2' || type === 's5') { tag = S.invite; pic = friendPic(friend) || pics[0]; }
  else if (type === 's8') {
    const it = storeItem(o, app), b = it && quiet('price', () => it.GetBestPurchaseOption());
    tag = b && b.discount_pct ? '−' + b.discount_pct + '%' : (PLAIN ? S.sale : S.sale.toLocaleUpperCase(locale));
    title = appName(o, app) || title; sub = b && b.discount_pct ? b.formatted_final_price : lines.filter((l) => l !== title).join(' · ');
  } else {
    app = app || get('appid') || get('gameid') || 0;
    pic = pics[0] || '';
    if (lines.length === 1) { title = lines[0]; sub = ''; } else { title = lines[0]; sub = lines.slice(1).join(' · '); }
  }
  app = Number(app) || 0;

  const box = el('div');
  box.id = 'dr-poster';
  if (app) {
    box.append(setImg(el('img', 'art'), wideArt(o, app)));
    if (tag) box.append(el('span', 'tag', tag));
    box.append(el('div', 'txt', el('b', null, title), el('span', null, pic && setImg(el('img'), [pic]), el('span', null, sub))));
  } else {
    // a message or a game is the text and the friend the name; elsewhere the title is the name
    const said = type === 'c3' || type === 'c8' || type === 'c9' || type === 'c2' || type === 's5';
    // Steam's own messages of a single sentence (overlay hint, timer): that is the text, the key goes on top
    const alone = !said && !pic && (type === 'c33' || type === 'c38' || !sub);
    const name = el('b', null, alone ? 'STEAM' : said ? sub : title);
    if (alone) { box.classList.add('plain'); if (type === 'c33') tag = overlayKey(o); }
    if (friend) name.lang = ''; // names keep a plain capital I in Turkish too
    box.classList.add('noart');
    if (pic) {
      const img = el('img', 'art');
      img.onload = () => img.classList.toggle('small', img.naturalWidth < 100); // icons are not blown up
      box.append(setImg(img, [...friendPicBig(friend), pic]));
    }
    box.append(el('div', 'side', el('div', 'who', name, tag && el('span', null, tag)), el('p', null, said || alone ? title : sub)));
  }
  box.append(el('i', 'bar'));
  box.style.setProperty('--dr-life', (n.nToastDurationMS || 5000) + 'ms');
  pop.parentElement.append(box);
  root.classList.add('dr-toast');

  // the window: poster size, right edge kept where Steam puts it
  const W = window.SteamClient && window.SteamClient.Window;
  if (!W) return;
  if (!W.__drMove) {
    const move = W.MoveTo.bind(W);
    W.__drMove = move;
    const onRight = (x) => x + STEAM_W / 2 > (screen.availLeft || 0) + screen.availWidth / 2;
    quiet('wrap', () => { W.MoveTo = (x, y, dpi) => move(onRight(x) ? x - (PW - STEAM_W) : x, y, dpi); });
  }
  // Steam registers and sizes the window a little later: ask until both have settled
  let rec = null, tries = 0;
  const clock = window.opener || window;
  const settle = () => {
    if (window.closed) return;
    if (!rec) {
      rec = quiet('rec', toastRecord);
      window.__drToastRec = !!rec;
      if (rec) { rec.m_nToastHeight = PH; rec.m_nLastX = undefined; rec.m_nLastY = undefined; }
    }
    const fit = (w, h) => {
      const good = w === PW && h === PH;
      if (!good) {
        // a limit and a size sent together cancel out: the limit goes on its own turn
        if (tries % 6 === 0) quiet('max', () => W.SetMaxSize(PW, PH));
        else quiet('size', () => W.ResizeTo(PW, PH, true));
      }
      // Steam puts its own size back when another pop-up joins, so this goes on
      if (tries++ < 400) clock.setTimeout(settle, good && rec ? 200 : 40);
    };
    // the page's own idea of its size can be ahead of the window's
    if (W.GetWindowDimensions) W.GetWindowDimensions().then((d) => fit(Math.round(d.width / (window.devicePixelRatio || 1)), Math.round(d.height / (window.devicePixelRatio || 1))), () => fit(window.innerWidth, window.innerHeight));
    else fit(window.innerWidth, window.innerHeight);
  };
  settle();
}
