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
          /* v1.72 (PrimPlay 23): every event of the field, newest first; three shown and "Show all N" for the rest, so the
             chip's count and the list agree (it kept the three oldest of the top impact before) */
          /* the plain-vocabulary filter as before (a line naming a wing or a hidden word is not shown); the chip counts
             the lines shown, so it and "Show all" agree */
          const xs = byC[c].slice().sort((a, b) => b[0] - a[0] || b[3] - a[3]).map((e) => [e[0], S.plainVoc(e[4])]).filter(([, x]) => x);
          const li = ([yy, x]) => h('li', {}, h('span', { class: 'cw-data' }, yy + ' '), CW.sentence(x));
          if (!xs.length) return null;
          return h('div', { class: 'cw-box', 'data-field': c, 'data-count': String(xs.length) }, h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, cats[c] || c), h('span', { class: 'cw-chip' }, String(xs.length))),
            h('ul', { class: 's-camp' }, xs.slice(0, 3).map(li)),
            xs.length > 3 ? h('details', {}, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, `Show all ${xs.length}`),
              h('ul', { class: 's-camp', 'data-all': '1' }, xs.slice(3).map(li))) : null);
        })) : h('p', { class: 'cw-note' }, 'A quiet term: nothing in the record.')),
      yourDecisions(R, from, to),
      congressTerm(R, from, to), (R.cbills || []).length ? cbillsTerm(R, from, to) : null,
      h('p', { class: 's-push' }, h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go({ y: to, s: 'memory', i: null }) }, 'See the term on the Memory ribbon')));
  };

  /* v1.72 (PrimPlay 23): the player's answers this term, year by year, with the outcome where the record has one */
  const ASKED = ['fork', 'ladder', 'roll', 'agenda', 'nuke', 'stance', 'reform', 'pregame'];
  const ANS = (r) => {
    if (!ASKED.includes(r.kind)) return null;
    let t = null;
    if (typeof r.answer === 'number' && r.options && r.options[r.answer]) t = r.options[r.answer].label;
    else if (typeof r.answer === 'boolean' && r.options && r.options.length > 1) t = r.options[r.answer ? 0 : 1].label;
    if (t && r.kind === 'stance') t = t.split(': now, ')[0].split('. Over the term:')[0];   /* the line's name, not its meaning */
    return t === null ? null : (CW.spell ? CW.spell(t) : t);
  };
  function yourDecisions(R, from, to) {
    const rows = R.requests.filter((r) => r.year >= from && r.year <= to && ANS(r) !== null);
    const bills = (R.ev || []).filter((e) => e[0] >= from && e[0] <= to && (e[1] === 'bill_passed' || e[1] === 'bill_failed'));
    const outcome = (r) => {
      if (r.kind !== 'agenda') return null;
      const b = bills.filter((e) => e[0] === r.year);
      return b.length ? b.map((e) => S.plainVoc(e[4]) || '').filter((x) => x).join(' ') || null : null;
    };
    return h('section', { class: 's-sec', 'aria-label': 'Your decisions this term', 'data-section': 'decisions' },
      h('h2', { class: 'cw-h2' }, 'Your decisions this term'),
      rows.length ? h('ul', { class: 's-camp' }, rows.map((r) => {
        const o = outcome(r);
        return h('li', { 'data-req': String(r.i) }, h('span', { class: 'cw-data' }, r.year + ' '), `${CW.clean(r.title) || r.title}: ${CW.clean(ANS(r)) || ANS(r)}`, o ? ` → ${o}` : '');
      })) : h('p', { class: 'cw-note' }, 'No question came to you this term.'));
  }
  /* v1.72 (PrimPlay 23): every bill that went to Congress this term, passed or failed and where it died */
  function congressTerm(R, from, to) {
    const bills = (R.ev || []).filter((e) => e[0] >= from && e[0] <= to && (e[1] === 'bill_passed' || e[1] === 'bill_failed'));
    return h('section', { class: 's-sec', 'aria-label': 'Congress this term', 'data-section': 'bills' },
      h('h2', { class: 'cw-h2' }, 'Congress this term'),
      bills.length ? h('ul', { class: 's-camp' }, bills.map((e) => h('li', { 'data-bill': e[1] }, h('span', { class: 'cw-data' }, e[0] + ' '), h('span', { class: 'cw-chip', style: 'margin-right:6px' }, e[1] === 'bill_passed' ? 'passed' : 'failed'),
          /* v1.74 (PrimPlay 55 dd): a bill Congress took up without the President carries no backing of his */
          (R.ev || []).some((x) => x[0] === e[0] && x[1] === 'congress_takes_up_without' && String(x[4]).includes(String(e[4]).split(' (')[0].replace(/^The /, '').split(' passed')[0].split(' failed')[0])) ? h('span', { class: 'cw-chip', style: 'margin-right:6px' }, 'Congress’s own: no push from the President') : null,
          CW.sentence(S.plainVoc(e[4]) || 'A bill went to Congress'))))
        : h('p', { class: 'cw-note' }, 'No bill went to Congress this term.'),
      null);
  }
  /* v1.73 (PrimPlay 24 (2)): a congress_bill record's key in plain words (the game page's veto papers use it too) */
  const CB_NAMES = { mccarran: 'The internal security bill (registering Communist organizations)', warpowers: 'The War Powers bill',
    hrcut: 'The human-rights aid cutoff', boland: 'The ban on aid to the rebels', voting_act: 'A stronger Voting Rights Act, passed by Congress',
    restore_civ: 'The bill restoring the civil-rights law', restore_vra: 'The bill restoring the voting-rights law', restore_lab: 'The bill restoring the labor law',
    restore_soc: 'The bill restoring the social wage', restore_fair: 'The bill restoring the fair-housing law', restore_env: 'The bill restoring the environmental law' };
  S.billName = (k) => CB_NAMES[k] || (String(k || '').startsWith('restore_') ? 'A bill restoring a weakened law' : 'A bill Congress passed on its own');
  /* v1.73 (PrimPlay 24 (2), 23): Congress's own bills against the President, beside the term's bills */
  function cbillsTerm(R, from, to) {
    return h('section', { class: 's-sec', 'data-section': 'cbills-sec' },
      /* v1.73 (PrimPlay 24 (2), 23): Congress's own bills against the President (inst.congress_bill's display record) */
      (R.cbills || []).filter((b) => b.year >= from && b.year <= to).length ? [h('p', { class: 'cw-label', style: 'margin:10px 0 2px' }, 'Congress’s bills against the President'),
        h('ul', { class: 's-camp', 'data-section': 'cbills' }, (R.cbills || []).filter((b) => b.year >= from && b.year <= to).map((b) => h('li', { 'data-cbill': b.outcome },
          h('span', { class: 'cw-data' }, b.year + ' '), h('span', { class: 'cw-chip', style: 'margin-right:6px' }, { signed: 'signed', vetoed: 'veto held', overridden: 'veto overridden', failed: 'failed' }[b.outcome] || b.outcome),
          S.billName(b.key) + '.')))] : null);
  }
})();
