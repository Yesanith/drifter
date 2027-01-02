// Drifter, Turkish - a game's properties.
// How to translate: js/lang/README.md

export default {
  // used on several pages
  on: 'Açık',
  off: 'Kapalı',
  change: 'DEĞİŞTİR',
  close: 'KAPAT',
  settings: 'AYARLAR →',
  updated: 'GÜNCELLENDİ',
  third: 'Bu oyun kendi güncelleyicisini kullanıyor, bu ayarları Steam yönetmiyor.',

  // General: launch options
  launch: 'BAŞLATMA SEÇENEKLERİ',
  launchHint: 'gelişmiş kullanıcılar için, örneğin -windowed',
  startWith: 'Şununla başlat',
  language: 'Dil',
  overlay: 'Steam Arayüzü',
  overlayText: "Oynarken Steam'i oyunun üstünde açar.",
  overlayOffAll: 'Steam ayarlarında tüm oyunlar için kapalı.',

  // General: cloud saves
  cloudText: 'Kayıtlarını her bilgisayarda aynı tutar.',
  cloudOffAll: 'Steam ayarlarında tüm oyunlar için kapalı.',
  cloudSaves: 'BULUT KAYITLARI',
  cloudNone: "Bu oyun kayıtlarını Steam Cloud'da tutmuyor.",
  free: 'BOŞ',
  lender: 'KİMDEN ALINACAĞINI SEÇ →',

  // Updates
  autoTitle: 'OTOMATİK GÜNCELLEMELER',
  useGlobal: 'Genel ayarı kullan',
  autoNow: { 1: 'Şu an: oyunu başlatınca', 2: 'Şu an: hemen indir', 3: 'Şu an: zamanına Steam karar versin' },
  autoSteam: 'Zamanına Steam karar versin',
  autoSteamText: 'Son oynama zamanın gibi şeylere bakar',
  autoLaunch: 'Oyunu başlatmamı bekle',
  autoLaunchText: 'Ondan önce hiçbir şey indirilmez',
  autoFirst: 'Hemen indir',
  autoFirstText: 'Diğer indirmelerinin önüne geçer',

  // Updates: other downloads
  backTitle: 'BUNU OYNARKEN DİĞER İNDİRMELER',
  backNowOn: 'Şu an: ben oynarken sürer',
  backNowOff: 'Şu an: ben oynarken durur',
  backAlways: 'Her zaman izin ver',
  backAlwaysText: 'Diğer oyunlar arka planda güncellenebilir',
  backNever: 'Hiç izin verme',
  backNeverText: 'Oyunu kapatmanı beklerler',
  build: 'YAPI',
  appId: 'UYGULAMA',

  // Installed files
  thisGame: 'BU OYUN',
  others: 'DİĞER HER ŞEY',
  browse: 'Dosyalara göz at',
  browseText: "Oyunun klasörünü Gezgin'de açar.",
  browseGo: 'KLASÖRÜ AÇ →',
  verify: 'Dosyaları doğrula',
  verifyText: 'Her dosyayı denetler, bozuk olanları yeniden indirir.',
  verifyGo: 'DOĞRULA →',
  move: 'Taşı',
  moveText: 'Başka bir sürücüye ya da Steam klasörüne.',
  moveNot: 'Taşınacak başka bir Steam klasörü yok.',
  moveGo: 'SÜRÜCÜ SEÇ →',
  backup: 'Yedekle',
  backupText: 'Yüklü dosyaları sonra geri yüklemek için saklar.',
  backupGo: 'YEDEK OLUŞTUR →',

  // Versions and betas
  verPublic: 'Varsayılan Genel Sürüm',
  verPublicText: 'Oyunun en yaygın sürümü',
  verCount: 'SÜRÜM',
  verCode: 'ERİŞİM KODU',
  verCodeHint: 'özel bir sürümün erişim kodu_',
  verCheck: 'KODU DENETLE →',
  verChecking: 'DENETLENİYOR',
  verWrong: 'KOD GEÇERSİZ',
  verFound: 'SÜRÜM BULUNDU',
  verUsed: 'KULLANILIYOR',
  verSwitch: 'BU SÜRÜME GEÇ',
  verNote: 'Bunları geliştirici sunar. Kararsız olabilirler ve yeni bir sürümün kayıtları eskisinde açılmayabilir.',

  // Controller
  inDefault: 'VARSAYILAN',
  inOn: 'ZORLA AÇ',
  inOff: 'ZORLA KAPAT',
  pads: { Xbox: 'Xbox', PlayStation: 'PlayStation', NintendoSwitch: 'Nintendo Switch', Generic: 'Genel', Steam: 'Steam Controller', Remote: 'Remote Play' },
  connected: 'BAĞLI',
  whyAlways: 'HER ZAMAN GEREKLİ',
  whyGame: 'BU OYUN İÇİN SEÇİMİN',
  whyYours: 'GENEL AYARIN',
  whyMaker: 'GELİŞTİRİCİ AYARLADI',
  inputNote: 'Her oyun kumandasını her oyunla çalıştırır. Değişiklik için oyunu yeniden başlat.',
  layout: 'TUŞLARI AYARLA →',
  desktop: 'Başlatıcıda masaüstü düzenini kullan',

  // Game recording. A sentence in two parts: the second one is in the accent colour
  recAll: 'TÜM OYUNLAR İÇİN AYARIN',
  recKey: ['Kaydetmek için ', ''],
  recNoKey: ['Kaydı ', 'sen başlatırsın'],
  recAlways: ['Her oyunu ', 'arka planda kaydeder'],
  recNever: ['Kayıt ', 'kapalı'],
  recSettings: 'KAYIT AYARLARI →',
  recGame: 'BU OYUN',
  recThis: 'Bu oyunu kaydet',
  recThisOn: 'Oynarken Steam kendiliğinden kaydeder.',
  recThisOff: 'Bu oyun arka planda kaydedilmez.',
  recOffAll: 'Steam ayarlarında oyun kaydı kapalı.',
  recKeep: 'SAKLA',
  recCut: 'ESKİLER SİLİNSİN Mİ?',
  recForever: 'Sınırsız',
  min: (n) => n + ' DK',
  recQuality: 'KALİTE',
  quality: ['DÜŞÜK', 'ORTA', 'YÜKSEK', 'ULTRA'],
  recFrom: 'BU OYUNDAN',
  recNone: 'Bu oyundan henüz klip ya da ekran görüntüsü yok.',

  // Privacy
  priv: 'Gizli olarak işaretle',
  privText: 'Bu oyuna sahip olduğunu ya da oynadığını kimse görmez: durumunda, profilinde ve arkadaş etkinliğinde çıkmaz.',
  privDlc: "DLC'lerini de değiştirir.",
  privOffline: "Bunu değiştirmek için Steam'in çevrimiçi olması gerekir.",
  hide: 'Kütüphanede sakla',
  hideText: "Oyunu kütüphanenden çıkarır. Görüntüle > Gizli Oyunlar'da durur.",
  ovl: 'Arayüz verileri',
  ovlText: 'Bu oyun için saklanan tarayıcı sekmeleri, sabitlenen pencereler ve oyun özetinin sırası.',
  ovlDelete: 'SİL',
  privList: 'GİZLİ',

  // Customization
  sortName: 'SIRALAMA ADI',
  sortNote: 'YALNIZCA KÜTÜPHANENDEKİ SIRA İÇİN',
  art: { cover: 'KAPAK', hero: 'ARKA PLAN', logo: 'LOGO', wide: 'GENİŞ KAPAK', album: 'ALBÜM KAPAĞI' },
  artChange: 'DEĞİŞTİR',
  artReset: 'SIFIRLA'
};

// Put together after the capitals are settled («Mono labels» can be off): the letter of a drive
// and «DLC» keep theirs
export const joined = (t) => ({
  freeOn: (drive) => (drive ? drive + ' ' + t.free : t.free),
  privList: t.privList + ' DLC',
  of: (n) => '/ ' + n
});
