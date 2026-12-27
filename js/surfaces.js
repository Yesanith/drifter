// Drifter - the windows with a layout of their own:
//   the bell menu (lanes), pop-ups (posters), game properties, Recordings,
//   Game Servers, Small Mode, Millennium's themes page and chat.
// Each one is drawn from the data Steam's own window already holds; Steam's
// controls stay underneath and do the work. If the data is not where it is
// expected, nothing is drawn and Steam's own layout stays.
// Nothing is sent anywhere and nothing is stored.
(function () {
  if (window.__drSurfaces) { if (!window.__drSurfaces.reload) return; window.__drSurfaces.stop(); }
  if (location.hostname && location.hostname !== 'steamloopback.host') return;

  /* ─── shared helpers ─── */
  const root = document.documentElement;
  // the address names the language only until the first page change; after that Steam is asked
  const LANG = (location.href.match(/LANGUAGE=([a-z_]+)/i) || [])[1] || (() => {
    try { return /^tr/.test(window.opener.LocalizationManager.m_rgLocalesToUse[0]) && 'turkish'; } catch (e) { return ''; }
  })() || 'english';
  const TR = LANG === 'turkish';
  const S = TR ? {
    sale: 'İndirimde', people: 'Kişiler', steam: 'Steam', readAll: 'TÜMÜNÜ GÖRÜNTÜLE →', none: 'Yeni bildirim yok', noneSub: 'İndirimler, arkadaşlar ve Steam haberleri burada görünür.',
    open: 'AÇ', friendAsk: 'arkadaşın olmak istiyor', gift: 'sana bir hediye gönderdi', comment: 'yorum yaptı', playing: 'OYUNDA', online: 'ÇEVRİMİÇİ', message: 'MESAJ', ready: 'HAZIR', saved: 'KAYDEDİLDİ', ach: 'BAŞARIM', invite: 'DAVET', clip: 'KLİP',
    onDisk: 'DİSKTE', drive: 'SÜRÜCÜ', version: 'SÜRÜM', played: 'SON OYNAMA', hours: 'SÜRE', pub: 'Genel', notInst: 'YÜKLÜ DEĞİL',
    items: 'ÖĞE', clips: 'KLİP', shots: 'GÖRÜNTÜ', today: 'Bugün', yesterday: 'Dün', openClip: 'KLİBİ AÇ', openShot: 'GÖRÜNTÜYÜ AÇ', game: 'Oyun', len: 'Uzunluk', size: 'Boyut', res: 'Çözünürlük', when: 'Tarih', older: 'DAHA ESKİ GÜNLER', allGames: 'TÜM OYUNLAR', list: 'IZGARA', days: 'GÜNLER', noMedia: 'Henüz kayıt ya da ekran görüntüsü yok', shot: 'Ekran görüntüsü', clipOne: 'Klip',
    servers: 'sunucu yanıt verdi', searching: 'aranıyor', search: 'ARA', stop: 'DUR', pick: 'Bir oyun seç', pickSub: 'Sunucuları görmek için yukarıdan bir oyun seç.', ping: 'ping', any: 'hepsi', full: 'dolu olmayan', empty: 'oyuncu olan', pass: 'parolasız', secure: 'VAC korumalı', name: 'sunucu adı_', map: 'harita_', join: 'BAĞLAN', info: 'AYRINTILAR', players: 'Oyuncular', noPlayers: 'Şu an kimse yok', locked: 'PAROLA', vac: 'VAC korumalı', noVac: 'VAC yok', more: 'DAHA FAZLA', sort: { ping: 'EN YAKIN', players: 'EN KALABALIK', name: 'AD' }, zero: 'Bu filtrelerle sunucu bulunamadı', unasked: 'Aramaya hazır', loading: 'YÜKLENİYOR', andMore: (n) => 've ' + n + ' kişi daha',
    playedToday: 'BUGÜN OYNANDI', lastPlayed: 'SON OYNANAN', friendsOn: (n) => n + ' arkadaş çevrimiçi', idle: 'BOŞTA', downloading: 'İNDİRİLİYOR', play: 'OYNA', install: 'YÜKLE',
    preview: 'Önizleme', by: 'Yapan:', customize: 'TEMA AYARLARI', inUse: 'KULLANIMDA', h: ' SA'
  } : {
    sale: 'On sale', people: 'People', steam: 'Steam', readAll: 'VIEW ALL →', none: 'Nothing new', noneSub: 'Sales, friends and Steam news show up here.',
    open: 'OPEN', friendAsk: 'wants to be friends', gift: 'sent you a gift', comment: 'left a comment', playing: 'PLAYING', online: 'ONLINE', message: 'MESSAGE', ready: 'READY', saved: 'SAVED', ach: 'ACHIEVEMENT', invite: 'INVITE', clip: 'CLIP',
    onDisk: 'ON DISK', drive: 'DRIVE', version: 'VERSION', played: 'LAST PLAYED', hours: 'PLAYTIME', pub: 'Public', notInst: 'NOT INSTALLED',
    items: 'ITEMS', clips: 'CLIPS', shots: 'SHOTS', today: 'Today', yesterday: 'Yesterday', openClip: 'OPEN CLIP', openShot: 'OPEN SCREENSHOT', game: 'Game', len: 'Length', size: 'Size', res: 'Resolution', when: 'Taken', older: 'OLDER DAYS', allGames: 'ALL GAMES', list: 'GRID', days: 'DAYS', noMedia: 'No recordings or screenshots yet', shot: 'Screenshot', clipOne: 'Clip',
    servers: 'servers answered', searching: 'searching', search: 'SEARCH', stop: 'STOP', pick: 'Pick a game', pickSub: 'Choose a game above to see its servers.', ping: 'ping', any: 'any', full: 'not full', empty: 'has players', pass: 'no password', secure: 'VAC secured', name: 'server name_', map: 'map_', join: 'JOIN SERVER', info: 'DETAILS', players: 'Players', noPlayers: 'Nobody here right now', locked: 'PASSWORD', vac: 'VAC secured', noVac: 'no VAC', more: 'SHOW MORE', sort: { ping: 'CLOSEST', players: 'FULLEST', name: 'NAME' }, zero: 'No servers match these filters', unasked: 'Ready to search', loading: 'LOADING', andMore: (n) => 'and ' + n + ' more',
    playedToday: 'PLAYED TODAY', lastPlayed: 'LAST PLAYED', friendsOn: (n) => n + (n === 1 ? ' friend online' : ' friends online'), idle: 'IDLE', downloading: 'DOWNLOADING', play: 'PLAY', install: 'INSTALL',
    preview: 'Preview', by: 'by', customize: 'THEME OPTIONS', inUse: 'IN USE', h: ' H'
  };
  const locale = TR ? 'tr-TR' : undefined;

  // Steam's stores live in the context that opened this window
  function shared() {
    for (const w of [window.opener, window]) {
      try { if (w && w.appStore && w.SteamClient) return w; } catch (e) { /* another origin */ }
    }
    return null;
  }
  const el = (tag, cls, ...kids) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (tag === 'button') e.type = 'button';
    for (const k of kids) if (k != null && k !== false) e.append(k);
    return e;
  };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.addEventListener('click', fn); return b; };
  const quiet = (name, fn) => { try { return fn(); } catch (e) { window.__drSurfErr = name + ': ' + String((e && e.stack) || e).slice(0, 400); return undefined; } };
  const openUrl = (o, url) => o.SteamClient.URL.ExecuteSteamURL(url);

  // the React element behind a DOM node, and the first ancestor whose props pass a test
  const fiberOf = (n) => { const k = n && Object.keys(n).find((x) => x.startsWith('__reactFiber')); return k ? n[k] : null; };
  function propsUp(n, test, max) {
    for (let f = fiberOf(n), i = 0; f && i < (max || 60); f = f.return, i++) {
      const p = f.memoizedProps;
      if (p && typeof p === 'object' && test(p)) return p;
    }
    return null;
  }

  function setImg(img, urls) {
    const list = urls.filter(Boolean);
    let i = 0;
    const next = () => { if (i >= list.length) { img.onerror = null; img.classList.add('dr-noimg'); return; } img.src = list[i++]; };
    img.onerror = next;
    next();
    return img;
  }
  const CDN = (id) => 'https://shared.steamstatic.com/store_item_assets/steam/apps/' + id;
  const storeItem = (o, id) => quiet('item', () => o.StoreItemCache.GetApp(Number(id))) || null;
  const askStore = (o, id) => quiet('ask', () => {
    const p = o.StoreItemCache.QueueAppRequest(Number(id), { include_assets: true, include_release: true });
    return p && p.then ? p : Promise.resolve();
  }) || Promise.resolve();
  function wideArt(o, id) {
    const it = storeItem(o, id), a = it && it.GetAssets && it.GetAssets();
    return [
      '/assets/' + id + '/library_hero.jpg',
      a && quiet('hero', () => a.GetLibraryHeroURL()), a && quiet('main', () => a.GetMainCapsuleURL()),
      CDN(id) + '/library_hero.jpg', a && quiet('hdr', () => a.GetHeaderURL()), CDN(id) + '/header.jpg'
    ];
  }
  function capsuleArt(o, id) {
    const it = storeItem(o, id), a = it && it.GetAssets && it.GetAssets();
    return [a && quiet('main', () => a.GetMainCapsuleURL()), a && quiet('hdr', () => a.GetHeaderURL()), CDN(id) + '/header.jpg', CDN(id) + '/library_hero.jpg'];
  }
  const appOf = (o, id) => quiet('app', () => o.appStore.GetAppOverviewByAppID(Number(id))) || null;
  const appName = (o, id) => { const a = appOf(o, id), s = !a && storeItem(o, id); return a ? a.display_name : s ? s.GetName() : ''; };
  function friendOf(o, id64) {
    return quiet('friend', () => (o.friendStore.allFriends || []).find((f) => String(f.steamid64 || (f.persona && f.persona.m_steamid && f.persona.m_steamid.ConvertTo64BitString())) === String(id64) || String(f.accountid) === String(id64))) || null;
  }
  const friendName = (f) => (f && (f.display_name || (f.persona && f.persona.m_strPlayerName))) || '';
  const friendPic = (f) => (f && f.persona && (f.persona.avatar_url_medium || f.persona.avatar_url)) || '';
  // the large picture first (184 px), for places wider than Steam's 64 px one
  const friendPicBig = (f) => { const p = friendPic(f); return [f && f.persona && f.persona.avatar_url_full, /_medium\./.test(p) && p.replace('_medium.', '_full.'), p]; };
  const hrs = (m) => (m ? (m >= 6000 ? Math.round(m / 60) + '' : Math.max(m / 60, 0.1).toFixed(1)) : '0');

  function ago(rt) {
    const d = new Date(rt * 1000), now = new Date();
    const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    const t = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    if (days <= 0) return S.today + ' ' + t;
    if (days === 1) return S.yesterday + ' ' + t;
    return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  }

  // the visible pieces of text inside a Steam element, in order
  function texts(node) {
    const out = [];
    if (!node) return out;
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const v = n.nodeValue.replace(/\s+/g, ' ').trim();
      if (v && !n.parentElement.closest('.Timestamp, style, title')) out.push(v);
    }
    return out;
  }

  /* ═══════════ the bell menu: three lanes ═══════════ */
  const SALES = new Set([6, 7, 8]);
  const PEOPLE = new Set([2, 3, 5, 9, 12, 13, 16, 17, 18, 19]);
  let trayHook = null;
  const asked = new Set();

  function lanes() {
    const head = document.querySelector('.NotificationHeader');
    const host = head && head.parentElement;
    const o = shared();
    if (!host || !o || !o.NotificationStore) return;
    const store = o.NotificationStore;
    if (!trayHook) {
      trayHook = quiet('tray', () => store.m_cbkNotificationTray.Register(() => setTimeout(lanesSoon, 50))) || { Unregister() {} };
    }
    // Steam's own rows, by notification: a press on a card is passed to its row
    const rows = new Map();
    for (const r of document.querySelectorAll('.NotificationMenuItem')) {
      const p = propsUp(r, (x) => x.group && x.group.notifications, 6) || (r.firstElementChild && propsUp(r.firstElementChild, (x) => x.group && x.group.notifications, 6));
      if (p) rows.set(String(p.group.notifications[0].notificationID), r);
    }
    const list = [];
    for (const g of store.m_rgNotificationTray || []) {
      const n = g.notifications[0];
      const item = n && n.data && n.data.item;
      if (n.eSource !== 2 || !item) continue;
      let body = {};
      try { body = JSON.parse(item.body_data || '{}'); } catch (e) { /* not JSON */ }
      const row = rows.get(String(n.notificationID));
      list.push({ id: String(n.notificationID), type: n.data.type || item.notification_type, body, fresh: !item.read && !!n.bNewIndicator, at: item.timestamp || n.rtCreated, row, lines: texts(row) });
    }
    const idsOf = (x) => (Array.isArray(x.body.appids) && x.body.appids.length ? x.body.appids : [x.body.appid]).filter(Boolean);
    const priceKey = (x) => (SALES.has(x.type) ? idsOf(x).filter((id) => storeItem(o, id)).length : 0);
    const nameKey = (x) => (x.type === 5 && x.body.requestor_id ? friendName(quiet('player', () => o.friendStore.GetFriendState(Number(x.body.requestor_id)))) : '');
    const key = list.map((x) => [x.id, x.fresh ? 1 : 0, x.lines.length, priceKey(x), nameKey(x)].join(':')).join('|') || 'none';
    let box = host.querySelector(':scope > #dr-lanes');
    if (box && box.dataset.key === key) return;
    if (!box) { box = el('div'); box.id = 'dr-lanes'; host.append(box); }
    box.dataset.key = key;
    box.textContent = '';
    root.classList.add('dr-lanes-on');

    const press = (x, url) => () => {
      const t = x.row && (x.row.querySelector('[role=button], .Focusable, a, button') || x.row.firstElementChild);
      if (t) t.click(); else openUrl(o, url || 'steam://openurl/https://steamcommunity.com/my/notifications');
    };
    const sales = [], people = [], other = [];
    for (const x of list) (SALES.has(x.type) ? sales : PEOPLE.has(x.type) ? people : other).push(x);

    // sales: one card per game, the deepest cuts first
    const deals = [];
    for (const x of sales) {
      const ids = idsOf(x);
      if (!ids.length) { other.push(x); continue; }
      for (const id of ids) {
        if (deals.some((d) => d.id === String(id))) continue;
        const it = storeItem(o, id), p = it && quiet('price', () => it.GetBestPurchaseOption());
        if (!it && !asked.has(id)) { asked.add(id); askStore(o, id).then(() => setTimeout(lanesSoon, 100)); }
        deals.push({ x, id: String(id), name: appName(o, id) || x.lines[1] || x.lines[0] || '', cut: (p && p.discount_pct) || 0, now: (p && p.formatted_final_price) || '', was: (p && p.discount_pct && p.formatted_original_price) || '' });
      }
    }
    deals.sort((a, b) => b.cut - a.cut);

    const lane = (title, n, cls, kids) => el('section', 'dr-lane ' + cls, el('header', null, el('h2', null, title), el('span', null, String(n))), ...kids);
    const cols = [];
    if (deals.length) {
      const cards = deals.slice(0, 12).map((d, i) => {
        const c = btn('dr-deal' + (i === 0 ? ' big' : i > 1 ? ' half' : '') + (d.x.fresh ? ' fresh' : ''), null, d.x.row && deals.filter((q) => q.x === d.x).length === 1 ? press(d.x) : () => openUrl(o, 'steam://store/' + d.id));
        c.append(setImg(el('img'), capsuleArt(o, d.id)));
        if (d.cut) c.append(el('span', 'dr-cut', '−' + d.cut + '%'));
        c.append(el('span', 'dr-deal-foot', el('span', 'nm', d.name), el('span', 'pr', d.was && el('s', null, d.was), d.now)));
        return c;
      });
      cols.push(lane(S.sale, deals.length, 'sales', [el('div', 'dr-deals', ...cards)]));
    }
    if (people.length) {
      const cards = people.slice(0, 8).map((x) => {
        const b = x.body;
        const from = b.requestor_id || b.gifter_account || b.account_id || b.steamid || '';
        const f = friendOf(o, from) || (Number(from) > 0 && Number(from) < 4294967296 && quiet('player', () => o.friendStore.GetFriendState(Number(from)))) || null;
        if (f && f.LoadIfNecessary) quiet('load', () => f.LoadIfNecessary());
        const own = x.row && x.row.querySelector('img');
        const pic = el('span', 'pic', friendPic(f) ? setImg(el('img'), [friendPic(f)]) : own && own.src ? setImg(el('img'), [own.src]) : null);
        const what = x.type === 5 ? S.friendAsk : x.type === 2 ? S.gift : x.type === 3 ? (b.title || S.comment) : (x.lines[1] || '');
        const card = el('div', 'dr-person' + (x.fresh ? ' fresh' : ''), el('div', 'who', pic, el('span', 'tx', el('b', null, friendName(f) || (x.lines[0] || '').replace(/ (sent you|wants|size|seni|sana|arkadaş).*$/i, '') || S.people), el('span', null, what))));
        const acts = el('div', 'acts');
        const real = x.row ? [...x.row.querySelectorAll('button')].filter((q) => q.textContent.trim()) : [];
        if (real.length) real.slice(0, 2).forEach((q, i) => acts.append(btn(i === 0 ? 'go' : '', q.textContent.trim(), (e) => { e.stopPropagation(); q.click(); })));
        else acts.append(btn('', S.open, press(x, x.type === 5 ? 'steam://openurl/https://steamcommunity.com/my/friends/pending' : '')));
        card.append(acts);
        return card;
      });
      cols.push(lane(S.people, people.length, 'people', cards));
    }
    if (other.length) {
      cols.push(lane(S.steam, other.length, 'steam', other.slice(0, 10).map((x) => {
        const l = x.lines.length ? x.lines : [x.body.title || x.body.body || 'Steam'];
        return btn('dr-sys' + (x.fresh ? ' fresh' : ''), el('span', null, el('i', null, ago(x.at)), el('b', null, l[0]), l[1] && el('span', null, l.slice(1).join(' · '))), press(x));
      })));
    }
    root.style.setProperty('--dr-lanes-w', (cols.length === 0 ? 380 : cols.length === 1 ? 400 : cols.length === 2 ? 700 : 980) + 'px');
    const all = document.querySelector('.AllNotificationsButton');
    box.append(
      cols.length ? el('div', 'dr-lanes-row n' + cols.length, ...cols) : el('div', 'dr-lanes-none', el('b', null, S.none), el('span', null, S.noneSub)),
      el('footer', null, btn('', S.readAll, () => { if (all) all.click(); else openUrl(o, 'steam://openurl/https://steamcommunity.com/my/notifications'); }))
    );
  }
  let laneT = 0;
  const lanesSoon = () => { clearTimeout(laneT); laneT = setTimeout(() => quiet('lanes', lanes), 0); };

  /* ═══════════ pop-ups: posters ═══════════ */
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

  function toast() {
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
      tag = b && b.discount_pct ? '−' + b.discount_pct + '%' : S.sale.toLocaleUpperCase(locale);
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
      const name = el('b', null, said ? sub : title);
      if (friend) name.lang = ''; // names keep a plain capital I in Turkish too
      box.classList.add('noart');
      if (pic) {
        const img = el('img', 'art');
        img.onload = () => img.classList.toggle('small', img.naturalWidth < 100); // icons are not blown up
        box.append(setImg(img, [...friendPicBig(friend), pic]));
      }
      box.append(el('div', 'side', el('div', 'who', name, tag && el('span', null, tag)), el('p', null, said ? title : sub)));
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

  /* ═══════════ game properties: a header sheet with tabs across the top ═══════════ */
  function props() {
    const dlg = document.querySelector('.PagedSettingsDialog.AppProperties') || document.querySelector('html.MillenniumWindow_GameProperties .PagedSettingsDialog');
    const tab = dlg && dlg.querySelector('[role=tab][id*="/app/"]');
    const id = tab && (tab.id.match(/\/app\/(\d+)\/properties/) || [])[1];
    const o = shared();
    if (!id || !o) return;
    const app = appOf(o, id), d = quiet('details', () => o.appDetailsStore.GetAppDetails(Number(id))) || {};
    const disk = Number(d.lDiskUsageBytes || (app && app.size_on_disk) || 0);
    const facts = [
      [S.onDisk, disk ? bytes(disk) : S.notInst],
      disk && d.strInstallFolder ? [S.drive, d.strInstallFolder.slice(0, 2)] : null,
      d.strSelectedBeta ? [S.version, d.strSelectedBeta === 'public' ? S.pub : d.strSelectedBeta] : null,
      app && app.rt_last_time_played ? [S.played, new Date(app.rt_last_time_played * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'short' })] : null,
      app ? [S.hours, hrs(app.minutes_playtime_forever) + S.h] : null
    ].filter(Boolean);
    const key = id + JSON.stringify(facts);
    let box = dlg.querySelector(':scope > #dr-s-props');
    if (box && box.dataset.key === key) return;
    if (!box) { box = el('div'); box.id = 'dr-s-props'; dlg.prepend(box); root.classList.add('dr-props-on'); }
    box.dataset.key = key;
    box.replaceChildren(
      setImg(el('img', 'art'), wideArt(o, id)),
      el('div', 'foot', el('h1', null, appName(o, id) || document.title), el('div', 'facts', ...facts.map(([k, v]) => el('span', null, el('i', null, k), el('b', null, v)))))
    );
    if (window.innerWidth < 980 && !window.__drPropSized) {
      window.__drPropSized = true;
      quiet('size', () => window.SteamClient.Window.ResizeTo(1000, 680, true));
    }
  }
  function bytes(n) {
    const u = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    while (n >= 1024 && i < 4) { n /= 1024; i++; }
    return n.toLocaleString(locale, { maximumFractionDigits: n >= 100 || i < 3 ? 0 : 1 }) + ' ' + u[i];
  }

  /* ═══════════ Recordings: a stage and one track per day ═══════════ */
  const rec = { sel: null, game: '', grid: false, asked: 0 };
  const dayKey = (d) => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  function recordings() {
    let box = document.querySelector('#dr-s-rec');
    const page = document.querySelector('#root-clipmanager');
    if (!page) return;
    const grid = page.querySelector('[role=grid]');
    const o = shared();
    const p = grid && o && (propsUp(grid, (x) => Array.isArray(x.items) && x.renderItem && 'bHasNextPage' in x) || propsUp(grid.querySelector('[role=gridcell]'), (x) => Array.isArray(x.items) && x.renderItem && 'bHasNextPage' in x));
    if (!p) { if (box) box.remove(); root.classList.remove('dr-rec-on'); return; } // a clip is open, or nothing to show
    // under Steam's own filter bar, which stays
    const r = page.getBoundingClientRect();
    let top = r.top;
    for (let n = grid; n && n !== page; n = n.parentElement) {
      for (let b = n.previousElementSibling; b; b = b.previousElementSibling) {
        const q = b.getBoundingClientRect();
        if (q.height && q.height < 220 && q.bottom < 300) top = Math.max(top, q.bottom);
      }
    }
    if (!box) { box = el('div'); box.id = 'dr-s-rec'; (document.querySelector('.PopupFullWindow') || document.body).append(box); }
    // Steam's grid is one press away; the days cover it otherwise
    box.classList.toggle('off', rec.grid);
    root.classList.toggle('dr-rec-on', !rec.grid);
    Object.assign(box.style, { left: r.left + 'px', top: top + 'px', width: r.width + 'px', height: Math.max(r.bottom - top, 0) + 'px' });

    const all = p.items.filter((x) => x.type === 'screenshot' || x.type === 'clip').map((x) => {
      const s = x.summary || {};
      const shot = x.type === 'screenshot';
      return { raw: x, id: x.id, shot, game: String(shot ? x.strGameID : s.game_id), at: new Date((shot ? x.rtCreated : s.date_recorded) * 1000), ms: Number(s.duration_ms || 0), size: Number(s.file_size || 0), w: x.nWidth || s.thumbnail_width, h: x.nHeight || s.thumbnail_height, pic: shot ? x.strUrl : s.thumbnail_url, title: (shot ? x.local && x.local.strCaption : s.name) || '' };
    });
    const list = all.filter((x) => !rec.game || x.game === rec.game);
    const sel = list.find((x) => x.id === rec.sel) || list[0] || null;
    const key = [all.length, rec.game, sel && sel.id, rec.grid, top, p.bHasNextPage, p.bFetchingNextPage].join('|');
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    const again = () => { box.dataset.key = ''; quiet('recordings', recordings); };
    const y = (box.querySelector('.tracks') || {}).scrollTop || 0;
    const more = () => { if (p.bHasNextPage && !p.bFetchingNextPage && p.onRequestLoad) quiet('more', () => p.onRequestLoad()); };
    const open = (x, ev) => quiet('open', () => p.renderItem(x.raw, 0).props.onClick(ev));
    const nameOf = (g) => appName(o, g) || (all.find((x) => x.game === g) || { raw: {} }).raw.strShortcutName || S.game;
    if (rec.grid) { box.replaceChildren(el('nav', null, btn('on', S.days, () => { rec.grid = false; again(); }))); return; }
    if (!sel) { box.replaceChildren(el('div', 'none', el('b', null, S.noMedia))); return; }

    const clock = (ms) => { const t = Math.round(ms / 1000), h = Math.floor(t / 3600); return (h ? h + ':' : '') + String(Math.floor((t % 3600) / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
    const info = [
      !sel.shot && [S.len, clock(sel.ms)], sel.size && [S.size, bytes(sel.size)], sel.w && [S.res, sel.w + ' × ' + sel.h],
      [S.when, sel.at.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + sel.at.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })]
    ].filter(Boolean);
    const step = (n) => { const i = list.indexOf(sel) + n; if (list[i]) { rec.sel = list[i].id; again(); } };
    const pic = el('button', 'shot', setImg(el('img'), [sel.pic]));
    pic.setAttribute('aria-label', sel.shot ? S.openShot : S.openClip);
    pic.addEventListener('click', (e) => open(sel, e));
    const go = el('button', 'go', sel.shot ? '⤢' : '▶');
    go.setAttribute('aria-label', sel.shot ? S.openShot : S.openClip);
    go.addEventListener('click', (e) => open(sel, e));
    const prev = btn('', '←', () => step(-1)), next = btn('', '→', () => step(1));

    // days, newest first; a track covers midnight to midnight, narrowed to the hours in use
    const days = new Map();
    for (const x of list) { const k = dayKey(x.at); if (!days.has(k)) days.set(k, []); days.get(k).push(x); }
    const hour = (x) => x.at.getHours() + x.at.getMinutes() / 60;
    const from = Math.min(Math.floor(Math.min(...list.map(hour)) / 2) * 2, 18); // six hours at least, none past 24:00
    const to = Math.max(from + 6, Math.min(24, Math.ceil(Math.max(...list.map((x) => hour(x) + x.ms / 3600000)) / 2) * 2));
    const at = (h) => ((h - from) / (to - from)) * 100;
    const ruler = [];
    for (let h = from; h <= to; h += 2) ruler.push(el('span', null, String(h).padStart(2, '0') + ':00'));
    const tracks = [...days.values()].map((xs) => {
      const c = xs.filter((x) => !x.shot).length, n = xs.length - c;
      const d = xs[0].at, today = new Date(), yest = new Date(Date.now() - 86400000);
      const label = dayKey(d) === dayKey(today) ? S.today : dayKey(d) === dayKey(yest) ? S.yesterday : d.toLocaleDateString(locale, d.getFullYear() === today.getFullYear() ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
      const line = el('div', 'line', ...xs.slice().reverse().map((x) => {
        const m = btn((x.shot ? 'tick' : 'clip') + (x === sel ? ' on' : ''), null, (e) => { if (x === sel && e.detail > 1) open(x, e); else { rec.sel = x.id; again(); } });
        m.style.left = Math.min(at(hour(x)), 99) + '%';
        if (!x.shot) { m.style.width = Math.max((x.ms / 3600000 / (to - from)) * 100, 0) + '%'; m.append(setImg(el('img'), [x.pic])); }
        m.setAttribute('aria-label', (x.shot ? S.shot : S.clipOne) + ', ' + nameOf(x.game) + ', ' + x.at.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }));
        m.title = nameOf(x.game) + ' · ' + x.at.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
        return m;
      }));
      return el('div', 'day' + (xs.includes(sel) ? ' on' : ''), el('span', 'd', el('b', null, label), el('i', null, [c && c + ' ' + S.clips, n && n + ' ' + S.shots].filter(Boolean).join(' · '))), line);
    });
    const count = new Map();
    for (const x of all) count.set(x.game, (count.get(x.game) || 0) + 1);
    const games = [...count].sort((a, b) => b[1] - a[1]).slice(0, 8);
    const scroll = el('div', 'tracks', ...tracks, p.bHasNextPage && btn('older', S.older, more));
    scroll.addEventListener('scroll', () => { if (scroll.scrollTop + scroll.clientHeight > scroll.scrollHeight - 200) more(); });
    box.replaceChildren(
      el('div', 'stage',
        el('div', 'view', pic, el('div', 'bar', go, el('span', 'm', sel.shot ? S.shot : clock(sel.ms)), el('span', 'sp'), prev, next)),
        el('div', 'info', el('h1', null, sel.title || nameOf(sel.game)), el('span', 'sub', sel.title ? nameOf(sel.game) : sel.shot ? S.shot : S.clipOne),
          el('dl', null, ...info.map(([k, v]) => el('div', null, el('dt', null, k), el('dd', null, v)))),
          (() => { const b = el('button', 'fill', sel.shot ? S.openShot : S.openClip); b.addEventListener('click', (e) => open(sel, e)); return b; })())),
      el('div', 'ruler', el('span', null, list.length + ' ' + S.items), el('div', null, ...ruler)),
      scroll,
      el('nav', null, btn(rec.game ? '' : 'on', S.allGames, () => { rec.game = ''; again(); }), ...games.map(([g]) => { const b = btn(rec.game === g ? 'on' : '', nameOf(g), () => { rec.game = g; rec.sel = null; again(); }); b.lang = 'en'; return b; }), el('span', 'sp'), btn('', S.list, () => { rec.grid = true; again(); }))
    );
    scroll.scrollTop = y;
    if (scroll.scrollHeight <= scroll.clientHeight && rec.asked < 6) { rec.asked++; more(); }
  }

  /* ═══════════ Game Servers: seats, not a table ═══════════ */
  const srv = { sort: 'ping', show: 80, asked: new Set() }; // asked: lists searched since the window opened
  const plain = (s) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
  function servers() {
    const dlg = document.querySelector('.ServerBrowserDialog');
    const pane = dlg && dlg.querySelector('.ServerTabPane');
    const o = shared();
    if (!pane || !o) return;
    const p = propsUp(pane, (x) => x.serverBrowserState) || propsUp(pane.querySelector('.ServerList') || pane.firstElementChild, (x) => x.serverBrowserState);
    const st = p && p.serverBrowserState;
    const tab = st && quiet('tab', () => st.GetTabState((st.m_activeTab && st.m_activeTab.id) || st.m_activeTab || 'internet'));
    if (!tab || !Array.isArray(tab.filtered_servers)) return;
    const pr = tab.Prefs();
    const busy = !!quiet('busy', () => tab.BRequestActive());
    const sel = tab.selectedServer;
    const all = tab.filtered_servers;
    const ask = tab.id + ':' + pr.appid;
    if (busy || all.length) srv.asked.add(ask);
    let box = pane.querySelector(':scope > #dr-s-srv');
    const key = [tab.id, all.length, busy, sel && sel.ip + sel.port + sel.players, pr.appid, pr.ping, pr.NoFull, pr.NoEmpty, pr.NoPassword, pr.Secure, srv.sort, srv.show].join('|');
    if (box && box.dataset.key === key) return;
    const again = () => { const b = pane.querySelector(':scope > #dr-s-srv'); if (b) b.dataset.key = ''; quiet('servers', servers); };
    if (!box) {
      box = el('div'); box.id = 'dr-s-srv';
      const field = (cls, ph, val, set) => { const i = el('input', cls); i.placeholder = ph; i.value = val || ''; i.spellcheck = false; i.setAttribute('aria-label', ph.replace('_', '')); i.addEventListener('input', () => { srv.show = 80; set(i.value); setTimeout(again, 400); }); return i; };
      const now = () => { const q = propsUp(pane, (x) => x.serverBrowserState) || p; const s = q.serverBrowserState; return s.GetTabState((s.m_activeTab && s.m_activeTab.id) || s.m_activeTab || 'internet'); };
      box.append(el('div', 'chips', el('span', 'gt', '>'), el('span', 'set'), field('nm', S.name, pr.name, (v) => now().SetFilterName(v)), field('mp', S.map, pr.map, (v) => now().SetFilterMap(v))), el('div', 'cols', el('div', 'list'), el('aside')));
      pane.prepend(box);
      root.classList.add('dr-srv-on');
    }
    box.dataset.key = key;
    const chip = (text, on, fn) => { const b = btn(on ? 'on' : '', text, () => { srv.show = 80; fn(); again(); }); b.setAttribute('aria-pressed', String(on)); return b; };
    const pings = [0, 50, 100, 150];
    box.querySelector('.set').replaceChildren(
      chip(S.ping + ' ' + (pr.ping ? '< ' + pr.ping : S.any), !!pr.ping, () => tab.SetFilterPing(pings[(pings.indexOf(pr.ping) + 1) % pings.length])),
      chip(S.empty, !!pr.NoEmpty, () => tab.SetFilterNoEmpty(!pr.NoEmpty)), chip(S.full, !!pr.NoFull, () => tab.SetFilterNoFull(!pr.NoFull)),
      chip(S.pass, !!pr.NoPassword, () => tab.SetFilterNoPassword(!pr.NoPassword)), chip(S.secure, pr.Secure === 1, () => tab.SetFilterSecure(pr.Secure === 1 ? 0 : 1)));

    const by = { ping: (a, b) => a.ping - b.ping, players: (a, b) => b.players - a.players || a.ping - b.ping, name: (a, b) => plain(a.name).localeCompare(plain(b.name)) }[srv.sort];
    const rows = all.slice().sort(by);
    const same = (a, b) => a && b && a.ip === b.ip && a.port === b.port;
    const seats = (s) => {
      const max = Math.min(s.maxPlayers || 0, 32), n = s.maxPlayers > 32 ? Math.round((s.players / s.maxPlayers) * 32) : s.players;
      return el('span', 'seats', ...Array.from({ length: max }, (_, i) => el('i', i < n ? 'on' : '')));
    };
    // Steam's own Connect button, for the server picked
    const connect = () => {
      const row = dlg.querySelector('.BottomControlsRow');
      const b = row && (row.querySelector('button.Primary:not([disabled])') || [...row.querySelectorAll('button')].find((x) => !x.disabled && /connect|bağlan/i.test(x.textContent)));
      if (b) b.click(); else if (tab.selectedServer) openUrl(o, 'steam://connect/' + tab.selectedServer.ip + ':' + tab.selectedServer.port);
    };
    const list = box.querySelector('.list'), y = list.scrollTop;
    const order = Object.keys(S.sort);
    const game = !!(pr.appid || quiet('fixed', () => st.BFixedAppID()));
    list.replaceChildren(
      el('header', null, el('h1', null, all.length ? all.length.toLocaleString(locale) + ' ' + S.servers : busy ? S.searching + '…' : !game && tab.id === 'internet' ? S.pick : srv.asked.has(ask) ? S.zero : S.unasked),
        all.length > 0 && btn('', S.sort[srv.sort] + ' ▾', () => { srv.sort = order[(order.indexOf(srv.sort) + 1) % order.length]; again(); }),
        !all.length && !busy && game && btn('', S.search + ' →', () => { srv.asked.add(ask); tab.StartSearch(); again(); })),
      ...(all.length || busy || game ? [] : [el('p', null, S.pickSub)]),
      ...rows.slice(0, srv.show).map((s) => {
        const b = btn('row' + (same(s, sel) ? ' on' : ''), null, () => { tab.SetSelectedServer(s); again(); });
        b.addEventListener('dblclick', () => { tab.SetSelectedServer(s); setTimeout(connect, 60); });
        b.append(el('span', 'ping' + (s.ping < 50 ? ' near' : ''), el('b', null, String(s.ping)), 'MS'),
          el('span', 'who', el('b', null, el('span', null, plain(s.name) || s.ip), s.bPassword && el('i', null, S.locked)), el('span', null, plain(s.map))), seats(s), el('span', 'n', s.players + '/' + s.maxPlayers));
        return b;
      }),
      ...(rows.length > srv.show ? [btn('more', S.more + ' · ' + (rows.length - srv.show).toLocaleString(locale), () => { srv.show += 120; again(); })] : []));
    list.scrollTop = y;
    const side = box.querySelector('aside');
    const id = (sel && sel.appid) || pr.appid;
    if (!sel) { side.replaceChildren(...(id ? [setImg(el('img'), wideArt(o, id))] : [])); return; }
    const kv = (k, v) => el('div', 'kv', el('span', null, k), el('b', null, v));
    side.replaceChildren(setImg(el('img'), wideArt(o, id)),
      el('div', 'in', el('h2', null, plain(sel.name) || sel.ip), el('span', 'mono', plain(sel.map) + ' · ' + (sel.bSecure ? S.vac : S.noVac)), seats(sel),
        kv(S.players, sel.players + ' / ' + sel.maxPlayers), sel.botPlayers > 0 && kv('Bot', String(sel.botPlayers)), kv('Ping', sel.ping + ' ms'), kv('IP', sel.ip + ':' + sel.port),
        el('span', 'tags', ...plain(sel.gameTags).split(',').filter(Boolean).slice(0, 10).map((t) => el('i', null, t))),
        el('div', 'acts', btn('fill', S.join, connect), btn('', TR ? 'KAYDET' : 'SAVE', (e) => { const b = e.currentTarget; quiet('fav', () => o.SteamClient.ServerBrowser.AddFavoriteServer(JSON.parse(JSON.stringify(sel)))); b.textContent = '✓'; }))));
  }

  /* ═══════════ Small Mode: a launcher ═══════════ */
  // search without accents or case (a Turkish lower case would turn FINAL into fınal)
  const fold = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const mini = { mode: 'recent', q: '', sel: 0, steam: false };
  function smallMode() {
    if (!document.body.matches('.DesktopUI')) return;
    const o = shared();
    if (!o || !o.settingsStore) return;
    const on = !!(quiet('small', () => o.settingsStore.GetClientSetting('small_mode')) || [])[0];
    let box = document.querySelector('#dr-s-mini');
    const grid = on && document.querySelector('.ReactVirtualized__List');
    if (!on || !grid) { if (box) box.remove(); root.classList.remove('dr-mini-on'); return; }
    // the whole area under the title bar
    let area = grid;
    while (area.parentElement && area.parentElement !== document.body && area.parentElement.getBoundingClientRect().top > 20) area = area.parentElement;
    const top = Math.round(area.getBoundingClientRect().top);
    const games = (o.appStore.allApps || []).filter((a) => a && a.visible_in_game_list !== false && a.app_type !== 4 && a.app_type !== 1073741824 && a.display_name);
    const q = fold(mini.q.trim());
    const name = (a, b) => (a.sort_as || a.display_name).localeCompare(b.sort_as || b.display_name);
    let list = q ? games.filter((a) => fold(a.display_name).includes(q)) : mini.mode === 'recent' ? games.filter((a) => a.rt_last_time_played) : mini.mode === 'installed' ? games.filter((a) => a.installed) : games;
    if (q) list.sort((a, b) => (fold(b.display_name).startsWith(q) - fold(a.display_name).startsWith(q)) || (b.rt_last_time_played || 0) - (a.rt_last_time_played || 0));
    else if (mini.mode === 'recent') list = list.sort((a, b) => b.rt_last_time_played - a.rt_last_time_played).slice(0, 40);
    else list.sort(name);
    const pals = quiet('pals', () => o.friendStore.allFriends.filter((f) => f.persona && f.persona.is_online)) || [];
    const dl = quiet('dl', () => o.downloadsStore.m_DownloadOverview) || {};
    const pct = dl.update_appid && dl.update_bytes_to_download ? Math.floor((dl.update_bytes_downloaded / dl.update_bytes_to_download) * 100) : 0;
    const line = dl.update_appid && !dl.paused ? '↓ ' + pct + '%' : '↓ ' + S.idle;
    mini.sel = Math.max(0, Math.min(mini.sel, list.length - 1));
    const key = [q, mini.mode, mini.sel, mini.steam, list.length, list[0] && list[0].appid + ':' + list[0].installed, pals.length, line, top].join('|');
    if (box && box.dataset.key === key) return;
    const again = () => quiet('mini', smallMode);
    const play = (a) => { if (a) quiet('play', () => (a.installed ? o.SteamClient.Apps.RunGame(String(a.gameid || a.m_gameid || a.appid), '', -1, 100) : openUrl(o, 'steam://install/' + a.appid))); };
    if (!box) {
      box = el('div'); box.id = 'dr-s-mini';
      const input = el('input');
      input.placeholder = TR ? 'başlatmak için yaz_' : 'type to launch_';
      input.setAttribute('aria-label', TR ? 'Oyun ara' : 'Find a game');
      input.spellcheck = false;
      input.addEventListener('input', () => { mini.q = input.value; mini.sel = 0; again(); });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { mini.sel += e.key === 'ArrowDown' ? 1 : -1; e.preventDefault(); again(); const r = box.querySelector('.g.on'); if (r) r.scrollIntoView({ block: 'nearest' }); }
        else if (e.key === 'Enter') play(box.drList[mini.sel]);
        else if (e.key === 'Escape') { input.value = mini.q = ''; again(); }
        e.stopPropagation();
      });
      box.append(el('div', 'hero'), el('div', 'find', input, el('nav')), el('div', 'mid', el('div', 'list'), el('div', 'az')), el('footer'));
      document.body.append(box);
      root.classList.add('dr-mini-on');
    }
    box.dataset.key = key;
    box.drList = list;
    box.style.top = top + 'px';
    root.classList.toggle('dr-mini-steam', mini.steam);
    const cur = list[mini.sel];
    const hero = box.querySelector('.hero');
    if (cur && hero.dataset.id !== cur.appid + ':' + cur.installed) {
      hero.dataset.id = cur.appid + ':' + cur.installed;
      const today = cur.rt_last_time_played && dayKey(new Date(cur.rt_last_time_played * 1000)) === dayKey(new Date());
      const label = [today ? S.playedToday : cur.rt_last_time_played ? ago(cur.rt_last_time_played) : '', hrs(cur.minutes_playtime_forever) + S.h].filter(Boolean).join(' · ');
      const go = btn('go', cur.installed ? '▶' : '↓', () => play(cur));
      go.setAttribute('aria-label', (cur.installed ? S.play : S.install) + ' ' + cur.display_name);
      hero.replaceChildren(setImg(el('img'), wideArt(o, cur.appid)), el('div', 'nm', el('h1', null, cur.display_name), el('span', null, label)), go);
    }
    const modes = [['recent', TR ? 'SON' : 'RECENT'], ['all', TR ? 'HEPSİ' : 'ALL'], ['installed', TR ? 'YÜKLÜ' : 'INSTALLED'], ['steam', 'STEAM']];
    box.querySelector('nav').replaceChildren(...modes.map(([m, t]) => btn((m === 'steam' ? mini.steam : !mini.steam && mini.mode === m) ? 'on' : '', t, () => { mini.steam = m === 'steam'; if (m !== 'steam') { mini.mode = m; mini.sel = 0; box.querySelector('.list').scrollTop = 0; } again(); })));
    const max = Math.max(1, ...list.map((a) => a.minutes_playtime_forever || 0));
    const wrap = box.querySelector('.list'), y = wrap.scrollTop;
    wrap.replaceChildren(...list.map((a, i) => {
      const b = btn('g' + (i === mini.sel ? ' on' : '') + (a.installed ? '' : ' away'), null, () => { mini.sel = i; again(); });
      b.addEventListener('dblclick', () => play(a));
      const bar = el('i'); bar.style.width = ((a.minutes_playtime_forever || 0) / max) * 100 + '%';
      b.append(bar, el('span', 'n', String(i + 1)), el('span', 't', a.display_name), el('span', 'h', hrs(a.minutes_playtime_forever)));
      return b;
    }));
    wrap.scrollTop = y;
    const first = (a) => { const c = (a.sort_as || a.display_name).normalize('NFD')[0].toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
    const have = new Set(games.map(first));
    box.querySelector('.az').replaceChildren(...'#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c) => {
      const b = btn('', c, () => {
        mini.steam = false; mini.q = ''; box.querySelector('input').value = ''; if (mini.mode === 'recent') mini.mode = 'all'; again();
        let i = box.drList.findIndex((a) => first(a) === c);
        if (i < 0) { mini.mode = 'all'; again(); i = box.drList.findIndex((a) => first(a) === c); }
        if (i >= 0) { mini.sel = i; again(); wrap.scrollTop = wrap.children[i].offsetTop; }
      });
      b.disabled = !have.has(c);
      return b;
    }));
    box.querySelector('footer').replaceChildren(btn('pals', null, () => openUrl(o, 'steam://open/friends')), btn('dl', line, () => openUrl(o, 'steam://open/downloads')));
    box.querySelector('.pals').append(...pals.slice(0, 3).map((f) => setImg(el('img'), [friendPic(f)])), el('span', null, S.friendsOn(pals.length)));
  }

  /* ═══════════ Millennium's themes page: a workbench ═══════════ */
  // the preview is the library home itself, drawn at its real sizes and scaled down as a
  // whole; the names, sections and news are read from the library behind this page
  function libraryPreview(o, H, games, saved) {
    const yes = (c) => saved[c] === 'yes', L = H.L, app = games[0];
    const words = (e) => ((e && e.textContent) || '').trim();
    const all = (q) => [...document.querySelectorAll(q)].filter((e) => !e.closest('#dr-s-mil'));
    // Steam's tabs hold their menus too: the label is the first text in them
    const label = (e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.nodeValue.trim()) return n.nodeValue.trim(); return ''; };
    const thumb = (src) => el('span', 'ico', src && setImg(el('img'), [src]));
    const row = (src, name, h) => el('div', 'row', thumb(src), el('span', 'nm', name), el('span', 'hr', h));
    const sect = (name, n) => el('div', 'sec', el('i'), el('span', null, name), el('em', null, n), el('s'), el('span', 'hr', L.hrs));

    const live = all('.ReactVirtualized__Grid__innerScrollContainer').find((e) => e.querySelector('.GameListEntryContainer'));
    let rows = live ? [...live.children].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top)).map((r) => {
      const g = r.querySelector('.GameListEntryContainer');
      if (g) { const pic = g.querySelector('img'); return row(pic && pic.src, words(g.lastElementChild), g.dataset.drHrs || ''); }
      const s = r.querySelector('span'), n = s && s.nextElementSibling;
      return s && sect(words(s), words(n));
    }).filter(Boolean) : [];
    if (!rows.length) rows = [sect(L.last, '(' + games.length + ')'), ...games.map((a) => row(a.icon_hash && '/assets/' + a.appid + '/' + a.icon_hash + '.jpg', a.display_name, H.hoursOf(a).replace(L.h, '')))];

    // Steam's own icons, copied from the bars around this page
    const copy = (s) => { if (!s) return null; const k = s.cloneNode(true); k.removeAttribute('style'); return k; };
    const homeLink = all('.GameListHomeAndSearch a[href="/library/home"]')[0], bar = homeLink && homeLink.parentElement.parentElement;
    const kind = bar && bar.nextElementSibling;
    const search = all('.SearchInput')[0], filter = search && search.parentElement.querySelector(':scope > :not(.SearchInput) svg');
    const menu = all('.RootMenuButton').map(label).filter(Boolean), tabs = all('.SuperNavMenu .MenuButton').map(label).filter(Boolean);
    const me = all('.TopBar img').map((i) => i.src).find((s) => /avatar/i.test(s));
    const news = all('.PartnerEventRowCapsule.Panel').slice(0, 4).map((c) => {
      const kids = [...c.children], at = kids.findIndex((k) => k.querySelector('img')), pic = at >= 0 && kids[at].querySelector('img');
      const game = c.querySelector('.GameIconAndName'), own = game && game.querySelector('img');
      return pic && el('div', 'card', el('div', 'when', words(c.querySelector('.EventTime'))), setImg(el('img', game ? 'tall' : ''), [pic.src]),
        el('div', 'ttl', words(kids[at + 1])), game && el('div', 'gm', own && setImg(el('img'), [own.src]), el('span', null, words(game))));
    }).filter(Boolean);
    const stat = (k, v) => el('div', null, el('span', 'k', k), el('span', 'v', v));
    const two = app && app.minutes_playtime_last_two_weeks;
    const foot = [['.BottomBar .AddGameButton', '.Text'], ['.BottomBar .DownloadStatusContent', '.Queue'], ['.BottomBar .FriendsButton', '.Text']]
      .map(([q, t]) => { const e = all(q)[0]; return el('span', null, e && copy(e.querySelector('svg')), words(e && e.querySelector(t))); });

    const newsRow = () => (news.length && saved["What's New"] !== 'Hide' ? [el('div', 'cap2', words(all('.UpdatesContainer .HeaderPageControls .Name')[0])), el('div', 'news' + (saved["What's New"] === 'Compact' ? ' small' : ''), ...news)] : []);
    const banner = () => [
      el('div', 'hero' + (app.installed ? '' : ' away'), setImg(el('img'), H.heroUrls(app))),
      el('div', 'head', el('div', null, el('div', 'kick', '// ' + L.last + ' · ' + L.open), el('div', 'ttl', app.display_name)), el('span', 'play', '▶ ' + (app.installed ? L.play : L.install)), el('span', 'more', '≡')),
      el('div', 'stats', stat(L.playtime, H.hoursOf(app)), stat(L.lastPlayed, H.whenOf(app.rt_last_time_played)), stat(L.ach, H.achText(o, app.appid)), stat(L.two, two ? H.hoursOf({ minutes_playtime_forever: two }) : '-')),
      el('div', 'cap2', L.recent),
      el('div', 'cov', ...games.slice(1, 8).map((a) => el('div', 'card' + (a.installed ? '' : ' away'), setImg(el('img'), H.portraitUrls(o, a)), el('div', 'nm', a.display_name), el('div', 'hr', H.hoursOf(a))))),
      ...newsRow()
    ];
    // without the banner Steam's own home shows: the news, the last games with the first one wide, then the next shelf
    const steamHome = () => {
      const shelves = all('.ShowcaseOuter'), title = (s) => words(s && s.querySelector('.DialogDropDown_CurrentDisplay'));
      // the banner hides Steam's shelf of last games (css/library.css); without it that shelf is the first
      const last = shelves.find((s) => getComputedStyle(s).display === 'none') || shelves[0], next = shelves.find((s) => s !== last);
      const pics = next ? [...new Set([...next.querySelectorAll('.LibraryItemBox img')].map((i) => i.src))].filter(Boolean).slice(0, 5) : [];
      return [
        ...newsRow(),
        el('div', 'cap2', title(last) || L.recent),
        el('div', 'last', ...games.slice(0, 5).map((a, i) => el('div', (i ? '' : 'wide') + (a.installed ? '' : ' away'), el('div', 'when', H.whenOf(a.rt_last_time_played)),
          setImg(el('img'), i ? H.portraitUrls(o, a) : [...capsuleArt(o, a.appid).slice(1)]), !i && el('div', 'tm', el('span', 'k', L.playtime), el('span', null, H.hoursOf(a)))))),
        ...(pics.length ? [el('div', 'cap2', title(next)), el('div', 'last big', ...pics.map((u) => setImg(el('img'), [u])))] : [])
      ];
    };

    const lib = el('div', 'lib',
      el('div', 'top', el('div', 'menu', ...menu.map((t) => el('span', null, t))), ...tabs.map((t, i) => el('span', 'tab' + (i === 1 ? ' on' : ''), '[0' + (i + 1) + '] ' + t)), el('span', 'me', yes('News button') && el('span', 'bx', copy(all('.TitleBarControls .AnnouncementsButton svg')[0])), el('span', 'bx', icon('<path d="M4 14h12l-1.6-2.4V8a4.4 4.4 0 0 0-8.8 0v3.6zM8.5 16.5h3" fill="currentColor"/>')), el('span', 'bx', me && setImg(el('img'), [me]), tabs[3] || ''), yes('Big Picture button') && el('span', 'bx', icon('<path d="M3 4.5h14v9H3zM7.5 16.5h5"/>')))),
      el('div', 'side',
        el('div', 'nav', el('span', 'ar', icon('<path d="M16 10H4M9 5l-5 5 5 5"/>')), el('span', 'ar off', icon('<path d="M4 10h12M11 5l5 5-5 5"/>')), el('span', 'hm', words(homeLink) || L.library), el('span', 'gr', el('i'), el('i'), el('i'), el('i'))),
        kind && el('div', 'kind', el('span', 'dd', el('span', null, label(kind)), copy(kind.querySelector('svg'))), icon('<circle cx="10" cy="10" r="7"/><path d="M10 6v4.5h3"/>'), icon('<circle cx="10" cy="10" r="7"/><path d="M8.5 7l4.5 3-4.5 3z" fill="currentColor"/>')),
        el('div', 'find', el('span', null, all('.SearchInput input').map((e) => e.placeholder).find(Boolean) || (TR ? 'İsme göre ara' : 'Search by name')), copy(filter)),
        el('div', 'rows', ...rows)),
      el('div', 'home',
        ...(yes('Home banner') && app ? banner() : steamHome())),
      el('div', 'foot', ...foot));
    const view = el('div', 'mini' + (yes('Monochrome artwork') ? ' grey' : '') + (yes('Dim games not installed') ? ' dim' : '') + (yes('Mono labels') ? '' : ' plain') + (yes('Game list icons') ? '' : ' noicons') + (yes('Round avatars') ? ' round' : '') + ' ' + String(saved.Density || 'Default').toLowerCase(), lib);
    view.setAttribute('aria-hidden', 'true');
    new ResizeObserver(() => { if (view.clientWidth) lib.style.zoom = view.clientWidth / 1600; }).observe(view);
    return view;
  }

  const mil = { data: null, colors: null, asked: false, changed: false };
  const ACCENTS = ['#C6F432', '#FF5C39', '#4DD7FA', '#F2F2F2', '#FFB627', '#FF7AC6'];
  function millennium() {
    const page = document.querySelector('.MillenniumSettings [role=tabpanel][id$="/themes_Content"] .DialogBody');
    // Millennium's sections share one container: leave it when another section opens
    const old = document.getElementById('dr-s-mil');
    if (old && old.parentElement !== page) old.remove();
    if (!page) return;
    const o = shared();
    const M = o && o.Millennium;
    const core = (o && o.PLUGIN_LIST && o.PLUGIN_LIST.core) || (window.PLUGIN_LIST && window.PLUGIN_LIST.core);
    if (!M || !core) return;
    const theme = core.activeTheme;
    const name = theme && theme.native, conds = theme && theme.data && theme.data.Conditions;
    if (!name || !theme.data || theme.data.name !== 'Drifter' || !conds) return;
    root.classList.add('dr-mil-on');
    const call = (m, a) => M.callServerMethod('core', m, a);
    if (!mil.asked) {
      mil.asked = true;
      Promise.resolve(call('Core_GetThemeColorOptions', { theme_name: name })).then((c) => { mil.colors = typeof c === 'string' ? JSON.parse(c) : c; millennium(); }).catch(() => {});
    }
    const saved = (core.conditionals && core.conditionals[name]) || {};
    // a switch newer than the saved settings has its default
    for (const c of Object.keys(conds)) if (saved[c] === undefined) saved[c] = conds[c].default;
    const accent = ((mil.colors || []).find((c) => c.color === '--dr-accent') || {}).hex || '#C6F432';
    const vals = Object.keys(conds).map((c) => saved[c]);
    const key = JSON.stringify([vals, accent, mil.changed, !!document.querySelector('.GameListEntryContainer'), !!document.querySelector('.PartnerEventRowCapsule')]);
    let box = page.querySelector(':scope > #dr-s-mil');
    if (box && box.dataset.key === key) return;
    if (!box) { box = el('div'); box.id = 'dr-s-mil'; page.append(box); }
    box.dataset.key = key;
    const again = () => quiet('millennium', millennium);

    const setCond = (c, v) => Promise.resolve(call('Core_ChangeCondition', { theme: name, newData: v, condition: c })).then((x) => {
      const res = typeof x === 'string' ? JSON.parse(x) : x;
      if (res && res.success) { saved[c] = v; mil.changed = true; core.ConditionConfigHasChanged = true; }
      again();
    }).catch((e) => { window.__drSurfErr = 'cond: ' + e; });
    const setAccent = (hex) => Promise.resolve(call('Core_ChangeColor', { theme: name, color_name: '--dr-accent', new_color: hex, color_type: ((mil.colors || []).find((c) => c.color === '--dr-accent') || { type: 5 }).type })).then(() => {
      const c = (mil.colors || []).find((q) => q.color === '--dr-accent');
      if (c) c.hex = hex;
      // every open window has the colours in its own style tag
      for (const q of o.g_PopupManager.GetPopups()) quiet('paint', () => { const s = q.window.document.getElementById('RootColors'); if (s) s.innerHTML = s.innerHTML.replace(/--dr-accent:[^;]*;/g, '--dr-accent: ' + hex + ';'); });
      again();
    }).catch((e) => { window.__drSurfErr = 'colour: ' + e; });

    const yes = (c) => saved[c] === 'yes';
    const H = window.__drHome;
    if (!H) { setTimeout(again, 500); delete box.dataset.key; return; }
    const games = H.recentGames(o, 17);
    const cover = (a) => setImg(el('img'), H.portraitUrls(o, a));
    const view = libraryPreview(o, H, games, saved);
    const pics = {
      'Monochrome artwork': () => el('span', 'pc grey', ...games.slice(0, 3).map(cover)), 'Mono labels': () => el('span', 'pc aa', el('b', null, 'AA'), el('span', null, 'Aa')),
      'Game list icons': () => el('span', 'pc rows', ...[62, 44, 54].map((w) => { const s = el('s'); s.style.width = w + 'px'; return el('span', null, el('i'), s); })),
      'Home banner': () => el('span', 'pc wide', games[0] && setImg(el('img'), wideArt(o, games[0].appid))), 'Text game titles': () => el('span', 'pc tt', el('b', null, TR ? 'Başlık' : 'Title')),
      'Round avatars': () => el('span', 'pc av', el('i', 'r'), el('i')), 'Reduce motion': () => el('span', 'pc tt', el('b', null, '→ ‖')),
      'News button': () => el('span', 'pc ic', icon('<path d="M3 8v4h3l7 4V4L6 8zM16 8v4"/>')), 'Big Picture button': () => el('span', 'pc ic', icon('<path d="M2.5 4h15v10h-15zM7 17h6"/>')),
      'Address bar': () => el('span', 'pc url', el('span', null, '← → store.steampowered.com')), 'Add shelf button': () => el('span', 'pc ic', icon('<path d="M10 4v12M4 10h12"/>')),
      'Dim games not installed': () => el('span', 'pc away', ...games.slice(0, 3).map(cover)), 'Store broadcasts': () => el('span', 'pc ic', icon('<path d="M2.5 4.5h15v11h-15zM8.5 7.5v5l4-2.5z"/>')),
      'Store footer': () => el('span', 'pc ic', icon('<path d="M3 3h14v14H3zM3 13h14M6 15h3"/>')), 'Blur mature images': () => el('span', 'pc blur', ...games.slice(0, 3).map(cover))
    };
    const toggles = Object.keys(conds).filter((c) => { const v = Object.keys(conds[c].values || {}); return v.length && v.every((x) => x === 'yes' || x === 'no'); });
    const picks = Object.keys(conds).filter((c) => !toggles.includes(c) && conds[c].values);
    const tabs = [...new Set(Object.keys(conds).map((c) => conds[c].tab))];
    const tabName = (t) => (TR && { Look: 'Görünüm', Library: 'Kütüphane', Store: 'Mağaza', Privacy: 'Gizlilik' }[t]) || t;
    const inTab = (list, t) => list.filter((c) => conds[c].tab === t);
    const own = el('input'); own.type = 'color'; own.value = accent; own.setAttribute('aria-label', TR ? 'Başka renk' : 'Another colour');
    own.addEventListener('change', () => setAccent(own.value.toUpperCase()));
    box.replaceChildren(
      el('div', 'left', el('header', null, el('h1', null, theme.data.name), el('span', null, S.by + ' ' + theme.data.author + ' · v' + theme.data.version)), view),
      el('div', 'right',
        el('section', null, el('h2', null, TR ? 'Vurgu rengi' : 'Accent'), el('div', 'acc', ...ACCENTS.map((c) => { const b = btn(c.toLowerCase() === accent.toLowerCase() ? 'on' : '', null, () => setAccent(c)); b.style.background = c; b.setAttribute('aria-label', c); return b; }), own)),
        ...tabs.map((t) => el('section', null, el('h2', null, tabName(t)),
          ...inTab(picks, t).map((c) => { const p = el('div', 'pick', el('span', null, c), el('div', 'seg', ...Object.keys(conds[c].values).map((v) => btn(saved[c] === v ? 'on' : '', v, () => setCond(c, v))))); p.title = conds[c].description || ''; return p; }),
          inTab(toggles, t).length > 0 && el('div', 'tiles', ...inTab(toggles, t).map((c) => { const b = btn(yes(c) ? 'on' : '', null, () => setCond(c, yes(c) ? 'no' : 'yes')); b.setAttribute('aria-pressed', String(yes(c))); b.title = conds[c].description || ''; b.append((pics[c] || (() => el('span', 'pc')))(), el('span', 'cap', el('span', null, c), el('i', null, yes(c) ? (TR ? 'AÇIK' : 'ON') : (TR ? 'KAPALI' : 'OFF')))); return b; })))),
        el('div', 'acts', btn('fill' + (mil.changed ? '' : ' idle'), TR ? 'UYGULAMAK İÇİN ARAYÜZÜ YENİLE' : 'RELOAD STEAM TO APPLY', () => quiet('reload', () => o.SteamClient.Browser.RestartJSContext())),
          btn('', TR ? 'SIFIRLA' : 'RESET', async () => { for (const c of Object.keys(conds)) if (conds[c].default && saved[c] !== conds[c].default) await setCond(c, conds[c].default); await setAccent('#C6F432'); })))
    );
  }

  /* ═══════════ chat: numbered tabs on top, who it is on the left, messages on a dot grid ═══════════ */
  const C = TR ? { play: 'Oynuyor:', join: 'OYUNA KATIL', invite: 'OYUNA DAVET ET', call: 'Sesli sohbet', add: 'Grup sohbeti oluştur', more: 'Diğer seçenekler', fresh: 'Arkadaş listesini aç', write: 'Bir mesaj yaz', you: 'sen', send: 'GÖNDER', voice: 'SESLİ SOHBET BAŞLAT', leave: 'AYRIL', channels: 'Kanallar', room: 'Sesli', unread: 'okunmamış' }
    : { play: 'Playing', join: 'JOIN GAME', invite: 'INVITE TO GAME', call: 'Voice chat', add: 'Make a group chat', more: 'More', fresh: 'Open the friends list', write: 'Write a message', you: 'you', send: 'SEND', voice: 'START VOICE CHAT', leave: 'LEAVE', channels: 'Channels', room: 'Voice', unread: 'unread' };
  const icon = (d) => { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + d + '</svg>'; return t.content.firstChild; };
  const IC = {
    call: '<path d="M3 8v4M6.5 5v10M10 2.5v15M13.5 6v8M17 8.5v3"/>', plus: '<path d="M10 4v12M4 10h12"/>',
    more: '<path d="M4 10h.1M10 10h.1M16 10h.1" stroke-width="3" stroke-linecap="square"/>',
    add: '<circle cx="8" cy="6.5" r="3"/><path d="M2.5 17c0-3.6 2.4-5.5 5.5-5.5 1.2 0 2.3.3 3.2.9M15 11v6M12 14h6"/>'
  };
  const BARS = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 26 16\'%3E%3Cpath d=\'M1 6v4M5 3v10M9 0v16M13 4v8M17 1v14M21 5v6M25 3v10\' stroke=\'%23000\' stroke-width=\'2\'/%3E%3C/svg%3E")';
  const ibtn = (cls, d, label, fn) => { const b = btn('ic ' + cls, icon(d), fn); b.title = label; b.setAttribute('aria-label', label); return b; };
  const mark = (node, key, val) => { if ((node.dataset[key] || '') === val) return; if (val) node.dataset[key] = val; else delete node.dataset[key]; };

  function joinUrl(p) {
    // the same address Steam's own "join game" uses; games that need a password go through Steam's menu
    if (!p.is_in_joinable_game) return '';
    const app = p.m_unGamePlayedAppID, id = p.GetSteamIDAsString ? p.m_steamid.ConvertTo64BitString() : '';
    if (!app || !id) return '';
    if (p.is_in_valid_lobby && p.m_game_lobby_id) return 'steam://joinlobby/' + app + '/' + p.m_game_lobby_id + '/' + id;
    if (p.connect_string) return 'steam://rungame/' + app + '/' + id + '/' + encodeURIComponent(p.connect_string);
    return '';
  }

  // group chats: the people list starts where the channels end
  let sideObs = null, sideSeen = '';
  function stack(win, head) {
    const nav = win.querySelector('.chatRoomGroupNavColumn');
    const put = () => {
      const h = (e) => (e && e.isConnected ? Math.ceil(e.getBoundingClientRect().height) : 0);
      const top = h(head), low = nav && !nav.matches('.defaultChatOnly') ? h(nav) : 0;
      const now = top + 'px ' + low + 'px';
      if (win.dataset.drStack === now) return;
      win.dataset.drStack = now;
      win.style.setProperty('--dr-top', top + 'px');
      win.style.setProperty('--dr-nav', low + 'px');
    };
    if (!sideObs) sideObs = new ResizeObserver(() => { if (sideObs.put) sideObs.put(); });
    sideObs.put = put;
    if (sideSeen !== nav || sideObs.head !== head) { sideObs.disconnect(); if (nav) sideObs.observe(nav); if (head) sideObs.observe(head); sideSeen = nav; sideObs.head = head; }
    put();
  }

  // how long the running call lasts; it ticks only while one is on screen
  let ticking = 0;
  function callTime(o, app) {
    clearTimeout(ticking);
    const row = document.querySelector('[data-activechat=true] .ActiveVoiceChannel .chatRoomVoiceChannelNameContainer');
    if (!row) return;
    const from = quiet('call', () => app.VoiceStore.m_VoiceCallState.m_timeFinishedConnecting) || 0;
    const ms = Math.max(0, o.performance.now() - from), s = Math.floor(ms / 1000), two = (x) => String(x).padStart(2, '0');
    mark(row, 'drTime', from ? (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + two(Math.floor(s / 60) % 60) + ':' + two(s % 60) : '');
    if (from && !document.hidden) ticking = setTimeout(() => quiet('call time', () => callTime(o, app)), 1010 - ms % 1000);
  }

  function chat() {
    const dlg = document.querySelector('.multiChatDialog');
    if (!dlg) return;
    const o = shared(), app = o && o.g_FriendsUIApp;
    const win = dlg.querySelector('[data-activechat=true]'), dialogs = win && win.parentElement;
    const p = win && app && propsUp(win, (x) => x.chatView || x.groupView, 12);
    // a broadcast watched together keeps Steam's own layout
    if (!p || dialogs.parentElement !== dlg || (p.groupView && quiet('broadcast', () => { const b = p.groupView.isBroadcastShown; return typeof b === 'function' ? b.call(p.groupView) : b; }))) {
      root.classList.remove('dr-chat-on', 'dr-chat-group', 'dr-chat-few');
      document.querySelectorAll('#dr-chat, #dr-chat-new').forEach((e) => e.remove());
      return;
    }
    const group = p.groupView ? quiet('group', () => p.groupView.GetGroup()) : null, view = p.chatView;
    if (!root.classList.contains('dr-chat-on')) {
      root.classList.add('dr-chat-on');
      root.style.setProperty('--dr-you', '"' + C.you + '"');
      root.style.setProperty('--dr-send', '"' + C.send + '"');
      root.style.setProperty('--dr-leave', '"' + C.leave + '"');
      root.style.setProperty('--dr-channels', '"' + C.channels + '"');
      root.style.setProperty('--dr-voice', '"' + C.room + '"');
      root.style.setProperty('--dr-bars', BARS);
    }
    root.classList.toggle('dr-chat-group', !!group);

    // Steam's own tabs: the name, what is unread and a running call
    for (const t of dlg.querySelectorAll('.ChatTab')) {
      const tp = propsUp(t, (x) => x.tab && x.selectTab, 8), row = t.querySelector('.ChatTabRow');
      if (!tp || !row) continue;
      const n = quiet('unread', () => tp.tab.GetUnreadMessageCount()) || 0, name = quiet('tab', () => tp.tab.GetTabName()) || '';
      const talk = quiet('tab call', () => tp.tab.IsVoiceActive());
      mark(t, 'drN', n > 99 ? '99+' : n ? String(n) : '');
      mark(row, 'drName', name);
      mark(row, 'drVoice', talk ? '1' : '');
      const label = name + (n ? ', ' + n + ' ' + C.unread : '');
      if (t.title !== label) { t.title = label; t.setAttribute('aria-label', label); }
    }
    const tabs = dlg.querySelector('.ChatTabs');
    if (tabs && !document.getElementById('dr-chat-new')) {
      const plus = ibtn('', IC.plus, C.fresh, () => openUrl(o, 'steam://open/friends'));
      plus.id = 'dr-chat-new';
      tabs.append(plus);
      const strip = tabs.querySelector('.HorizontalMiniSliderScroll');
      if (strip) strip.addEventListener('wheel', (e) => { if (e.deltaY && !e.deltaX) strip.scrollLeft += e.deltaY; }, { passive: true });
    }
    // capitals of a name do not follow the language of the window (Turkish i)
    for (const sp of win.querySelectorAll('.ChatSpeaker:not([lang])')) sp.lang = '';
    for (const ta of win.querySelectorAll('.chatTextarea')) if (ta.placeholder !== C.write) ta.placeholder = C.write;

    const head = document.getElementById('dr-chat');
    const press = (sel) => { const live = dlg.querySelector('[data-activechat=true] ' + sel); if (live) live.click(); };
    const show = (next, key) => {
      next.id = 'dr-chat';
      next.dataset.key = key;
      if (head) head.replaceWith(next); else dlg.append(next);
      return next;
    };

    if (group) {
      // both lists have room here, so they are open in this window; the saved setting stays as it is
      quiet('lists', () => {
        if (p.groupView.isChannelListCollapsed) p.groupView.m_bChannelListCollapsedOverride = false;
        if (!p.groupView.isMemberListExpanded) p.groupView.m_bMemberListCollapsedOverride = false;
      });
      const nav = win.querySelector('.chatRoomGroupNavColumn'), bare = !nav || nav.matches('.defaultChatOnly');
      const about = group.tagline || '', few = (group.memberCountTotal || 0) <= 10;
      root.classList.toggle('dr-chat-few', few);
      const key = ['group', group.GetGroupID(), about, bare].join('|');
      const box = head && head.dataset.key === key ? head : show(el('div', 'dr-side grp',
        about ? el('p', null, about) : null,
        bare ? el('div', 'voice', btn('line', C.voice, () => press('.VoiceToggle'))) : null), key);
      if (about) box.firstChild.title = about;
      callTime(o, app);
      stack(win, box);
      return;
    }

    const f = view.chat.chat_partner, ps = f && f.persona;
    if (!ps) { if (head) head.remove(); return; }
    const self = app.FriendStore.self.persona;
    const appid = ps.is_ingame ? ps.m_unGamePlayedAppID : 0;
    const game = ps.is_ingame ? (f.current_game_name || (appid && appName(o, appid)) || '') : '';
    const rich = ps.is_ingame ? (f.current_game_rich_presence || '') : '';
    const url = appid && appOf(o, appid) ? quiet('join', () => joinUrl(ps)) || '' : '';
    const lobby = self.m_game_lobby_id && String(self.m_game_lobby_id) !== '0' ? self.m_game_lobby_id : '';
    const canInvite = !url && ps.is_online && self.is_ingame && self.m_unGamePlayedAppID && (lobby || self.connect_string);
    const voice = !!quiet('voice', () => view.BVoiceActive());
    const name = f.primary_display_name || f.display_name || '', pic = ps.avatar_url_full || ps.avatar_url_medium || '';
    const status = game ? S.playing : (f.localized_online_status || '');
    const key = [f.accountid, name, pic, appid, game, rich, url, !!canInvite, String(lobby), status, voice, storeItem(o, appid || 0) ? 1 : 0].join('|');
    if (head && head.dataset.key === key) return;
    const menu = (e) => {
      // Steam's own friend menu, from the friend's tab
      const at = dlg.querySelector('.ChatTab.Active .friend') || dlg.querySelector('.ChatTab.Active');
      const r = e.currentTarget.getBoundingClientRect();
      if (at) at.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, view: window, button: 2, clientX: r.left, clientY: r.bottom, screenX: window.screenX + r.left, screenY: window.screenY + r.bottom }));
    };
    const act = url ? btn('fill', C.join, () => openUrl(o, url)) : canInvite ? btn('line', C.invite, () => quiet('invite', () => (lobby ? app.FriendStore.InviteToLobby(f, self.m_unGamePlayedAppID, lobby) : app.FriendStore.InviteToGame(f, self.m_unGamePlayedAppID, self.connect_string)))) : null;
    const face = el('img');
    face.alt = '';
    const line = el('div', 'st' + (ps.is_online ? ' on' : ''), el('span', null, status));
    line.title = status;
    const played = game || act ? el('div', 'play', appid ? setImg(el('img'), wideArt(o, appid)) : null, game ? el('p', null, game) : null, rich && rich !== game ? el('p', null, rich) : null, act) : null;
    if (played && game) played.title = game + (rich && rich !== game ? ' · ' + rich : '');
    show(el('div', 'dr-side one',
      el('div', 'por' + (ps.is_online ? '' : ' off'), setImg(face, [pic])),
      el('div', 'who', el('h1', null, name), line),
      played,
      el('div', 'acts',
        ibtn(voice ? 'on' : '', IC.call, C.call, () => press('.VoiceToggle')),
        ibtn('', IC.add, C.add, () => press('.inviteAnotherFriendButton')),
        ibtn('', IC.more, C.more, menu))), key);
    if (appid && !storeItem(o, appid)) askStore(o, appid).then(() => run(), () => {});
  }

  /* ─── running it ─── */
  const jobs = [toast, lanes, props, recordings, servers, smallMode, millennium, chat];
  let queued = false, clock = 0, obs = null, ranAt = -1e9;
  const run = () => { queued = false; for (const j of jobs) quiet(j.name, j); ranAt = performance.now(); };
  // A pop-up or menu is redrawn before it is painted, so Steam's own version never
  // shows; when changes keep coming they are gathered, longer in the big main window.
  const later = () => {
    if (queued) return;
    queued = true;
    const wait = (window.__drMain ? 200 : 30) - (performance.now() - ranAt);
    if (wait > 0) setTimeout(run, wait); else Promise.resolve().then(run);
  };
  function start() {
    if (!document.body) { setTimeout(start, 30); return; }
    obs = new MutationObserver((ms) => {
      for (const m of ms) if (!(m.target.nodeType === 1 && m.target.closest('[id^=dr-]'))) { later(); return; }
    });
    obs.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('visibilitychange', later);
    clock = setInterval(() => { if (!document.hidden) run(); }, 1500);
    run();
  }
  window.__drSurfaces = {
    jobs, run, reload: false,
    stop() {
      if (obs) obs.disconnect();
      clearInterval(clock);
      document.removeEventListener('visibilitychange', later);
      quiet('unhook', () => trayHook && trayHook.Unregister && trayHook.Unregister());
      document.querySelectorAll('[id^=dr-s-], #dr-lanes, #dr-poster, #dr-chat, #dr-chat-new').forEach((e) => e.remove());
      root.classList.remove('dr-chat-on', 'dr-chat-group', 'dr-chat-few');
      if (sideObs) sideObs.disconnect();
    }
  };
  start();
})();
