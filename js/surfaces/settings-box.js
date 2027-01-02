// Drifter - this theme's settings: the box under the top bar's button (js/main/top-bar.js
// opens it as one of Steam's own menus, in a window of its own, so it also shows over web pages).
import { TR, shared, el, quiet, btn } from '../common.js';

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
  'Header picture': ['Başlık görseli', 'Oyun sayfasının üstündeki görsel. Tamamı: kesilmeden, yanları bulanık. Kenardan kenara: sayfa genişliğinde, üstünden ve altından biraz kesilir.'],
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
const COLOUR_TR = {
  '--dr-accent': ['Vurgu', 'Oyna düğmeleri, açık sekme, odak, ilerleme çubukları ve anahtarlar.'],
  '--dr-accent-ink': ['Vurgu üstündeki yazı', 'Vurgu renginin üzerindeki yazılar ve simgeler.'],
  '--dr-bg': ['Arka plan', 'Her pencerenin zemini.'],
  '--dr-panel': ['Panel', 'Kartlar, menüler, iletişim kutuları ve alanlar.'],
  '--dr-raise': ['Öne çıkan', 'Seçili satırlar ve üzerine gelinen şeyler.'],
  '--dr-line': ['Çizgiler', 'İnce kenarlıklar ve ayırıcılar.'],
  '--dr-text': ['Yazı', 'Ana yazı.'],
  '--dr-muted': ['İkincil yazı', 'Etiketler, alt yazılar, tarihler.'],
  '--dr-line-strong': ['Güçlü çizgiler', 'Düğme ve alan kenarlıkları.'],
  '--dr-line-hover': ['Üzerine gelme çizgileri', 'Üzerine gelinen şeylerin kenarlıkları.'],
  '--dr-row': ['Satır çizgileri', 'Liste satırları arasındaki soluk ayırıcılar.'],
  '--dr-soft': ['Yumuşak yazı', 'Açıklamalar ve uzun yazılar.'],
  '--dr-dim': ['Kısık yazı', 'Küçük etiketler, tarihler, sayılar.'],
  '--dr-faint': ['Soluk yazı', 'En sessiz etiketler: bölüm sayıları, sütun başlıkları.']
};
const WORD_TR = { Look: 'Görünüm', Library: 'Kütüphane', Store: 'Mağaza', Privacy: 'Gizlilik', Show: 'Göster', Hide: 'Gizle', Blur: 'Bulanık', Compact: 'Sıkışık', Default: 'Varsayılan', Roomy: 'Geniş', New: 'Yeni', Classic: 'Klasik', Whole: 'Tamamı', 'Edge to edge': 'Kenardan kenara', Colours: 'Renkler' };
const condName = (c) => (TR && COND_TR[c] ? COND_TR[c][0] : c);
const condText = (c, cond) => (TR && COND_TR[c] ? COND_TR[c][1] : cond.description || '');
const word = (w) => (TR && WORD_TR[w]) || w;
const ACCENT = '--dr-accent', COLOURS = 'Colours';
const ACCENTS = ['#C6F432', '#FF5C39', '#4DD7FA', '#F2F2F2', '#FFB627', '#FF7AC6']; // the first is the theme's own
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();

