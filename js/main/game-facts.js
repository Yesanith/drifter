// Drifter - a game's page: all that is known about the game, and the tiles made of it.
import { quiet } from '../common.js';
import { bytes } from '../surfaces/helpers.js';
import { achievements, activity, badge, detailsOf, friendsOf, isShortcut, media, notes, posts, poster, review, workshop } from './game-data.js';
import { achPanel, friendsPanel, isNew, sayOf, shotsPanel } from './game-panels.js';
import { cardsPanel, dlcPanel, dlcState, shopPanel, shopState } from './game-panels-extra.js';
import { driveOf, infoPanel, notesPanel } from './game-panels-about.js';
import { stockArea, stockButton } from './game-stock.js';
import { G } from '../lang/game.js';
import { dayName } from './dates.js';

// the tiles in order: what each shows closed, what it depends on, and its panel
export const TILES = {
  ach: (c) => c.ach && { name: G.ach, big: c.ach.have, of: G.of(c.ach.total), sub: c.ach.have === c.ach.total ? G.done : (c.ach.left.find((x) => !x.bHidden) ? G.next(c.ach.left.find((x) => !x.bHidden).strName) : ''), key: [c.ach.got.length, c.ach.left.length], panel: achPanel },
  shots: (c) => {
    const n = c.media.list.filter((x) => isNew(x, c.app)).length, all = c.media.shots + c.media.clips;
    return { name: G.shots, big: all, sub: n ? G.since(n) : c.media.list.length ? G.newest(dayName(c.media.list[0].at)) : G.noShots, key: [c.media.list.slice(0, 7).map((x) => x.url)], panel: shotsPanel };
  },
  friends: (c) => !c.shortcut && { name: G.act, big: c.fresh || c.acts.events.filter((e) => e.at > Date.now() / 1000 - 30 * 86400).length, of: c.fresh ? G.isNew : G.lastMonth, sub: c.acts.events.length ? sayOf(c.acts.events[0]) : G.quiet, key: [c.open === 'friends' && !!poster(c.stockOf()), c.acts.events.slice(0, 8).map((e) => [sayOf(e), e.pics, dayName(e.at)]), c.pals], panel: friendsPanel },
  dlc: ({ dlc: { mine, rest, songs } }) => {
    const all = mine.length + rest.length, off = mine.filter((x) => !x.on).length;
    return (all || songs.length) && { name: songs.length ? G.dlc : G.dlcOnly, big: all ? mine.length : songs.length, of: all ? G.of(all) : '', sub: off ? G.offN(off) : rest.length ? G.offerN(rest.length) : mine.every((x) => x.here) ? G.allHere : G.notInstalled, key: [mine, rest.length, songs.length], panel: dlcPanel };
  },
  shop: (c) => !!(c.d && c.d.bWorkshopVisible) && { name: G.shop, big: c.shop.on, of: G.on, sub: c.shop.list.length > c.shop.on ? G.offN(c.shop.list.length - c.shop.on) : c.shop.list.length ? '' : G.noItems, key: [c.shop.list.map((x) => [x.id, x.on, x.d.title])], panel: shopPanel },
  cards: (c) => {
    const b = c.badge;
    return b && { name: G.cards, big: b.rgCards.filter((x) => x.nOwned > 0).length, of: G.of(b.rgCards.length), sub: b.nLevel ? G.level(b.nLevel, '') : G.noBadge, key: [b.nLevel, b.rgCards.map((x) => x.nOwned)], panel: cardsPanel };
  },
  notes: (c) => ({ name: c.shortcut ? G.notesOnly : G.notes, big: c.notes.length, of: c.notes.length === 1 ? G.note : G.notesW, sub: c.shortcut ? '' : !c.review ? G.noReview : c.review.voted_up ? G.recommended : G.notRecommended, key: [c.notes.map((n) => [n.id, n.title, n.time_modified]), c.review && c.review.time_updated, c.open === 'notes' && !c.review && !!stockButton('AppDetails_Review_RecommendGameButton_Yes')], panel: notesPanel }),
  info: (c) => {
    const size = c.app.installed && c.d && Number(c.d.lDiskUsageBytes) > 0 && bytes(Number(c.d.lDiskUsageBytes)).split(' ');
    return { name: c.shortcut ? G.infoOnly : G.info, big: size ? size[0] : '-', of: size ? size[1] : '', sub: size ? (driveOf(c.d) ? G.onDrive(driveOf(c.d)) : G.installed) : c.shortcut ? '' : G.notInstalled, key: [c.open === 'info' && !c.shortcut && String((posts(c.id) || [posts(c.id)]).map((x) => x && x.published_file_id)), !!quiet('made', () => c.o.appDetailsStore.GetAppData(c.id).associationData), c.d && [c.d.rtLastUpdated, c.d.eCloudStatus, c.d.strSelectedBeta]], panel: infoPanel };
  }
};

// «how»: the page's own state and ways: open, rows, more, again, showStock
export function facts(o, id, app, how) {
  const shortcut = isShortcut(app), d = detailsOf(o, id), friends = friendsOf(o, id);
  const c = { o, id, app, d, shortcut, friends, acts: activity(o, id, friends.people), ach: achievements(o, id), media: media(o, id, app), badge: shortcut ? null : badge(o, id), notes: notes(app, id), review: shortcut ? null : review(o, id), ...how, stockOf: stockArea };
  c.dlc = dlcState(c);
  c.shop = shopState(d && d.bWorkshopVisible ? workshop(o, id) : []);
  c.fresh = app.rt_last_time_played ? c.acts.events.filter((e) => e.at > app.rt_last_time_played).length : 0;
  c.pals = ['now', 'lately', 'before', 'own', 'wish'].map((k) => friends[k].map((f) => [f.id, f.name, f.pic, f.min]));
  return c;
}
