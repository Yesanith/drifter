// Drifter - the line icons of the main window, and small helpers to show and fill a cell.

const ICON = {
  add: '<path d="M10 4v12M4 10h12"/>',
  down: '<path d="M10 3v9M6 8.5l4 4 4-4M3.5 16.5h13"/>',
  pause: '<path d="M7 4v12M13 4v12" stroke-width="2.4"/>',
  play: '<path d="M6 4l9 6-9 6z"/>',
  people: '<circle cx="7.5" cy="7" r="2.7"/><path d="M2.5 16c0-3 2-4.6 5-4.6s5 1.6 5 4.6M13 4.6a2.5 2.5 0 0 1 0 4.9M15 11.8c1.6.6 2.5 2 2.5 4.2"/>',
  news: '<path d="M3 8v4h3l7 4V4L6 8zM16 8v4"/>',
  bell: '<path d="M4 14h12l-1.6-2.4V8a4.4 4.4 0 0 0-8.8 0v3.6zM8.5 16.8h3"/>',
  go: '<path d="M6 4l9 6-9 6z" fill="currentColor"/>',
  sliders: '<path d="M2.5 6.500h9M15.500 6.500h2M2.5 13.500h2M8.500 13.500h9"/><circle cx="13.5" cy="6.5" r="2"/><circle cx="6.5" cy="13.5" r="2"/>',
  info: '<circle cx="10" cy="10" r="7"/><path d="M10 9v4.500M10 6.200v.8"/>',
  again: '<path d="M16.500 10a6.500 6.500 0 1 1-1.900-4.600M16.500 2.500v3.500H13"/>',
  right: '<path d="M3.500 10h13M12 5.500l4.500 4.500-4.500 4.500"/>',
  screen: '<path d="M2.5 4h15v10h-15zM7 17h6"/>'
};
export const svgText = (name, color) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="' + color + '" stroke-width="1.6">' + ICON[name] + '</svg>';
export const svgOf = (name) => { const t = document.createElement('template'); t.innerHTML = svgText(name, 'currentColor'); return t.content.firstChild; };
// only the text node changes: the window's observers look at elements, and stay asleep
export const say = (n, v) => { if (!n.firstChild) n.append(''); if (n.firstChild.nodeValue !== v) n.firstChild.nodeValue = v; };
export const show = (n, on) => { if (n.hidden === on) n.hidden = !on; };
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