// Steam keeps a few menu windows and uses them in turn: what must be remembered between two
// openings (the section, a change that waits for a reload) is kept in Steam's shared window
let drawnIn = null;
export function settingsBox() {
  const host = document.getElementById('dr-s-set');
  if (!host || (drawnIn === host && host.firstChild)) return;
  const o = shared(), core = o && o.PLUGIN_LIST && o.PLUGIN_LIST.core, theme = core && core.activeTheme;
  if (!o || !o.Millennium || !theme || !theme.data || theme.data.name !== 'Drifter' || !theme.data.Conditions) return;
  drawnIn = host;
  if (TR) host.lang = 'tr'; // capitals: GİZLİLİK
  const st = o.__drSettings || (o.__drSettings = { tab: 'Look', changed: false });
  const name = theme.native, conds = theme.data.Conditions;
  const call = (m, a) => Promise.resolve(o.Millennium.callServerMethod('core', m, a)).then((x) => (typeof x === 'string' ? JSON.parse(x) : x));
  const wrong = (what) => (e) => { window.__drifterErr = what + ': ' + String(e).slice(0, 200); };
  if (!core.conditionals) core.conditionals = {};
  const saved = core.conditionals[name] || (core.conditionals[name] = {});
  // a switch newer than the saved settings has its default
  for (const c of Object.keys(conds)) if (saved[c] === undefined) saved[c] = conds[c].default;

  let colours = [], openColour = '';
  const colour = (id) => colours.find((c) => c.color === id);

  const setCond = (c, v) => call('Core_ChangeCondition', { theme: name, newData: v, condition: c })
    .then((r) => { if (r && r.success) { saved[c] = v; st.changed = true; core.ConditionConfigHasChanged = true; } }).catch(wrong('cond'));
  // every open window has the colours in its own style tag
  const paint = (id, hex) => {
    const line = new RegExp(id + ':[^;]*;', 'g');
    for (const q of o.g_PopupManager.GetPopups()) quiet('paint', () => { const s = q.window.document.getElementById('RootColors'); if (s) s.textContent = s.textContent.replace(line, id + ': ' + hex + ';'); });
  };
  const setColour = (id, hex) => {
    const c = colour(id);
    if (!c) return Promise.resolve();
    paint(id, hex);
    return call('Core_ChangeColor', { theme: name, color_name: id, new_color: hex, color_type: c.type }).then(() => { c.hex = hex; }).catch(wrong('colour'));
  };

  const isToggle = (c) => Object.keys(conds[c].values || {}).every((v) => v === 'yes' || v === 'no');
  const tabs = [...new Set(Object.keys(conds).map((c) => conds[c].tab)), COLOURS];
  const inTab = (t) => Object.keys(conds).filter((c) => conds[c].tab === t && conds[c].values).sort((a, b) => isToggle(a) - isToggle(b)); // choices first
  const row = (title, text, control, cls) => el('div', 'ln' + (cls || ''), el('div', null, el('b', null, title), el('p', null, text)), control);

  function option(c) {
    const text = condText(c, conds[c]);
    if (!isToggle(c)) return row(condName(c), text, el('div', 'seg', ...Object.keys(conds[c].values).map((v) => { const b = btn(saved[c] === v ? 'on' : '', word(v), () => setCond(c, v).then(draw)); b.setAttribute('aria-pressed', String(saved[c] === v)); return b; })));
    const on = saved[c] === 'yes', b = btn('sw', null, () => setCond(c, on ? 'no' : 'yes').then(draw));
    b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(on)); b.setAttribute('aria-label', condName(c));
    return row(condName(c), text, b, on ? ' on' : ' off');
  }
  const colourName = (c) => (TR && COLOUR_TR[c.color] ? COLOUR_TR[c.color] : [c.name, c.description]);

  // a colour is picked here: the browser's own picker is a window too, and Steam closes a menu that loses the focus
  function picker(c) {
    const [h, s, l] = toHsl(c.hex), code = el('input', 'code');
    code.value = c.hex.toUpperCase(); code.maxLength = 7; code.spellcheck = false; code.setAttribute('aria-label', TR ? 'Renk kodu' : 'Colour code');
    const bars = [[h, 360], [s, 100], [l, 100]].map(([v, max], i) => { const r = el('input', 'hsl' + i); r.type = 'range'; r.max = max; r.value = v; r.setAttribute('aria-label', (TR ? ['Ton', 'Doygunluk', 'Parlaklık'] : ['Hue', 'Saturation', 'Lightness'])[i]); return r; });
    const box = el('div', 'pick', ...bars, el('div', 'end', code, btn('', TR ? 'Varsayılan' : 'Default', () => setColour(c.color, c.defaultColor).then(draw))));
    const show = (hex) => { box.style.setProperty('--h', bars[0].value); box.style.setProperty('--s', bars[1].value + '%'); const i = box.parentElement && box.parentElement.querySelector('.dot'); if (i) i.style.background = hex; };
    for (const r of bars) {
      r.addEventListener('input', () => { const hex = toHex(...bars.map((b) => Number(b.value))); code.value = hex; paint(c.color, hex); show(hex); });
      r.addEventListener('change', () => setColour(c.color, code.value));
    }
    code.addEventListener('input', () => {
      if (!/^#[0-9a-f]{6}$/i.test(code.value)) return;
      toHsl(code.value).forEach((v, i) => { bars[i].value = v; });
      show(code.value); setColour(c.color, code.value.toUpperCase());
    });
    show(c.hex);
    return box;
  }
  function colourRow(c) {
    const [title, text] = colourName(c), open = openColour === c.color;
    const dot = el('i', 'dot'); dot.style.background = c.hex;
    const b = btn('colour', null, () => { openColour = open ? '' : c.color; draw(); });
    b.append(dot); b.setAttribute('aria-expanded', String(open)); b.setAttribute('aria-label', title);
    const r = row(title, text, b);
    if (open) r.append(picker(c));
    return r;
  }
  function accentRow() {
    const now = (colour(ACCENT) || { hex: ACCENTS[0] }).hex;
    const acc = el('div', 'acc', ...ACCENTS.map((c) => { const b = btn(same(c, now) ? 'on' : '', null, () => setColour(ACCENT, c).then(draw)); b.style.background = c; b.setAttribute('aria-label', c); return b; }));
    const own = btn('own' + (ACCENTS.some((c) => same(c, now)) ? '' : ' on'), null, () => { st.tab = COLOURS; openColour = ACCENT; draw(); });
    own.title = TR ? 'Başka renk' : 'Another colour'; own.setAttribute('aria-label', own.title);
    acc.append(own);
    return row(TR ? 'Vurgu rengi' : 'Accent colour', colour(ACCENT) ? colourName(colour(ACCENT))[1] : '', acc);
  }

  async function reset() {
    for (const c of Object.keys(conds)) if (conds[c].default && saved[c] !== conds[c].default) await setCond(c, conds[c].default);
    for (const c of colours) if (!same(c.hex, c.defaultColor)) await setColour(c.color, c.defaultColor);
    openColour = '';
    draw();
  }

  // the first press asks, the second one does it
  function resetButton() {
    const b = btn('act', TR ? 'Sıfırla' : 'Reset all', () => {
      if (b.classList.contains('ask')) { host.focus({ preventScroll: true }); b.disabled = true; reset(); return; }
      b.classList.add('ask'); b.textContent = TR ? 'Emin misin?' : 'Are you sure?';
      setTimeout(() => { if (b.isConnected && !b.disabled) { b.classList.remove('ask'); b.textContent = TR ? 'Sıfırla' : 'Reset all'; } }, 4000);
    });
    return b;
  }

  let shown = '';
  function draw() {
    const old = host.querySelector('.pane'), top = old && shown === st.tab ? old.scrollTop : 0;
    const at = host.contains(document.activeElement) ? [...host.querySelectorAll('button')].indexOf(document.activeElement) : -1;
    const moved = shown !== st.tab;
    if (at >= 0) host.focus({ preventScroll: true }); // see tabIndex below
    shown = st.tab;
    const count = (t) => (t === COLOURS ? colours.length : inTab(t).length + (t === 'Look' ? 1 : 0)) || '';
    const rail = el('nav', null, el('h1', null, theme.data.name),
      ...tabs.map((t) => { const b = btn(t === st.tab ? 'it on' : 'it', null, () => { st.tab = t; openColour = ''; draw(); }); b.append(el('span', null, word(t)), el('i', null, String(count(t)))); if (t === st.tab) b.setAttribute('aria-current', 'page'); return b; }),
      el('em'), resetButton(),
      btn('act go' + (st.changed ? '' : ' idle'), TR ? 'Yenile' : 'Reload', () => { st.changed = false; quiet('reload', () => o.SteamClient.Browser.RestartJSContext()); }),
      el('small', null, 'v' + theme.data.version));
    const reload = rail.querySelector('.go');
    reload.title = TR ? 'Değişiklikleri uygulamak için Steam\'i yeniler' : 'Reloads Steam to apply your changes';
    const pane = el('div', 'pane', ...(st.tab === COLOURS ? colours.map(colourRow) : [st.tab === 'Look' && accentRow(), ...inTab(st.tab).map(option)]));
    host.replaceChildren(rail, pane);
    pane.scrollTop = top;
    // in another section only the buttons on the left are the same ones
    const b = at >= 0 && (!moved || at < rail.querySelectorAll('button').length) && host.querySelectorAll('button')[at];
    if (b) b.focus({ preventScroll: true });
  }
  // Steam closes a menu when the focus leaves it, and removing the focused button counts as
  // leaving: the box itself holds the focus while its contents are replaced
  host.tabIndex = -1;
  // typing a colour code is not for the menu
  host.addEventListener('keydown', (e) => { if (e.key !== 'Escape' && e.target.tagName === 'INPUT') e.stopPropagation(); });
  draw();
  call('Core_GetThemeColorOptions', { theme_name: name }).then((c) => { const order = Object.keys(COLOUR_TR); colours = (c || []).sort((a, b) => order.indexOf(a.color) - order.indexOf(b.color)); if (host.isConnected) draw(); }).catch(wrong('colours'));
}

function toHsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(h * 60), d ? Math.round(d / (1 - Math.abs(2 * l - 1)) * 100) : 0, Math.round(l * 100)];
}
function toHex(h, s, l) {
  const a = s / 100 * Math.min(l / 100, 1 - l / 100);
  const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return ('#' + f(0) + f(8) + f(4)).toUpperCase();
}
