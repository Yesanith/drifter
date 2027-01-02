// Drifter - game properties, Installed files: what the game takes of its drive.
import { el, quiet } from '../../common.js';
import { bytes } from '../helpers.js';
import { T } from '../../lang/properties.js';
import { act, big, drawn, inside, meter } from './parts.js';

const disks = { at: -1e9, list: null };

const part = (cls, k, n) => el('span', null, cls && el('i', cls), k, el('b', null, bytes(n)));

export function files({ o, id, d, body, again }) {
  if (Date.now() - disks.at > 30000) {
    disks.at = Date.now();
    Promise.resolve(quiet('disks', () => o.SteamClient.InstallFolder.GetInstallFolders())).then((l) => { disks.list = l || null; again(); }).catch(() => { /* without the drive's bar then */ });
  }
  const off = !!d.bIsThirdPartyUpdater, own = Number(d.lDiskUsageBytes) || 0;
  const f = (disks.list || []).find((x) => x.nFolderIndex === d.iInstallFolder);
  const cap = f ? Number(f.nCapacity) : 0, free = f ? Number(f.nFreeSpace) : 0, rest = Math.max(cap - free - own, 0);
  const drive = f ? f.strDriveName || String(f.strFolderPath).slice(0, 2) : '';
  // Steam's rows in their order: back up, move (when it can be moved), verify (until it was asked for)
  const rows = () => {
    const found = inside(body, (p) => 'bottomSeparator' in p && 'label' in p && typeof p.onClick === 'function').map((x) => drawn(x, 'button')[0]);
    return { backup: found.shift(), move: d.bCanMoveInstallFolder ? found.shift() : null, verify: found[0] };
  };
  const has = rows(), press = (k) => { const b = rows()[k]; if (b) b.click(); again(); };
  // while it runs and after it, Steam writes there how far it is
  const news = !has.verify && !off && body.lastElementChild && !body.lastElementChild.id ? body.lastElementChild.textContent.trim() : '';
  const done = (news.match(/(\d+)\s*%|%\s*(\d+)/) || []).slice(1).find(Boolean);
  return {
    key: [own, cap, free, d.strInstallFolder, off, !!has.backup, !!has.move, !!has.verify, news],
    draw() {
      const tile = (name, title, text, label, fn, ok, extra) => {
        const b = act(name, 'tile', null, fn);
        b.disabled = !ok;
        b.append(el('b', null, title), el('small', null, text), extra || el('span', 'go', label));
        return b;
      };
      return [
        el('div', 'top', el('div', 'line', big(bytes(own)), el('code', null, d.strInstallFolder || '')),
          cap > 0 && meter([rest / cap, ''], [Math.max(own / cap, 0.004), 'a']),
          cap > 0 && el('div', 'kv', part('dot a', T.thisGame, own), part('dot', T.others, rest), part('', T.freeOn(drive), free))),
        off && el('p', 'warn', T.third),
        el('div', 'tiles',
          tile('browse', T.browse, T.browseText, T.browseGo, () => quiet('browse', () => o.SteamClient.System.OpenLocalDirectoryInSystemExplorer(d.strInstallFolder)), !!d.strInstallFolder),
          tile('verify', T.verify, news || T.verifyText, T.verifyGo, () => press('verify'), !off && !!has.verify, news && (done ? meter([done / 100, 'a']) : el('span'))),
          tile('move', T.move, d.bCanMoveInstallFolder ? T.moveText : T.moveNot, T.moveGo, () => press('move'), !off && !!has.move),
          tile('backup', T.backup, T.backupText, T.backupGo, () => press('backup'), !off && !!has.backup))
      ];
    }
  };
}
