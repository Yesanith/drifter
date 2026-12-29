// Drifter - the words of a game's properties, in English and Turkish.
import { PLAIN, TR, calm, locale } from '../../common.js';

export const T = calm(TR ? {
  on: 'Açık', off: 'Kapalı', change: 'DEĞİŞTİR', close: 'KAPAT', settings: 'AYARLAR →', updated: 'GÜNCELLENDİ',
  third: 'Bu oyun kendi güncelleyicisini kullanıyor, bu ayarları Steam yönetmiyor.',
  launch: 'BAŞLATMA SEÇENEKLERİ', launchHint: 'gelişmiş kullanıcılar için, örneğin -windowed', startWith: 'Şununla başlat', language: 'Dil',
  overlay: 'Steam Arayüzü', overlayText: 'Oynarken Steam\'i oyunun üstünde açar.', overlayOffAll: 'Steam ayarlarında tüm oyunlar için kapalı.',
  cloudText: 'Kayıtlarını her bilgisayarda aynı tutar.', cloudOffAll: 'Steam ayarlarında tüm oyunlar için kapalı.', cloudSaves: 'BULUT KAYITLARI', cloudNone: 'Bu oyun kayıtlarını Steam Cloud\'da tutmuyor.', free: 'BOŞ', lender: 'KİMDEN ALINACAĞINI SEÇ →',
  autoTitle: 'OTOMATİK GÜNCELLEMELER', useGlobal: 'Genel ayarı kullan', autoNow: { 1: 'Şu an: oyunu başlatınca', 2: 'Şu an: hemen indir', 3: 'Şu an: zamanına Steam karar versin' },
  autoSteam: 'Zamanına Steam karar versin', autoSteamText: 'Son oynama zamanın gibi şeylere bakar', autoLaunch: 'Oyunu başlatmamı bekle', autoLaunchText: 'Ondan önce hiçbir şey indirilmez', autoFirst: 'Hemen indir', autoFirstText: 'Diğer indirmelerinin önüne geçer',
  backTitle: 'BUNU OYNARKEN DİĞER İNDİRMELER', backNowOn: 'Şu an: ben oynarken sürer', backNowOff: 'Şu an: ben oynarken durur', backAlways: 'Her zaman izin ver', backAlwaysText: 'Diğer oyunlar arka planda güncellenebilir', backNever: 'Hiç izin verme', backNeverText: 'Oyunu kapatmanı beklerler',
  build: 'YAPI', appId: 'UYGULAMA',
  thisGame: 'BU OYUN', others: 'DİĞER HER ŞEY',
  browse: 'Dosyalara göz at', browseText: 'Oyunun klasörünü Gezgin\'de açar.', browseGo: 'KLASÖRÜ AÇ →', verify: 'Dosyaları doğrula', verifyText: 'Her dosyayı denetler, bozuk olanları yeniden indirir.', verifyGo: 'DOĞRULA →',
  move: 'Taşı', moveText: 'Başka bir sürücüye ya da Steam klasörüne.', moveNot: 'Taşınacak başka bir Steam klasörü yok.', moveGo: 'SÜRÜCÜ SEÇ →', backup: 'Yedekle', backupText: 'Yüklü dosyaları sonra geri yüklemek için saklar.', backupGo: 'YEDEK OLUŞTUR →',
  verPublic: 'Varsayılan Genel Sürüm', verPublicText: 'Oyunun en yaygın sürümü', verCount: 'SÜRÜM', verCode: 'ERİŞİM KODU', verCodeHint: 'özel bir sürümün erişim kodu_', verCheck: 'KODU DENETLE →', verChecking: 'DENETLENİYOR', verWrong: 'KOD GEÇERSİZ', verFound: 'SÜRÜM BULUNDU', verUsed: 'KULLANILIYOR', verSwitch: 'BU SÜRÜME GEÇ',
  verNote: 'Bunları geliştirici sunar. Kararsız olabilirler ve yeni bir sürümün kayıtları eskisinde açılmayabilir.',
  inDefault: 'VARSAYILAN', inOn: 'ZORLA AÇ', inOff: 'ZORLA KAPAT', pads: { Xbox: 'Xbox', PlayStation: 'PlayStation', NintendoSwitch: 'Nintendo Switch', Generic: 'Genel', Steam: 'Steam Controller', Remote: 'Remote Play' }, connected: 'BAĞLI',
  whyAlways: 'HER ZAMAN GEREKLİ', whyGame: 'BU OYUN İÇİN SEÇİMİN', whyYours: 'GENEL AYARIN', whyMaker: 'GELİŞTİRİCİ AYARLADI', inputNote: 'Her oyun kumandasını her oyunla çalıştırır. Değişiklik için oyunu yeniden başlat.', layout: 'TUŞLARI AYARLA →', desktop: 'Başlatıcıda masaüstü düzenini kullan',
  recAll: 'TÜM OYUNLAR İÇİN AYARIN', recKey: ['Kaydetmek için ', ''], recNoKey: ['Kaydı ', 'sen başlatırsın'], recAlways: ['Her oyunu ', 'arka planda kaydeder'], recNever: ['Kayıt ', 'kapalı'], recSettings: 'KAYIT AYARLARI →', recGame: 'BU OYUN', recThis: 'Bu oyunu kaydet', recThisOn: 'Oynarken Steam kendiliğinden kaydeder.', recThisOff: 'Bu oyun arka planda kaydedilmez.', recOffAll: 'Steam ayarlarında oyun kaydı kapalı.',
  recKeep: 'SAKLA', recCut: 'ESKİLER SİLİNSİN Mİ?', recForever: 'Sınırsız', min: (n) => n + ' DK', recQuality: 'KALİTE', quality: ['DÜŞÜK', 'ORTA', 'YÜKSEK', 'ULTRA'], recFrom: 'BU OYUNDAN', recNone: 'Bu oyundan henüz klip ya da ekran görüntüsü yok.',
  priv: 'Gizli olarak işaretle', privText: 'Bu oyuna sahip olduğunu ya da oynadığını kimse görmez: durumunda, profilinde ve arkadaş etkinliğinde çıkmaz.', privDlc: 'DLC\'lerini de değiştirir.', privOffline: 'Bunu değiştirmek için Steam\'in çevrimiçi olması gerekir.', hide: 'Kütüphanede sakla', hideText: 'Oyunu kütüphanenden çıkarır. Görüntüle > Gizli Oyunlar\'da durur.',
  ovl: 'Arayüz verileri', ovlText: 'Bu oyun için saklanan tarayıcı sekmeleri, sabitlenen pencereler ve oyun özetinin sırası.', ovlDelete: 'SİL', privList: 'GİZLİ',
  sortName: 'SIRALAMA ADI', sortNote: 'YALNIZCA KÜTÜPHANENDEKİ SIRA İÇİN', art: { cover: 'KAPAK', hero: 'ARKA PLAN', logo: 'LOGO', wide: 'GENİŞ KAPAK', album: 'ALBÜM KAPAĞI' }, artChange: 'DEĞİŞTİR', artReset: 'SIFIRLA'
} : {
  on: 'On', off: 'Off', change: 'CHANGE', close: 'CLOSE', settings: 'SETTINGS →', updated: 'UPDATED',
  third: 'This game uses its own updater, so Steam does not manage these settings.',
  launch: 'LAUNCH OPTIONS', launchHint: 'for advanced users, for example -windowed', startWith: 'Start with', language: 'Language',
  overlay: 'Steam Overlay', overlayText: 'Opens Steam over the game while you play.', overlayOffAll: 'Off for every game in Steam\'s settings.',
  cloudText: 'Keeps your saves the same on every computer.', cloudOffAll: 'Off for every game in Steam\'s settings.', cloudSaves: 'CLOUD SAVES', cloudNone: 'This game does not keep its saves in the Steam Cloud.', free: 'FREE', lender: 'CHOOSE THE LENDER →',
  autoTitle: 'AUTOMATIC UPDATES', useGlobal: 'Use global setting', autoNow: { 1: 'Now: wait until I launch the game', 2: 'Now: download immediately', 3: 'Now: let Steam decide when to update' },
  autoSteam: 'Let Steam decide', autoSteamText: 'By things like when you last played', autoLaunch: 'Wait until I launch the game', autoLaunchText: 'Nothing downloads before that', autoFirst: 'Download immediately', autoFirstText: 'Ahead of your other downloads',
  backTitle: 'OTHER DOWNLOADS WHILE YOU PLAY THIS', backNowOn: 'Now: allowed while I\'m playing', backNowOff: 'Now: paused while I\'m playing', backAlways: 'Always allow', backAlwaysText: 'Other games may update in the background', backNever: 'Never allow', backNeverText: 'They wait until you stop playing',
  build: 'BUILD', appId: 'APP',
  thisGame: 'THIS GAME', others: 'EVERYTHING ELSE', freeAt: 'FREE ON',
  browse: 'Browse files', browseText: 'Opens the game\'s folder in Explorer.', browseGo: 'OPEN FOLDER →', verify: 'Verify files', verifyText: 'Checks every file and downloads broken ones again.', verifyGo: 'VERIFY →',
  move: 'Move', moveText: 'To another drive or Steam folder.', moveNot: 'There is no other Steam folder to move it to.', moveGo: 'CHOOSE DRIVE →', backup: 'Back up', backupText: 'Saves the installed files to restore later.', backupGo: 'CREATE BACKUP →',
  verPublic: 'Default Public Version', verPublicText: 'Most common version of the game', verCount: 'VERSIONS', verCode: 'ACCESS CODE', verCodeHint: 'access code for a private version_', verCheck: 'CHECK CODE →', verChecking: 'CHECKING', verWrong: 'NOT A VALID CODE', verFound: 'VERSION FOUND', verUsed: 'IN USE', verSwitch: 'SWITCH TO THIS VERSION',
  verNote: 'The developer provides these. They can be unstable, and saves from a newer version may not open in an older one.',
  inDefault: 'DEFAULT SETTINGS', inOn: 'FORCE ON', inOff: 'FORCE OFF', pads: { Xbox: 'Xbox', PlayStation: 'PlayStation', NintendoSwitch: 'Nintendo Switch', Generic: 'Generic', Steam: 'Steam Controller', Remote: 'Remote Play' }, connected: 'CONNECTED',
  whyAlways: 'ALWAYS REQUIRED', whyGame: 'YOUR CHOICE FOR THIS GAME', whyYours: 'YOUR GENERAL SETTING', whyMaker: 'SET BY THE DEVELOPER', inputNote: 'Lets any controller work with any game. A change needs a restart of the game.', layout: 'CONFIGURE BUTTONS →', desktop: 'Use the desktop layout in the launcher',
  recAll: 'YOUR SETTING FOR ALL GAMES', recKey: ['Records when you press ', ''], recNoKey: ['Records when ', 'you start it'], recAlways: ['Records every game ', 'in the background'], recNever: ['Recording is ', 'off'], recSettings: 'RECORDING SETTINGS →', recGame: 'THIS GAME', recThis: 'Record this game', recThisOn: 'Steam records it by itself while you play.', recThisOff: 'This game is not recorded in the background.', recOffAll: 'Game recording is off in Steam\'s settings.',
  recKeep: 'KEEP', recCut: 'DELETE OLDER?', recForever: 'No limit', min: (n) => n + ' MIN', recQuality: 'QUALITY', quality: ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'], recFrom: 'FROM THIS GAME', recNone: 'No clips or screenshots from this game yet.',
  priv: 'Mark as private', privText: 'Nobody sees that you play or own this game: not in your status, on your profile, or in friends\' activity.', privDlc: 'Changes its DLC too.', privOffline: 'Steam has to be online to change this.', hide: 'Hide in library', hideText: 'Takes it out of your library. View > Hidden Games still has it.',
  ovl: 'Overlay data', ovlText: 'Browser tabs, pinned windows and the order of the game overview, kept for this game.', ovlDelete: 'DELETE', privList: 'PRIVATE',
  sortName: 'SORT NAME', sortNote: 'ONLY FOR THE ORDER IN YOUR LIBRARY', art: { cover: 'COVER', hero: 'BACKGROUND', logo: 'LOGO', wide: 'WIDE COVER', album: 'ALBUM COVER' }, artChange: 'CHANGE', artReset: 'RESET'
});

// a drive's letter and DLC keep their capitals when the labels lose theirs
T.freeOn = (drive) => (!drive ? T.free : TR ? drive + ' ' + T.free : T.freeAt + ' ' + drive);
T.privList += ' DLC';
T.of = (n) => (TR ? '/ ' : 'of ') + n;
if (PLAIN) T.verCount = T.verCount.toLocaleLowerCase(locale);
