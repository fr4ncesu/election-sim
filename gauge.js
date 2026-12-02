/* Kit piece 3 (Presentation_Plan §3 #4): the gauge. A five-step band, a word and a short note. Fixed height: label,
   band, word and note are one line each, with an ellipsis. v1.61 (Review_Decisions 2): approval shows as its estimate
   with its band ("54 ±3") and the economy as the published figures (unemployment, inflation, growth: estimate.display's
   exact block, Presentation decision 1's "published" row); the old words stay only as the note's subtitle. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  CW.gauge = function gauge(o) {
    return h('div', { class: 'cw-gauge' + (o.raw ? ' num' : ''), title: `${o.label}: ${o.word}${o.note ? ' (' + o.note + ')' : ''}` },
      h('p', { class: 'cw-label' }, o.label), CW.band(o.step),
      h('p', { class: 'w', 'aria-label': o.aria || null }, o.raw ? o.word : CW.sentence(o.word).replace(/\.$/, '')),
      h('p', { class: 'n' }, o.note || ' '));
  };
  /* the step of an engine word on its scale (names.json words: the estimate layer's own scales, in order) */
  CW.wordStep = function wordStep(scale, word) {
    const xs = (CW.names().words || {})[scale] || [];
    const i = xs.indexOf(word);
    if (i < 0) return 0;
    return xs.length === 1 ? 5 : 1 + Math.round(4 * i / (xs.length - 1));
  };
  /* The UI's display cuts for the two gauges whose engine view is a number (an estimate or a published figure);
     like readout.py's constants they set where a word changes, not an outcome. */
  const APPROVAL = [[40, 'weak'], [50, 'soft'], [60, 'steady'], [999, 'strong']];
  const GROWTH = [[0, 'in recession'], [2, 'slowing'], [4.5, 'growing'], [999, 'booming']];
  const UNEMP = [3, 4.5, 6, 8], INFL = [1, 3, 5, 8];   // v1.61: the band's five steps for the published figures (display cuts)
  const step5 = (x, cuts) => 1 + cuts.filter((c) => x >= c).length;
  const pct = (x) => `${Number(x).toFixed(1)}%`;
  const was = (a, b, f) => (a == null ? 'first reading' : a === b ? 'no change' : 'was ' + f(a));
  const ORDER_SHORT = ['holds', 'not yet secure', 'breaking'];   // the gauge's short words for names.words.order, in order
  const oshort = (w) => ORDER_SHORT[Math.max(0, ((CW.names().words || {}).order || []).indexOf(w))];
  const cut = (x, cuts) => cuts.findIndex(([lim]) => x < lim);
  const trend = (a, b, up, down) => (a == null || b == null) ? 'first reading' : a === b ? 'steady' : (b > a ? up : down);

  /* gaugesFrom(view, prev): the Situation row from one estimate.display() view (and last year's, for the notes) */
  CW.gaugesFrom = function gaugesFrom(v, prev) {
    const ap = v.estimate.approval.value, pa = prev && prev.estimate.approval.value;
    const ai = cut(ap, APPROVAL), gi = cut(v.exact.growth, GROWTH);
    const step = (scale, w, pw) => ({ step: CW.wordStep(scale, w), note: !prev ? 'first reading' : pw !== w ? `was ${pw}` : 'no change' });
    const pw = (k) => prev && prev.words[k];
    const t = step('tension', v.words.tension, pw('tension')), d = step('detente', v.words.detente, pw('detente'));
    const c = step('capital', v.words.capital, pw('capital')), o = step('order', v.words.order, pw('order'));
    return h('div', { class: 'cw-gauges' },
      CW.gauge({ label: 'Approval', step: 1 + Math.round(4 * ai / 3), word: `${ap} ±${v.estimate.approval.band}`, raw: true,
        note: `${APPROVAL[ai][1]} · ${trend(pa, ap, 'rising', 'falling')}`, aria: `Approval about ${ap} percent, give or take ${v.estimate.approval.band}` }),
      CW.gauge({ label: 'Unemployment', step: step5(v.exact.unemployment, UNEMP), word: pct(v.exact.unemployment), raw: true,
        note: was(prev && prev.exact.unemployment, v.exact.unemployment, pct) }),
      CW.gauge({ label: 'Inflation', step: step5(v.exact.inflation, INFL), word: pct(v.exact.inflation), raw: true,
        note: was(prev && prev.exact.inflation, v.exact.inflation, pct) }),
      CW.gauge({ label: 'Growth', step: 1 + Math.round(4 * gi / 3), word: pct(v.exact.growth), raw: true,
        note: `${GROWTH[gi][1]} · ${trend(prev && prev.exact.growth, v.exact.growth, 'picking up', 'cooling')}` }),
      CW.gauge({ label: 'Tension', ...t, word: v.words.tension }),
      CW.gauge({ label: 'Détente', ...d, word: v.words.detente }),
      CW.gauge({ label: 'Capital’s mood', ...c, word: v.words.capital }),
      CW.gauge({ label: 'The order', step: o.step, word: oshort(v.words.order), note: !prev ? 'first reading' : pw('order') !== v.words.order ? 'was ' + oshort(pw('order')) : 'no change' }));
  };
})();
