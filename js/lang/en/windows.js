// Drifter, English - windows of their own: the bell, pop-ups, Recordings, Game Servers, Small Mode, chat.
// How to translate: js/lang/README.md

export default {
  // the bell menu
  sale: 'On sale',
  people: 'People',
  steam: 'Steam',
  readAll: 'VIEW ALL →',
  wishlist: 'WISHLIST →',
  none: 'Nothing here',

  // pop-ups
  waiting: 'WAITING FOR YOU',
  open: 'OPEN',
  friendAsk: 'wants to be friends',
  gift: 'sent you a gift',
  comment: 'left a comment',
  playing: 'PLAYING',
  online: 'ONLINE',
  message: 'MESSAGE',
  ready: 'READY',
  ach: 'ACHIEVEMENT',
  invite: 'INVITE',

  // the top of a game's properties
  onDisk: 'ON DISK',
  drive: 'DRIVE',
  version: 'VERSION',
  played: 'LAST PLAYED',
  hours: 'PLAYTIME',
  pub: 'Public',
  notInst: 'NOT INSTALLED',

  // Recordings. «items», «clips» and «shots» go through «many» below
  items: 'ITEMS',
  clips: 'CLIPS',
  shots: 'SHOTS',
  today: 'Today',
  yesterday: 'Yesterday',
  openClip: 'OPEN CLIP',
  openShot: 'OPEN SCREENSHOT',
  game: 'Game',
  len: 'Length',
  size: 'Size',
  res: 'Resolution',
  when: 'Taken',
  older: 'OLDER DAYS',
  allGames: 'ALL GAMES',
  list: 'GRID',
  days: 'DAYS',
  noMedia: 'No recordings or screenshots yet',
  shot: 'Screenshot',
  clipOne: 'Clip',

  // Game Servers
  servers: 'servers answered',
  searching: 'searching',
  search: 'SEARCH',
  refresh: 'REFRESH',
  pick: 'Pick a game',
  pickSub: 'Choose a game above to see its servers.',
  ping: 'ping',
  any: 'any',
  full: 'not full',
  empty: 'has players',
  pass: 'no password',
  secure: 'VAC secured',
  name: 'server name_',
  map: 'map_',
  join: 'JOIN SERVER',
  players: 'Players',
  locked: 'PASSWORD',
  vac: 'VAC secured',
  noVac: 'no VAC',
  more: 'SHOW MORE',
  sort: { ping: 'CLOSEST', players: 'FULLEST', name: 'NAME' },
  zero: 'No servers match these filters',
  unasked: 'Ready to search',

  // Small Mode
  playedToday: 'PLAYED TODAY',
  friendsOn: (n) => n + (n === 1 ? ' friend online' : ' friends online'),
  idle: 'IDLE',
  play: 'PLAY',
  install: 'INSTALL',
  launch: 'type to launch_',
  findGame: 'Find a game',
  byRecent: 'RECENT',
  byAll: 'ALL',
  byInstalled: 'INSTALLED',
  save: 'SAVE',

  // the DLC page of a game's properties
  dlcFind: 'find DLC_',
  dlcOf: (t) => 'of ' + t + ' on',
  dlcAllOn: 'ALL ON',
  dlcAllOff: 'ALL OFF',
  dlcSure: (on, n) => (on ? 'TURN ON ' : 'TURN OFF ') + n + '?',
  dlcSort: { added: 'ADDED ↓', name: 'NAME ↑', size: 'SIZE ↓' },
  dlcStore: 'STORE →',
  dlcPage: 'STORE PAGE →',
  dlcOn: 'ON',
  dlcOff: 'OFF',
  dlcAdded: 'ADDED',
  dlcStatus: 'STATUS',
  dlcState: { downloading: 'DOWNLOADING', preloading: 'PRELOADING', preloaded: 'PRELOADED' },
  dlcNone: 'No DLC matches this search',

  // after a number of hours
  h: ' H'
};

export const chat = {
  join: 'JOIN GAME',
  invite: 'INVITE TO GAME',
  call: 'Voice chat',
  add: 'Make a group chat',
  more: 'More',
  fresh: 'Open the friends list',
  write: 'Write a message',
  you: 'you',
  send: 'SEND',
  voice: 'START VOICE CHAT',
  leave: 'LEAVE',
  channels: 'Channels',
  room: 'Voice',
  unread: 'unread'
};

// a number with «items», «clips» or «shots»: 1 CLIP, 2 CLIPS
export const many = (n, word) => n + ' ' + (n === 1 ? word.slice(0, -1) : word);
