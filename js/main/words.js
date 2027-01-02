// Drifter - the words of the main window, in English and Turkish.
import { calm, LANG } from '../common.js';

const T = {
  turkish: { last: 'SON OYNANAN', openOld: 'OYUN SAYFASI →', lastPlayed: 'SON OYNAMA', recent: 'SON AKTİVİTE', open: 'Oyun sayfası', play: 'OYNA', install: 'YÜKLE', playtime: 'OYNAMA SÜRESİ', ach: 'BAŞARIMLAR', two: 'SON 2 HAFTA', library: 'KÜTÜPHANE', never: 'HİÇ', today: 'BUGÜN', yesterday: 'DÜN', daysAgo: (n) => n + ' GÜN ÖNCE', h: ' SA', hrs: 'SAAT', installed: 'YÜKLÜ', downloads: 'İndirmeler', free: ' BOŞ', back: 'Geri', forward: 'İleri', themeSet: 'Drifter ayarları',
    famFrom: 'KÜTÜPHANE', fam: 'AİLE', famMine: 'SENİN', famUsed: 'KULLANAN', famBy: 'PAYLAŞAN', famCopies: (n) => 'AİLE · ' + n + ' KOPYA',
    downloading: 'İNDİRİLİYOR', paused: 'DURAKLATILDI', pause: 'DURAKLAT', resume: 'DEVAM ET', min: 'DK', hr: 'SA', dayShort: () => 'GÜN', left: (t) => t + ' KALDI', online: (n) => n + ' çevrimiçi', unread: (n) => n + ' okunmamış mesaj',
    coll_all: 'TÜMÜ', coll_installed: 'YÜKLÜ', coll_never: 'HİÇ OYNANMADI', coll_friends: 'ARKADAŞLAR OYNUYOR',
    goOn: 'Devam et', lastOn: (t) => 'SON OYNAMA: ' + t, props: 'Özellikler', weeks: 'Son iki hafta', most: 'En çok oynananlar', pals: 'Oynayan arkadaşlar', nobody: 'Şu an oynayan yok.', allFriends: (n) => n + ' ARKADAŞIN TÜMÜ', chat: 'Sohbeti aç',
    news: 'Yenilikler', viewAll: 'TÜMÜNÜ GÖR', noNews: 'Yeni bir haber yok.', newsPage: 'Haberler', read: 'HABERİ OKU', options: 'SEÇENEKLER', refresh: 'Yenile', todayLong: 'Bugün', yesterdayLong: 'Dün', earlier: 'Tarihsiz', moreStories: (n) => n + ' HABER DAHA', someStories: (n) => n + ' HABER',
    kinds: { all: 'TÜMÜ', news: 'HABERLER', update: 'GÜNCELLEMELER', event: 'ETKİNLİKLER', sale: 'İNDİRİMLER', site: 'DİĞER SİTELER' }, kindOf: { news: 'HABER', update: 'GÜNCELLEME', event: 'ETKİNLİK', sale: 'İNDİRİM', site: 'YAZI' } },
  english: { last: 'LAST PLAYED', openOld: 'OPEN GAME PAGE →', lastPlayed: 'LAST PLAYED', recent: 'RECENT_ACTIVITY', open: 'Game page', play: 'PLAY', install: 'INSTALL', playtime: 'PLAYTIME', ach: 'ACHIEVEMENTS', two: 'LAST 2 WEEKS', library: 'LIBRARY', never: 'NEVER', today: 'TODAY', yesterday: 'YESTERDAY', daysAgo: (n) => n + ' DAYS AGO', h: ' H', hrs: 'HRS', installed: 'INSTALLED', downloads: 'Downloads', free: ' FREE', back: 'Back', forward: 'Forward', themeSet: 'Drifter settings',
    famFrom: 'LIBRARY', fam: 'FAMILY', famMine: 'YOURS', famUsed: 'IN USE BY', famBy: 'SHARED BY', famCopies: (n) => 'FAMILY · ' + n + (String(n) === '1' ? ' COPY' : ' COPIES'),
    downloading: 'DOWNLOADING', paused: 'PAUSED', pause: 'PAUSE', resume: 'RESUME', min: 'MIN', hr: 'H', dayShort: (n) => (n === 1 ? 'DAY' : 'DAYS'), left: (t) => t + ' LEFT', online: (n) => n + ' online', unread: (n) => n + (n === 1 ? ' unread message' : ' unread messages'),
    coll_all: 'ALL', coll_installed: 'INSTALLED', coll_never: 'NEVER PLAYED', coll_friends: 'FRIENDS PLAYING',
    goOn: 'Continue', lastOn: (t) => 'LAST PLAYED ' + t, props: 'Properties', weeks: 'Last two weeks', most: 'Most played', pals: 'Friends playing', nobody: 'Nobody is playing right now.', allFriends: (n) => 'VIEW ALL ' + n + (n === 1 ? ' FRIEND' : ' FRIENDS'), chat: 'Open chat',
    news: 'What\'s new', viewAll: 'VIEW ALL', noNews: 'No news right now.', newsPage: 'News', read: 'READ STORY', options: 'OPTIONS', refresh: 'Refresh', todayLong: 'Today', yesterdayLong: 'Yesterday', earlier: 'No date', moreStories: (n) => n + ' MORE', someStories: (n) => n + (n === 1 ? ' STORY' : ' STORIES'),
    kinds: { all: 'ALL', news: 'NEWS', update: 'UPDATES', event: 'EVENTS', sale: 'SALES', site: 'OTHER SITES' }, kindOf: { news: 'NEWS', update: 'UPDATE', event: 'EVENT', sale: 'SALE', site: 'ARTICLE' } }
};
export const L = calm(T[LANG] || T.english);
