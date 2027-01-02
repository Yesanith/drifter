// Drifter, English - the main window: the library home, the top bar, downloads, collections, news.
// How to translate: js/lang/README.md

export default {
  // the home page, game lists and the top bar; «free» and «h» follow a number, so they begin with a space
  last: 'LAST PLAYED',
  openOld: 'OPEN GAME PAGE →',
  lastPlayed: 'LAST PLAYED',
  recent: 'RECENT_ACTIVITY',
  open: 'Game page',
  play: 'PLAY',
  install: 'INSTALL',
  playtime: 'PLAYTIME',
  ach: 'ACHIEVEMENTS',
  two: 'LAST 2 WEEKS',
  library: 'LIBRARY',
  never: 'NEVER',
  today: 'TODAY',
  yesterday: 'YESTERDAY',
  daysAgo: (n) => n + ' DAYS AGO',
  h: ' H',
  hrs: 'HRS',
  installed: 'INSTALLED',
  downloads: 'Downloads',
  free: ' FREE',
  back: 'Back',
  forward: 'Forward',
  themeSet: 'Drifter settings',

  // a game from Steam Families: whose copy it is
  famFrom: 'LIBRARY',
  fam: 'FAMILY',
  famMine: 'YOURS',
  famUsed: 'IN USE BY',
  famBy: 'SHARED BY',
  famCopies: (n) => 'FAMILY · ' + n + (String(n) === '1' ? ' COPY' : ' COPIES'),

  // the download and friends cells of the top bar
  downloading: 'DOWNLOADING',
  paused: 'PAUSED',
  pause: 'PAUSE',
  resume: 'RESUME',
  min: 'MIN',
  hr: 'H',
  dayShort: (n) => (n === 1 ? 'DAY' : 'DAYS'),
  left: (t) => t + ' LEFT',
  online: (n) => n + ' online',
  unread: (n) => n + (n === 1 ? ' unread message' : ' unread messages'),

  // the filters on the page of a collection
  coll_all: 'ALL',
  coll_installed: 'INSTALLED',
  coll_never: 'NEVER PLAYED',
  coll_friends: 'FRIENDS PLAYING',

  // the lists of the home page
  goOn: 'Continue',
  lastOn: (t) => 'LAST PLAYED ' + t,
  props: 'Properties',
  weeks: 'Last two weeks',
  most: 'Most played',
  pals: 'Friends playing',
  nobody: 'Nobody is playing right now.',
  allFriends: (n) => 'VIEW ALL ' + n + (n === 1 ? ' FRIEND' : ' FRIENDS'),
  chat: 'Open chat',

  // the News page
  news: "What's new",
  viewAll: 'VIEW ALL',
  noNews: 'No news right now.',
  newsPage: 'News',
  read: 'READ STORY',
  options: 'OPTIONS',
  refresh: 'Refresh',
  todayLong: 'Today',
  yesterdayLong: 'Yesterday',
  earlier: 'No date',
  moreStories: (n) => n + ' MORE',
  someStories: (n) => n + (n === 1 ? ' STORY' : ' STORIES'),

  // the kinds of news: the filters, and the label on one story
  kinds: { all: 'ALL', news: 'NEWS', update: 'UPDATES', event: 'EVENTS', sale: 'SALES', site: 'OTHER SITES' },
  kindOf: { news: 'NEWS', update: 'UPDATE', event: 'EVENT', sale: 'SALE', site: 'ARTICLE' }
};
