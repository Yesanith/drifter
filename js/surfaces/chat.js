// Drifter - chat: numbered tabs on top, who it is on the left, messages on a dot grid.
import { calm, TR, btn, shared, quiet, el } from '../common.js';
import { mark, callTime, stack } from './chat-parts.js';
import { propsUp, root, openUrl, appName, appOf, storeItem, setImg, wideArt, askStore } from './helpers.js';
import { run } from './run.js';
import { S } from './words.js';

const C = calm(TR ? { join: 'OYUNA KATIL', invite: 'OYUNA DAVET ET', call: 'Sesli sohbet', add: 'Grup sohbeti oluştur', more: 'Diğer seçenekler', fresh: 'Arkadaş listesini aç', write: 'Bir mesaj yaz', you: 'sen', send: 'GÖNDER', voice: 'SESLİ SOHBET BAŞLAT', leave: 'AYRIL', channels: 'Kanallar', room: 'Sesli', unread: 'okunmamış' }
  : { join: 'JOIN GAME', invite: 'INVITE TO GAME', call: 'Voice chat', add: 'Make a group chat', more: 'More', fresh: 'Open the friends list', write: 'Write a message', you: 'you', send: 'SEND', voice: 'START VOICE CHAT', leave: 'LEAVE', channels: 'Channels', room: 'Voice', unread: 'unread' });
const icon = (d) => { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + d + '</svg>'; return t.content.firstChild; };
const IC = {
  call: '<path d="M3 8v4M6.5 5v10M10 2.5v15M13.5 6v8M17 8.5v3"/>', plus: '<path d="M10 4v12M4 10h12"/>',
  more: '<path d="M4 10h.1M10 10h.1M16 10h.1" stroke-width="3" stroke-linecap="square"/>',
  add: '<circle cx="8" cy="6.5" r="3"/><path d="M2.5 17c0-3.6 2.4-5.5 5.5-5.5 1.2 0 2.3.3 3.2.9M15 11v6M12 14h6"/>'
};
const BARS = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 26 16\'%3E%3Cpath d=\'M1 6v4M5 3v10M9 0v16M13 4v8M17 1v14M21 5v6M25 3v10\' stroke=\'%23000\' stroke-width=\'2\'/%3E%3C/svg%3E")';
const ibtn = (cls, d, label, fn) => { const b = btn('ic ' + cls, icon(d), fn); b.title = label; b.setAttribute('aria-label', label); return b; };

function joinUrl(p) {
  // the same address Steam's own "join game" uses; games that need a password go through Steam's menu
  if (!p.is_in_joinable_game) return '';
  const app = p.m_unGamePlayedAppID, id = p.GetSteamIDAsString ? p.m_steamid.ConvertTo64BitString() : '';
  if (!app || !id) return '';
  if (p.is_in_valid_lobby && p.m_game_lobby_id) return 'steam://joinlobby/' + app + '/' + p.m_game_lobby_id + '/' + id;
  if (p.connect_string) return 'steam://rungame/' + app + '/' + id + '/' + encodeURIComponent(p.connect_string);
  return '';
}

export function chat() {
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

  const f = view && view.chat && view.chat.chat_partner, ps = f && f.persona; // none while a group is still loading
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
