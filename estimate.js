/* Kit piece 8: the estimate display (Presentation decision 1, the period's view; estimate.display()).
   Exact: the published figure. Estimate: a value with its band ("52 ± 3"). Word: the insiders' word, in italics.
   Hidden: absent (est() returns null and nothing is drawn; the view never reads display().hidden). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  const num = (x, dp) => (typeof x === 'number' ? x.toFixed(dp === undefined ? (Math.abs(x) < 10 && x % 1 ? 1 : 0) : dp) : String(x));
  /* est(q, unit, dp): q a number (exact), {value, band} (estimate), a string (word) or null (hidden: nothing) */
  CW.est = function est(q, unit, dp) {
    if (q === null || q === undefined) return null;
    const u = unit ? unit : '';
    if (typeof q === 'number') return h('span', { class: 'cw-est' }, num(q, dp) + u);
    if (typeof q === 'string') return h('span', { class: 'cw-est-word' }, q);
    if (typeof q === 'object' && q.value !== undefined && q.value !== null) {
      return h('span', { class: 'cw-est', title: 'an estimate: the band is about 95% either way' },
        num(q.value, dp) + u, h('span', { class: 'pm' }, ` ± ${num(q.band, dp)}`));
    }
    return null;
  };
  const row = (label, q, unit, dp) => { const v = CW.est(q, unit, dp); return v ? [h('dt', {}, label), h('dd', {}, v)] : null; };

  /* periodView(view): the three kinds of knowledge side by side (published, polled or estimated, insiders' words) */
  CW.periodView = function periodView(v) {
    const x = v.exact, e = v.estimate, w = v.words;
    const pub = h('dl', {},
      row('Unemployment', x.unemployment, '%'), row('Inflation', x.inflation, '%'), row('Growth', x.growth, '%'),
      row('Defense, share of output', x.defense_share, '%'), row('Federal debt, share of output', x.debt, '%', 0),
      row('Union density', x.union_density, '%'),
      row('House', `${x.house.D} D · ${x.house.R} R`), row('Senate', `${x.senate.D} D · ${x.senate.R} R`),
      x.returns ? row(`Returns, ${x.returns.year}`, `${x.returns.ev.D} D · ${x.returns.ev.R} R`) : null);
    const blocs = Object.entries(e.blocs || {}).filter(([, q]) => q && q.value > 0);
    const polled = h('dl', {},
      row('Approval (Gallup-type)', e.approval, '%', 0),
      e.poll ? row('Final poll, Democratic share', { value: e.poll.final, band: e.poll.band }, '%', 1) : null,
      e.moscow_growth ? row('Soviet growth (intelligence estimate)', { value: 100 * e.moscow_growth.value, band: 100 * e.moscow_growth.band }, '%', 1) : null,
      e.moscow_arsenal && e.moscow_arsenal.value ? row('Soviet strategic forces (index)', e.moscow_arsenal, '', 2) : null,
      blocs.map(([b, q]) => row(`${CW.nm('blocs', b)}, Democratic attachment`, q, '%', 0)));
    const words = h('dl', {},
      row('Capital’s mood', w.capital), row('The order', w.order), row('Tension', w.tension), row('Détente', w.detente),
      w.moscow_line ? row('Moscow’s line', w.moscow_line) : null);
    const sec = (title, sub, body) => h('section', {}, h('h4', { class: 'cw-label' }, title), h('p', { class: 'cw-note', style: 'margin:0 0 6px' }, sub), body);
    return h('div', { class: 'cw-view' },
      sec('Published', 'Exact: the figures of record.', pub),
      sec('Polled and estimated', 'A value and its error band.', polled),
      sec('Insiders’ judgment', 'A word, not a number.', words));
  };
})();
