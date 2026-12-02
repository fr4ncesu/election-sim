/* Kit piece 2 (Presentation_Plan §3 #3, §5.2): the decision card. It is rule 11's stakes record on paper:
   the options as a ledger, the selected option's pro and con as the advisor note, the stance matrix from
   readout(sim, request) (the twelve fractions' marks, by shape as well as colour), the four sides' rungs, the preview
   line for a preview fork, and, for a standing family's first ask, the standing-order checkbox.
   Voices come from fractions only (Presentation_Plan §5.1): blocs and wings named in a record are not drawn here.

   card: a request as cut by ui/tools/slice.py from a fixture: {kind, fork, title, year, preview, planned, family,
         headline, show, standing, options: [{label, stakes: {gains, loses, pro, con, moves}}],
         actors: {name: {tier, cells: [{mark, reason}]}}, fractions: {CAP: [rung per option], ...},
         ctx: {year, president, term, actors: {name: {tier, weight}}}, no} */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;

  /* the direction words for a stakes record's "moves" (names.json moves, from data.NAMES: [down, up]; only quantities
     the period could see, the others never shown) */
  const sign = (v) => (typeof v === 'number' ? Math.sign(v) : /^\s*[-−–]/.test(String(v)) ? -1 : /^\s*\+/.test(String(v)) ? 1 : 0);
  CW.moves = function moves(m) {
    return Object.entries(m || {}).map(([k, v]) => {
      const s = sign(v), w = (CW.names().moves || {})[k];
      if (!w || !s) return null;
      return w[s > 0 ? 1 : 0];
    }).filter(Boolean);
  };

  /* a rung's effect on the client, where the record names it ("the Nationalists' odds": the rung's gain), as a word:
     what the rung does for the client, not the odds themselves (the engine exposes no per-rung hold odds) */
  CW.clientBand = function clientBand(m) {
    return Object.entries(m || {}).filter(([k]) => /odds|chances/i.test(k)).map(([k, v]) => {
      const g = parseFloat(String(v).replace('−', '-')) || 0;
      const who = k.replace(/[’']s? (odds|chances)$/i, '').replace(/^the /i, 'the ');
      const w = g <= 0 ? 'no help' : g < .15 ? 'a little help' : g < .3 ? 'real help' : 'much help';
      return `${w} to ${who}`;
    });
  };

  /* a readout reason (readout._reason) in the card's words */
  CW.reasonText = function reasonText(reason, mark) {
    const head = { preferred: 'Prefers this', acceptable: 'Can live with it', objects: 'Objects', 'acts against you': 'Acts against you' }[mark] || '';
    let r = String(reason || ''), tail = '';
    const side = r.match(/;\s*its side \((\w+)\) reaches (\w+) against this option/);
    if (side) {
      const fs = (CW.names().fr_sides || {})[side[1]];
      tail = ` ${fs ? fs.label : side[1]} ${CW.word('rungs', side[2])}.`;
      r = r.replace(side[0], '');
    }
    let m;
    if ((m = r.match(/^the record names it among the (winners|losers) \((.*)\)$/))) r = m[1] === 'winners' ? 'it gains if you sign this' : 'it loses if you sign this';   // v1.65 (R6)
    else if ((m = r.match(/^moves (\w+) (toward|against) its interest$/))) r = `it moves ${CW.word('dims', m[1])} ${m[2] === 'toward' ? 'its way' : 'against it'}`;
    else if (/^no stake named/.test(r)) r = 'nothing of its own at stake';
    return `${head}: ${r}.${tail}`.replace(/\.\./g, '.');
  };

  /* v1.65 (Words_Decisions 1): one advisor's note with its voice by role: "For · A Southern governor: Do X: because Y." */
  CW.note = (side, v) => h('p', { class: 'cw-anote' }, h('span', { class: 'cw-label' }, side + ' '),
    v.voice ? h('i', {}, v.voice + ': ') : null, CW.sentence(v.text));

  /* v1.65 (decision 12): a bill on the agenda: what it does, why it is on the list now, who gains and who loses (the
     record's own lists, in plain words), and the whip count's outlook with its band. The advisors are the card's note. */
  CW.billBox = function billBox(b) {
    const list = (xs) => { const a = (xs || []).map((g) => CW.clean(CW.group(g))).filter(Boolean); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
    const gains = list(b.gains), loses = list(b.loses);
    return h('div', { class: 'cw-box cw-bill' },
      b.does ? h('p', { class: 'cw-p', style: 'margin:0' }, h('span', { class: 'cw-label' }, 'What it does '), b.does) : null,
      b.why ? h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, h('span', { class: 'cw-label' }, 'Why it is on the list now '), CW.sentence(b.why)) : null,
      gains || loses ? h('dl', { class: 'cw-sides', style: 'margin:6px 0 0' },
        gains ? [h('dt', {}, 'Who gains'), h('dd', {}, CW.sentence(gains))] : null,
        loses ? [h('dt', {}, 'Who loses'), h('dd', {}, CW.sentence(loses))] : null) : null,
      b.whip ? h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, h('span', { class: 'cw-label' }, 'Whip count '), b.whip) : null);
  };
  const billBox = (b) => CW.billBox(b);

  CW.decisionCard = function decisionCard(card, opt) {
    opt = opt || {};
    const n = card.options.length;
    let sel = opt.selected !== undefined ? opt.selected : (card.planned !== null && card.planned !== undefined ? card.planned : 0);
    const root = h('article', { class: 'cw cw-doc', 'aria-label': 'Decision: ' + card.title });
    const famName = card.family ? CW.nm('families', card.family) : null;
    const kindWord = card.kind === 'ladder' ? 'Theater crisis' : card.kind === 'agenda' ? 'The agenda' : famName ? CW.sentence(famName).replace(/\.$/, '') : 'A decision';

    function draw() {
      root.replaceChildren();
      if (opt.masthead !== false) root.appendChild(CW.masthead({ year: card.year, president: card.ctx.president, term: card.ctx.term, tab: 'Situation' }));
      const o = card.options[sel] || card.options[0];
      const st = o.stakes || {};

      /* ---- the memo: header, title, preview line, the ledger */
      const memo = h('section', { class: 'memo' },
        h('div', { class: 'cw-between', style: 'margin:0 0 6px' },
          h('p', { class: 'cw-label', style: 'margin:0' }, `Decision no. ${card.no || 1} · ${kindWord}`),
          h('span', { class: 'cw-stamp', 'aria-hidden': 'true' }, card.preview ? 'PREVIEW' : 'DECIDE')),
        h('h1', { class: 'cw-h1' }, ((t) => t[0].toUpperCase() + t.slice(1))(CW.title(CW.clean(card.title) || card.title))),
        card.crisis ? h('p', { class: 'cw-data cw-crisis' }, [CW.nm('theaters', card.crisis.theater), U('crisis_kind', card.crisis.kind), U('crisis_form', card.crisis.form),
          card.crisis.oil ? (CW.names().ui || {}).crisis_oil || 'oil' : null].filter(Boolean).join(' · ')) : null,
        card.crisis && card.crisis.brief ? h('p', { class: 'cw-p cw-brief' }, h('span', { class: 'cw-label' }, 'Briefing '), CW.clean(card.crisis.brief)) : null,   // v1.61 (Review_Decisions 1)
        card.headline && card.headline !== card.title && CW.title(card.headline) !== CW.title(card.title) ? h('p', { class: 'cw-data', style: 'margin:0 0 8px' }, CW.title(card.headline)) : null,
        card.kind === 'agenda' && o.bill ? billBox(o.bill) : null,
        card.view && CW.gaugesFrom ? CW.gaugesFrom(card.view, card.prev) : null);
      if (card.preview && card.planned !== null && card.planned !== undefined) {
        const at = card.at_stake ? CW.sentence(card.at_stake) : '';
        memo.appendChild(h('p', { class: 'cw-preview' }, h('b', {}, `The President will ${lower(card.options[card.planned].label)}. `),
          at ? `At stake: ${at[0].toLowerCase() + at.slice(1)} ` : '', h('span', { class: 'cw-note' }, 'Pick another line below to change it.')));
      }
      const fs = h('fieldset', { class: 'cw-ledger' }, h('legend', { class: 'cw-label' }, 'The options'));
      card.options.forEach((op, i) => {
        const mv = CW.moves((op.stakes || {}).moves).concat(CW.clientBand((op.stakes || {}).moves));
        const lad = card.kind === 'ladder' && (CW.names().ladder || {}).always_asked_from;
        const always = lad && i >= lad;
        const lab = h('label', { class: 'cw-opt' + (i === sel ? ' sel' : '') },
          h('input', { type: 'radio', name: 'opt-' + (card.src || card.title), checked: i === sel, onchange: () => { sel = i; draw(); if (opt.onSelect) opt.onSelect(i); } }),
          h('span', { class: 'no' }, String(i + (card.kind === 'ladder' ? 0 : 1))),
          h('span', { class: 'lab' }, h('b', {}, op.label, always ? h('span', { class: 'cw-tag' }, 'Asked every time') : null), mv.length ? h('small', {}, mv.join(' · ')) : null));
        fs.appendChild(lab);
      });
      memo.appendChild(fs);

      /* ---- the side: advisor note, stance matrix, the selected option's lines, the sides' rungs */
      const side = h('aside', { class: 'side' });
      /* the advisor speaks in one voice: a record's line keeps its substance, not its speaker (the card's voices are
         fractions only, so a wing or a bloc quoted in a record is not named here) */
      const pro = CW.voice(st.pro), con = CW.voice(st.con);
      if (pro.text || con.text) {
        side.appendChild(h('div', { class: 'cw-box cw-advisor' },
          h('span', { class: 'cw-btnm', 'aria-hidden': 'true' }, 'AD'),
          h('div', {}, h('p', { class: 'cw-label', style: 'margin:0;font-style:normal' }, `Advisors’ notes · ${o.label}`),
            pro.text ? CW.note('For', pro) : null, con.text ? CW.note('Against', con) : null)));
      }
      const acts = Object.entries(card.actors || {});
      const live = acts.filter(([, a]) => a.tier && a.tier !== 'Excluded');
      const shut = acts.filter(([, a]) => !a.tier || a.tier === 'Excluded').map(([k]) => CW.nm('fractions', k));
      if (live.length) {
        const cols = `minmax(0,1fr) repeat(${n}, 24px)`;
        const grid = h('div', { class: 'cw-matrix', style: { gridTemplateColumns: cols }, role: 'table', 'aria-label': 'Where each fraction stands, by option' },
          h('span', { class: 'hd first cw-label', role: 'columnheader' }, 'Option'),
          card.options.map((op, i) => h('span', { class: 'hd' + (i === sel ? ' on' : ''), role: 'columnheader', title: op.label }, String(i + (card.kind === 'ladder' ? 0 : 1)))));
        for (const [name, a] of live) {
          grid.appendChild(h('div', { class: 'nm', role: 'rowheader' }, h('p', {}, CW.nm('fractions', name)),
            CW.band(CW.strength((card.ctx.actors || {})[name]), 5, true), h('span', { class: 'cw-note', style: 'font-size:11px' }, CW.nm('tiers', a.tier))));
          a.cells.forEach((c, i) => grid.appendChild(h('span', { class: 'c' + (i === sel ? ' on' : ''), role: 'cell' }, CW.mark(c.mark))));
        }
        side.appendChild(h('div', { class: 'cw-box' },
          h('p', { class: 'cw-label', style: 'margin:0' }, 'Where each fraction stands'),
          h('p', { class: 'cw-note', style: 'margin:4px 0 8px' }, 'Marks show how each option sits with its interests. The bar is its strength: a weak fraction rarely acts, however far you stray.'),
          grid, CW.legend(),
          shut.length ? h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, 'Shut out for now: ' + shut.join(', ') + '.') : null,
          h('div', { class: 'cw-ifsign cw-dbl' }, h('p', { class: 'cw-label', style: 'margin:0' }, `If you sign: ${o.label}`),
            live.map(([name, a]) => { const c = a.cells[sel]; return h('div', { class: 'ln' }, CW.mark(c.mark, 14), h('p', {}, h('b', {}, CW.nm('fractions', name) + '. '), CW.reasonText(c.reason, c.mark))); })),
          Object.keys(card.fractions || {}).length ? h('div', { class: 'cw-ifsign cw-dbl' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The four sides, if you sign it'),
            h('dl', { class: 'cw-sides' }, Object.entries(card.fractions).map(([f, rungs]) => {
              const fsd = (CW.names().fr_sides || {})[f];
              return [h('dt', {}, fsd ? fsd.label : f), h('dd', {}, CW.sentence(CW.word('rungs', rungs[sel])))];
            }))) : null));
      }

      const foot = h('div', { class: 'cw-foot cw-dbl' });
      if (card.family && card.standing === 'first') foot.appendChild(h('label', {}, h('input', { type: 'checkbox' }), `Make this my standing ${famName || 'order'}, and ask me again only if conditions change past a set point`));
      else foot.appendChild(h('span'));
      const stamp = h('span', { class: 'cw-stamp', style: 'visibility:hidden' }, 'SIGNED');
      foot.appendChild(h('span', { class: 'cw-row', style: 'align-items:center' }, stamp,
        h('button', { type: 'button', class: 'cw-btn', onclick: () => { stamp.style.visibility = 'visible'; stamp.classList.remove('thump'); void stamp.offsetWidth; stamp.classList.add('thump'); if (opt.onSign) opt.onSign(sel); } },
          `Sign the order: ${o.label}`)));
      memo.appendChild(foot);
      if (CW.cardHook) { try { CW.cardHook(card, sel, memo, side); } catch (e) { console.error(e); } }   // v1.73 (PrimPlay 29 d, 37, 39 a, 40 c): the game page's lines
      root.appendChild(h('div', { class: 'cw-card' }, memo, side));
    }
    const lower = (s) => s ? s[0].toLowerCase() + s.slice(1) : s;
    const U = (g, k) => (((CW.names().ui || {})[g] || {})[k]) || k;
    draw();
    return root;
  };
})();
