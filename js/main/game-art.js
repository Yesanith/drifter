// Drifter - the shape of the picture on a game's page, so that the header shows all of it:
// Steam's is 1920 by 620, SteamGridDB also has 1600 by 650. It is drawn a little smaller than
// the page is wide; a blurred copy fills the sides (css/library/game-page.css)
const USUAL = 1920 / 620;
const SCALE = .8; // of the page's width
let ratio = USUAL / SCALE, url = '';

export const artRatio = () => ratio; // the header's width to its height

export function gameArt(changed) {
  const style = document.documentElement.style;
  const pics = [...document.querySelectorAll('.Header .TopCapsule .HeaderBackgroundImage img')];
  for (const pic of pics) {
    if (pic.dataset.drSeen) continue;
    pic.dataset.drSeen = '1';
    pic.addEventListener('load', () => gameArt(changed));
  }
  const pic = pics.filter((p) => p.naturalWidth).pop();
  if (!pic) { // another game's: its sides go, the shape waits for the picture
    if (pics.length && url) { url = ''; style.removeProperty('--dr-art-pic'); }
    return;
  }
  // others keep the usual header and stand whole in it: a small picture in place of a missing
  // one, and a very tall one, which would fill the window
  const own = pic.naturalWidth / pic.naturalHeight, next = (pic.naturalWidth >= 1000 && own > 2.2 && own < 5 ? own : USUAL) / SCALE;
  const src = pic.currentSrc || pic.src;
  if (src !== url) { url = src; style.setProperty('--dr-art-pic', 'url(' + JSON.stringify(src) + ')'); }
  if (Math.abs(next - ratio) < .005) return;
  ratio = next;
  style.setProperty('--dr-art', String(ratio));
  changed();
}
