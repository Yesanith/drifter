// Drifter - chat: the height of the left side, and the clock of a call.
import { quiet } from '../common.js';

export const mark = (node, key, val) => { if ((node.dataset[key] || '') === val) return; if (val) node.dataset[key] = val; else delete node.dataset[key]; };

// group chats: the people list starts where the channels end
let sideObs = null, sideSeen = '';
export function stack(win, head) {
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
export function callTime(o, app) {
  clearTimeout(ticking);
  const row = document.querySelector('[data-activechat=true] .ActiveVoiceChannel .chatRoomVoiceChannelNameContainer');
  if (!row) return;
  const from = quiet('call', () => app.VoiceStore.m_VoiceCallState.m_timeFinishedConnecting) || 0;
  const ms = Math.max(0, o.performance.now() - from), s = Math.floor(ms / 1000), two = (x) => String(x).padStart(2, '0');
  mark(row, 'drTime', from ? (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + two(Math.floor(s / 60) % 60) + ':' + two(s % 60) : '');
  if (from && !document.hidden) ticking = setTimeout(() => quiet('call time', () => callTime(o, app)), 1010 - ms % 1000);
}
