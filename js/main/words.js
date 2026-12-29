// Drifter - the words of the main window, in English and Turkish.
import { calm, LANG } from '../common.js';

const T = {
  turkish: { last: 'SON OYNANAN', open: 'OYUN SAYFASI →', play: 'OYNA', install: 'YÜKLE', playtime: 'OYNAMA SÜRESİ', lastPlayed: 'SON OYNAMA', ach: 'BAŞARIMLAR', two: 'SON 2 HAFTA', recent: 'SON AKTİVİTE', library: 'KÜTÜPHANE', never: 'HİÇ', today: 'BUGÜN', yesterday: 'DÜN', daysAgo: (n) => n + ' GÜN ÖNCE', h: ' SA', hrs: 'SAAT', installed: 'YÜKLÜ', downloads: 'İndirmeler', free: ' BOŞ', back: 'Geri', forward: 'İleri',
    famFrom: 'KÜTÜPHANE', fam: 'AİLE', famMine: 'SENİN', famUsed: 'KULLANAN', famBy: 'PAYLAŞAN', famCopies: (n) => 'AİLE · ' + n + ' KOPYA',
    downloading: 'İNDİRİLİYOR', paused: 'DURAKLATILDI', pause: 'DURAKLAT', resume: 'DEVAM ET', min: 'DK', hr: 'SA', dayShort: () => 'GÜN', left: (t) => t + ' KALDI', online: (n) => n + ' çevrimiçi', unread: (n) => n + ' okunmamış mesaj',
    coll_all: 'TÜMÜ', coll_installed: 'YÜKLÜ', coll_never: 'HİÇ OYNANMADI', coll_friends: 'ARKADAŞLAR OYNUYOR' },
  english: { last: 'LAST PLAYED', open: 'OPEN GAME PAGE →', play: 'PLAY', install: 'INSTALL', playtime: 'PLAYTIME', lastPlayed: 'LAST PLAYED', ach: 'ACHIEVEMENTS', two: 'LAST 2 WEEKS', recent: 'RECENT_ACTIVITY', library: 'LIBRARY', never: 'NEVER', today: 'TODAY', yesterday: 'YESTERDAY', daysAgo: (n) => n + ' DAYS AGO', h: ' H', hrs: 'HRS', installed: 'INSTALLED', downloads: 'Downloads', free: ' FREE', back: 'Back', forward: 'Forward',
    famFrom: 'LIBRARY', fam: 'FAMILY', famMine: 'YOURS', famUsed: 'IN USE BY', famBy: 'SHARED BY', famCopies: (n) => 'FAMILY · ' + n + (String(n) === '1' ? ' COPY' : ' COPIES'),
    downloading: 'DOWNLOADING', paused: 'PAUSED', pause: 'PAUSE', resume: 'RESUME', min: 'MIN', hr: 'H', dayShort: (n) => (n === 1 ? 'DAY' : 'DAYS'), left: (t) => t + ' LEFT', online: (n) => n + ' online', unread: (n) => n + (n === 1 ? ' unread message' : ' unread messages'),
    coll_all: 'ALL', coll_installed: 'INSTALLED', coll_never: 'NEVER PLAYED', coll_friends: 'FRIENDS PLAYING' }
};
export const L = calm(T[LANG] || T.english);
