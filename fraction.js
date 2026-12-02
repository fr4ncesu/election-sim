/* Kit pieces for the coalition page (Presentation_Plan §5.7; P-2 §5a; P-4b, v1.60).
   fractionRow: an organized interest's row: its name, its tier and stance chips, and a two-layer bar, light for its
     weight and dark for what counts after the tier (Veto in full, Voice three fifths, Base three tenths, Excluded
     none), coloured by class as the canvas did (labor Democratic blue, capital ochre outlined in ink, the state ink).
     Weight is an insiders' judgment (Presentation decision 1): a bar and a word, never a percentage.
   leanBar: a bloc's lean on the one gradient the plan allows (◄ Rep · Dem ►), its estimate as a tick with the
     estimate's band as a bracket, and the estimate in figures beside it (value ± band), so it reads in greyscale. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  /* v1.65 (Plain_Language_Decisions 5): the tier's share in plain words; the chips keep their short words (the slip explains) */
  const COUNTS = { Veto: 'all of its weight counts (it holds a veto)', Voice: 'most of its weight counts (it has a voice)',
    Base: 'a little of its weight counts (part of the base)', Excluded: 'none of its weight counts (shut out)' };
  const STANCE = { loyal: 'backs this President', voicing: 'lobbying this President', disrupting: 'working against this President' };
  const WEIGHT = [[1, 'next to none'], [3, 'small'], [6, 'modest'], [9, 'sizable'], [99, 'large']];
  CW.weightWord = (cells) => WEIGHT.find(([lim]) => cells < lim)[1];

  /* fractionRow({name, kind: 'capital'|'labor'|'state'|other, tier, stance, w (0–20 cells), c (0–20 cells)}) */
  CW.fractionRow = function fractionRow(f) {
    const cls = f.kind === 'labor' ? 'lab' : f.kind === 'capital' ? 'cap' : 'st';
    return h('li', { class: 'cw-frac' },
      h('div', { class: 'cw-between' }, h('b', {}, f.name),
        h('span', { class: 'chips' }, h('span', { class: 'cw-chip' + (f.tier === 'Veto' ? ' solid' : f.tier === 'Excluded' ? ' dashed' : '') }, f.tier),
          f.stance ? h('span', { class: 'cw-chip tint' }, f.stance) : null)),
      h('div', { class: 'cw-fbar ' + cls, role: 'img', 'aria-label': `${f.name}: weight ${CW.weightWord(f.w)}; ${COUNTS[f.tier] || ''}` },
        h('i', { class: 'w', style: { width: (5 * f.w) + '%' } }), h('i', { class: 'c', style: { width: (5 * f.c) + '%' } })),
      h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `${CW.sentence(CW.weightWord(f.w)).replace(/\.$/, '')} · ${COUNTS[f.tier] || ''}` +
        (f.stance ? ` · ${STANCE[f.stance] || f.stance}` : '')));
  };

  /* leanBar({value, band}): the estimated Democratic share of the bloc's two-party vote */
  CW.leanBar = function leanBar(q) {
    if (!q || q.value === null || q.value === undefined) return h('span', { class: 'cw-note' }, 'no estimate');
    const v = Math.max(0, Math.min(100, q.value)), b = q.band || 0;
    return h('div', { class: 'cw-lean' },
      h('div', { class: 'g', role: 'img', 'aria-label': `Leans ${v >= 50 ? 'Democratic' : 'Republican'}: ${CW.est(q, '', 0).textContent}` },
        h('i', { class: 'br', style: { left: Math.max(0, v - b) + '%', width: (Math.min(100, v + b) - Math.max(0, v - b)) + '%' } }),
        h('i', { class: 'mid' }), h('i', { class: 't', style: { left: v + '%' } })),
      h('span', { class: 'v' }, (v >= 50 ? 'D ' : 'R ') + Math.round(v >= 50 ? v : 100 - v) + (b ? ' ± ' + Math.round(b) : '')));
  };
})();
