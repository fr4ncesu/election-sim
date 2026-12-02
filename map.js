/* Kit piece 10 (Presentation_Plan §3 #1, §4; P-3, v1.53): the tile map. One square per state in the fixed 12 × 8 grid
   of ui/data/tiles.json (not geography), fluid: 12 equal columns, each tile aspect-ratio'd with min-width 0, the map
   capped at 760 px. AK, HI and DC are ghosted (dotted, no fill) until the year's snapshot makes them active. Every
   tile carries its postal code and a second line the lens chooses (EV by default); hover or keyboard focus writes the
   state's line under the map. One tab stop: arrow keys, Home and End move between tiles (roving tabindex).

   CW.tileMap({tiles, info: {active: {ab: bool}, ev: {ab: n}}, cells: {ab: {cls, v, line, bar}}, legend, title,
               note, caption}) → a <figure>. A lens (map_lenses.js) builds `cells` and `legend`; the map draws them.
   A cell: cls (the fill class: t-D3 … t-R1, t-T, t-tu, t-s1 … t-s4, t-c-XX, t-open), close (dashed stamp-red
   border), v (the tile's second line, or null for the EV), line (the state's line), bar ([{k, n}] a House bar). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;

  CW.tileMap = function tileMap(o) {
    const info = o.info || {};
    const act = info.active || {}, ev = info.ev || {};
    const cells = o.cells || {};
    const line = h('p', { class: 'cw-mapline', 'aria-live': 'polite' });
    const idle = o.idle || 'Point at a state, or tab to the map and use the arrow keys, for its line.';
    line.textContent = idle;
    const tiles = [];
    let focused = null;
    const show = (t) => { line.textContent = t ? t.dataset.line : (focused ? focused.dataset.line : idle); };
    const grid = h('div', { class: 'cw-tiles', role: 'group', 'aria-label': (o.title || 'Map') + ': one square per state' });
    for (const t of o.tiles) {
      const on = act[t.ab] !== undefined ? act[t.ab] : t.active;
      const c = cells[t.ab] || {};
      const n = ev[t.ab] !== undefined ? ev[t.ab] : t.ev1948;
      const cls = 'cw-tile ' + (on ? (c.cls || 't-open') : 't-ghost') + (on && c.close ? ' close' : '') + (on && c.pat ? ' pat' : '');
      const lineTxt = on ? (c.line || `${t.name} · ${n} electoral votes`) : `${t.name} · not yet a state (no electoral votes this year)`;
      const second = on ? (c.v !== undefined && c.v !== null ? c.v : String(n)) : null;
      const el = h('button', { type: 'button', class: cls, style: { gridColumn: t.col, gridRow: t.row }, tabindex: '-1',
        'data-ab': t.ab, 'data-line': lineTxt, 'aria-label': lineTxt },
        h('span', { class: 'ab' }, t.ab),
        on && c.bar ? CW.tileBar(c.bar) : null,
        second !== null ? h('span', { class: 'v' }, second) : null);
      el._pos = [t.col, t.row];
      el.addEventListener('mouseenter', () => show(el));
      el.addEventListener('mouseleave', () => show(null));
      el.addEventListener('focus', () => { focused = el; tiles.forEach((x) => x.setAttribute('tabindex', x === el ? '0' : '-1')); show(el); });
      el.addEventListener('click', () => { el.focus(); show(el); });
      tiles.push(el);
      grid.appendChild(el);
    }
    // one tab stop: the first active tile, then wherever focus last was
    const first = tiles.find((x) => !x.classList.contains('t-ghost')) || tiles[0];
    if (first) first.setAttribute('tabindex', '0');
    grid.addEventListener('keydown', (e) => {
      const cur = document.activeElement;
      if (!tiles.includes(cur)) return;
      const [c, r] = cur._pos;
      let best = null, bd = 1e9;
      const pick = (ok, dist) => { for (const t of tiles) { if (t === cur || !ok(t._pos)) continue; const d = dist(t._pos); if (d < bd) { bd = d; best = t; } } };
      if (e.key === 'ArrowRight') pick(([x, y]) => y === r && x > c, ([x]) => x - c);
      else if (e.key === 'ArrowLeft') pick(([x, y]) => y === r && x < c, ([x]) => c - x);
      else if (e.key === 'ArrowDown') pick(([, y]) => y > r, ([x, y]) => (y - r) * 100 + Math.abs(x - c));
      else if (e.key === 'ArrowUp') pick(([, y]) => y < r, ([x, y]) => (r - y) * 100 + Math.abs(x - c));
      else if (e.key === 'Home') best = tiles.slice().sort((a, b) => a._pos[1] - b._pos[1] || a._pos[0] - b._pos[0])[0];
      else if (e.key === 'End') best = tiles.slice().sort((a, b) => b._pos[1] - a._pos[1] || b._pos[0] - a._pos[0])[0];
      else return;
      e.preventDefault();
      if (best) best.focus();
    });
    grid.addEventListener('focusout', (e) => { if (!grid.contains(e.relatedTarget)) { focused = null; show(null); } });
    const fig = h('figure', { class: 'cw-map' },
      o.title ? h('figcaption', { class: 'cw-label' }, o.title) : null,
      grid, line,
      o.legend ? CW.mapLegend(o.legend) : null,
      o.note ? h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, o.note) : null);
    fig._tiles = tiles;
    return fig;
  };

  /* a House delegation as one bar in a tile: segments in the factions' shades, ink-outlined, D to the left */
  CW.tileBar = function tileBar(segs) {
    const tot = segs.reduce((a, s) => a + s.n, 0) || 1;
    return h('span', { class: 'tbar', 'aria-hidden': 'true' },
      segs.map((s) => h('i', { class: CW.FACTION_ORDER.includes(s.k) ? 'f-' + s.k : 'f-T', style: { width: (100 * s.n / tot) + '%' } })));
  };

  /* legend: [{cls, label, close?, v?}] each drawn as a small tile in the lens's own fill */
  CW.mapLegend = function mapLegend(items) {
    return h('ul', { class: 'cw-mapkey' }, items.map((it) => h('li', {},
      it.group ? h('span', { class: 'grp' }, it.group) : null,
      (it.swatches || [it]).map((s) => h('i', { class: 'cw-tile sw ' + (s.cls || '') + (s.close ? ' close' : '') + (s.pat ? ' pat' : ''), 'aria-hidden': 'true' },
        s.v ? h('span', { class: 'v' }, s.v) : null)),
      h('span', {}, it.label))));
  };
})();
