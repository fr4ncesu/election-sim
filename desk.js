/* s.2 and s.3 (P-4a, v1.55): the decision screen and the re-ask screen, with the two small papers that go with
   nominations (the running mate, the names).
   s.2 The decision card full-size (kit/decision.js): the situation gauges at the moment of the request, the crisis line,
       the options as a ledger, the advisor note, the stance matrix, "If you sign", the four sides' rungs, the crisis
       ladder's rows (asked every time; the help a rung gives the client in words) and, on a family's first ask, the
       standing-order checkbox. A preview fork is the same card with the PREVIEW stamp and the planned line.
   s.3 The re-ask card (kit/stance.js) with the engine's "what changed" strip, "Ask me each time" and "Drop the standing
       order"; under it, folded, the fork the desk is holding.
   The run's own answer is told under each paper as the recorded answer: these are recorded runs, not play. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;

  const recorded = (r) => {
    let a = null;
    if (typeof r.answer === 'number' && r.options && r.options[r.answer]) a = r.options[r.answer].label;
    else if (typeof r.answer === 'boolean' && r.options) a = r.options[r.answer ? 0 : 1].label;
    if (!a) return null;
    return S.rec(h('p', { class: 'cw-note s-rec', style: 'margin:12px 0 0' }, h('span', { class: 'cw-label' }, 'In this recorded run '),   // v1.65 (decision 7): the screens page only
      `${r.preview ? 'the President’s planned line stood' : 'the desk answered'}: ${a}.`));
  };

  S.screens.decision = (R, y, r) => {
    const doc = CW.decisionCard(S.card(R, r), S.isLive(r) ? { onSign: (sel) => S.live.sign(sel) } : undefined);   // v1.70: live play
    doc.dataset.screen = 'decision';
    const rec = recorded(r);
    if (rec) doc.appendChild(rec);
    if (r.kind === 'agenda' && r.agenda) doc.appendChild(h('p', { style: 'margin:10px 0 0' }, h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go({ s: 'congress', i: null }) },
      'See the whip count on the Congress screen')));
    return doc;
  };

  S.screens.reask = (R, y, r) => {
    const c = S.ctxOf(R, y, r);
    const card = CW.reaskCard(Object.assign({}, r.reask, { year: r.year }), { president: c.president, term: c.term });
    card.dataset.screen = 'reask';
    const held = CW.decisionCard(S.card(R, r), { masthead: false });
    const rec = recorded(r);
    if (rec) held.appendChild(rec);
    return h('div', { class: 's-main', 'data-screen': 'reask' }, card,
      h('details', { class: 'cw cw-doc' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:12px 0' },
        'The decision the desk is holding'), h('div', { style: 'margin-top:10px' }, held)));
  };

  /* the running mate: the shortlist with each figure's balance, the dossier of the one picked */
  S.screens.vp = (R, y, r) => {
    /* v1.68 (N.2; Primaries_Spec F.1): the whole bench, the shortlist first and the rest folded below it */
    const v = r.vp, short = v.shortlist, list = short.concat(v.bench || []);
    let sel = Math.max(0, list.findIndex((f) => f.fid === r.answer));
    const opt = (x, i) => h('label', { class: 'cw-opt' + (i === sel ? ' sel' : '') },
      h('input', { type: 'radio', name: 'vp-' + r.i, checked: i === sel, onchange: () => { sel = i; draw(); } }),
      h('span', { class: 'no' }, String(i + 1)),
      h('span', { class: 'lab' }, h('b', {}, x.name), h('small', {}, [CW.sentence(x.archetype || '').replace(/\.$/, ''), CW.nm('states', x.home)].filter(Boolean).join(' · ')),
        x.balance.length ? h('small', {}, x.balance.join(' · ')) : null, CW.vpStrip ? CW.vpStrip(r, x) : null));   // v1.73 (PrimPlay 29 a): the game page's reactions strip
    const root = h('article', { class: 'cw cw-doc', 'data-screen': 'vp', 'aria-label': r.title });
    const draw = () => {
      const f = list[sel] || list[0];
      S.fill(root, S.mast(R, y, 'Situation', r),
        h('div', { class: 'cw-between', style: 'margin:0 0 6px' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Running mate · the ${CW.party(v.party)} ticket`),
          h('span', { class: 'cw-stamp', 'aria-hidden': 'true' }, 'DECIDE')),
        h('h1', { class: 'cw-h1' }, r.title),
        h('div', { class: 's-card' },
          h('section', { class: 'memo' }, h('fieldset', { class: 'cw-ledger' }, h('legend', { class: 'cw-label' }, 'The shortlist'),
            short.map((x, i) => opt(x, i))),
            list.length > short.length ? h('details', { open: sel >= short.length }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:10px 0' },
              `The rest of the bench (${list.length - short.length})`),
              h('fieldset', { class: 'cw-ledger' }, h('legend', { class: 'cw-label' }, 'Also eligible'),
                list.slice(short.length).map((x, j) => opt(x, short.length + j)))) : null),
          h('aside', { class: 'side' }, dossier(f, { role: 'Running mate', no: 20 + sel })),
          h('div', { class: 'cw-foot cw-dbl', style: 'flex-basis:100%' },
            h('span', { class: 'cw-note', style: 'max-width:46ch' }, 'Vetting comes next: it may find something the public record does not show, and then the choice is yours again.'),
            h('button', { type: 'button', class: 'cw-btn', onclick: S.isLive(r) ? () => S.live.answer(f.fid) : null }, `Choose ${f.name}`))),   // v1.70: live play
        r.answer !== null && r.answer !== undefined ? S.rec(h('p', { class: 'cw-note s-rec', style: 'margin:12px 0 0' }, h('span', { class: 'cw-label' }, 'In this recorded run '),
          `the nominee chose ${(list.find((x) => x.fid === r.answer) || {}).name || 'a figure off the shortlist'}.`)) : null);
    };
    draw();
    return root;
  };

  /* a figure's dossier (the convention's and the running mate's): the public record */
  const dossier = S.dossier = (f, o) => {
    o = o || {};
    const rows = [['Office', f.office], ['Home state', f.home ? CW.nm('states', f.home) : null], ['Age', f.age ? String(f.age) : null]].concat(o.rows || []);
    return h('div', { class: 'cw-box', 'aria-label': 'Dossier: ' + f.name },
      h('div', { class: 'cw-between', style: 'margin:0 0 6px' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Dossier no. ${o.no || 14} · ${o.role || 'Candidate'}`),
        o.unvetted ? h('span', { class: 'cw-stamp' }, 'UNVETTED') : null),
      h('div', { class: 's-dos' }, h('span', { class: 'cw-btnm big ' + CW.partyLetter(f.party), 'aria-hidden': 'true' }, CW.initials(f.name)),
        h('div', { style: 'flex:1 1 auto' }, h('h2', { class: 'cw-h2' }, `${f.name} (${f.party})`),
          f.archetype ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, CW.sentence(f.archetype)) : null,
          h('dl', {}, rows.filter(([, v]) => v).map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])))),
      o.foot || null);
  };

  /* the names: random by default (Presentation decision 4); with "name the nominees" the desk asks for each */
  S.screens.names = (R, y) => {
    const reqs = R.requests.filter((r) => r.year === y && r.kind === 'name');
    return h('article', { class: 'cw cw-doc', 'data-screen': 'names', 'aria-label': `Names, ${y}` },
      S.mast(R, y, 'Situation'),
      h('p', { class: 'cw-label', style: 'margin:0' }, `Names · ${y}`),
      h('h1', { class: 'cw-h1' }, 'The nominees’ names'),
      h('p', { class: 'cw-note' }, 'Every candidate is fictional. Names are drawn at random by default; with the setting “name the nominees” the desk asks you for each one, and offers the drawn name.'),
      h('ol', { class: 's-elig' }, reqs.map((r) => h('li', { 'data-req': r.i },
        h('label', { style: 'display:grid;gap:4px' }, h('span', {}, CW.clean(r.title) || r.title),
          h('input', { type: 'text', value: r.default || '', style: 'min-height:44px;font:inherit;border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:4px 8px;max-width:100%' }))))));
  };
})();
