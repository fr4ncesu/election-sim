/* Kit piece 5 (Presentation_Plan §3 #8): the sparkline. A year series as a thin ink line; an estimate's band as a
   light ribbon behind it; the latest value at the right (exact, or value ± band). Coalition blocs, the economy,
   union density. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  /* sparkline({label, years, values: [number | {value, band} | null], unit, dp, lo, hi}) */
  CW.sparkline = function sparkline(o) {
    const pts = o.years.map((y, i) => [y, o.values[i]]).filter(([, v]) => v !== null && v !== undefined && (typeof v === 'number' || v.value !== null));
    const val = (v) => (typeof v === 'number' ? v : v.value), band = (v) => (typeof v === 'number' ? 0 : v.band || 0);
    const lo = o.lo !== undefined ? o.lo : Math.min(...pts.map(([, v]) => val(v) - band(v)));
    const hi = o.hi !== undefined ? o.hi : Math.max(...pts.map(([, v]) => val(v) + band(v)));
    const y0 = o.years[0], y1 = o.years[o.years.length - 1];
    const X = (y) => 100 * (y - y0) / Math.max(1, y1 - y0), Y = (v) => 30 - 28 * (v - lo) / Math.max(1e-9, hi - lo);
    const line = pts.map(([y, v]) => `${X(y).toFixed(2)},${Y(val(v)).toFixed(2)}`).join(' ');
    const hasBand = pts.some(([, v]) => band(v) > 0);
    const rib = hasBand ? pts.map(([y, v]) => `${X(y).toFixed(2)},${Y(val(v) + band(v)).toFixed(2)}`).concat(pts.slice().reverse().map(([y, v]) => `${X(y).toFixed(2)},${Y(val(v) - band(v)).toFixed(2)}`)).join(' ') : null;
    const last = pts[pts.length - 1];
    const svg = h('svg:svg', { viewBox: '0 0 100 32', preserveAspectRatio: 'none', role: 'img', 'aria-label': `${o.label}, ${y0} to ${y1}` },
      rib ? h('svg:polygon', { points: rib, fill: '#D0CDC1' }) : null,
      h('svg:polyline', { points: line, fill: 'none', stroke: '#1E2733', 'stroke-width': 1.6, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }),
      last ? h('svg:circle', { cx: X(last[0]), cy: Y(val(last[1])), r: 1.6, fill: '#1E2733', 'vector-effect': 'non-scaling-stroke' }) : null);
    return h('div', { class: 'cw' },
      h('p', { class: 'cw-label', style: 'margin:0 0 2px' }, o.label),
      h('div', { class: 'cw-spark' }, svg, h('span', { class: 'v' }, last ? CW.est(last[1], o.unit, o.dp) : ''),
        h('div', { class: 'yrs' }, h('span', {}, String(y0)), h('span', {}, String(last ? last[0] : y1)))));
  };
})();
