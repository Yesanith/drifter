// Drifter - Millennium's themes page: the installed themes, and this theme's settings.
import { TR, shared, el, quiet, btn, calm } from '../common.js';
import { root } from './helpers.js';
import { S } from './words.js';

// the texts of skin.json are English; these are their Turkish versions. The names stay
// the keys: Millennium saves a switch under its English name
const COND_TR = {
  'Mono labels': ['Eş aralıklı etiketler', 'Sekmeler, başlıklar ve küçük etiketler eş aralıklı yazı tipiyle ve büyük harfle yazılır.'],
  'Round avatars': ['Yuvarlak avatarlar', 'Temanın kare avatarları yerine yuvarlak avatarlar.'],
  'Reduce motion': ['Daha az hareket', 'Üzerine gelme ve panel animasyonlarını kapatır.'],
  'News button': ['Haberler düğmesi', 'Üst çubuktaki megafon.'],
  'Big Picture button': ['Big Picture düğmesi', 'Üst çubuktaki Big Picture düğmesi. Big Picture, Görünüm menüsünden yine açılır.'],
  'Address bar': ['Adres çubuğu', 'Mağazanın ve diğer web sayfalarının üstündeki adres satırı. Kapalıyken geri ve ileri düğmeleri sekmelerin yanına geçer.'],
  'Density': ['Yoğunluk', 'Oyun listesinin yazı boyutu (satır yüksekliğini Steam belirler).'],
  'Game list icons': ['Oyun listesi simgeleri', 'Oyun listesinde her oyunun simgesini gösterir. Kapalıyken yalnızca adlar görünür.'],
  'Library home': ['Kütüphane ana sayfası', 'Yeni: son oyunlar, oynayan arkadaşlar ve haberler. Klasik: Drifter 0.9\'un geniş afişi. Steam: Steam\'in kendi ana sayfası.'],
  'Game page': ['Oyun sayfası', 'Yeni: haberler, arkadaşlar ve saatlerin; gerisi açılan kutularda. Klasik: Drifter 0.9\'un sayfası, Steam\'in kendi bölümleriyle.'],
  'Text game titles': ['Yazıyla oyun başlıkları', 'Oyunun adı, sayfasında büyük yazıyla gösterilir. Kapalıyken logo görünür: oyunun kendisininki ya da senin seçtiğin.'],
  "What's New": ['Yenilikler', 'Kütüphane ana sayfasındaki ve oyun sayfalarındaki haberler. Sıkışık, yalnızca Steam\'in kendi satırını değiştirir (ana sayfa Klasik ya da Steam iken): resimsiz kartlar.'],
  'Add shelf button': ['Raf ekle düğmesi', 'Kütüphane ana sayfasındaki "Raf ekle" satırı.'],
  'Monochrome artwork': ['Soluk oyun görselleri', 'Yüklü olmayan oyunların görselleri ve kapakları, üzerlerine gelene kadar soluk renkte görünür. Kütüphanede ve Big Picture\'da geçerlidir.'],
  'Dim games not installed': ['Yüklü olmayanları karart', 'Yüklü olmayan oyunların kapakları, üzerlerine gelene kadar daha koyu görünür.'],
  'Store broadcasts': ['Mağaza yayınları', 'Mağaza sayfalarındaki canlı yayın kutusu.'],
  'Store footer': ['Mağaza alt bilgisi', 'Mağaza sayfalarının en altındaki bağlantılar.'],
  'Blur mature images': ['Yetişkin görsellerini bulanıklaştır', 'Yetişkin olarak etiketlenmiş oyunların sayfalarındaki resimler ve videolar, üzerlerine gelene kadar bulanık görünür.'],
  'Wallet balance': ['Cüzdan bakiyesi', 'Adının yanındaki ve hesap menüsündeki Steam Cüzdanı bakiyen. Bulanık: üzerine gelince okunur.']
};
const WORD_TR = { Look: 'Görünüm', Library: 'Kütüphane', Store: 'Mağaza', Privacy: 'Gizlilik', Show: 'Göster', Hide: 'Gizle', Blur: 'Bulanık', Compact: 'Sıkışık', Default: 'Varsayılan', Roomy: 'Geniş', New: 'Yeni', Classic: 'Klasik' };
const condName = (c) => (TR && COND_TR[c] ? COND_TR[c][0] : c);
const condText = (c, cond) => (TR && COND_TR[c] ? COND_TR[c][1] : cond.description || '');
const word = (w) => (TR && WORD_TR[w]) || w;
const mil = { data: null, colors: null, asked: false, changed: false };
const ACCENTS = ['#C6F432', '#FF5C39', '#4DD7FA', '#F2F2F2', '#FFB627', '#FF7AC6']; // the first is the theme's own
const savedAccent = () => (mil.colors || []).find((c) => c.color === '--dr-accent');
export function millennium() {
  const page = document.querySelector('.MillenniumSettings [role=tabpanel][id$="/themes_Content"] .DialogBody');
  // Millennium's sections share one container: leave it when another section opens
  const old = document.getElementById('dr-s-mil');
  const side = page && page.parentElement;
  if (old && old.parentElement !== side) old.remove();
  if (!page) return;
  const o = shared();
  const M = o && o.Millennium;
  const core = (o && o.PLUGIN_LIST && o.PLUGIN_LIST.core) || (window.PLUGIN_LIST && window.PLUGIN_LIST.core);
  if (!M || !core) return;
  const theme = core.activeTheme;
  const name = theme && theme.native, conds = theme && theme.data && theme.data.Conditions;
  if (!name || !theme.data || theme.data.name !== 'Drifter' || !conds) return;
  root.classList.add('dr-mil-on');
  const call = (m, a) => M.callServerMethod('core', m, a);
  if (!mil.asked) {
    mil.asked = true;
    Promise.resolve(call('Core_GetThemeColorOptions', { theme_name: name })).then((c) => { mil.colors = typeof c === 'string' ? JSON.parse(c) : c; millennium(); }).catch(() => {});
  }
  if (core.conditionals && !core.conditionals[name]) core.conditionals[name] = {};
  const saved = (core.conditionals && core.conditionals[name]) || {};
  // a switch newer than the saved settings has its default
  for (const c of Object.keys(conds)) if (saved[c] === undefined) saved[c] = conds[c].default;
  const accent = (savedAccent() || {}).hex || ACCENTS[0];
  const vals = Object.keys(conds).map((c) => saved[c]);
  const key = JSON.stringify([vals, accent, mil.changed]);
  let box = side.querySelector(':scope > #dr-s-mil');
  if (box && box.dataset.key === key) return;
  if (!box) { box = el('div'); box.id = 'dr-s-mil'; box.lang = TR ? 'tr' : 'en'; side.append(box); }
  box.dataset.key = key;
  const again = () => quiet('millennium', millennium);

  const setCond = (c, v) => Promise.resolve(call('Core_ChangeCondition', { theme: name, newData: v, condition: c })).then((x) => {
    const res = typeof x === 'string' ? JSON.parse(x) : x;
    if (res && res.success) { saved[c] = v; mil.changed = true; core.ConditionConfigHasChanged = true; }
    again();
  }).catch((e) => { window.__drifterErr = 'cond: ' + e; });
  const setAccent = (hex) => Promise.resolve(call('Core_ChangeColor', { theme: name, color_name: '--dr-accent', new_color: hex, color_type: (savedAccent() || { type: 5 }).type })).then(() => {
    const c = savedAccent();
    if (c) c.hex = hex;
    // every open window has the colours in its own style tag
    for (const q of o.g_PopupManager.GetPopups()) quiet('paint', () => { const s = q.window.document.getElementById('RootColors'); if (s) s.innerHTML = s.innerHTML.replace(/--dr-accent:[^;]*;/g, '--dr-accent: ' + hex + ';'); });
    again();
  }).catch((e) => { window.__drifterErr = 'colour: ' + e; });

  const yes = (c) => saved[c] === 'yes';
  const toggles = Object.keys(conds).filter((c) => { const v = Object.keys(conds[c].values || {}); return v.length && v.every((x) => x === 'yes' || x === 'no'); });
  const picks = Object.keys(conds).filter((c) => !toggles.includes(c) && conds[c].values);
  const tabs = [...new Set(Object.keys(conds).map((c) => conds[c].tab))];
  const inTab = (list, t) => list.filter((c) => conds[c].tab === t);
  const own = el('input'); own.type = 'color'; own.value = accent; own.setAttribute('aria-label', TR ? 'Başka renk' : 'Another colour');
  own.addEventListener('change', () => setAccent(own.value.toUpperCase()));
  box.replaceChildren(
    el('header', null, el('h1', null, theme.data.name), el('span', null, S.by + ' ' + theme.data.author + ' · v' + theme.data.version)),
    el('section', null, el('h2', null, TR ? 'Vurgu rengi' : 'Accent'), el('div', 'acc', ...ACCENTS.map((c) => { const b = btn(c.toLowerCase() === accent.toLowerCase() ? 'on' : '', null, () => setAccent(c)); b.style.background = c; b.setAttribute('aria-label', c); return b; }), own)),
    ...tabs.map((t) => el('section', null, el('h2', null, word(t)),
      inTab(picks, t).length > 0 && el('div', 'picks', ...inTab(picks, t).map((c) => { const p = el('div', 'pick', el('span', null, condName(c)), el('div', 'seg', ...Object.keys(conds[c].values).map((v) => btn(saved[c] === v ? 'on' : '', word(v), () => setCond(c, v))))); p.title = condText(c, conds[c]); return p; })),
      inTab(toggles, t).length > 0 && el('div', 'rows', ...inTab(toggles, t).map((c) => { const b = btn(yes(c) ? 'on' : '', null, () => setCond(c, yes(c) ? 'no' : 'yes')); b.setAttribute('aria-pressed', String(yes(c))); b.title = condText(c, conds[c]); b.append(el('span', null, condName(c)), el('i', 'sw')); return b; })))),
    el('div', 'acts', btn('fill' + (mil.changed ? '' : ' idle'), calm(TR ? 'YENİLE VE UYGULA' : 'RELOAD TO APPLY'), () => quiet('reload', () => o.SteamClient.Browser.RestartJSContext())),
      btn('', calm(TR ? 'SIFIRLA' : 'RESET'), async () => { for (const c of Object.keys(conds)) if (conds[c].default && saved[c] !== conds[c].default) await setCond(c, conds[c].default); await setAccent(ACCENTS[0]); }))
  );
}
