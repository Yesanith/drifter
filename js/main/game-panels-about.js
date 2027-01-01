// Drifter - a game's page: the tiles for notes and the review, and for the community with
// everything else there is to know.
import { btn, el, locale, quiet } from '../common.js';
import { bytes } from '../surfaces/helpers.js';
import { dayName } from './dates.js';
import { posts } from './game-data.js';
import { act, head, img, press, pressText, stockButton, time, web } from './game-stock.js';
import { G } from './game-words.js';

/* notes and the review */
const noMarks = (t) => String(t || '').replace(/\[\/?(?:\*|[biup]|h[1-6]|url|img|list|olist|code|quote|spoiler|strike|hr|table|t[rdh]|noparse|previewyoutube)(?:[= ][^\]]*)?\]/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);
export function notesPanel({ o, id, app, shortcut, notes: list, review: r, rows, showStock }) {
  const most = rows > 5 ? 5 : 3;
  const row = (n) => {
    const b = btn('dr-note', null, () => (n.title && pressText(n.title.trim())) || press('AppDetails_ViewAllNotes') || showStock());
    b.append(el('b', null, n.title || G.untitled), el('span', 'sum', noMarks(n.content)));
    if (n.time_modified > 0) b.append(el('span', 'k', G.edited(dayName(n.time_modified))));
    return b;
  };
  return {
    title: shortcut ? G.notesOnly : G.notesLong, count: '', cls: 'two',
    tools: [
      act(G.newNote, () => press('AppDetails_NewNote')),
      list.length > most && act(G.allNotes, () => { if (!press('AppDetails_ViewAllNotes')) showStock(); }),
      !shortcut && r && act(G.allReviews, () => press('AppDetails_Review_ViewAll'))
    ],
    body: [
      el('section', null, head(G.yourNotes, list.length > 0 && el('span', 'more', String(list.length))), ...list.slice(0, most).map(row), !list.length && el('p', 'box', G.noNotes)),
      !shortcut && el('section', null, head(G.yourReview, el('span', 'more', time(app.minutes_playtime_forever || 0))), reviewBox(r, o, id, app))
    ]
  };
}
const YES = 'AppDetails_Review_RecommendGameButton_Yes', NO = 'AppDetails_Review_RecommendGameButton_No';
function reviewBox(r, o, id, app) {
  if (r) {
    return el('div', 'box', el('b', r.voted_up ? 'a' : '', r.voted_up ? G.recommended : G.notRecommended), el('p', 'sum', noMarks(r.review)),
      el('span', 'd', [r.playtime_at_review > 0 && G.wroteAt(time(r.playtime_at_review)), r.votes_up > 0 && G.found(r.votes_up)].filter(Boolean).join(' · ')),
      act(G.editReview, () => press('AppDetails_Review_ViewOrEdit')));
  }
  if (app.minutes_playtime_forever < 5) return el('p', 'box', G.noAsk);
  // Steam asks only for a while; the store page always has the place to write one
  if (!stockButton(YES)) return el('div', 'box', el('b', null, G.noReview), act(G.write, () => web(o, 'https://store.steampowered.com/app/' + id + '/#review_create')), el('span', 'd', G.writeHow));
  return el('div', 'box', el('b', null, G.ask), el('div', 'row', act(G.yes, () => press(YES)), act(G.no, () => press(NO))), el('span', 'd', G.askHow));
}

/* community and info */
const names = (list, not) => (list || []).map((x) => x.strName).filter((n) => n && !(not && not.includes(n))).join(', ');
const date = (t) => t > 0 && new Date(t * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
const line = (k, v) => v && el('div', 'ln', el('span', 'd', k), typeof v === 'string' ? el('b', null, v) : v);
export function infoPanel({ o, id, app, d, shortcut, rows, showStock }) {
  const list = shortcut ? [] : posts(id), made = quiet('about', () => o.appDetailsStore.GetAppData(id).associationData) || {};
  const pad = app.xbox_controller_support, mine = !app.owner_account_id; // Steam names an owner only for other people's games
  const sets = quiet('sets', () => o.collectionStore.GetCollectionListForAppID(id).filter((c) => !/^type-|^hidden$/.test(c.id)).map((c) => c.displayName).join(', '));
  const beta = d && d.strSelectedBeta && d.strSelectedBeta !== 'public' ? d.strSelectedBeta : '';
  const post = (x) => {
    const b = btn('ln', null, () => web(o, 'https://steamcommunity.com/sharedfiles/filedetails/?id=' + x.published_file_id)), kind = G.kinds[x.type] || '';
    b.append(img('wide', [x.preview_image_url]), el('span', 'tx', el('b', null, x.title || noMarks(x.description) || kind), el('span', 'd', [kind, x.votes_for > 0 && G.likes(x.votes_for)].filter(Boolean).join(', '))));
    return b;
  };
  return {
    title: shortcut ? G.infoOnly : G.infoLong, count: '', cls: 'three',
    tools: [!shortcut && act(G.hub, () => web(o, 'https://steamcommunity.com/app/' + id)), act(G.details, showStock)],
    body: [
      !shortcut && el('section', null, head(G.popular), ...(list || []).slice(0, rows).map(post), !(list && list.length) && el('p', null, list === undefined ? G.waiting : G.noPosts)),
      !shortcut && el('section', null, head(G.game), line(G.dev, names(made.rgDevelopers)), line(G.pub, names(made.rgPublishers)), line(G.series, names(made.rgFranchises, names(made.rgDevelopers) + names(made.rgPublishers))),
        line(G.released, date(app.rt_original_release_date || app.rt_steam_release_date)),
        line(G.reviews, app.review_percentage_with_bombs > 0 && G.positive(app.review_percentage_with_bombs)),
        line(G.critics, app.metacritic_score > 0 && String(app.metacritic_score)),
        line(G.controller, pad > 0 && (pad === 2 ? G.full : G.partial)),
        d && d.strManualURL && line(G.manual, act(G.open, () => web(o, d.strManualURL), 'link'))),
      el('section', null, head(G.copy), line(G.size, app.installed && d && d.lDiskUsageBytes > 0 ? bytes(Number(d.lDiskUsageBytes)) : !shortcut && G.notInstalled),
        line(G.version, !shortcut && (beta || G.publicV)), line(G.update, d && date(d.rtLastUpdated)),
        line(G.cloud, !shortcut && d && (d.eCloudStatus === 3 ? G.cloudOk : d.bCloudEnabledForApp ? G.cloudOn : G.cloudOff)),
        line(G.bought, d && date(d.rtPurchased)), line(G.owner, !shortcut && !mine && G.family), line(G.collections, sets))
    ]
  };
}
export const driveOf = (d) => ((d && String(d.strInstallFolder || '').match(/^([A-Z]:)/i)) || [])[1] || '';
