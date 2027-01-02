// Drifter, English - a game's page.
// How to translate: js/lang/README.md

const s = (n, one, many) => n + ' ' + (n === 1 ? one : many);

export default {
  // the bar, and words used all over the page
  goTo: 'GO TO',
  viewAll: 'View all',
  viewN: (n) => 'View all ' + n,
  close: 'Close',
  back: 'BACK TO THE OVERVIEW',
  of: (n) => 'of ' + n,

  // news
  news: 'News',
  about: 'About this game',
  friends: 'Friends',
  noFriends: 'None of your friends has this game yet.',
  waiting: 'Loading…',

  // friends, and how long they played; «min» and «hour» are used for every time on the page
  playing: 'Playing now',
  lately: (t) => t + ' in two weeks',
  total: (t) => t + ' in total',
  chat: 'CHAT',
  min: (n) => n + ' min',
  hour: (n) => n + ' h',

  // hours to finish the game (How Long To Beat)
  story: 'Main story',
  beat: 'How long to beat',
  about2: (t) => 'of about ' + t,
  extras: 'Main + extras',
  all: 'Everything',

  // your own hours
  time: 'Your time',
  two: 'Last two weeks',
  last: 'Last played',
  never: 'Never',
  bought: 'In your library since',

  // achievements
  ach: 'Achievements',
  next: (t) => 'Next: ' + t,
  done: 'All of them',
  latest: 'Latest',
  goodNext: 'Good ones to get next',
  every: 'All of them',
  none: 'None yet.',
  allAch: 'ALL ACHIEVEMENTS',
  havePct: (p) => p + '% of players have it',
  hidden: 'Hidden achievement',

  // screenshots and clips
  shots: 'Screenshots, clips',
  shotsLong: 'Screenshots and clips',
  shotsN: (n) => s(n, 'screenshot', 'screenshots'),
  clipsN: (n) => s(n, 'clip', 'clips'),
  since: (n) => n + ' new since you played',
  noShots: 'None yet',
  newest: (t) => 'Newest: ' + t,
  shotsHow: 'Nothing here yet. Take a screenshot in the game and it shows up here.',
  folder: 'OPEN FOLDER',
  viewCaps: (n) => 'VIEW ALL ' + n,
  newTag: 'NEW',
  clip: 'CLIP',

  // friends' activity
  act: 'Friends\u2019 activity',
  isNew: 'new',
  lastMonth: 'lately',
  quiet: 'Nothing lately',
  allAct: 'ALL ACTIVITY',
  say: 'Say something to your friends about this game',
  post: 'POST',
  posted: 'Posted.',
  before: 'Played before',
  wish: 'On their wishlist',
  own: 'Have it, not played',

  // what a friend did: these follow the friend's name
  did: {
    ach: (n) => (n === 1 ? 'earned an achievement' : 'earned ' + n + ' achievements'),
    shot: (n) => (n === 1 ? 'shared a screenshot' : 'shared ' + n + ' screenshots'),
    video: 'shared a video',
    got: 'got this game',
    wish: 'put it on their wishlist',
    rec: 'wrote a review',
    first: 'played it for the first time',
    cards: 'got trading cards',
    some: 'did something in this game'
  },

  // DLC and the soundtrack
  dlc: 'DLC, soundtrack',
  dlcOnly: 'DLC',
  dlcLong: 'DLC and soundtrack',
  yours: 'Yours',
  notYours: 'Not yours yet',
  track: 'Soundtrack',
  manage: 'MANAGE DLC',
  store: 'STORE',
  installed: 'Installed',
  notInstalled: 'Not installed',
  off: 'Switched off',
  allHere: 'All installed',
  offN: (n) => n + ' switched off',
  offerN: (n) => n + ' to get',
  openAlbum: 'OPEN ALBUM',
  free: 'FREE',
  view: 'VIEW',
  switchIt: (t) => 'Use ' + t,

  // the Workshop
  shop: 'Workshop',
  on: 'on',
  shopCount: (a, b) => a + ' on' + (b ? ', ' + b + ' off' : ''),
  yourItems: 'YOUR ITEMS',
  browse: 'BROWSE THE WORKSHOP',
  noItems: 'Made by players',
  shopNone: 'You have no Workshop items for this game yet.',
  updated: (t) => 'Updated ' + t,
  moreN: (n) => 'SEE ' + n + ' MORE',

  // trading cards
  cards: 'Trading cards',
  level: (n, t) => 'Badge level ' + n + (t ? ', ' + t : ''),
  noBadge: 'No badge yet',
  moreCards: (n) => s(n, 'more card', 'more cards') + ' for the badge',
  ready: 'The badge can be crafted.',
  maxed: 'The badge is at its highest level.',
  badge: 'BADGE PAGE',
  market: 'MARKET',

  // notes and the review
  notes: 'Notes, review',
  notesOnly: 'Notes',
  notesLong: 'Notes and review',
  note: 'note',
  notesW: 'notes',
  yourNotes: 'Your notes',
  yourReview: 'Your review',
  noReview: 'No review yet',
  recommended: 'You recommend it',
  notRecommended: 'You do not recommend it',
  newNote: 'NEW NOTE',
  allNotes: 'ALL NOTES',
  untitled: 'Untitled note',
  noNotes: 'No notes yet. They are also there in the game, in the overlay.',
  ask: 'Would you recommend this game?',
  yes: 'YES',
  no: 'NO',
  askHow: 'Steam opens its own window where you write the rest.',
  noAsk: 'Play the game for a while and you can review it here.',
  write: 'WRITE A REVIEW',
  writeHow: 'Opens the store page, where reviews are written.',
  editReview: 'EDIT REVIEW',
  allReviews: 'ALL MY REVIEWS',
  wroteAt: (t) => t + ' played at the time',
  edited: (t) => 'Edited ' + t,
  found: (n) => s(n, 'person', 'people') + ' found it helpful',

  // community and info
  info: 'Community, info',
  infoOnly: 'Info',
  infoLong: 'Community and info',
  onDrive: (d) => 'On drive ' + d,
  hub: 'COMMUNITY HUB',
  details: 'ALL DETAILS',
  popular: 'Popular right now',
  noPosts: 'Nothing to show right now.',
  game: 'The game',
  copy: 'Your copy',
  likes: (n) => s(n, 'like', 'likes'),

  // the kinds of community posts; the numbers are Steam's
  kinds: { 3: 'Artwork', 4: 'Video', 5: 'Screenshot', 9: 'Guide', 2: 'Workshop' },

  // facts about the game, and about your copy
  dev: 'Developer',
  pub: 'Publisher',
  series: 'Series',
  released: 'Released',
  reviews: 'Reviews',
  positive: (n) => n + '% positive',
  critics: 'Metacritic',
  controller: 'Controller',
  full: 'Full support',
  partial: 'Partial support',
  size: 'Size',
  version: 'Version',
  publicV: 'Public, no beta',
  cloud: 'Cloud saves',
  cloudOk: 'Up to date',
  cloudOn: 'On',
  cloudOff: 'Off',
  owner: 'Owner',
  family: 'Steam Family',
  collections: 'Collections',
  update: 'Last update',
  manual: 'Manual',
  open: 'Open'
};
