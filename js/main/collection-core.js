// Drifter - the page of one collection: which covers Steam draws, and how large.

/* One slim bar (name, count, filters, sorting), covers that fill the row with
   even gaps, and the alphabet on the right.
   Steam draws only the covers in view and works out the rest from a few sizes
   (cover, gap, covers per row), so those are changed, not the styles alone. */

// Runs in the context all of Steam's windows share, because Steam's own page code
// lives there and outlives this window: uses nothing from outside itself.
export function collectionCore() {
  const GAP = 14, SHRINK = 0.8; // covers a little smaller than Steam's, so a row holds more
  const core = { want: 'all', key: '', apps: [], grids: new Set(), err: '' };
  const mine = (key) => typeof key === 'string' && key.startsWith('collection-');

  // games friends are in right now
  core.playing = () => {
    const ids = new Set();
    try { for (const f of friendStore.allFriends) { const id = f.persona && f.persona.m_unGamePlayedAppID; if (id) ids.add(id); } } catch (e) { /* no friends list */ }
    return ids;
  };
  core.tests = () => {
    const now = core.playing();
    return {
      installed: (a) => a.installed,
      never: (a) => !a.minutes_playtime_forever && !a.rt_last_time_played,
      friends: (a) => now.has(a.appid)
    };
  };
  core.counts = () => {
    const t = core.tests(), n = { all: core.apps.length, installed: 0, never: 0, friends: 0 };
    for (const a of core.apps) for (const k in t) if (t[k](a)) n[k]++;
    return n;
  };

  // the page hands its games down as one list: hand down the chosen ones instead
  const swap = (node) => {
    if (Array.isArray(node)) { const out = node.map(swap); return out.some((n, i) => n !== node[i]) ? out : node; }
    const p = node && node.props;
    if (!p) return node;
    if (p.appOverviews && 'strCollectionId' in p) {
      core.apps = p.appOverviews;
      if (core.want === 'all') return node;
      return { ...node, props: { ...p, appOverviews: p.appOverviews.filter(core.tests()[core.want]) } };
    }
    const kids = p.children && swap(p.children);
    return kids === p.children ? node : { ...node, props: { ...p, children: kids } };
  };
  core.wearPage = (proto) => {
    if (proto.__drPage) return;
    proto.__drPage = true;
    const render = proto.render;
    proto.render = function () {
      const out = render.apply(this, arguments), key = this.props.strRememberScrollKey;
      if (!mine(key)) return out;
      if (key !== core.key) { core.key = key; core.want = 'all'; }
      try { return swap(out); } catch (e) { core.err = String(e); return out; }
    };
  };

  // the sizes a grid works with, fitted to its width
  const dress = (grid) => {
    if (grid.__drFit) return;
    grid.__drFit = true;
    let raw = grid.props, last = null, lastRaw = null, lastW = 0;
    Object.defineProperty(grid, 'props', {
      configurable: true, enumerable: true,
      set(v) { raw = v; },
      get() {
        const box = grid.m_elGrid.current, w = (box && box.clientWidth) || lastW;
        if (!w) return raw;
        if (raw !== lastRaw || w !== lastW) {
          const own = raw.childWidth * raw.scaleGridItems;
          const n = Math.max(1, Math.floor((w + GAP) / (own * SHRINK + GAP)));
          const width = Math.floor((w - (n - 1) * GAP) / n * 100) / 100;
          last = { ...raw, iItemsPerRow: n, childWidth: width, childHeight: width * raw.childHeight / raw.childWidth, scaleGridItems: 1, gridColumnGap: GAP, gridRowGap: GAP, paddingLeft: 0, paddingRight: 0 };
          lastRaw = raw; lastW = w;
        }
        return last;
      }
    });
    // After every redraw Steam compares the sizes from before with those of now and
    // measures again if they differ. React hands it its own copy of the old ones, never
    // the fitted ones, so they always differed: one redraw set off the next until React
    // gave up and took the library down. Compare fitted with fitted.
    const updated = grid.componentDidUpdate;
    let was = raw;
    grid.componentDidUpdate = function () { const old = was; was = grid.props; return updated.call(grid, old); };
    core.grids.add(grid);
    grid.forceUpdate();
  };
  const onPage = (grid) => {
    const sc = grid.props.scrollElement;
    if (!sc || !sc.ownerDocument.defaultView.__drMain) return false;
    for (let f = grid._reactInternals; f; f = f.return) {
      const p = f.memoizedProps;
      if (p && mine(p.strRememberScrollKey)) return true;
    }
    return false;
  };
  core.wearGrid = (proto) => {
    if (proto.__drGrid) return;
    proto.__drGrid = true;
    const mount = proto.componentDidMount, gone = proto.componentWillUnmount;
    proto.componentDidMount = function () { mount.apply(this, arguments); try { if (onPage(this)) dress(this); } catch (e) { core.err = String(e); } };
    proto.componentWillUnmount = function () { core.grids.delete(this); return gone.apply(this, arguments); };
  };
  core.dress = (grid) => { if (onPage(grid)) dress(grid); };
  core.refit = () => { for (const g of core.grids) g.forceUpdate(); };
  return core;
}
