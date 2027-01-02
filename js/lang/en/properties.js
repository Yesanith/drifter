// Drifter, English - a game's properties.
// How to translate: js/lang/README.md

export default {
  // used on several pages
  on: 'On',
  off: 'Off',
  change: 'CHANGE',
  close: 'CLOSE',
  settings: 'SETTINGS →',
  updated: 'UPDATED',
  third: 'This game uses its own updater, so Steam does not manage these settings.',

  // General: launch options
  launch: 'LAUNCH OPTIONS',
  launchHint: 'for advanced users, for example -windowed',
  startWith: 'Start with',
  language: 'Language',
  overlay: 'Steam Overlay',
  overlayText: 'Opens Steam over the game while you play.',
  overlayOffAll: "Off for every game in Steam's settings.",

  // General: cloud saves
  cloudText: 'Keeps your saves the same on every computer.',
  cloudOffAll: "Off for every game in Steam's settings.",
  cloudSaves: 'CLOUD SAVES',
  cloudNone: 'This game does not keep its saves in the Steam Cloud.',
  free: 'FREE',
  lender: 'CHOOSE THE LENDER →',

  // Updates
  autoTitle: 'AUTOMATIC UPDATES',
  useGlobal: 'Use global setting',
  autoNow: { 1: 'Now: wait until I launch the game', 2: 'Now: download immediately', 3: 'Now: let Steam decide when to update' },
  autoSteam: 'Let Steam decide',
  autoSteamText: 'By things like when you last played',
  autoLaunch: 'Wait until I launch the game',
  autoLaunchText: 'Nothing downloads before that',
  autoFirst: 'Download immediately',
  autoFirstText: 'Ahead of your other downloads',

  // Updates: other downloads
  backTitle: 'OTHER DOWNLOADS WHILE YOU PLAY THIS',
  backNowOn: "Now: allowed while I'm playing",
  backNowOff: "Now: paused while I'm playing",
  backAlways: 'Always allow',
  backAlwaysText: 'Other games may update in the background',
  backNever: 'Never allow',
  backNeverText: 'They wait until you stop playing',
  build: 'BUILD',
  appId: 'APP',

  // Installed files
  thisGame: 'THIS GAME',
  others: 'EVERYTHING ELSE',
  freeAt: 'FREE ON',
  browse: 'Browse files',
  browseText: "Opens the game's folder in Explorer.",
  browseGo: 'OPEN FOLDER →',
  verify: 'Verify files',
  verifyText: 'Checks every file and downloads broken ones again.',
  verifyGo: 'VERIFY →',
  move: 'Move',
  moveText: 'To another drive or Steam folder.',
  moveNot: 'There is no other Steam folder to move it to.',
  moveGo: 'CHOOSE DRIVE →',
  backup: 'Back up',
  backupText: 'Saves the installed files to restore later.',
  backupGo: 'CREATE BACKUP →',

  // Versions and betas
  verPublic: 'Default Public Version',
  verPublicText: 'Most common version of the game',
  verCount: 'VERSIONS',
  verCode: 'ACCESS CODE',
  verCodeHint: 'access code for a private version_',
  verCheck: 'CHECK CODE →',
  verChecking: 'CHECKING',
  verWrong: 'NOT A VALID CODE',
  verFound: 'VERSION FOUND',
  verUsed: 'IN USE',
  verSwitch: 'SWITCH TO THIS VERSION',
  verNote: 'The developer provides these. They can be unstable, and saves from a newer version may not open in an older one.',

  // Controller
  inDefault: 'DEFAULT SETTINGS',
  inOn: 'FORCE ON',
  inOff: 'FORCE OFF',
  pads: { Xbox: 'Xbox', PlayStation: 'PlayStation', NintendoSwitch: 'Nintendo Switch', Generic: 'Generic', Steam: 'Steam Controller', Remote: 'Remote Play' },
  connected: 'CONNECTED',
  whyAlways: 'ALWAYS REQUIRED',
  whyGame: 'YOUR CHOICE FOR THIS GAME',
  whyYours: 'YOUR GENERAL SETTING',
  whyMaker: 'SET BY THE DEVELOPER',
  inputNote: 'Lets any controller work with any game. A change needs a restart of the game.',
  layout: 'CONFIGURE BUTTONS →',
  desktop: 'Use the desktop layout in the launcher',

  // Game recording. A sentence in two parts: the second one is in the accent colour
  recAll: 'YOUR SETTING FOR ALL GAMES',
  recKey: ['Records when you press ', ''],
  recNoKey: ['Records when ', 'you start it'],
  recAlways: ['Records every game ', 'in the background'],
  recNever: ['Recording is ', 'off'],
  recSettings: 'RECORDING SETTINGS →',
  recGame: 'THIS GAME',
  recThis: 'Record this game',
  recThisOn: 'Steam records it by itself while you play.',
  recThisOff: 'This game is not recorded in the background.',
  recOffAll: "Game recording is off in Steam's settings.",
  recKeep: 'KEEP',
  recCut: 'DELETE OLDER?',
  recForever: 'No limit',
  min: (n) => n + ' MIN',
  recQuality: 'QUALITY',
  quality: ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'],
  recFrom: 'FROM THIS GAME',
  recNone: 'No clips or screenshots from this game yet.',

  // Privacy
  priv: 'Mark as private',
  privText: "Nobody sees that you play or own this game: not in your status, on your profile, or in friends' activity.",
  privDlc: 'Changes its DLC too.',
  privOffline: 'Steam has to be online to change this.',
  hide: 'Hide in library',
  hideText: 'Takes it out of your library. View > Hidden Games still has it.',
  ovl: 'Overlay data',
  ovlText: 'Browser tabs, pinned windows and the order of the game overview, kept for this game.',
  ovlDelete: 'DELETE',
  privList: 'PRIVATE',

  // Customization
  sortName: 'SORT NAME',
  sortNote: 'ONLY FOR THE ORDER IN YOUR LIBRARY',
  art: { cover: 'COVER', hero: 'BACKGROUND', logo: 'LOGO', wide: 'WIDE COVER', album: 'ALBUM COVER' },
  artChange: 'CHANGE',
  artReset: 'RESET'
};

// Put together after the capitals are settled («Mono labels» can be off): the letter of a drive
// and «DLC» keep theirs
export const joined = (t) => ({
  freeOn: (drive) => (drive ? t.freeAt + ' ' + drive : t.free),
  privList: t.privList + ' DLC',
  of: (n) => 'of ' + n
});
