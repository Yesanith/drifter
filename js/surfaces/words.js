// Drifter - the words of these windows, in English and Turkish.
import { TR, calm } from '../common.js';

// 1 CLIP, 2 CLIPS (Turkish has no plural after a number)
export const many = (n, w) => n + ' ' + (n === 1 && !TR ? w.slice(0, -1) : w);
export const S = calm(TR ? {
  sale: 'İndirimde', people: 'Kişiler', steam: 'Steam', readAll: 'TÜMÜNÜ GÖRÜNTÜLE →', wishlist: 'İSTEK LİSTESİ →', none: 'Burada bir şey yok',
  waiting: 'YANIT BEKLİYOR', open: 'AÇ', friendAsk: 'arkadaşın olmak istiyor', gift: 'sana bir hediye gönderdi', comment: 'yorum yaptı', playing: 'OYUNDA', online: 'ÇEVRİMİÇİ', message: 'MESAJ', ready: 'HAZIR', ach: 'BAŞARIM', invite: 'DAVET',
  onDisk: 'DİSKTE', drive: 'SÜRÜCÜ', version: 'SÜRÜM', played: 'SON OYNAMA', hours: 'SÜRE', pub: 'Genel', notInst: 'YÜKLÜ DEĞİL',
  items: 'ÖĞE', clips: 'KLİP', shots: 'GÖRÜNTÜ', today: 'Bugün', yesterday: 'Dün', openClip: 'KLİBİ AÇ', openShot: 'GÖRÜNTÜYÜ AÇ', game: 'Oyun', len: 'Uzunluk', size: 'Boyut', res: 'Çözünürlük', when: 'Tarih', older: 'DAHA ESKİ GÜNLER', allGames: 'TÜM OYUNLAR', list: 'IZGARA', days: 'GÜNLER', noMedia: 'Henüz kayıt ya da ekran görüntüsü yok', shot: 'Ekran görüntüsü', clipOne: 'Klip',
  servers: 'sunucu yanıt verdi', searching: 'aranıyor', search: 'ARA', refresh: 'YENİLE', pick: 'Bir oyun seç', pickSub: 'Sunucuları görmek için yukarıdan bir oyun seç.', ping: 'ping', any: 'hepsi', full: 'dolu olmayan', empty: 'oyuncu olan', pass: 'parolasız', secure: 'VAC korumalı', name: 'sunucu adı_', map: 'harita_', join: 'BAĞLAN', players: 'Oyuncular', locked: 'PAROLA', vac: 'VAC korumalı', noVac: 'VAC yok', more: 'DAHA FAZLA', sort: { ping: 'EN YAKIN', players: 'EN KALABALIK', name: 'AD' }, zero: 'Bu filtrelerle sunucu bulunamadı', unasked: 'Aramaya hazır',
  playedToday: 'BUGÜN OYNANDI', friendsOn: (n) => n + ' arkadaş çevrimiçi', idle: 'BOŞTA', play: 'OYNA', install: 'YÜKLE',
  launch: 'başlatmak için yaz_', findGame: 'Oyun ara', byRecent: 'SON', byAll: 'HEPSİ', byInstalled: 'YÜKLÜ', save: 'KAYDET',
  dlcFind: 'DLC ara_', dlcOf: (t) => '/ ' + t + ' açık', dlcAllOn: 'HEPSİNİ AÇ', dlcAllOff: 'HEPSİNİ KAPAT', dlcSure: (on, n) => n + (on ? ' TANESİ AÇILSIN MI?' : ' TANESİ KAPATILSIN MI?'), dlcSort: { added: 'EKLENME ↓', name: 'AD ↑', size: 'BOYUT ↓' }, dlcStore: 'MAĞAZA →', dlcPage: 'MAĞAZA SAYFASI →', dlcOn: 'AÇIK', dlcOff: 'KAPALI', dlcAdded: 'EKLENDİ', dlcStatus: 'DURUM', dlcState: { downloading: 'İNDİRİLİYOR', preloading: 'ÖN YÜKLENİYOR', preloaded: 'ÖN YÜKLENDİ' }, dlcNone: 'Bu aramayla DLC bulunamadı',
  by: 'Yapan:', h: ' SA'
} : {
  sale: 'On sale', people: 'People', steam: 'Steam', readAll: 'VIEW ALL →', wishlist: 'WISHLIST →', none: 'Nothing here',
  waiting: 'WAITING FOR YOU', open: 'OPEN', friendAsk: 'wants to be friends', gift: 'sent you a gift', comment: 'left a comment', playing: 'PLAYING', online: 'ONLINE', message: 'MESSAGE', ready: 'READY', ach: 'ACHIEVEMENT', invite: 'INVITE',
  onDisk: 'ON DISK', drive: 'DRIVE', version: 'VERSION', played: 'LAST PLAYED', hours: 'PLAYTIME', pub: 'Public', notInst: 'NOT INSTALLED',
  items: 'ITEMS', clips: 'CLIPS', shots: 'SHOTS', today: 'Today', yesterday: 'Yesterday', openClip: 'OPEN CLIP', openShot: 'OPEN SCREENSHOT', game: 'Game', len: 'Length', size: 'Size', res: 'Resolution', when: 'Taken', older: 'OLDER DAYS', allGames: 'ALL GAMES', list: 'GRID', days: 'DAYS', noMedia: 'No recordings or screenshots yet', shot: 'Screenshot', clipOne: 'Clip',
  servers: 'servers answered', searching: 'searching', search: 'SEARCH', refresh: 'REFRESH', pick: 'Pick a game', pickSub: 'Choose a game above to see its servers.', ping: 'ping', any: 'any', full: 'not full', empty: 'has players', pass: 'no password', secure: 'VAC secured', name: 'server name_', map: 'map_', join: 'JOIN SERVER', players: 'Players', locked: 'PASSWORD', vac: 'VAC secured', noVac: 'no VAC', more: 'SHOW MORE', sort: { ping: 'CLOSEST', players: 'FULLEST', name: 'NAME' }, zero: 'No servers match these filters', unasked: 'Ready to search',
  playedToday: 'PLAYED TODAY', friendsOn: (n) => n + (n === 1 ? ' friend online' : ' friends online'), idle: 'IDLE', play: 'PLAY', install: 'INSTALL',
  launch: 'type to launch_', findGame: 'Find a game', byRecent: 'RECENT', byAll: 'ALL', byInstalled: 'INSTALLED', save: 'SAVE',
  dlcFind: 'find DLC_', dlcOf: (t) => 'of ' + t + ' on', dlcAllOn: 'ALL ON', dlcAllOff: 'ALL OFF', dlcSure: (on, n) => (on ? 'TURN ON ' : 'TURN OFF ') + n + '?', dlcSort: { added: 'ADDED ↓', name: 'NAME ↑', size: 'SIZE ↓' }, dlcStore: 'STORE →', dlcPage: 'STORE PAGE →', dlcOn: 'ON', dlcOff: 'OFF', dlcAdded: 'ADDED', dlcStatus: 'STATUS', dlcState: { downloading: 'DOWNLOADING', preloading: 'PRELOADING', preloaded: 'PRELOADED' }, dlcNone: 'No DLC matches this search',
  by: 'by', h: ' H'
});
// chat
export const C = calm(TR ? { join: 'OYUNA KATIL', invite: 'OYUNA DAVET ET', call: 'Sesli sohbet', add: 'Grup sohbeti oluştur', more: 'Diğer seçenekler', fresh: 'Arkadaş listesini aç', write: 'Bir mesaj yaz', you: 'sen', send: 'GÖNDER', voice: 'SESLİ SOHBET BAŞLAT', leave: 'AYRIL', channels: 'Kanallar', room: 'Sesli', unread: 'okunmamış' }
  : { join: 'JOIN GAME', invite: 'INVITE TO GAME', call: 'Voice chat', add: 'Make a group chat', more: 'More', fresh: 'Open the friends list', write: 'Write a message', you: 'you', send: 'SEND', voice: 'START VOICE CHAT', leave: 'LEAVE', channels: 'Channels', room: 'Voice', unread: 'unread' });
