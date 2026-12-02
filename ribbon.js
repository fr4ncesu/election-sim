/* Kit piece 6 (Presentation_Plan §3 #6, §8; P-4b, v1.60): the timeline ribbon. Rows of bands on one year grid
   (1948 to the year after the last election, so the last election's bead has its term's room), each band a span of
   years with its text; an election row of beads (the winner's ink and letter, a ring where a third party carried
   states). Bands and beads may be buttons. Fluid: a CSS grid of equal year columns; a band's text wraps inside it, and
   under 560 px of panel a band shows its short text (initials) instead.

   CW.ribbon({y0, y1, rows: [{label, bands: [{from, to, text, short, cls, title, onclick, pressed}]}],
              beads: [{year, w, ring, label, onclick, pressed}], caption}) → a <figure>. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;

  CW.ribbon = function ribbon(o) {
    const n = o.y1 - o.y0 + 1;
    const col = (a, b) => `${Math.max(1, a - o.y0 + 1)} / ${Math.min(n, b - o.y0 + 1) + 1}`;
    const grid = (kids, cls, label) => h('div', { class: 'cw-rib-row ' + (cls || ''), role: 'group', 'aria-label': label, style: { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` } }, kids);
    const band = (b) => {
      const narrow = b.to - b.from < 3;   /* under four years: the short text at every width */
      const kids = narrow ? [h('span', {}, b.short || b.text)] : [h('span', { class: 'l' }, b.text), h('span', { class: 's', 'aria-hidden': 'true' }, b.short || b.text)];
      const attrs = { class: 'cw-rib-band ' + (b.cls || ''), style: { gridColumn: col(b.from, b.to) }, title: b.title || b.text };
      if (!b.onclick) return h('span', attrs, kids, b.title ? h('span', { class: 'cw-sr' }, ` (${b.title})`) : null);   // v1.65: the meaning not on hover only
      return h('button', Object.assign(attrs, { type: 'button', onclick: b.onclick, 'aria-pressed': String(!!b.pressed), 'aria-label': b.title || b.text }), kids);
    };
    const rows = o.rows.filter((r) => r.bands.length).map((r) => h('div', { class: 'cw-rib' },
      h('p', { class: 'cw-label cw-rib-lab' }, r.label), grid(r.bands.map(band), r.cls, r.label)));
    const beads = o.beads && o.beads.length ? h('div', { class: 'cw-rib' }, h('p', { class: 'cw-label cw-rib-lab' }, 'Elections'),
      grid(o.beads.map((b) => h('button', { type: 'button', class: 'cw-rib-bead', style: { gridColumn: col(b.year, b.year + 3) },
        'aria-pressed': String(!!b.pressed), 'aria-label': b.label, title: b.label, onclick: b.onclick },
        h('i', { class: 'bead ' + b.w + (b.ring ? ' ring' : ''), 'aria-hidden': 'true' }, b.w), h('span', {}, String(b.year)))), 'beads', 'Elections')) : null;
    const ticks = [];
    for (let y = o.y0; y <= o.y1; y++) if ((y - o.y0) % 8 === 0) ticks.push(h('span', { style: { gridColumn: col(y, y + 3) } }, String(y)));
    return h('figure', { class: 'cw-ribbon' },
      o.caption ? h('figcaption', { class: 'cw-label' }, o.caption) : null,
      rows, beads,
      grid(ticks, 'ticks', 'Years'));
  };
})();
