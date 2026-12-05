/* v1.83 (page fix A; claude/v183_Build_Brief.md): the card spine on every decision card (Design_Principles gap 1,
   Design_Principles_Decisions 3), the program pick's card (Orders_Review §8), and the paper's obituaries and year-end
   roundup (R39f item 1). Display only: every line reads what the bridge already sends (the "who" view's rows, the stakes
   records, the program card's readers, the obituaries' records); nothing here reaches the engine.

   The spine, at the top of every card, under the title:
     (1) the dilemma in one sentence, from the two most-backed options' gains and losses (both sides on screen together);
     (2) each option in one line: what it costs (its loudest objector), and a risk band where the engine has one (a
         program's odds at its test year, a bill's whip outlook, a story's answer);
     (3) the room to move: an empty slot (data-room), left for Statecraft spec 1 (R39e decides what binds the President).
   Everything else folds under three heads: "Who's for and against", "What it sets in motion", "His record and the record". */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  const OPEN = {};   // each head's open state, by card title, kept across the card's redraws
  const lower = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
  const short = (s) => { let t = CW.clean(String(s || '')).replace(/[.:].*$/, '').trim(); if (t.length > 50 && t.lastIndexOf(',', 50) > 20) t = t.slice(0, t.lastIndexOf(',', 50)); return t.length > 56 ? t.slice(0, 53).replace(/\s+\S*$/, '') + '…' : t; };
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const gname = (r) => (r.key && r.key.startsWith('fr:') ? CW.nm('fractions', r.name) || r.name : CW.clean(CW.group(r.name)) || r.name);
  const W = (c) => (c === 'up2' ? 2 : c === 'up' ? 1 : c === 'dn2' ? -2 : c === 'dn' ? -1 : 0);

  /* each option's backers and objectors: the "who" view's rows (computed by the bridge, R23), else the stakes record's lists */
  function sides(card) {
    const w = ((((card.pl || {}).extra || {}).x77) || {}).who;
    const rows = w ? (w.rows || []).concat(w.rest || []) : [];
    return card.options.map((o, i) => {
      if (rows.length) {
        const up = rows.filter((r) => W(r.cells[i]) > 0).sort((a, b) => W(b.cells[i]) - W(a.cells[i]) || (b.veto ? 1 : 0) - (a.veto ? 1 : 0));
        const dn = rows.filter((r) => W(r.cells[i]) < 0).sort((a, b) => W(a.cells[i]) - W(b.cells[i]) || (b.veto ? 1 : 0) - (a.veto ? 1 : 0));
        return { up: up.map(gname), dn: dn.map(gname), back: up.reduce((s, r) => s + W(r.cells[i]) * (r.veto ? 1.5 : 1), 0) };
      }
      const st = o.stakes || {};
      const g = (xs) => (xs || []).map((x) => CW.clean(CW.group(x))).filter(Boolean);
      return { up: g(st.gains), dn: g(st.loses), back: (st.gains || []).length };
    });
  }

  /* (1) the dilemma: the two most-backed options, each with who gains and who pays */
  function dilemma(card, sd) {
    if (card.fork === 'skel_response' || (card.pl || {}).fork === 'skel_response' || card.options.some((o) => o.label === 'Come clean and release the records')) {
      return 'Deny and it may pass; come clean and it surely costs a little. On television it is a gamble, about even odds.';
    }
    const idx = card.options.map((o, i) => i).filter((i) => sd[i].up.length || sd[i].dn.length).sort((a, b) => sd[b].back - sd[a].back || a - b).slice(0, 2).sort((a, b) => a - b);
    if (idx.length < 2) return card.options.length > 1 ? 'No organized interest is much moved either way: the choice turns on what it sets in motion.' : null;
    const part = (i, first) => {
      const s = sd[i], up = s.up.slice(0, 2), dn = s.dn.slice(0, 2);
      const lead = `${first ? '' : '; '}${first ? 'Choose' : 'choose'} “${short(card.options[i].label)}”`;
      if (up.length && dn.length) return `${lead} and ${list(up)} ${up.length > 1 ? 'gain' : 'gains'} while ${list(dn)} ${dn.length > 1 ? 'pay' : 'pays'}`;
      if (up.length) return `${lead} and ${list(up)} ${up.length > 1 ? 'gain' : 'gains'}, with no one much hurt`;
      return `${lead} and ${list(dn)} ${dn.length > 1 ? 'lose' : 'loses'}, with no one much helped`;
    };
    return part(idx[0], true) + part(idx[1], false) + '.';
  }

  /* (2) a risk band where the engine has one, in the card's own words */
  const SKEL_RISK = { 'Answer it in a televised address': 'a gamble: it holds about half the time', 'Deny it': 'it may pass; a deep story can come apart at double the cost',
    'Come clean and release the records': 'a small cost, surely', 'Drop the running mate from the ticket': 'ends the story, at the price of turmoil' };
  function risk(card, i) {
    const o = card.options[i], x = (((card.pl || {}).extra || {}).x83 || {}).program;
    if (x && x.rows && x.rows[i] && x.rows[i].odds) return `${x.rows[i].odds} at the test in ${x.test}`;
    if (SKEL_RISK[o.label]) return SKEL_RISK[o.label];
    if (o.bill && o.bill.whip) { const m = /the House ([a-z ]+?) \(/.exec(o.bill.whip); return m ? `the House ${m[1]}` : null; }
    return null;
  }

  function spine(card, sd) {
    const box = h('div', { class: 'cw-box p-spine', 'data-spine': '' });
    const d = dilemma(card, sd);
    if (d) box.appendChild(h('p', { class: 'cw-p', style: 'margin:0', 'data-dilemma': '' }, h('b', {}, 'The choice: '), d));
    box.appendChild(h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em;font-size:14px' }, card.options.map((o, i) => {
      const s = sd[i], rk = risk(card, i);
      const cost = s.dn.length ? `costs ${s.dn[0]}${s.dn.length > 1 ? ' most' : ''}` : 'costs no organized interest much';
      return h('li', { 'data-spine-opt': String(i) }, h('b', {}, `${i + (card.kind === 'ladder' ? 0 : 1)}. ${short(o.label)}: `), cost,
        rk ? `; ${rk}` : '', s.dn.length ? '' : '', '.');
    })));
    box.appendChild(h('p', { class: 'cw-note', 'data-room': '', hidden: true }));   // (3) the room to move: Statecraft spec 1
    return box;
  }

  /* the program pick's own lines (Orders_Review §8): why now, his lean, each program in full, "Your part" */
  function programBox(card, x) {
    const rows = x.rows || [];
    const nm = (k) => CW.nm('fractions', k) || k;
    /* the computed backers and fighters (their own positions' fit), never against the stakes record's own gains and losses */
    const st = (i) => ((card.options[i] || {}).stakes || {});
    const bk = (r, i) => r.backs.filter((k) => !(st(i).loses || []).includes(k));
    const ft = (r, i) => r.fights.filter((k) => !(st(i).gains || []).includes(k));
    return h('div', { class: 'cw-box', 'data-program-card': '' },
      h('p', { class: 'cw-label', style: 'margin:0' }, 'The programs'),
      rows.map((r, i) => h('div', { 'data-program-opt': r.key, style: 'margin:6px 0 0' },
        h('p', { class: 'cw-p', style: 'margin:0' }, h('b', {}, `${i + 1}. ${CW.sentence(card.options[i] ? card.options[i].label : r.what)}`)),
        h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `Its odds at the test in ${x.test}: ${r.odds || 'unclear'} (${x.note}).`),
        bk(r, i).length ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `Backed by ${list(bk(r, i).map(nm))}.`) : null,
        ft(r, i).length ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `Fought by ${list(ft(r, i).map(nm))}.`) : null,
        h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `If it passes: ${lower(r.founds)}${r.cols.length ? ', with ' + list(r.cols) : ''}.`),
        r.weak ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `Its weak point: ${r.weak}.`) : null)),
      h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, 'The odds read the balance of business and labor, how ripe the crisis is, and Congress.'));
  }

  function fold(title, key, items, card) {
    const kids = items.filter(Boolean);
    if (!kids.length) return null;
    const k = (card.title || '') + '|' + key;
    const d = h('details', { class: 's-fold p-head', 'data-head': key }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, title));
    if (OPEN[k]) d.open = true;
    d.addEventListener('toggle', () => { OPEN[k] = d.open; });
    for (const x of kids) d.appendChild(x);
    return d;
  }

  const hook0 = CW.cardHook;
  CW.cardHook = (card, sel, memo, side) => {
    if (hook0) hook0(card, sel, memo, side);
    if (!card.options || card.options.length < 2) return;
    const pl = card.pl || {}, ex = pl.extra || {}, fork = card.fork || pl.fork;
    const sd = sides(card);
    const x83 = (ex.x83 || {}).program;
    const h1 = memo.querySelector('h1');
    const take = (root, sel2) => Array.from(root.querySelectorAll(sel2)).filter((e) => !e.closest('[data-spine], [data-head]'));
    /* the heads: what each folds */
    let record = take(memo, '[data-why], [data-lean], [data-record], .p-lean').concat(take(memo, '.cw-gauges, .p-gauges'));
    // v1.83: the pick's own lean line (the bridge's, in the card's terms) stays under the record head
    const motion = take(side, '[data-does]').concat(take(side, '.cw-box')).filter((b) => b.querySelector('.cw-sides') && !b.querySelector('.p-who, .cw-matrix'));
    const motion2 = take(memo, '.cw-bill');
    const who = take(side, '[data-who], .cw-advisor, .p-warn').concat(take(side, '.cw-box').filter((b) => b.querySelector('.cw-matrix')));
    /* both sides of the dilemma in the advisers' own words: every option's for and against, not only the selected one's */
    const voices = card.options.some((o) => (o.stakes || {}).pro || (o.stakes || {}).con) ? h('div', { class: 'cw-box', 'data-voices': '' },
      h('p', { class: 'cw-label', style: 'margin:0' }, 'The advisers, on each option'),
      card.options.map((o, i) => { const p = CW.voice((o.stakes || {}).pro), c = CW.voice((o.stakes || {}).con);
        return (p.text || c.text) ? h('div', { style: 'margin:4px 0 0' }, h('p', { class: 'cw-note', style: 'margin:0' }, h('b', {}, `${i + 1}. ${short(o.label)}`)),
          p.text ? CW.note('For', p) : null, c.text ? CW.note('Against', c) : null) : null; })) : null;
    const adv = who.filter((e) => e.classList.contains('cw-advisor'));
    if (voices) adv.forEach((e) => e.remove());
    const heads = [
      fold('Who’s for and against', 'who', who.filter((e) => !e.classList.contains('cw-advisor')).concat(voices ? [voices] : adv), card),
      fold('What it sets in motion', 'motion', (x83 ? [programBox(card, x83)] : []).concat(motion2, motion), card),
      fold('His record and the record', 'record', record, card)];
    const sp = spine(card, sd);
    if (x83) {   // the program pick: the crisis's why-now lines, his lean in plain words, and whose part the choice is
      const lean = (x83.rows[x83.lean] || {}).key;
      sp.prepend(h('p', { class: 'cw-note', style: 'margin:0 0 4px', 'data-pick-why': '' }, (x83.why || []).map(CW.sentence).join(' ')));
      sp.appendChild(h('p', { class: 'cw-note', style: 'margin:4px 0 0', 'data-pick-lean': '' }, `He leans to ${lower(short(card.options[x83.lean].label))}. `,
        h('span', { class: 'cw-tag', 'data-your-part': '' }, 'Your part'), ' The choice is yours; whether it works is the balance of forces’.'));
      void lean;
    }
    const anchor = memo.querySelector('.cw-brief') || memo.querySelector('.cw-crisis') || h1;
    if (anchor) anchor.after(sp); else memo.prepend(sp);
    side.prepend(h('div', { class: 'p-heads', 'data-heads': '' }, heads));   // the side column: the three heads, folded
    void fork;
  };
})();

