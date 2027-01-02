// Drifter, Turkish - windows of their own: the bell, pop-ups, Recordings, Game Servers, Small Mode, chat.
// How to translate: js/lang/README.md

export default {
  // the bell menu
  sale: 'İndirimde',
  people: 'Kişiler',
  steam: 'Steam',
  readAll: 'TÜMÜNÜ GÖRÜNTÜLE →',
  wishlist: 'İSTEK LİSTESİ →',
  none: 'Burada bir şey yok',

  // pop-ups
  waiting: 'YANIT BEKLİYOR',
  open: 'AÇ',
  friendAsk: 'arkadaşın olmak istiyor',
  gift: 'sana bir hediye gönderdi',
  comment: 'yorum yaptı',
  playing: 'OYUNDA',
  online: 'ÇEVRİMİÇİ',
  message: 'MESAJ',
  ready: 'HAZIR',
  ach: 'BAŞARIM',
  invite: 'DAVET',

  // the top of a game's properties
  onDisk: 'DİSKTE',
  drive: 'SÜRÜCÜ',
  version: 'SÜRÜM',
  played: 'SON OYNAMA',
  hours: 'SÜRE',
  pub: 'Genel',
  notInst: 'YÜKLÜ DEĞİL',

  // Recordings. «items», «clips» and «shots» go through «many» below
  items: 'ÖĞE',
  clips: 'KLİP',
  shots: 'GÖRÜNTÜ',
  today: 'Bugün',
  yesterday: 'Dün',
  openClip: 'KLİBİ AÇ',
  openShot: 'GÖRÜNTÜYÜ AÇ',
  game: 'Oyun',
  len: 'Uzunluk',
  size: 'Boyut',
  res: 'Çözünürlük',
  when: 'Tarih',
  older: 'DAHA ESKİ GÜNLER',
  allGames: 'TÜM OYUNLAR',
  list: 'IZGARA',
  days: 'GÜNLER',
  noMedia: 'Henüz kayıt ya da ekran görüntüsü yok',
  shot: 'Ekran görüntüsü',
  clipOne: 'Klip',

  // Game Servers
  servers: 'sunucu yanıt verdi',
  searching: 'aranıyor',
  search: 'ARA',
  refresh: 'YENİLE',
  pick: 'Bir oyun seç',
  pickSub: 'Sunucuları görmek için yukarıdan bir oyun seç.',
  ping: 'ping',
  any: 'hepsi',
  full: 'dolu olmayan',
  empty: 'oyuncu olan',
  pass: 'parolasız',
  secure: 'VAC korumalı',
  name: 'sunucu adı_',
  map: 'harita_',
  join: 'BAĞLAN',
  players: 'Oyuncular',
  locked: 'PAROLA',
  vac: 'VAC korumalı',
  noVac: 'VAC yok',
  more: 'DAHA FAZLA',
  sort: { ping: 'EN YAKIN', players: 'EN KALABALIK', name: 'AD' },
  zero: 'Bu filtrelerle sunucu bulunamadı',
  unasked: 'Aramaya hazır',

  // Small Mode
  playedToday: 'BUGÜN OYNANDI',
  friendsOn: (n) => n + ' arkadaş çevrimiçi',
  idle: 'BOŞTA',
  play: 'OYNA',
  install: 'YÜKLE',
  launch: 'başlatmak için yaz_',
  findGame: 'Oyun ara',
  byRecent: 'SON',
  byAll: 'HEPSİ',
  byInstalled: 'YÜKLÜ',
  save: 'KAYDET',

  // the DLC page of a game's properties
  dlcFind: 'DLC ara_',
  dlcOf: (t) => '/ ' + t + ' açık',
  dlcAllOn: 'HEPSİNİ AÇ',
  dlcAllOff: 'HEPSİNİ KAPAT',
  dlcSure: (on, n) => n + (on ? ' TANESİ AÇILSIN MI?' : ' TANESİ KAPATILSIN MI?'),
  dlcSort: { added: 'EKLENME ↓', name: 'AD ↑', size: 'BOYUT ↓' },
  dlcStore: 'MAĞAZA →',
  dlcPage: 'MAĞAZA SAYFASI →',
  dlcOn: 'AÇIK',
  dlcOff: 'KAPALI',
  dlcAdded: 'EKLENDİ',
  dlcStatus: 'DURUM',
  dlcState: { downloading: 'İNDİRİLİYOR', preloading: 'ÖN YÜKLENİYOR', preloaded: 'ÖN YÜKLENDİ' },
  dlcNone: 'Bu aramayla DLC bulunamadı',

  // after a number of hours
  h: ' SA'
};

export const chat = {
  join: 'OYUNA KATIL',
  invite: 'OYUNA DAVET ET',
  call: 'Sesli sohbet',
  add: 'Grup sohbeti oluştur',
  more: 'Diğer seçenekler',
  fresh: 'Arkadaş listesini aç',
  write: 'Bir mesaj yaz',
  you: 'sen',
  send: 'GÖNDER',
  voice: 'SESLİ SOHBET BAŞLAT',
  leave: 'AYRIL',
  channels: 'Kanallar',
  room: 'Sesli',
  unread: 'okunmamış'
};

// a number with «items», «clips» or «shots»: Turkish has no plural after a number
export const many = (n, word) => n + ' ' + word;
