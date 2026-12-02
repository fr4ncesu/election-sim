/* s.1 (P-4b, v1.60): the coalition page (Presentation_Plan §5.7; the canvas's Coalition room; P-2 §5a). The same page
   for every administration: values change, tiers move on conditions, stance depends on the President.
   - the gauges row (as the desk's), then the "How to read this page" strip: voters, fractions, tier, stance;
   - the voters by bloc: size (a share of the adults, census-type), the lean bar (the estimate with its band: the one
     gradient), Turnout (the share of the bloc that voted, exact after the count; "Votes" was renamed in review) and the
     bloc's estimate at the run's past elections;
   - the fractions: tier and stance chips, a two-layer bar (light weight, dark what counts after the tier), coloured
     by class; weight a bar and a word (an insiders' judgment), never a percentage;
   - the convention brokers by state (P-1e's conv_log broker for each state at the party's last convention);
   - the factions in Congress: the House and Senate by faction, and the House lens state by state (with the old-line
     label where it applies); v1.66: a Senate lens beside it (each state's two senators, each seat's class and the year
     it is next up).
   Vocabulary: blocs are voters, fractions organized interests; wings appear nowhere here; factions only in Congress's
   part. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const KIND = () => CW.names().actors || {};
  const GROUPS = [['capital', 'Capital'], ['labor', 'Labor'], ['state', 'The state'], ['other', 'Outside the coalition’s three camps']];
  const BLOC_ORDER = ['WS', 'CATH', 'LAB', 'FARM', 'PROT', 'BLKN', 'BLKS', 'JEW', 'PROF', 'LAT', 'EXL'];

  const up = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const lastElection = (R, y) => Object.keys(R.nights).map(Number).filter((e) => e <= y).sort((a, b) => b - a)[0];
  const lastConv = (R, y, p) => R.requests.filter((r) => r.kind === 'convention' && r.conv && r.conv.party === p && r.year <= y).slice(-1)[0];

  function readStrip() {
    const d = (t, x) => h('div', { class: 'cw-box' }, h('p', { class: 'cw-label', style: 'margin:0' }, t), h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, x));
    return h('section', { class: 's-howto', 'aria-label': 'How to read this page' },
      h('p', { class: 'cw-label', style: 'margin:0 0 6px' }, 'How to read this page'),
      h('div', { class: 's-four' },
        d('Voters: the blocs', 'Groups of voters. Their size, lean and turnout move with your choices and the economy. Leans are poll estimates, with a band.'),
        d('Fractions: organized interests', 'Capital, labor and the state, split into camps. They bargain with you and can punish you.'),
        d('Tier: how much weight counts', 'A fraction with a veto brings all its weight to bear; one with a voice, most of it; the base, a little; the shut-out, none. Tiers shift with conditions, not with who is President.'),
        d('Stance: how it treats this President', 'Loyal (it backs him), voicing (it is lobbying him), disrupting (it is working against him). This changes with each administration: it depends on how close his positions sit to the fraction’s.')));
  }

  function blocs(R, y, v) {
    const e = lastElection(R, y);
    const size = e ? (R.size || {})[String(e)] || {} : {};
    const tv = e ? S.view(R, (R.years[String(e)] || {}).vi) : null;
    const turn = tv && tv.exact.turnout ? tv.exact.turnout : null;
    const elections = Object.keys(R.nights).map(Number).filter((x) => x <= y).sort((a, b) => a - b).slice(-12);
    const est = v.estimate.blocs || {};
    const keys = BLOC_ORDER.filter((b) => est[b]).concat(Object.keys(est).filter((b) => !BLOC_ORDER.includes(b)));
    const minds = ((R.years[String(y)] || {}).x73 || {}).minds || {};   // v1.73 (PrimPlay 53): live play's reading of each bloc
    const rows = keys.map((b) => {
      const mi = minds[b];
      const series = elections.map((x) => { const w = S.view(R, (R.years[String(x)] || {}).vi); return w && w.estimate.blocs[b] ? w.estimate.blocs[b] : null; });
      return h('li', { class: 's-bloc' },
        h('div', { class: 'nm' }, h('b', {}, CW.nm('blocs', b)), h('span', { class: 'cw-note' }, size[b] !== undefined ? `${size[b] < 1 ? size[b].toFixed(1) : Math.round(size[b])}% of adults` : '')),
        h('div', { class: 'ln' }, CW.leanBar(est[b])),
        h('div', { class: 'tn' }, h('span', { class: 'cw-label' }, 'Turnout '), h('span', { class: 'cw-data' }, turn && turn[b] !== undefined ? Math.round(100 * turn[b]) + '%' : '–')),
        elections.length > 1 ? h('div', { class: 'sp' }, CW.sparkline({ label: `Past ${elections.length} elections`, years: elections, values: series, unit: '', dp: 0, lo: 0, hi: 100 })) : null,
        mi ? h('p', { class: 'cw-note s-mind', 'data-mind': b, style: 'grid-column:1/-1;margin:2px 0 0' },
          (mi.issues || []).length ? `On their minds: ${mi.issues.join(', ')}.` : 'No issue stands out for them.',
          (mi.mood || []).length ? ` Mood: ${mi.mood.join('; ')}.` : ' Mood: no strong grievance.',
          mi.trust ? ` On ${mi.issues[0]} they trust ${mi.trust} more.` : '') : null);
    });
    return h('section', { class: 's-sec', 'aria-label': 'The voters' },
      h('div', { class: 'cw-between' }, h('h2', { class: 'cw-h2' }, `The voters: ${keys.length} blocs`), h('span', { class: 'cw-chip' }, e ? `Turnout as counted in ${e}` : 'No election yet')),
      h('p', { class: 'cw-note', style: 'margin:2px 0 6px' }, h('span', { 'aria-hidden': 'true' }, '◄ Rep · Dem ►  '),
        'The lean is the estimated Democratic share of the bloc’s two-party vote, with its band (group polls were coarse). Size is the bloc’s share of the adults; Turnout the share of the bloc that voted.'),
      h('ul', { class: 's-blocs' }, rows));
  }

  function fractions(R, y) {
    const rd = (R.years[String(y)] || {}).rd || {};
    const kinds = KIND();
    const byG = {};
    const x = (R.years[String(y)] || {}).x73 || {}, x0 = (R.years[String(y - 1)] || {}).x73 || {};   // v1.73 (PrimPlay 40, 46 a)
    for (const [a, [tier, w, c, stance]] of Object.entries(rd.actors || {})) {
      const g = (kinds[a] || {}).kind;
      const k = ['capital', 'labor', 'state'].includes(g) ? g : 'other';
      const row = CW.fractionRow({ name: CW.nm('fractions', a), kind: g, tier, stance, w, c });
      const t = (x.tiers || {})[a];
      if (t) row.appendChild(h('div', { class: 'cw-note', 'data-tier': a, style: 'margin:2px 0 4px' }, t.rule ? h('p', { style: 'margin:0' }, t.rule + (t.close ? ` How close: ${t.close}.` : '')) : null,
        h('p', { style: 'margin:2px 0 0' }, t.reads)));
      (byG[k] = byG[k] || []).push(row);
    }
    const sides = Object.entries(x.fr || {});
    const sidesBox = sides.length ? h('div', { class: 'cw-box', 'data-sides': '', style: 'margin:8px 0' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Where the four sides stand with the President'),
      h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em;font-size:14px' }, sides.map(([f, v]) => {
        const v0 = (x0.fr || {})[f];
        const trend = !v0 ? '' : v0.rung !== v.rung ? ` (a year ago it ${CW.word('rungs', v0.rung)})` : v0.margin !== null && v.margin !== null && v0.margin !== undefined ? (v.margin < v0.margin - .01 ? ', closer than a year ago' : v.margin > v0.margin + .01 ? ', calmer than a year ago' : '') : '';
        return h('li', { 'data-side': f }, h('b', {}, v.side + ': '), `${v.does}. ${up(v.band)}${v.next_does ? `; next, it ${v.next_does}` : ''}${trend}.`);
      }))) : null;
    return h('section', { class: 's-sec', 'aria-label': 'The fractions' },
      h('h2', { class: 'cw-h2' }, 'The fractions'), sidesBox,
      h('p', { class: 'cw-note', style: 'margin:2px 0 6px' }, 'The light bar is weight; the dark bar is what counts after the tier. Blue is labor, ochre capital, ink the state. A fraction with no stance shown has not yet taken a side on this President.'),
      GROUPS.filter(([k]) => byG[k]).map(([k, t]) => [h('p', { class: 'cw-label', style: 'margin:10px 0 0' }, t), h('ul', { class: 'cw-fracs' }, byG[k])]));
  }

  function brokers(R, y) {
    const st = { p: 'D' };
    const slot = h('div', {});
    const draw = () => {
      const r = lastConv(R, y, st.p);
      if (!r) { S.fill(slot, h('p', { class: 'cw-note' }, `No ${CW.party(st.p)} convention yet in this run.`)); return; }
      const cv = r.conv, ctrl = cv.ctrl || {};
      const conv = { party: cv.party, year: cv.year, total: cv.total, needed: cv.needed, reformed: cv.reformed,
        dels: cv.dels.map(([ab, votes, ...controller]) => ({ ab, votes, controller: ctrl[ab] || controller, mv: (cv.mv || []).includes(ab) })) };
      const lz = CW.lens.convention(conv, (R.years[String(cv.year)] || {}).info, S.data.tiles);
      S.fill(slot, CW.tileMap(Object.assign({ tiles: S.data.tiles }, lz, { title: `Who brokered each delegation · ${cv.year} ${CW.party(cv.party)} convention` })));
    };
    const btns = ['D', 'R'].map((p) => h('button', { type: 'button', class: 'cw-btn ghost', 'aria-pressed': String(p === st.p),
      onclick: (e) => { st.p = p; for (const b of btns) b.setAttribute('aria-pressed', String(b === e.currentTarget)); draw(); } }, `The ${CW.party(p)} convention`));
    draw();
    return h('section', { class: 's-sec', 'aria-label': 'The convention brokers' },
      h('h2', { class: 'cw-h2' }, 'The convention brokers, state by state'),
      h('p', { class: 'cw-note', style: 'margin:2px 0 6px' }, 'Who held each state’s delegation at the party’s last convention: the organized interests that broker a nomination.'),
      h('div', { class: 's-push' }, btns), slot);
  }

  function congress(R, y) {
    const cong = (R.years[String(y)] || {}).cong || {};
    const v = S.view(R, cong.vi) || {};
    const ex = v.exact || {};
    const fh = S.oldLine(R, cong.elected, (ex.factions || {}).house || {}), fs = (ex.factions || {}).senate || {};
    const n = Object.values(fh).reduce((a, b) => a + b, 0), m = Object.values(fs).reduce((a, b) => a + b, 0);
    const map = S.chamberMap(R, cong.elected);   // v1.66: the House lens and the Senate lens (each state's two senators)
    return h('section', { class: 's-sec', 'aria-label': 'The factions in Congress' },
      h('h2', { class: 'cw-h2' }, 'The factions in Congress'),
      h('p', { class: 'cw-note', style: 'margin:2px 0 6px' }, `The Congress elected in ${cong.elected}: seats are counted, exact.`),
      CW.factionTally(`House by faction · ${n} seats`, fh, { value: Math.floor(n / 2) + 1, label: `${Math.floor(n / 2) + 1} for a majority` }),
      CW.factionTally(`Senate by faction · ${m} seats`, fs, { value: Math.floor(m / 2) + 1, label: `majority ${Math.floor(m / 2) + 1}` }),
      fh.OldR ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, S.OLD_NOTE) : null,
      map);
  }

  S.screens.coalition = (R, y) => {
    const yr = R.years[String(y)], v = S.view(R, yr.vi), pv = S.view(R, (R.years[String(y - 1)] || {}).vi);
    return h('article', { class: 'cw cw-doc', 'data-screen': 'coalition', 'aria-label': `The coalition, ${y}` },
      S.mast(R, y, 'Coalition'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The coalition room · the end of ${y}`), h('span', { class: 'cw-chip' }, 'Between elections')),
      v ? CW.gaugesFrom(v, pv) : null,
      readStrip(),
      v ? blocs(R, y, v) : null,
      fractions(R, y),
      brokers(R, y),
      congress(R, y));
  };
})();