/* v1.83: the program paper and verdict name the pick and its rival (Orders_Review §8); the crisis's set piece gains its one
   line; the daily's front-page obituary and its year-end roundup (R39f item 1). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, M = CW.Milestones;
  if (!M || !M.PAPERS) return;
  const lower = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
  const pickLine = (pk, past) => {
    if (!pk || !pk.rivals || !pk.rivals.length) return null;
    const riv = pk.rivals.map((k) => `the ${String(k).toLowerCase()} program`).join(' and ');
    return h('p', { class: 'cw-p', style: 'margin:6px 0 0', 'data-pick-line': pk.kept ? 'kept' : 'changed' }, h('b', {}, past ? 'Your choice: ' : 'You chose it: '),
      `over ${riv}${pk.kept ? ', as the President leaned' : `; the President had leaned to the ${String(pk.lean).toLowerCase()} program`}.`,
      h('span', { class: 'cw-tag', style: 'margin-left:6px' }, 'Your part'));
  };
  const add = (doc, el) => { if (!doc || !el) return doc; const box = doc.querySelector('[data-program], [data-verdict-odds]') || doc.querySelector('.cw-box'); if (box) box.appendChild(el); else doc.appendChild(el); return doc; };
  const prog0 = M.PAPERS.program;
  if (prog0) M.PAPERS.program = (R, m) => add(prog0(R, m), pickLine((m.program || {}).pick, false));
  const ver0 = M.PAPERS.verdict;
  if (ver0) M.PAPERS.verdict = (R, m) => add(ver0(R, m), pickLine((m.verdict || {}).pick, true));
  const sp0 = M.PAPERS.setpiece;
  if (sp0) M.PAPERS.setpiece = (R, m) => {
    const doc = sp0(R, m), e = m.event || {};
    if (!doc) return doc;
    if (m.verdict && m.verdict.pick) add(doc, pickLine(m.verdict.pick, true));
    if (e.kind === 'order_crisis') doc.appendChild(h('p', { class: 'cw-note', style: 'margin:8px 0 0', 'data-crisis-next': '' },
      'The next President will choose among the programs that fit him; when two are close, the choice will be yours.'));
    return doc;
  };

  /* the daily's obituaries: a former President's leads the front page; the rest, the year-end roundup */
  const offices = (r) => (r.offices || []).filter((o) => o !== 'President' || r.role === 'former President');
  const obit = (r) => h('div', { class: 'p-clip', 'data-obit': '' },
    h('p', { class: 'cw-label', style: 'margin:0' }, 'Obituary'),
    h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, h('b', {}, `${r.name}, former President, dies at ${r.age}`)),
    h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, `${r.party}, of ${r.state}. ${offices(r).length > 1 ? `He served as ${offices(r).filter((o) => o !== 'President').join(' and ')} before the White House. ` : ''}${r.record ? CW.sentence(r.record) : ''}`),
    h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, 'He will lie in state at the Capitol; the President has ordered a state funeral and flags at half-staff for thirty days.'));
  const roundup = (rs, y) => h('div', { class: 'cw-box', 'data-leaving': String(rs.length) },
    h('p', { class: 'cw-label', style: 'margin:0' }, `Leaving the stage: those who died in ${y - 1}`),
    h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em;font-size:14px' }, rs.map((r) => h('li', {},
      h('b', {}, r.name), `, ${lower(r.role)} (${r.party}, ${r.state}), at ${r.age}`,
      offices(r).length ? `: ${offices(r).filter((o) => o !== 'President').join(', ')}${r.lost ? `; ${r.lost === 1 ? 'once' : r.lost === 2 ? 'twice' : r.lost + ' times'} his party’s nominee` : ''}.` : (r.lost ? `: ${r.lost === 1 ? 'once' : 'twice'} his party’s nominee.` : '.')))));
  const pap0 = M.PAPERS.paper;
  M.PAPERS.paper = (R, m) => {
    const doc = pap0(R, m);
    const ob = ((m.x76 || {}).obits83);
    if (!doc || !ob) return doc;
    const daily = doc.querySelector('[data-paper=daily]') || doc;
    const front = daily.querySelector('[data-part=front]') || daily.querySelector('[data-part=banner]');
    for (const r of (ob.front || []).slice().reverse()) { const el = obit(r); if (front) front.after(el); else daily.prepend(el); }
    if ((ob.roundup || []).length) daily.appendChild(roundup(ob.roundup, m.year));
    return doc;
  };
})();
