// Drifter - game properties, Game recording: the settings, and the latest from this game.
import { el, quiet } from '../../common.js';
import { steamService } from '../ask-steam.js';
import { day, openUrl, setImg } from '../helpers.js';
import { S, many } from '../../lang/windows.js';
import { T } from '../../lang/properties.js';
import { act, drawn, inside, isMenu, propsIn, setting, toggle, wish, wished } from './parts.js';

const kept = new Map(); // a game's clips and screenshots: { at, list, clips, shots }
const view = { arm: '', timer: 0 };
const LENGTHS = [30, 60, 120, 'infinite'];
const QUALITY = ['preset_low', 'preset_medium', 'preset_default', 'preset_ultra'];

function media(o, game, done) {
  const had = kept.get(game);
  if (had && Date.now() - had.at < 60000) return had;
  const now = { list: [], clips: 0, shots: 0, ready: false, ...had, at: Date.now() };
  kept.set(game, now);
  const pics = async () => {
    const n = await o.SteamClient.Screenshots.GetAllAppsLocalScreenshotsCount(), out = [];
    // reading every picture is long: only when there are more or fewer than before
    if (had && had.all === n && had.pics) return had.pics;
    for (let i = 0; i < n; i += 1000) out.push(...await o.SteamClient.Screenshots.GetAllAppsLocalScreenshotsRange(i, Math.min(n, i + 1000) - 1));
    now.all = n;
    return now.pics = out.filter((x) => String(x.strGameID) === game).map((x) => ({ at: x.nCreated, pic: /^\w+:/.test(x.strUrl) ? x.strUrl : '/' + x.strUrl, url: 'screenshots/' + game + '/' + (x.bUploaded && x.ugcHandle ? x.ugcHandle : game + '_' + x.hHandle) }));
  };
  const clips = async () => {
    const a = await (await steamService(o, 'GetClips')).GetClips({ game_id: game });
    if (!a.BSuccess()) throw new Error('clips: ' + a.GetEResult());
    return (a.Body().toObject().clip || []).filter((x) => !x.temporary).map((x) => ({ at: x.date_recorded || x.date_clipped, pic: x.thumbnail_url, ms: Number(x.duration_ms) || 0, clip: true, url: 'clip/' + x.clip_id }));
  };
  // one of them may fail; the other is still shown
  const safe = (p) => p.catch((e) => { window.__drifterErr = 'media: ' + String(e).slice(0, 200); return []; });
  Promise.all([safe(pics()), safe(clips())]).then(([p, c]) => {
    Object.assign(now, { list: [...p, ...c].sort((a, b) => b.at - a.at).slice(0, 4), shots: p.length, clips: c.length, ready: true });
    done();
  });
  return now;
}
const clock = (ms) => { const t = Math.round(ms / 1000), h = Math.floor(t / 3600), two = (n) => String(n).padStart(2, '0'); return (h ? h + ':' + two(Math.floor((t % 3600) / 60)) : Math.floor(t / 60)) + ':' + two(t % 60); };

export function recording({ o, id, app, body, again }) {
  const mode = setting(o, 'gamerecording_background_mode'), hotkey = setting(o, 'gamerecording_background_tg');
  const game = String((app && app.gameid) || id), m = media(o, game, again);
  const menu = propsIn(body, isMenu).find((p) => p.rgOptions.some((x) => x.data === false));
  const more = propsIn(body, (p) => typeof p.setSettingValue === 'function' && typeof p.setBitrate === 'function')[0];
  const on = menu && !menu.disabled ? wished('rec' + id, !!menu.selectedOption) : false;
  const len = more && wished('len' + id, more.settingValue), quality = more && wished('qual' + id, more.bitRate);
  const minutes = (v) => (v === 'infinite' ? Infinity : Number(v));
  return {
    key: [mode, hotkey && hotkey.display_name, !!menu, on, len, quality, view.arm, m.ready, m.shots, m.clips, m.list.map((x) => x.url)],
    draw() {
      const key = hotkey && hotkey.key_code ? hotkey.display_name : '';
      const said = mode === 1 ? T.recAlways : mode === 2 ? (key ? T.recKey : T.recNoKey) : T.recNever;
      const lens = more && el('div', 'opts', el('span', 'cap', T.recKeep), ...[...new Set([...LENGTHS, len])].sort((a, b) => minutes(a) - minutes(b)).map((v) => {
        // a shorter length deletes what is older at once, so it asks first
        const arm = 'len' + v, sure = view.arm === arm;
        const b = act(arm, v === len ? 'fill' : sure ? 'sure' : '', sure ? T.recCut : v === 'infinite' ? '∞' : T.min(v), () => {
          clearTimeout(view.timer);
          if (v === len) return;
          if (minutes(v) < minutes(len) && !sure) {
            view.arm = arm;
            view.timer = setTimeout(() => { view.arm = ''; again(); }, 5000);
          } else { view.arm = ''; wish('len' + id, v); quiet('length', () => more.setSettingValue(v)); }
          again();
        });
        if (v === 'infinite') b.setAttribute('aria-label', T.recForever);
        b.setAttribute('aria-pressed', String(v === len));
        return b;
      }));
      const quals = more && el('div', 'opts', el('span', 'cap', T.recQuality), ...QUALITY.map((v, i) => {
        const b = act(v, v === quality ? 'fill' : '', T.quality[i], () => { wish('qual' + id, v); quiet('quality', () => more.setBitrate(v)); again(); });
        b.setAttribute('aria-pressed', String(v === quality));
        return b;
      }));
      const count = [m.clips && many(m.clips, S.clips), m.shots && many(m.shots, S.shots)].filter(Boolean).join(', ');
      return [
        el('div', 'cols half recs' + (menu ? '' : ' one'),
          el('div', 'pad', el('span', 'cap', T.recAll), el('h2', null, said[0], el('em', null, mode === 2 ? key : said[1])),
            act('recset', 'link', T.recSettings, () => { const f = inside(body, (p) => p.feature === 7)[0], b = f && drawn(f, 'button')[0]; if (b) b.click(); })),
          menu && el('div', 'pad', el('span', 'cap', T.recGame), toggle('rec', on, T.recThis, menu.disabled ? T.recOffAll : on ? T.recThisOn : T.recThisOff, () => { wish('rec' + id, !on); quiet('rec', () => menu.onChange({ data: !on })); again(); }, menu.disabled), lens, quals)),
        el('div', 'hd', el('span', null, T.recFrom), count && act('media', 'link', count + ' →', () => openUrl(o, 'steam://open/screenshots/' + game))),
        m.list.length ? el('div', 'shots', ...m.list.map((x) => {
          const b = act(x.url, 'card', null, () => openUrl(o, 'steam://open/' + x.url));
          b.append(setImg(el('img'), [x.pic]), el('span', 'lab', el('span', null, x.clip ? S.clipOne + ' ' + clock(x.ms) : S.shot), el('i', null, day(x.at, true))));
          return b;
        })) : m.ready && el('p', 'none', T.recNone)
      ];
    }
  };
}
