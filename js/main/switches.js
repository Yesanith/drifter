// Drifter - what the theme's switches (Millennium's settings) are set to.

// switches are CSS files: a switch turned off sets a variable the script reads
// asking makes the browser finish its styles first, so an answer is kept for a while
const switches = {};
export const isOff = (name) => {
  const s = switches[name] || (switches[name] = { at: -1e9 }), now = performance.now();
  if (now - s.at > 5000) { s.at = now; s.off = getComputedStyle(document.documentElement).getPropertyValue(name).trim() === 'off'; }
  return s.off;
};
