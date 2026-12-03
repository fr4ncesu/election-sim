/* Kit piece 12 (Presentation_Plan §3 #7, §5.5; P-2 §5a; P-4a, v1.55): the hemicycle. A chamber's seats by faction in
   rows of a half circle, the Democrats' left wing at the left and the Republicans' right wing at the right (the tally
   bar's order and shades), with the majority line down the middle: 218 of 435 is the middle seat, so the line stands at
   the centre and runs through whichever faction holds it (the canvas's Congress board). Ochre seats are outlined in
   ink (the kit's rule for ochre fills), third parties olive with a paper ring, so the two sides read in greyscale.

   CW.hemicycle({title, seats: {faction: n}, line: {value, label}, note}) → a <figure> with the key below. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  const FILL = { LeftD: '#1A3158', LibD: '#2B4A7A', MachD: '#76879E', PopD: '#93A0AE', SouthD: '#ADB4B9',
    EastR: '#8F6A1F', OldR: '#F0EADA', TaftR: '#BE8E36', SunR: '#DAC190' };   // OldR (P-4b): a display label, hollow with a dashed ink ring

  /* seat positions: rows from the inner radius out, seats per row in proportion to the row's length, all sorted by
     angle from the left end to the right, so each faction takes one wedge */
  function layout(n, W, H) {
    const cx = W / 2, cy = H - 8, r1 = Math.min(cx - 12, H - 20), rows = n > 300 ? 10 : n > 120 ? 7 : 5;
    const r0 = r1 * (n > 300 ? .36 : .42);
    const radii = Array.from({ length: rows }, (_, i) => r0 + (r1 - r0) * i / (rows - 1));
    const tot = radii.reduce((a, b) => a + b, 0);
    let per = radii.map((r) => Math.round(n * r / tot));
    let diff = n - per.reduce((a, b) => a + b, 0);
    for (let i = rows - 1; diff !== 0; i = (i + rows - 1) % rows) { per[i] += Math.sign(diff); diff -= Math.sign(diff); }
    const pts = [];
    radii.forEach((r, i) => {
      for (let k = 0; k < per[i]; k++) {
        const a = per[i] === 1 ? Math.PI / 2 : Math.PI * (1 - k / (per[i] - 1));
        pts.push({ a, x: cx + r * Math.cos(a), y: cy - r * Math.sin(a) });
      }
    });
    pts.sort((p, q) => q.a - p.a || p.y - q.y);
    const dot = Math.min(5, .42 * (r1 - r0) / (rows - 1), .42 * Math.PI * r0 / Math.max(1, per[0] - 1));
    return { pts, cx, cy, r1, dot };
  }

  CW.hemicycle = function hemicycle(o) {
    const keys = CW.FACTION_ORDER.filter((k) => o.seats[k]).concat(Object.keys(o.seats).filter((k) => !CW.FACTION_ORDER.includes(k) && o.seats[k]));
    const n = keys.reduce((a, k) => a + o.seats[k], 0);
    const W = 560, H = 310;
    const L = layout(n, W, H);
    const svg = h('svg:svg', { viewBox: `0 0 ${W} ${H}`, class: 'cw-hemi', role: 'img',
      'aria-label': `${o.title || 'Seats'} by faction, left to right: ` + keys.map((k) => `${CW.nm('factions', k)} ${o.seats[k]}`).join(', ') +
        (o.line ? `; ${o.line.label}` : '') });
    /* v1.75 (PrimPlay 47 a): the Southern populists' seats hatched (their grey under the third parties' diagonal) */
    if (keys.includes('PopD')) {
      const pat = h('svg:pattern', { id: 'cw-hatch-PopD', width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(135)' },
        h('svg:rect', { width: 4, height: 4, fill: '#F0EADA' }), h('svg:rect', { width: 2.2, height: 4, fill: FILL.PopD }));
      svg.appendChild(h('svg:defs', {}, pat));
    }
    let i = 0;
    for (const k of keys) {
      const rep = k.endsWith('R') && CW.FACTION_ORDER.includes(k), third = !CW.FACTION_ORDER.includes(k);
      for (let j = 0; j < o.seats[k]; j++, i++) {
        const p = L.pts[i];
        svg.appendChild(h('svg:circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: L.dot.toFixed(2), 'data-f': k,
          fill: third ? '#5E6B3A' : k === 'PopD' ? 'url(#cw-hatch-PopD)' : FILL[k], stroke: rep ? '#1E2733' : third ? '#F0EADA' : k === 'PopD' ? '#5F6B78' : 'none',
          'stroke-width': rep ? (k === 'OldR' ? 1.3 : .9) : third ? 1.4 : k === 'PopD' ? .6 : 0,
          'stroke-dasharray': k === 'OldR' ? '2 1.2' : null }));
      }
    }
    /* v1.73 (PrimPlay 22): more lines than the middle one (the Senate's majority, cloture and two-thirds), each a radial
       line at its share of the seats from the left end, labelled at the rim; and a name on each seat (o.tips, per
       faction in seat order: the senator's state) */
    /* v1.74 (PrimPlay 55 r): the labels never collide: lines within two seats of each other share one label ("cloture
       and two-thirds: 64"), and a label that would sit on another is moved out; the values also stand in a legend */
    const groups = [];
    for (const ln of (o.lines || []).slice().sort((p, q) => p.frac - q.frac)) {
      const g = groups[groups.length - 1];
      if (g && Math.abs(ln.frac - g.frac) * n <= 2.01) g.items.push(ln); else groups.push({ frac: ln.frac, items: [ln] });
    }
    const placed = [];
    for (const [j, ln] of (o.lines || []).entries()) {
      const a = Math.PI * (1 - Math.min(1, Math.max(0, ln.frac)));
      const r0 = L.r1 * .3, r2 = L.r1 + 6;
      svg.appendChild(h('svg:line', { x1: (L.cx + r0 * Math.cos(a)).toFixed(1), y1: (L.cy - r0 * Math.sin(a)).toFixed(1), x2: (L.cx + r2 * Math.cos(a)).toFixed(1), y2: (L.cy - r2 * Math.sin(a)).toFixed(1),
        stroke: '#1E2733', 'stroke-width': ln.bold ? 2.2 : 1.4, 'stroke-dasharray': ln.dash ? '5 3' : null, 'data-line': ln.key || String(j) }));
    }
    const num = (t) => (String(t).match(/(\d+)\s*$/) || [])[1];
    const word = (t) => String(t).replace(/\s*\d+\s*$/, '');
    for (const g of groups) {
      const a = Math.PI * (1 - Math.min(1, Math.max(0, g.frac)));
      const r2 = L.r1 + 6;
      const ns = g.items.map((x) => num(x.label));
      const label = g.items.length === 1 ? g.items[0].label : ns.every((x) => x === ns[0]) && ns[0] ? `${g.items.map((x) => word(x.label)).join(' and ')}: ${ns[0]}` : g.items.map((x) => x.label).join(', ');
      let tx = L.cx + (r2 + 4) * Math.cos(a), ty = Math.max(11, L.cy - (r2 + 4) * Math.sin(a));
      const anchor = Math.cos(a) > .2 ? 'start' : Math.cos(a) < -.2 ? 'end' : 'middle';
      const w = 6.6 * label.length;
      const box = () => ({ x0: anchor === 'start' ? tx : anchor === 'end' ? tx - w : tx - w / 2, y0: ty - 10 });
      for (let k = 0; k < 6 && placed.some((p) => { const b = box(); return b.x0 < p.x0 + p.w && p.x0 < b.x0 + w && Math.abs(b.y0 - p.y0) < 13; }); k++) ty = ty - 13 >= 11 ? ty - 13 : ty + 13;
      const b = box();
      placed.push({ x0: b.x0, y0: b.y0, w });
      svg.appendChild(h('svg:text', { x: tx.toFixed(1), y: ty.toFixed(1), 'text-anchor': anchor, 'data-label': g.items.map((x) => x.key).join(' '),
        'font-family': 'Courier Prime, monospace', 'font-size': 11, fill: '#1E2733' }, label));
    }
    if (o.tips) {
      const byF = {};
      for (const c of svg.querySelectorAll('circle')) { const f = c.getAttribute('data-f'); byF[f] = (byF[f] || 0); const st = (o.tips[f] || [])[byF[f]++]; c.appendChild(h('svg:title', {}, `${CW.nm('factions', f)}${st ? ', ' + st : ''}`)); }
    }
    if (o.line) {
      svg.appendChild(h('svg:line', { x1: L.cx, y1: 22, x2: L.cx, y2: L.cy + 4, stroke: '#1E2733', 'stroke-width': 2 }));
      svg.appendChild(h('svg:text', { x: L.cx, y: 15, 'text-anchor': 'middle', 'font-family': 'Courier Prime, monospace', 'font-size': 13, fill: '#1E2733' }, o.line.label));
    }
    const mid = (() => { let c = 0; for (const k of keys) { c += o.seats[k]; if (c >= Math.ceil(n / 2)) return k; } return null; })();
    return h('figure', { class: 'cw-hemifig' },
      o.title ? h('figcaption', { class: 'cw-label' }, o.title) : null,
      svg,
      h('p', { class: 'key', style: 'margin:0' }, keys.map((k) => h('span', {}, h('i', { class: 'cw-sw ' + (CW.FACTION_ORDER.includes(k) ? 'f-' + k : 'T'), 'aria-hidden': 'true' }),
        CW.nm('factions', k) + ' ', h('b', {}, String(o.seats[k]))))),
      (o.lines || []).length ? h('p', { class: 'cw-note', style: 'margin:4px 0 0', 'data-lines-legend': '' }, 'The lines: ' + o.lines.map((x) => x.label).join(' · ') + '.') : null,
      o.note !== false ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, o.note ||
        `The middle seat belongs to the ${CW.nm('factions', mid)}: a majority runs through them.`) : null);
  };
})();
