// Drifter - Game Servers: seats, not a table.
import { shared, quiet, el, btn, locale } from '../common.js';
import { propsUp, root, byText, openUrl, setImg, wideArt } from './helpers.js';
import { S } from '../lang/windows.js';

const srv = { sort: 'ping', show: 80, asked: new Set() }; // asked: lists searched since the window opened
const plain = (s) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, '').trim();
const openTab = (s) => s.GetTabState((s.m_activeTab && s.m_activeTab.id) || s.m_activeTab || 'internet');
export function servers() {
  const dlg = document.querySelector('.ServerBrowserDialog');
  const pane = dlg && dlg.querySelector('.ServerTabPane');
  const o = shared();
  if (!pane || !o) return;
  const p = propsUp(pane, (x) => x.serverBrowserState) || propsUp(pane.querySelector('.ServerList') || pane.firstElementChild, (x) => x.serverBrowserState);
  const st = p && p.serverBrowserState;
  const tab = st && quiet('tab', () => openTab(st));
  if (!tab || !Array.isArray(tab.filtered_servers)) return;
  const pr = tab.Prefs();
  const busy = !!quiet('busy', () => tab.BRequestActive());
  const sel = tab.selectedServer;
  const all = tab.filtered_servers;
  const ask = tab.id + ':' + pr.appid;
  if (busy || all.length) srv.asked.add(ask);
  let box = pane.querySelector(':scope > #dr-s-srv');
  const key = [tab.id, all.length, all.reduce((n, s) => (n * 31 + s.ping * 7 + s.players) % 1000000007, 7), busy, sel && sel.ip + sel.port + sel.players, pr.appid, pr.ping, pr.NoFull, pr.NoEmpty, pr.NoPassword, pr.Secure, srv.sort, srv.show].join('|');
  if (box && box.dataset.key === key) return;
  const again = () => { const b = pane.querySelector(':scope > #dr-s-srv'); if (b) b.dataset.key = ''; quiet('servers', servers); };
  if (!box) {
    box = el('div'); box.id = 'dr-s-srv';
    const field = (cls, ph, val, set) => { const i = el('input', cls); i.placeholder = ph; i.value = val || ''; i.spellcheck = false; i.setAttribute('aria-label', ph.replace('_', '')); let wait = 0; i.addEventListener('input', () => { srv.show = 80; set(i.value); clearTimeout(wait); wait = setTimeout(again, 400); }); return i; };
    const now = () => { const q = propsUp(pane, (x) => x.serverBrowserState) || p; return openTab(q.serverBrowserState); };
    box.append(el('div', 'chips', el('span', 'gt', '>'), el('span', 'set'), field('nm', S.name, pr.name, (v) => now().SetFilterName(v)), field('mp', S.map, pr.map, (v) => now().SetFilterMap(v))), el('div', 'cols', el('div', 'list'), el('aside')));
    pane.prepend(box);
    root.classList.add('dr-srv-on');
  }
  box.dataset.key = key;
  // each tab has its own name and map; not while one is being typed
  for (const [cls, v] of [['nm', pr.name], ['mp', pr.map]]) {
    const i = box.querySelector('input.' + cls);
    if (i && i !== document.activeElement && i.value !== (v || '')) i.value = v || '';
  }
  const chip = (text, on, fn) => { const b = btn(on ? 'on' : '', text, () => { srv.show = 80; fn(); again(); }); b.setAttribute('aria-pressed', String(on)); return b; };
  const pings = [0, 50, 100, 150];
  box.querySelector('.set').replaceChildren(
    chip(S.ping + ' ' + (pr.ping ? '< ' + pr.ping : S.any), !!pr.ping, () => tab.SetFilterPing(pings[(pings.indexOf(pr.ping) + 1) % pings.length])),
    chip(S.empty, !!pr.NoEmpty, () => tab.SetFilterNoEmpty(!pr.NoEmpty)), chip(S.full, !!pr.NoFull, () => tab.SetFilterNoFull(!pr.NoFull)),
    chip(S.pass, !!pr.NoPassword, () => tab.SetFilterNoPassword(!pr.NoPassword)), chip(S.secure, pr.Secure === 1, () => tab.SetFilterSecure(pr.Secure === 1 ? 0 : 1)));

  const by = { ping: (a, b) => a.ping - b.ping, players: (a, b) => b.players - a.players || a.ping - b.ping, name: (a, b) => byText(plain(a.name), plain(b.name)) }[srv.sort];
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
      !busy && game && btn('', (all.length ? S.refresh + ' ↻' : S.search + ' →'), () => { srv.asked.add(ask); tab.StartSearch(); again(); })),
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
      el('div', 'acts', btn('fill', S.join, connect), btn('', S.save, (e) => { const b = e.currentTarget; quiet('fav', () => o.SteamClient.ServerBrowser.AddFavoriteServer(JSON.parse(JSON.stringify(sel)))); b.textContent = '✓'; }))));
}
