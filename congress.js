/* s.5 (P-4a, v1.55): Congress (Presentation_Plan §5.5, the canvas's Congress board). The House as a hemicycle by
   faction with the majority line down the middle (P-2 §5a), the House and Senate as stacked bars by faction; in an odd
   year the agenda: the eligible list with each bill's reason (P-1a's eligible list), the two bills on the agenda with
   their stakes, the three gates, and the whip count with its band (estimate.whip_count, from the recorder's floor
   test), each faction's lean on the bill as a whip's word. The verb is "which to push hardest" (decision 8): both bills
   get a vote; pushing one spends the President's capital.
   Seats are exact (counted); the whip count is an estimate with a band; the gates' outlook is a word band. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const ord = CW.ordinal;

  /* the reason a bill is eligible, in the period's words: the President's positions and the engine's lines have no
     numbers on screen (they are the game's machinery); published figures (density, the work force) keep theirs */
  S.whyText = (s) => CW.clean(String(s || '')   // v1.65: the reasons are plain in the data now (AGENDA_WHY); this stays a guard
    .replace(/\s*\([^()]*\b(draw|F\d?_OFF|pre-6)[^()]*\)/g, '')
    .replace(/\bORDER's salience\b/g, 'law and order’s weight with the public')
    .replace(/\s+(above|over|below|under)\s+[−-]?(\.\d+|0)(?![\d.%])/g, ' past its line'));

  const outlook = (est, need) => { const o = S.outlook(est, need); return o ? o[0].toUpperCase() + o.slice(1) : o; };

  S.screens.congress = (R, y) => {
    const yr = R.years[String(y)] || {}, cong = yr.cong || {};
    const v = S.view(R, cong.vi) || {};
    const ex = v.exact || {}, fs = (ex.factions || {}).senate || {};
    const fh = S.oldLine(R, cong.elected, (ex.factions || {}).house || {});   /* P-4b: the old-line label, display only */
    const sum = (o, pred) => Object.entries(o).filter(([k]) => pred(k)).reduce((a, [, n]) => a + n, 0);
    const hD = sum(fh, (k) => k.endsWith('D') && !k.startsWith('3P-')), hR = sum(fh, (k) => k.endsWith('R') && !k.startsWith('3P-'));
    const hN = sum(fh, () => true), sN = sum(fs, () => true);
    const south = (fh.SouthD || 0) + (fh.PopD || 0);
    const ctl = hD > hN / 2 ? (hD - south > hN / 2 ? 'Democrats hold a majority of their own outside the South.' : 'Democrats reach a majority only with the Southern Democrats.')
      : hR > hN / 2 ? 'Republicans hold the House.' : 'No party holds a majority of the House.';
    const r = R.requests.find((x) => x.year === y && x.kind === 'agenda' && x.agenda);   /* v1.56: the airlift request is kind agenda too */
    const root = h('article', { class: 'cw cw-doc', 'data-screen': 'congress', 'aria-label': `Congress, ${y}` });
    const elected = cong.elected, no = Math.round((elected - 1786) / 2);
    const st = { push: r && typeof r.answer === 'number' ? r.answer : 0, bill: null };

    function chamber() {
      return [h('p', { class: 'cw-label', style: 'margin:0' }, `The ${ord(no)} Congress · elected ${elected}`),
        CW.hemicycle({ title: `House · ${hN} seats`, seats: fh, line: { value: Math.floor(hN / 2) + 1, label: `${Math.floor(hN / 2) + 1} for a majority` }, note: ctl }),
        CW.factionTally(`House by faction · ${hN} seats`, fh, { value: Math.floor(hN / 2) + 1, label: `${Math.floor(hN / 2) + 1} for a majority` }),
        fh.OldR ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, S.OLD_NOTE) : null,
        S.senateHemi ? S.senateHemi(R, y, { title: `Senate · ${sN} seats`, e: elected }) : null,   // v1.73 (PrimPlay 22): the game page's Senate half-circle
        CW.factionTally(`Senate by faction · ${sN} seats`, fs, { value: Math.floor(sN / 2) + 1, label: `majority ${Math.floor(sN / 2) + 1}` }),
        S.chamberMap(R, elected)];   /* v1.66 (Senate_Build_Brief 5): each state's delegation and its two senators */
    }

    function agenda() {
      if (!r) {
        const laws = yr.laws || [];
        return h('div', { class: 'cw-dbl', style: 'margin-top:14px;padding-top:10px' },
          h('p', { class: 'cw-label', style: 'margin:0' }, 'This Congress · agenda'),
          h('p', { class: 'cw-p', style: 'margin-top:6px' }, y % 2 ? 'No choice this year: the desk found one eligible bill or none, and a single bill goes to a vote on its own.'
            : 'The desk sets the agenda every other year, in the Congress’s first session (odd years).'),
          laws.length ? record(laws) : null);
      }
      const A = r.agenda, picks = A.eligible.filter((b) => b.picked), rest = A.eligible.filter((b) => !b.picked);
      const sel = picks[st.bill === null ? st.push : st.bill] || picks[0];
      const W = (b, i) => (b.whip || {})[i === st.push ? 'push' : 'free'] || (b.whip || {}).free;
      const gates = (b, i) => {
        const w = W(b, i);
        if (!w) return [];
        const hs = outlook(w.house.est, w.house.need), ss = outlook(w.senate.est, w.senate.need);
        return [['Gate 1 · Committee', b.committee ? 'Southern chairs hold the committee and can bury the bill there.' : 'No committee gate for this bill.', b.committee ? 'Contested' : 'Clear'],
          ['Gate 2 · House floor', [`Whip count `, CW.est(w.house.est), ` yes against ${w.house.need} needed.`], hs],
          ['Gate 3 · Senate', [w.senate.cloture ? `A filibuster is likely: cloture needs ${w.senate.need} of ${sN}. Whip count ` : `A majority: ${w.senate.need} of ${sN}. Whip count `, CW.est(w.senate.est), ' yes.'], ss]];
      };
      const verdict = (g) => (g.some((x) => /fall short/.test(x[2])) ? 'LIKELY TO DIE' : g.every((x) => /clear|Clear/.test(x[2])) ? 'LIKELY TO PASS' : 'CONTESTED');
      const gs = gates(sel, picks.indexOf(sel));
      const billBox = (b, i) => h('div', { class: 'cw-box' + (b === sel ? ' on' : '') },
        h('p', { class: 'cw-label', style: 'margin:0' }, i === st.push ? 'Pushed hardest' : 'Also on the agenda'),
        h('h3', { class: 'cw-h2', style: 'margin:4px 0' }, b.name),
        h('p', { class: 'cw-note', style: 'margin:0' }, i === st.push ? 'Gets your full weight; costs part of your capital.' : 'Still gets a vote, without your push.'),
        CW.billBox({ does: b.does, why: S.whyText(b.why), gains: b.gains, loses: b.loses,   // v1.65 (decision 12)
          whip: W(b, i) ? S.whipLine((b.whip || {})[i === st.push ? 'push' : 'free'] || W(b, i)).replace(/^if you push it hardest: /, i === st.push ? 'pushed hardest: ' : 'without your push: ') : null }),
        b.pro ? CW.note('For', CW.voice(b.pro)) : null,
        b.con ? CW.note('Against', CW.voice(b.con)) : null,
        CW.moves(b.moves).length ? h('p', { class: 'cw-data', style: 'margin:4px 0 0' }, CW.moves(b.moves).join(' · ')) : null,
        h('p', { style: 'margin:8px 0 0' }, h('button', { type: 'button', class: 'cw-btn ghost', 'aria-pressed': String(b === sel), onclick: () => { st.bill = i; draw(); } }, `Whip count: ${b.name}`)));
      const w = W(sel, picks.indexOf(sel));
      const fac = Object.keys(sel.seats.house).sort((a, b) => CW.FACTION_ORDER.indexOf(a) - CW.FACTION_ORDER.indexOf(b));
      const sfac = Object.keys(sel.seats.senate).sort((a, b) => CW.FACTION_ORDER.indexOf(a) - CW.FACTION_ORDER.indexOf(b));
      return h('div', { class: 'cw-dbl', style: 'margin-top:14px;padding-top:10px' },
        h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'This Congress · agenda'), h('span', { class: 'cw-stamp' }, verdict(gs))),
        h('h2', { class: 'cw-h2', style: 'margin:6px 0' }, sel.name),
        h('p', { class: 'cw-note' }, 'Every other year the desk takes the two eligible bills that best fit the President’s own positions. You choose which to push hardest; both go to a vote. A bill that fails can return if it is still eligible.'),
        h(S.review ? 'div' : 'details', { class: 'cw-box', 'data-fold': 'bills' }, h(S.review ? 'p' : 'summary', { class: 'cw-label', style: 'margin:0;cursor:pointer' }, 'Why these bills'),   // v1.73 (PrimPlay 18): folds on the game page
          h('ul', { class: 's-elig' }, A.eligible.map((b) => h('li', {}, h('b', {}, b.name), b.picked ? h('span', { class: 'cw-chip', style: 'margin-left:6px' }, 'on the agenda') : null,
            b.does ? [h('br'), h('span', {}, b.does)] : null,
            h('br'), h('span', { class: 'cw-note' }, CW.sentence(S.whyText(b.why)))))),
          rest.length ? h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, 'Only bills that this President leans toward, or that the country’s conditions call for, are eligible: a different President sees a different list.') : null),
        h('div', { class: 's-bill' }, picks.map(billBox),
          h('div', { class: 'cw-box s-capital' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Your political capital'), CW.band(A.capital || 0),
            h('p', { class: 'cw-note', style: 'margin:0' }, 'Regrows each year, faster when approval is high.'))),
        h('div', { class: 's-gates' }, gs.map(([t, body, word]) => h('div', { class: 'cw-box' }, h('p', { class: 'cw-label', style: 'margin:0' }, t),
          h('p', {}, h('b', {}, word)), h('p', {}, body)))),
        w ? h('div', { class: 'cw-grid2', style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px' },
          whipTable(`House whip count · ${sel.name}`, fac, sel.seats.house, w.house),
          whipTable(`Senate whip count · ${sel.name}`, sfac, sel.seats.senate, w.senate)) : null,
        h('div', { class: 's-push' }, picks.map((b, i) => h('button', { type: 'button', class: 'cw-btn' + (i === st.push ? '' : ' ghost'), 'aria-pressed': String(i === st.push),
          onclick: () => { st.push = i; st.bill = i; draw(); } }, i === st.push ? `Push the ${b.name} hardest` : `Push the ${b.name} instead`))),
        h('p', { class: 'cw-note', style: 'margin:8px 0 0' }, 'A whip count is an estimate: the band is about 95% either way. Each faction’s word is the whips’ reading of it.'),
        A.outcome.length ? h('details', { style: 'margin-top:10px' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:12px 0' }, S.review ? 'What this Congress did (the recorded run)' : 'What this Congress did'),
          record(A.outcome)) : null);
    }

    const record = (evs) => h('ul', { class: 's-camp' }, evs.map((e) => h('li', {}, CW.sentence(CW.clean(e.text) || e.text))));
    const whipTable = (title, keys, seats, w) => h('figure', { style: 'margin:0' }, h('figcaption', { class: 'cw-label' }, title),
      h('table', { class: 's-whip' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Faction'), h('th', { scope: 'col', style: 'text-align:right' }, 'Seats'), h('th', { scope: 'col' }, 'The whips say'))),
        h('tbody', {}, keys.map((k) => h('tr', {}, h('td', {}, CW.nm('factions', k)), h('td', { class: 'n' }, String(seats[k])), h('td', {}, w.words[k] || '—'))))),
      h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'Expected yes ', CW.est(w.est), `; ${w.need} needed.`));

    function draw() {
      S.fill(root, S.mast(R, y, 'Congress', r), chamber(), agenda(),
        r ? h('p', { style: 'margin:12px 0 0' }, h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go({ s: 'decision', i: r.i }) }, 'Open the agenda’s decision card')) : null);
    }
    draw();
    return root;
  };
})();
