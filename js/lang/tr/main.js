// Drifter, Turkish - the main window: the library home, the top bar, downloads, collections, news.
// How to translate: js/lang/README.md

export default {
  // the home page, game lists and the top bar; «free» and «h» follow a number, so they begin with a space
  last: 'SON OYNANAN',
  openOld: 'OYUN SAYFASI →',
  lastPlayed: 'SON OYNAMA',
  recent: 'SON AKTİVİTE',
  open: 'Oyun sayfası',
  play: 'OYNA',
  install: 'YÜKLE',
  playtime: 'OYNAMA SÜRESİ',
  ach: 'BAŞARIMLAR',
  two: 'SON 2 HAFTA',
  library: 'KÜTÜPHANE',
  never: 'HİÇ',
  today: 'BUGÜN',
  yesterday: 'DÜN',
  daysAgo: (n) => n + ' GÜN ÖNCE',
  h: ' SA',
  hrs: 'SAAT',
  installed: 'YÜKLÜ',
  downloads: 'İndirmeler',
  free: ' BOŞ',
  back: 'Geri',
  forward: 'İleri',
  themeSet: 'Drifter ayarları',

  // a game from Steam Families: whose copy it is
  famFrom: 'KÜTÜPHANE',
  fam: 'AİLE',
  famMine: 'SENİN',
  famUsed: 'KULLANAN',
  famBy: 'PAYLAŞAN',
  famCopies: (n) => 'AİLE · ' + n + ' KOPYA',

  // the download and friends cells of the top bar
  downloading: 'İNDİRİLİYOR',
  paused: 'DURAKLATILDI',
  pause: 'DURAKLAT',
  resume: 'DEVAM ET',
  min: 'DK',
  hr: 'SA',
  dayShort: () => 'GÜN',
  left: (t) => t + ' KALDI',
  online: (n) => n + ' çevrimiçi',
  unread: (n) => n + ' okunmamış mesaj',

  // the filters on the page of a collection
  coll_all: 'TÜMÜ',
  coll_installed: 'YÜKLÜ',
  coll_never: 'HİÇ OYNANMADI',
  coll_friends: 'ARKADAŞLAR OYNUYOR',

  // the lists of the home page
  goOn: 'Devam et',
  lastOn: (t) => 'SON OYNAMA: ' + t,
  props: 'Özellikler',
  weeks: 'Son iki hafta',
  most: 'En çok oynananlar',
  pals: 'Oynayan arkadaşlar',
  nobody: 'Şu an oynayan yok.',
  allFriends: (n) => n + ' ARKADAŞIN TÜMÜ',
  chat: 'Sohbeti aç',

  // the News page
  news: 'Yenilikler',
  viewAll: 'TÜMÜNÜ GÖR',
  noNews: 'Yeni bir haber yok.',
  newsPage: 'Haberler',
  read: 'HABERİ OKU',
  options: 'SEÇENEKLER',
  refresh: 'Yenile',
  todayLong: 'Bugün',
  yesterdayLong: 'Dün',
  earlier: 'Tarihsiz',
  moreStories: (n) => n + ' HABER DAHA',
  someStories: (n) => n + ' HABER',

  // the kinds of news: the filters, and the label on one story
  kinds: { all: 'TÜMÜ', news: 'HABERLER', update: 'GÜNCELLEMELER', event: 'ETKİNLİKLER', sale: 'İNDİRİMLER', site: 'DİĞER SİTELER' },
  kindOf: { news: 'HABER', update: 'GÜNCELLEME', event: 'ETKİNLİK', sale: 'İNDİRİM', site: 'YAZI' }
};
