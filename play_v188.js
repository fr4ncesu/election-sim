/* v1.88 (the board build; claude/v188_Build_Brief.md steps 3-5; Wider_Agenda_Decisions W2, W3, W5; Care_Family_Decisions CF5;
   Transport_Cities_Decisions §1). Display only: every line reads what the bridge sends (ui/bridge/board.py through play.py's
   x73.bd88, the agenda card's extra.bd88 and the paper's x76.bd88) and the words of the master list (field88 in play_data.js);
   nothing here reaches the engine. Loaded last, before play.js.
     1 W2  the Washington board: its own screen, opened from the desk, the rail and the Congress screen: the President's list
           with each bill's status and odds in words, the proposals in the air folded by family (each with its sponsor and
           the reason it can't pass now), Congress's own bills, the proposals pushed. A reading: no asks.
     2 W3  the agenda card from the whole field: every eligible bill (the President's own preselected, as the staff's
           suggestion), each with its bill box; the proposals in the air under a fold, with their odds and their cost
     3 W5  a pushed proposal's result: blocked, not broken (Statecraft_Spec1 S11)
     4 TC6 the paper beats: the freeway revolt; the suburbs' politics (Transport_Cities_Spec §7) */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones;
  if (!S || !S.screens) return;
  const PLAY = () => window.CWPlay || {};
  const F = () => ((window.CW_SCREENS || {}).field88) || { families: {}, bills: {}, rows: {} };
  const st = document.createElement('style');
  st.textContent = ['.p-bd88 h2{margin:14px 0 4px}.p-bd88 ul{list-style:none;margin:0;padding:0}',
    '.p-bd88 .bill{border-top:1px solid #bbb;padding:6px 0;margin:0}.p-bd88 .bill:first-child{border-top:0}',
    '.p-bd88 .odds{font-weight:700}.p-bd88 .stop{color:#444}',
    '.p-bd88 details{margin:6px 0}.p-bd88 summary{cursor:pointer}',
    '.p-c88 summary{cursor:pointer;margin:6px 0}.p-c88 .cw-opt small[data-odds88]{font-style:italic}',
    '.p-mine88{margin-left:6px}'].join('\n');
  document.head.appendChild(st);
  const sentence = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
  const lower = (t) => (t ? t[0].toLowerCase() + t.slice(1) : t);
  const fam = (k) => (F().families || {})[k] || 'Other bills';
  const boardAt = (R, y) => {   // the board at the end of the latest year up to y
    const ys = Object.keys((R && R.years) || {}).map(Number).filter((x) => x <= y).sort((a, b) => a - b);
    for (let i = ys.length - 1; i >= 0; i--) { const b = ((R.years[String(ys[i])] || {}).x73 || {}).bd88; if (b) return b; }
    return null;
  };
  const marked = () => PLAY().push88 || null;   // the proposal the player marked on the board (page only; the card shows it)
  const who = (g, l) => h('p', { class: 'cw-note', style: 'margin:2px 0 0', 'data-who': '' },
    (g || []).length ? `▲ for it: ${g.join(', ')}` : '', (g || []).length && (l || []).length ? '  ' : '', (l || []).length ? `▼ against it: ${l.join(', ')}` : '');

  /* ---------------------------------------------------------------------------------------------- 1 the board */
  const nav = (y) => h('nav', { class: 'p-sub86', 'aria-label': 'Washington' },
    h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go({ run: 'live', y, s: 'congress', i: null }) }, 'Congress'),
    h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go({ run: 'live', y, s: 'desk', i: null }) }, 'Back to the desk'));
  function billEl(b) {
    return h('li', { class: 'bill', 'data-bill88': b.key, 'data-status': b.st },
      h('p', { class: 'cw-p', style: 'margin:0' }, h('b', {}, b.name), ` · ${b.status}`),
      b.odds ? h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, 'The whips: ', h('span', { class: 'odds', 'data-odds88': b.code || '' }, b.odds),
        b.picked ? ' (with the President’s push)' : ' (if he pushes it)', b.odds0 ? `; without his push, ${b.odds0}` : '') : null,
      b.does ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `What it would do: ${b.does}`) : null,
      b.why ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `On his list because: ${lower(S.whyText ? S.whyText(b.why) : b.why)}`) : null,
      who(b.gains, b.loses));
  }
  function rowEl(x, y, live) {
    const r = (F().rows || {})[x.key] || {};
    const mine = marked() === x.key;
    return h('li', { class: 'bill', 'data-row88': x.key, 'data-odds88': x.code || '' },
      h('p', { class: 'cw-p', style: 'margin:0' }, h('b', {}, r.name || x.key), r.sponsor ? ` · put forward by ${r.sponsor}` : ''),
      r.why ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `In the air because: ${lower(r.why)}`) : null,
      r.does ? h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, r.does) : null,
      h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, 'If the President pushed it: ', h('span', { class: 'odds' }, x.odds),
        x.stop ? h('span', { class: 'stop' }, `. Why it can't pass now: ${x.stop}.`) : '.'),
      who(r.gains, r.loses),
      r.pro ? CW.note('For', CW.voice(r.pro)) : null, r.con ? CW.note('Against', CW.voice(r.con)) : null,
      live ? h('p', { style: 'margin:4px 0 0' }, h('button', { type: 'button', class: 'cw-btn ghost', 'aria-pressed': String(mine), 'data-mark88': x.key,
        onclick: () => { PLAY().push88 = mine ? null : x.key; S.go({ run: 'live', y, s: 'board', i: null }); } },
        mine ? 'Marked for the next agenda card (unmark)' : 'Mark it for the next agenda card')) : null);
  }
  S.screens.board = (R, y) => {
    const b = boardAt(R, y);
    const live = R && R.id === 'live' && !PLAY().over;
    const doc = h('article', { class: 'cw cw-doc p-bd88', 'data-screen': 'board', 'aria-label': `The Washington board, ${y}` }, S.mast(R, y, 'Situation'),
      h('p', { class: 'cw-label', style: 'margin:0' }, b && b.year < y ? `The Washington board · as it stood at the end of ${b.year}` : `The Washington board · ${y}`),
      h('h1', { class: 'cw-h1' }, 'Every bill on the table'), nav(y),
      h('p', { class: 'cw-note' }, 'A reading, not a decision: the President chooses what to push on the agenda card, once a Congress. The whips’ words are their count before a vote, not a promise.'));
    if (!b) { doc.appendChild(h('p', { class: 'cw-note' }, 'The board fills after the first year.')); return doc; }
    const ag = b.agenda || [];
    doc.appendChild(h('section', { 'data-part': 'agenda88' }, h('h2', { class: 'cw-h2' }, b.ag_year ? `On the President’s list (${b.ag_year})` : 'On the President’s list'),
      ag.length ? h('ul', { class: 'cw-p' }, ag.map(billEl)) : h('p', { class: 'cw-note' }, 'No bill on his list yet this Congress.')));
    const rows = b.field || [];
    const byFam = {};
    for (const x of rows) (byFam[x.fam] = byFam[x.fam] || []).push(x);
    const order = Object.keys(F().families || {});
    doc.appendChild(h('section', { 'data-part': 'air88' }, h('h2', { class: 'cw-h2' }, `Proposals in the air (${rows.length})`),
      h('p', { class: 'cw-note' }, 'Ideas with a sponsor and a cause behind them that are not on the President’s own list. Any one can be pushed as his first priority on the agenda card; most would die in Congress, and the bill passed over goes without his push.'),
      rows.length ? order.filter((k) => byFam[k]).map((k) => h('details', { 'data-fam88': k }, h('summary', { class: 'cw-label' }, `${fam(k)} (${byFam[k].length})`),
        h('ul', { class: 'cw-p' }, byFam[k].map((x) => rowEl(x, y, live))))) : h('p', { class: 'cw-note' }, 'None this year.')));
    const cg = b.congress || [];
    doc.appendChild(h('section', { 'data-part': 'congress88' }, h('h2', { class: 'cw-h2' }, 'Congress’s own bills'),
      cg.length ? h('ul', { class: 'cw-p' }, cg.map((c) => h('li', { 'data-cbill88': c.key }, `${c.year}: ${sentence(c.name)}: ${c.out}.`)))
        : h('p', { class: 'cw-note' }, 'None yet: Congress takes up its own bills (renewals, restorations, the war powers, aid cutoffs) when their time comes.')));
    const pu = b.pushed || [];
    if (pu.length) doc.appendChild(h('section', { 'data-part': 'pushed88' }, h('h2', { class: 'cw-h2' }, 'Proposals the President pushed'),
      h('ul', { class: 'cw-p' }, pu.map((p) => h('li', { 'data-pushed88': p.key }, `${p.year}: ${p.name}: ${p.passed ? 'passed into law' : 'blocked in Congress (a promise blocked, not broken)'}.`)))));
    return doc;
  };
  /* the desk's line and the rail */
  const desk0 = S.screens.desk;
  if (desk0) S.screens.desk = (R, y, ...rest) => {
    const doc = desk0(R, y, ...rest);
    const b = R && R.id === 'live' ? boardAt(R, y) : null;
    if (!doc || !b || doc.querySelector('[data-board-line]')) return doc;
    const n1 = (b.agenda || []).filter((x) => x.st === 'agenda' || x.st === 'waiting').length, n2 = (b.field || []).length;
    const line = h('section', { class: 'cw-box p-natline86', 'data-board-line': String(b.year) },
      h('p', { class: 'cw-p', style: 'margin:0' }, h('b', {}, 'The Washington board: '),
        `${n1 ? `${n1} bill${n1 === 1 ? '' : 's'} on the President’s list` : 'nothing on the President’s list'}, ${n2} proposal${n2 === 1 ? '' : 's'} in the air. `,
        h('button', { type: 'button', class: 'cw-linkbtn', 'data-open-board': '', onclick: () => S.go({ run: 'live', y, s: 'board', i: null }) }, 'Every bill on the table')));
    const nat = doc.querySelector('[data-nation-line]');
    if (nat) nat.after(line); else doc.appendChild(line);
    return doc;
  };
  const glance0 = S.glance;
  if (glance0) S.glance = (R, y) => {
    const g = glance0(R, y);
    if (!g || !R || R.id !== 'live' || !boardAt(R, y)) return g;
    const ul = g.querySelector('.p-glist') || g.querySelector('ul');
    if (ul && !ul.querySelector('[data-glance=board]')) ul.appendChild(h('li', { 'data-glance': 'board' }, h('button', { type: 'button', onclick: () => S.go({ run: 'live', y, s: 'board', i: null }) },
      h('span', { class: 'k' }, 'Washington'), h('span', { class: 'w' }, 'every bill on the table: the President’s list, the proposals in the air'))));
    return g;
  };
  const cong0 = S.screens.congress;
  if (cong0) S.screens.congress = (R, y, ...rest) => {
    const doc = cong0(R, y, ...rest);
    if (doc && R && R.id === 'live' && boardAt(R, y) && !doc.querySelector('[data-open-board]'))
      doc.appendChild(h('p', { style: 'margin:10px 0 0' }, h('button', { type: 'button', class: 'cw-btn ghost', 'data-open-board': '', onclick: () => S.go({ run: 'live', y, s: 'board', i: null }) }, 'The Washington board: every bill on the table')));
    return doc;
  };

  /* ---------------------------------------------------------------------------------------------- 2 the whole-field card */
  /* the card's option keys: the live request's own (ctx.keys88), or, on a recorded run's card, from the labels (an eligible
     bill's name, a proposal's name in the master list, "push neither") */
  const keysOf = (card) => {
    const k = ((card.pl || {}).ctx || {}).keys88;
    if (k) return k;
    const rows = Object.entries((F().rows) || {});
    const opts = card.options || [];
    if (!opts.some((o) => rows.some(([, r]) => r.name === o.label))) return null;
    return opts.map((o) => { const hit = rows.find(([, r]) => r.name === o.label); return hit ? 'c88:' + hit[0] : (o.key === 'neither' || /^Push neither/.test(o.label || '') ? 'neither' : 'bill'); });
  };
  const card0 = S.card;
  if (card0) S.card = (R, r) => {   // every eligible bill carries its bill box (v1.65's, which only the two picked had)
    const c = card0(R, r);
    if (r && r.kind === 'agenda' && r.agenda) {
      c.options = c.options.map((op) => {
        if (op.bill) return op;
        const b = r.agenda.eligible.find((x) => x.name === op.label);
        if (!b) return op;
        const w = (b.whip || {}).push || (b.whip || {}).free;
        return Object.assign({}, op, { bill: { does: b.does, why: S.whyText(b.why), gains: b.gains, loses: b.loses, whip: w ? S.whipLine(w) : null } });
      });
    }
    return c;
  };
  const hook0 = CW.cardHook;
  CW.cardHook = (card, sel, memo, side) => {
    if (hook0) hook0(card, sel, memo, side);
    if (card.kind !== 'agenda' || !memo) return;
    const keys = keysOf(card);
    if (!keys) return;
    const bd = ((card.pl || {}).extra || {}).bd88 || {};
    const odds = {};
    for (const x of bd.field || []) odds['c88:' + x.key] = x;
    const fs = memo.querySelector('.cw-ledger');
    const labs = fs ? Array.from(fs.querySelectorAll(':scope > .cw-opt')) : [];
    const ci = keys.map((k, i) => (String(k).startsWith('c88:') ? i : -1)).filter((i) => i >= 0);
    const nb = keys.filter((k) => !String(k).startsWith('c88:') && k !== 'neither').length;
    if (labs[0] && !labs[0].querySelector('.p-mine88')) labs[0].querySelector('.lab b').appendChild(h('span', { class: 'cw-chip p-mine88' }, 'the President’s own pick'));
    for (let i = 2; i < nb; i++) if (labs[i] && !labs[i].querySelector('.p-mine88')) labs[i].querySelector('.lab b').appendChild(h('span', { class: 'cw-chip p-mine88' }, 'also on his list'));
    if (ci.length && labs.length === keys.length) {
      const det = h('details', { class: 'p-c88', 'data-c88': String(ci.length), open: ci.includes(sel) || !!(marked() && keys.includes('c88:' + marked())) },
        h('summary', { class: 'cw-label' }, `Proposals in the air (${ci.length}): push one instead, as the President’s first priority`));
      for (const i of ci) {
        const x = odds[keys[i]];
        if (x) labs[i].querySelector('.lab').appendChild(h('small', { 'data-odds88': x.code || '' }, `The whips: ${x.odds}${marked() === keys[i].slice(4) ? ' · you marked it on the board' : ''}`));
        det.appendChild(labs[i]);
      }
      const after = labs[ci[ci.length - 1] + 1];
      if (after) fs.insertBefore(det, after); else fs.appendChild(det);
    }
    const k = keys[sel];
    if (k && String(k).startsWith('c88:')) {   // the selected proposal: what it does, why now, the odds, the cost
      const r = (F().rows || {})[k.slice(4)] || {}, x = odds[k] || {};
      const first = (card.options[0] || {}).label;
      memo.insertBefore(h('div', { class: 'cw-box', 'data-c88-sel': k.slice(4) },
        h('p', { class: 'cw-label', style: 'margin:0' }, 'A proposal in the air'),
        r.does ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, r.does) : null,
        r.why ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `In the air because: ${lower(r.why)}`) : null,
        h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `The whips, with his push: ${x.odds || 'not counted'}${x.stop ? `. Why it can't pass now: ${x.stop}` : ''}.`),
        who(r.gains, r.loses),
        h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `The cost: it takes the President’s push and part of his political capital, and ${first || 'his own pick'} goes to Congress without his push. If Congress kills it, his promise is blocked, not broken.`)),
        memo.querySelector('.cw-foot'));
    }
    const grid = side && side.querySelector('.cw-matrix');   // the fractions' matrix keeps the bills and the selected proposal
    if (grid && ci.length) {
      const n = card.options.length, keep = [];
      for (let i = 0; i < n; i++) if (!ci.includes(i) || i === sel) keep.push(i);
      Array.from(grid.children).forEach((el, p) => { const col = (p % (n + 1)) - 1; if (col >= 0 && !keep.includes(col)) el.remove(); });
      grid.style.gridTemplateColumns = `minmax(0,1fr) repeat(${keep.length}, 24px)`;
    }
  };

  /* ---------------------------------------------------------------------------------------------- 3 the pushed proposal's result */
  const res0 = M && M.PAPERS && M.PAPERS.result;
  if (res0) M.PAPERS.result = (R, m) => {
    const doc = res0(R, m);
    for (const e of (m.events || []).filter((x) => x.kind === 'proposal_pushed')) {
      const d = e.data || {}, r = (F().rows || {})[d.key] || {};
      const p = Array.from(doc.querySelectorAll('p.cw-p')).find((x) => x.textContent === CW.clean(e.text) || x.textContent === e.text);
      const box = h('div', { class: 'cw-box', style: 'margin:10px 0 0', 'data-proposal88': d.key || '' },
        h('div', { class: 'cw-between' }, h('b', {}, d.name || 'The proposal'), h('span', { class: 'cw-chip' }, d.passed ? 'passed' : 'blocked')),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, CW.clean(e.text)),
        h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, d.passed ? 'Into law, beside the rest of the statute book.' : 'A promise blocked in Congress, not broken: the President fought for it.'),
        (r.gains || []).length ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, (d.passed ? 'Gains: ' : 'Would have gained: ') + r.gains.join(', ')) : null,
        (r.loses || []).length ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, (d.passed ? 'Loses: ' : 'Spared: ') + r.loses.join(', ')) : null);
      if (p) p.replaceWith(box); else doc.appendChild(box);
    }
    return doc;
  };

  /* ---------------------------------------------------------------------------------------------- 4 the paper beats */
  const pap0 = M && M.PAPERS && M.PAPERS.paper;
  if (pap0) M.PAPERS.paper = (R, m) => {
    const doc = pap0(R, m);
    const bt = ((m || {}).x76 || {}).bd88 || [];
    if (!doc || !bt.length || doc.querySelector('[data-beat88]')) return doc;
    const daily = doc.querySelector('[data-paper=daily]') || doc;
    for (const b of bt) daily.appendChild(h('div', { class: 'p-clip', 'data-beat88': b.kind },
      h('h3', { class: 'p-head' }, b.head), h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, b.text),
      (b.voices || []).map((v) => h('p', { class: 'cw-note', style: 'margin:2px 0 0', 'data-voice88': '' }, v))));
    return doc;
  };
})();
