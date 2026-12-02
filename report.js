/* s.4 and s.5 (P-4b, v1.60): the campaign weeks and the term report (Presentation_Plan §5.10).
   s.4 Campaign weeks, Labor Day to the eve: the Labor Day memo for the followed party with C-2's levers (Campaign_Spec
       §4.1: the campaign's line, the two issues to press, and debates where the period's equal-time rule allowed them),
       play-free on a recorded run (the memo shows what batch play did: it held the line, and the engine picked the two
       issues); the published weekly polls with their band; the third tickets.
   s.5 The term report, at the end of each term: what the term did, by the typed events' categories; the order's name
       and word; the gauges' change across the term, with the published figures at its start and end; and political
       time, the historian's label for the presidency (a retrospective label: it is marked so). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const U = (g, k) => ((CW.names().ui || {})[g] || {})[k] || k;
  const LINE = [['middle', 'Run to the middle', 'The nominee moves toward the mainstream on his two most-criticized positions; his wing’s own voters turn out a little less, and a third ticket on his flank gains.'],
    ['hold', 'Hold the line', '“A choice, not an echo”: no move; his wing’s own voters turn out a little more.']];
  const debates = (y) => (y === 1960 ? 'The equal-time rule is waived for this campaign (1960).' : y >= 1976 ? 'Since the equal-time rule was reinterpreted (1975), debates are possible.' : null);

  S.screens.campaign = (R, y) => {
    const n = R.nights[String(y)];
    const root = h('article', { class: 'cw cw-doc', 'data-screen': 'campaign', 'aria-label': `The campaign of ${y}` });
    if (!n) return S.fill(root, S.mast(R, y, 'Situation'), h('p', { class: 'cw-p' }, 'No presidential campaign this year.'));
    const st = { p: 'D' };
    const poll = n.poll, wk = poll && poll.weekly ? poll.weekly : [];
    const front = wk.length ? (wk[0] >= 50 ? 'D' : 'R') : null;

    function memo() {
      const p = st.p, t = n.tickets[p] || {}, name = t.name || S.surname(n.result[p]);
      const pressed = (n.issues || {})[p] || [];
      const issues = Object.keys(CW.names().issues || {});
      const dz = debates(y);
      return h('section', { class: 'cw-box s-memo', 'aria-label': `Labor Day memo, the ${CW.party(p)} campaign` },
        h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Labor Day memo · the ${CW.party(p)} campaign`),
          h('span', { class: 'cw-stamp', 'aria-hidden': 'true' }, 'DECIDE')),
        h('h2', { class: 'cw-h2', style: 'margin:4px 0 2px' }, `${name}${t.vp ? ' and ' + t.vp : ''}`),
        h('fieldset', { class: 'cw-ledger' }, h('legend', { class: 'cw-label' }, 'The campaign’s line'),
          LINE.map(([k, l, m], i) => h('label', { class: 'cw-opt' + (k === 'hold' ? ' sel' : '') },
            h('input', { type: 'radio', name: `l1-${y}-${p}`, checked: k === 'hold',
              onchange: (e) => e.target.closest('fieldset').querySelectorAll('.cw-opt').forEach((x) => x.classList.toggle('sel', x.contains(e.target))) }),
            h('span', { class: 'no' }, String(i + 1)),
            h('span', { class: 'lab' }, h('b', {}, l), h('small', {}, m))))),
        h('fieldset', { class: 'cw-ledger' }, h('legend', { class: 'cw-label' }, 'The two issues to press'),
          h('div', { class: 's-issues' }, issues.map((k) => h('label', { class: 's-issue' }, h('input', { type: 'checkbox', checked: pressed.includes(k) }), ' ', CW.sentence(CW.nm('issues', k)).replace(/\.$/, ''))))),
        h('div', { class: 'cw-box', style: 'margin-top:8px' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Debates'),
          dz ? [h('p', { class: 'cw-note', style: 'margin:4px 0' }, dz),
            h('div', { class: 's-push' }, ['Accept', 'Refuse'].map((x) => h('label', { class: 's-issue' }, h('input', { type: 'radio', name: `deb-${y}-${p}`, checked: (x === 'Refuse') === (front === p) }), ' ', x))),
            h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `The period’s habit: the front-runner refuses, the trailing side accepts${front ? ` (the ${CW.party(front)} ticket led the first published poll)` : ''}.`), S.rec(h('p', { class: 'cw-note s-rec', style: 'margin:4px 0 0' }, 'Not yet counted in the engine: shown so the gate can be reviewed.'))]
            : h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'No debates: the equal-time rule stands, and no network will stage one between the two nominees alone.')),
        h('p', { class: 's-push' }, h('button', { type: 'button', class: 'cw-btn', disabled: true }, 'Sign the memo')),
        S.review ? h('p', { class: 'cw-note s-rec', style: 'margin:6px 0 0' }, h('span', { class: 'cw-label' }, 'In this recorded run '),
          `the memo plays nothing: the campaign ran as batch play does. It held the line, and pressed ${pressed.length ? pressed.map((k) => CW.nm('issues', k)).join(' and ') : 'the issues the engine picked'}.`)
          : h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, `Your campaign held the line${pressed.length ? ' and pressed ' + pressed.map((k) => CW.nm('issues', k)).join(' and ') : ''}.`));   // v1.65 (R21)
    }

    function draw() {
      const btns = ['D', 'R'].map((p) => h('button', { type: 'button', class: 'cw-btn ghost', 'aria-pressed': String(p === st.p), onclick: () => { st.p = p; draw(); } }, `Follow the ${CW.party(p)} campaign`));
      const thirds = (n.result.thirds || []);
      S.fill(root, S.mast(R, y, 'Situation'),
        h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Campaign weeks · ${y}`), h('span', { class: 'cw-chip' }, 'Labor Day to the eve')),
        h('h1', { class: 'cw-h1' }, 'The campaign, week by week'),
        h('div', { class: 's-push' }, btns),
        memo(),
        wk.length ? h('section', { class: 's-sec', 'aria-label': 'The published polls' },
          h('h2', { class: 'cw-h2' }, 'The published polls'),
          CW.sparkline({ label: 'Democratic share of the two-party vote, ± band', years: wk.map((_, k) => k + 1), values: wk.map((x) => ({ value: x, band: poll.band })), unit: '%', dp: 0 }),
          h('ol', { class: 's-weeks' }, wk.map((x, k) => h('li', {}, h('span', { class: 'cw-label' }, `Week ${k + 1}`), ' ', CW.est({ value: x, band: poll.band }, '', 0)))),
          h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'A poll is an estimate: its band covers sampling and the year’s house bias.')) : null,
        h('section', { class: 's-sec', 'aria-label': 'The third tickets' },
          h('h2', { class: 'cw-h2' }, 'Third tickets'),
          thirds.length || n.campaign.length ? h('ul', { class: 's-camp' },
            thirds.map((k) => h('li', {}, `The ${CW.party(k)} ticket is on the ballot.`)),
            n.campaign.map((e) => h('li', {}, CW.sentence(CW.clean(e.text) || ''))))
            : h('p', { class: 'cw-note' }, 'No third ticket this year.')),
        h('p', { class: 's-push' }, h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go({ s: 'night', i: null }) }, `To election night, ${y}`)));
    }
    draw();
    return root;
  };

  /* ------------------------------------------------------------------------------------------- the term report */
  const FIG = [['unemployment', 'Unemployment', '%'], ['inflation', 'Inflation', '%'], ['growth', 'Growth', '%'], ['union_density', 'Union density', '%'],
    ['defense_share', 'Defense, share of output', '%'], ['debt', 'Federal debt, share of output', '%']];

  S.screens.term = (R, y) => {
    const t = (R.terms || []).find((x) => x[6] === y) || S.termOf(R, y);
    const root = h('article', { class: 'cw cw-doc', 'data-screen': 'term', 'aria-label': `Term report, ${y}` });
    if (!t) return S.fill(root, S.mast(R, y, 'Situation'), h('p', { class: 'cw-p' }, 'No term ends this year.'));
    const [, name, party, , no, from, to] = t;
    const v1 = S.view(R, (R.years[String(to)] || {}).vi);
    const v0 = S.view(R, (R.years[String(from - 1)] || {}).vi) || S.view(R, (R.years[String(from)] || {}).vi);
    const rd = (R.years[String(from)] || {}).rd || {}, rdE = (R.years[String(to)] || {}).rd || {};
    const cats = S.data.categories || {};
    const evs = (R.ev || []).filter((e) => e[0] >= from && e[0] <= to && e[2] && e[2] !== 'desk');
    const byC = {};
    for (const e of evs) (byC[e[2]] = byC[e[2]] || []).push(e);
    const order = Object.keys(byC).sort((a, b) => byC[b].length - byC[a].length || a.localeCompare(b));
    const o = rdE.order || {};
    const yEnd = Math.max(...Object.keys(R.years).map(Number)), done = y === yEnd;   // v1.61 (P-4b item 2): revealed at the run's end, as on Memory
    const pt = done ? S.ptFor(R, name, from, to) : null;
    return S.fill(root, S.mast(R, to, 'Situation'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Term report · ${from}–${to}`), h('span', { class: 'cw-chip' }, `${CW.ordinal(no)} term`)),
      h('h1', { class: 'cw-h1' }, `What the ${S.surname(name)} (${party}) term did`),
      h('div', { class: 's-four' },
        h('div', { class: 'cw-box' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The order'),
          h('p', { style: 'margin:4px 0 0' }, h('b', {}, o.name ? `${CW.nm('orders', o.name)} order` : '–'), v1 ? h('span', { class: 'cw-est-word' }, ' · ' + v1.words.order) : null)),
        h('div', { class: 'cw-box' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Political time · the historian’s label'),
          done ? h('p', { style: 'margin:4px 0 0' }, S.ptView(pt, from, to)) : null,
          h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, done ? 'A label given afterwards, kept for the chronicle.' : 'A label historians give afterwards: revealed when the run ends, as on Memory.'))),
      v1 ? [h('p', { class: 'cw-label', style: 'margin:14px 0 0' }, `The gauges, ${from - 1 >= Math.min(...Object.keys(R.years).map(Number)) ? 'from the start of the term' : 'first reading'} to its end`), CW.gaugesFrom(v1, v0)] : null,
      v1 && v0 ? h('table', { class: 's-whip', style: 'margin-top:10px' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Published figure'), h('th', { class: 'n' }, String(from - 1 in R.years ? from - 1 : from)), h('th', { class: 'n' }, String(to)))),
        h('tbody', {}, FIG.map(([k, l, u]) => h('tr', {}, h('td', {}, l), h('td', { class: 'n' }, v0.exact[k] + u), h('td', { class: 'n' }, v1.exact[k] + u))))) : null,
      h('section', { class: 's-sec', 'aria-label': 'What the term did' },
        h('h2', { class: 'cw-h2' }, 'The record, by field'),
        order.length ? h('div', { class: 's-cats' }, order.map((c) => {
          const xs = byC[c].slice().sort((a, b) => b[3] - a[3] || a[0] - b[0]).map((e) => [e[0], S.plainVoc(e[4])]).filter(([, x]) => x).slice(0, 3);
          return h('div', { class: 'cw-box' }, h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, cats[c] || c), h('span', { class: 'cw-chip' }, String(byC[c].length))),
            h('ul', { class: 's-camp' }, xs.map(([yy, x]) => h('li', {}, h('span', { class: 'cw-data' }, yy + ' '), CW.sentence(x)))));
        })) : h('p', { class: 'cw-note' }, 'A quiet term: nothing in the record.')),
      h('p', { class: 's-push' }, h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go({ y: to, s: 'memory', i: null }) }, 'See the term on the Memory ribbon')));
  };
})();
