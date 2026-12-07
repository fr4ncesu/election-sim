/* v1.92 (Statecraft build 1b; claude/v192_Build_Brief.md steps 1-5; Statecraft_Spec1_Decisions S1-S4, S6, S7, S9, S11-S14;
   Statecraft_Spec3_Decisions T5; Character_Circle_Decisions PC1, PC2, PC4-PC7). Display only: every line reads what the
   bridge sends (ui/bridge/program.py and table.py through play.py's extra.x92, the paper's x76.pg92 and x76.coa92, the
   convention stop's champ92); the program card's answer is an ordinary answer (saves and replays carry it).
     1 S1, S2, S6, S13  the program card: the drafts written at the table (his own preselected), the lines row by row inside
                        his reach, his bill with the whips' words, "reform to head off" a movement, how he runs the state, who
                        staffs it (reaching across with its risk), the two halves read live, the room to move, the inner voice
     2 S7, S9, PC4      on every decision card: the table (each seat's recommendation and mood, the empty chair), two voices
                        outside, the inner voice; S12's room line in page fix A's empty slot; T5: the agencies' push
     3 S3, S11          the paper: the lines that follow the program, a departure, a promise broken, kept or blocked, the recruit
     4 S14              the paper's word for the crisis of authority
     5 PC1, PC7         your party's champion; at a convention your man lost, you take up the nominee */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones;
  if (!S || !S.screens) return;
  const st = document.createElement('style');
  st.textContent = ['.p-pg92 h2{margin:14px 0 4px}.p-pg92 fieldset{margin:6px 0}.p-pg92 .halves{font-weight:700}',
    '.p-pg92 .fixed{color:#444}.p-tb92 ul{list-style:none;margin:4px 0 0;padding:0}.p-tb92 li{margin:3px 0}',
    '.p-voice92{font-style:italic;margin:6px 0 0}.p-tb92 .mood{font-style:italic}.p-tb92 .empty{color:#8a1c1c}'].join('\n');
  document.head.appendChild(st);
  const lower = (t) => (t ? t[0].toLowerCase() + t.slice(1) : t);
  const sentence = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
  const opt = (name, label, small, on, pick) => h('label', { class: 'cw-opt' + (on ? ' sel' : '') },
    h('input', { type: 'radio', name, checked: on, onchange: pick }), h('span', { class: 'lab' }, h('b', {}, label), small ? h('small', {}, small) : null));
  const group = (k) => (k && CW.nm ? CW.nm('fractions', k) || k : k);
  const famName = (f, n) => (CW.nm ? CW.nm('families', f) || n : n);

  /* the halves' line (S2): the investors' half and his own voters' half of the program as it stands. v1.96b
     (v192_Review_Decisions 2): each half on its own spread (sd: program.spreads), read up, down or level (program.halves) */
  const HALVES = {
    'up up': 'The investors will carry it, and his own voters gain.', 'up down': 'The investors’ terms, paid by his own voters.',
    'down up': 'Promises the investors won’t pay for.', 'down down': 'A program for no one: neither the investors nor his own voters gain much.',
    'up level': 'The investors gain; his own voters neither gain nor lose much.', 'level up': 'His own voters gain; the investors neither gain nor lose much.',
    'down level': 'It costs the investors and buys his own voters little.', 'level down': 'It costs his own voters and buys the investors little.',
    'level level': 'A middle course: neither the investors nor his own voters gain or lose much.' };
  function halves(A, Sx, sd) {
    if (!sd) {   // a card from before v1.96b's reader (a recorded run): the old reading
      const up = (x) => x > .005;
      if (up(A) && up(Sx)) return HALVES['up up'];
      if (up(A)) return HALVES['up down'];
      if (up(Sx)) return HALVES['down up'];
      return HALVES['down down'];
    }
    const cut = sd.cut || .25;
    const band = (x, s) => { const z = s > 1e-9 ? x / s : 0; return z > cut ? 'up' : z < -cut ? 'down' : 'level'; };
    return HALVES[band(A, sd.A) + ' ' + band(Sx, sd.S)];
  }

  /* ---------------------------------------------------------------------------------------------- 1 the program card */
  function tableBox(t, title) {
    if (!t || !(t.seats || []).length) return null;
    return h('div', { class: 'cw-box p-tb92', 'data-table92': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, title || 'At the table'),
      t.run_words ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, sentence(t.run_words) + '.') : null,
      h('ul', { class: 'cw-p' }, t.seats.map((s) => h('li', { 'data-seat': s.key, 'data-mood': s.mood },
        h('b', {}, `${s.name}`), `, ${s.post} (${lower(group(s.group))}): `, h('span', { class: 'mood' }, s.mood),
        s.empty ? h('span', { class: 'empty' }, ` · walked out${s.empty.year ? ' in ' + s.empty.year : ''}${s.empty.quote ? ': “' + s.empty.quote + '”' : ''}`)
          : (s.last ? h('span', { class: 'cw-note' }, ` · last: ${s.last.text}${s.last.year ? ' (' + s.last.year + ')' : ''}`) : null)))));
  }
  S.screens.program = (R, y, r) => {
    const pl = r.pl || {}, x = ((pl.extra || {}).x92 || {}).pg92;
    const live = S.isLive(r);
    const root = h('article', { class: 'cw cw-doc p-pg92', 'data-screen': 'program', 'aria-label': r.title || 'The program' });
    if (!x) {
      const a = r.answer || {};
      S.fill(root, S.mast(R, y, 'Situation', r), h('p', { class: 'cw-label', style: 'margin:0' }, `The program · ${y}`), h('h1', { class: 'cw-h1' }, CW.clean(r.title) || 'The program'),
        h('p', { class: 'cw-p' }, `${Object.keys(a.p || {}).length} standing lines set at once${a.bill ? '; his bill at the head of the agenda' : ''}.`));
      return root;
    }
    const own = x.own || {};
    let cur = JSON.parse(JSON.stringify((typeof r.answer === 'object' && r.answer) || pl.suggested || own));
    cur.p = cur.p || {};
    const draftOf = (k) => (x.drafts || []).find((d) => d.side === k);
    const srcOf = () => {
      const out = {};
      for (const row of x.rows) {
        const v = cur.p[row.fam], d = draftOf(cur.draft);
        if (d && d.planks[row.fam] === v) { out[row.fam] = d.side; continue; }
        const any = (x.drafts || []).find((dd) => dd.planks[row.fam] === v && v !== row.own);
        if (any) out[row.fam] = any.side;
      }
      return out;
    };
    const pickDraft = (k) => {
      cur.draft = k;
      const d = draftOf(k);
      for (const row of x.rows) cur.p[row.fam] = d ? d.planks[row.fam] : row.own;
      cur.bill = d && d.bill ? d.bill : own.bill;
      cur.head = null;
      draw();
    };
    const send = () => S.live.answer({ p: cur.p, src: srcOf(), bill: cur.bill || null, run: cur.run || own.run, slate: cur.slate || 'reward', draft: cur.draft || 'own', head: cur.head || null });
    const confirm = (note) => h('div', { class: 'cw-foot cw-dbl' }, h('span', { class: 'cw-note', style: 'max-width:46ch' }, note),
      h('button', { type: 'button', class: 'cw-btn', 'data-confirm92': '', onclick: send }, 'Send the program to Congress'));
    const draw = () => {
      let A = 0, Sx = 0;
      const rowsByNo = {};
      for (const row of x.rows) (rowsByNo[row.row] = rowsByNo[row.row] || []).push(row);
      const parts = [];
      for (const no of [1, 2, 3]) {
        const rs = rowsByNo[no] || [];
        const kids = [];
        if (no === 1 && x.pick) kids.push(h('p', { class: 'cw-p fixed', 'data-pick92': '' }, h('b', {}, 'The crisis program: '),
          `${String(x.pick.chosen).toLowerCase()}, chosen at the crisis; it leads this row.`));
        for (const row of rs) {
          const sel = cur.p[row.fam];
          const o = row.options.find((q) => q.st === sel) || row.options[0];
          A += o.A || 0; Sx += o.S || 0;
          if (row.options.length < 2) {
            kids.push(h('p', { class: 'cw-p fixed', 'data-row92': row.fam }, h('b', {}, `${sentence(famName(row.fam, row.name))}: `), `${o.label}`,
              h('small', { class: 'cw-note' }, ` (the other lines are out of his reach)`)));
            continue;
          }
          kids.push(h('fieldset', { class: 'cw-ledger', 'data-row92': row.fam }, h('legend', { class: 'cw-label' }, sentence(famName(row.fam, row.name))),
            row.options.map((q) => opt(`pg-${row.fam}`, q.label + (q.own ? ' (his own line)' : ''), q.meaning, q.st === sel, live ? () => { cur.p[row.fam] = q.st; draw(); } : null))));
        }
        if (no === 2 && (x.bills || []).length) {
          const b0 = x.bills.find((b) => b.key === cur.bill) || x.bills[0];
          A += b0.A || 0; Sx += b0.S || 0;
          kids.push(h('fieldset', { class: 'cw-ledger', 'data-bill92': '' }, h('legend', { class: 'cw-label' }, 'His bill: the head of his agenda'),
            x.bills.map((b) => opt('pg-bill', b.name + (b.own ? ' (his own pick)' : ''), [b.odds ? `The whips: ${b.odds}` : null, b.does ? `What it would do: ${b.does}` : null].filter(Boolean).join('. '),
              b.key === cur.bill, live ? () => { cur.bill = b.key; cur.head = null; draw(); } : null))));
          for (const hd of x.heads || []) kids.push(h('p', { class: 'cw-p', 'data-head92': hd.mv }, live ? h('button', { type: 'button', class: 'cw-btn ghost',
            onclick: () => { cur.bill = hd.bill; cur.head = hd.mv; cur.draft = 'head:' + hd.mv; draw(); } }, `Reform to head off ${hd.name}`) : h('b', {}, `Reform to head off ${hd.name}`),
            h('small', { class: 'cw-note' }, ` the ${hd.bname} at the head of his agenda: his party’s reform, meant to quiet a movement that is not his party’s.`)));
        }
        if (kids.length) parts.push(h('section', { 'data-rowno': String(no) }, h('h2', { class: 'cw-h2' }, x.row_names[String(no)] || x.row_names[no]), kids));
      }
      parts.push(h('section', { 'data-rowno': '4' }, h('h2', { class: 'cw-h2' }, x.row_names['4'] || 'How he runs the state'),
        h('fieldset', { class: 'cw-ledger' }, x.runs.map((rn) => opt('pg-run', sentence(rn.text) + (rn.own ? ' (his own way)' : ''), null, rn.key === cur.run, live ? () => { cur.run = rn.key; draw(); } : null)))));
      parts.push(h('section', { 'data-rowno': '5' }, h('h2', { class: 'cw-h2' }, x.row_names['5'] || 'Who staffs it'),
        h('fieldset', { class: 'cw-ledger' }, x.slates.map((sl) => opt('pg-slate', sl.text, sl.risk || null, sl.key === (cur.slate || 'reward'), live ? () => { cur.slate = sl.key; draw(); } : null))),
        cur.slate === 'across' && x.across_voice ? h('p', { class: 'p-voice92' }, x.across_voice.text) : null));
      const draftItems = [['own', 'His own draft', 'the lines he would take himself']].concat((x.drafts || []).map((d) => [d.side, d.name, `written for ${d.who}`]));
      S.fill(root, S.mast(R, y, 'Situation', r),
        h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The program · ${y}`), h('span', { class: 'cw-stamp' }, x.second ? 'SECOND TERM' : 'NEW TERM')),
        h('h1', { class: 'cw-h1' }, CW.clean(r.title) || r.title),
        h('p', { class: 'cw-p', 'data-champ92': '' }, 'As your party’s champion, set the term’s program. Each line holds until conditions change past a point, and your staff applies it without asking you again; his bill leads his agenda while it qualifies. Lines outside his reach are not offered.'),
        live ? confirm('His own draft is selected; change any line below, then send it.') : null,   // the answer row in the first screenful (PrimPlay 13)
        x.room ? h('p', { class: 'cw-note', 'data-room92': x.room.band }, x.room.line) : null,
        h('fieldset', { class: 'cw-ledger', 'data-drafts92': '' }, h('legend', { class: 'cw-label' }, 'The drafts'),
          draftItems.map(([k, t, small]) => opt('pg-draft', t, small, (cur.draft || 'own') === k, live ? () => pickDraft(k) : null))),
        parts,
        h('div', { class: 'cw-box', 'data-halves92': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The chief of staff, on the two halves'),
          h('p', { class: 'cw-p halves', style: 'margin:2px 0 0' }, halves(A, Sx, x.sd96b)),
          h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, 'What it pays the investors who can hold back their money, and what it pays the voters who elected him, each measured against what this card could pay. No penalty is added: a program that pulls two ways meets its own trouble.')),
        x.words96b ? h('div', { class: 'cw-box', 'data-words96b': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Where it can be stopped'),
          h('ul', { class: 'cw-p', style: 'margin:2px 0 0' }, (x.words96b.veto || []).map((v) => h('li', {}, v))),
          h('p', { class: 'cw-label', style: 'margin:6px 0 0' }, 'The pulpit'),
          h('p', { class: 'cw-note', 'data-pulpit96b': '', style: 'margin:2px 0 0' }, x.words96b.pulpit)) : null,
        x.voice ? h('p', { class: 'p-voice92', 'data-voice92': x.voice.occ }, x.voice.text) : null,
        tableBox(x.table, 'The table'),
        live ? confirm('Answering sets the program for the term.') : null);
    };
    draw();
    return root;
  };
  const sf0 = S.screenFor;
  S.screenFor = (r) => (r && r.kind === 'program' ? 'program' : sf0(r));

  /* ---------------------------------------------------------------------------------------------- 2 every card */
  function adviseBox(card, t) {
    if (!t || !((t.seats || []).length || (t.outside || []).length)) return null;
    const lab = (i) => (card.options[i] ? CW.clean(card.options[i].label).split(':')[0] : '');
    return h('div', { class: 'cw-box p-tb92', 'data-advise92': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'At the table'),
      h('ul', { class: 'cw-p' }, (t.seats || []).map((s) => h('li', { 'data-seat': s.key },
        h('b', {}, s.name), `, ${s.post}: `, s.either ? `either “${lab(s.rec)}” or “${lab(s.alt)}”` : `“${lab(s.rec)}”`, s.why ? h('small', { class: 'cw-note' }, ` · ${CW.clean(s.why)}`) : null))),
      (t.outside || []).length ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'Outside the room: ', (t.outside || []).map((o) => `${group(o.group)}${o.up.length ? ' for “' + lab(o.up[0]) + '”' : ''}${o.dn.length ? ' against “' + lab(o.dn[0]) + '”' : ''}`).join('; '), '.') : null);
  }
  function moodsBox(m) {
    if (!(m || []).length) return null;
    return h('p', { class: 'cw-note p-tb92', 'data-moods92': '' }, 'The circle: ', m.map((s, i) => h('span', {}, i ? '; ' : '', `${group(s.group)} `,
      h('span', { class: s.empty ? 'empty' : 'mood' }, s.empty ? 'walked out' : s.mood))), '.');
  }
  function fill92(card, memo, side) {
    const x = ((card.pl || {}).extra || {}).x92;
    if (!x) return;
    const slot = memo.querySelector('[data-room]');
    if (slot && x.room) { slot.hidden = false; slot.textContent = x.room.line + (x.room.extra || []).map((e) => ` ${sentence(e)}.`).join(''); slot.dataset.room = x.room.band; }
    const anchor = memo.querySelector('[data-spine]') || memo.querySelector('h1');
    const add = [];
    if (x.push) add.push(h('p', { class: 'cw-p', 'data-push92': '' }, h('b', {}, 'The agencies: '), x.push.line || '', x.push.owners ? ` ${x.push.owners}` : ''));
    if (x.voice) add.push(h('p', { class: 'p-voice92', 'data-voice92': x.voice.occ }, x.voice.text));
    if (anchor) for (const el of add.reverse()) anchor.after(el);
    const box = adviseBox(card, x.table), mb = moodsBox(x.moods);
    const host = side || memo;
    if (mb) host.prepend(mb);
    if (box) host.prepend(box);
  }
  const ch0 = CW.cardHook;
  CW.cardHook = (card, sel, memo, side) => { if (ch0) ch0(card, sel, memo, side); try { fill92(card, memo, side); } catch (e) { console.error(e); } };
  const sh0 = CW.stanceHook;
  CW.stanceHook = (r, x, sel, memo, side) => {
    if (sh0) sh0(r, x, sel, memo, side);
    try {
      const y = ((r.pl || {}).extra || {}).x92;
      if (!y || !memo) return;
      if (y.room) memo.appendChild(h('p', { class: 'cw-note', 'data-room': y.room.band }, y.room.line));
      if (y.push) memo.appendChild(h('p', { class: 'cw-p', 'data-push92': '' }, h('b', {}, 'The agencies: '), y.push.line || '', y.push.owners ? ` ${y.push.owners}` : ''));
      if (y.voice) memo.appendChild(h('p', { class: 'p-voice92', 'data-voice92': y.voice.occ }, y.voice.text));
      const mb = moodsBox(y.moods);
      if (mb && side) side.prepend(mb);
    } catch (e) { console.error(e); }
  };

  /* ---------------------------------------------------------------------------------------------- 3, 4 the paper */
  if (M && M.PAPERS && M.PAPERS.paper) {
    const pap0 = M.PAPERS.paper;
    M.PAPERS.paper = (R, m) => {
      const doc = pap0(R, m);
      const x = (m.x76 || {}), pg = x.pg92, yr = m.year - 1;
      if (!doc || (!pg && !x.coa92)) return doc;
      const daily = doc.querySelector('[data-paper=daily]') || doc;
      const lines = [];
      if (x.coa92) lines.push(h('p', { class: 'cw-p', 'data-coa92': '' }, h('b', {}, 'The capital’s mood: '), x.coa92));
      if (pg && pg.card && pg.card.year === yr) lines.push(h('p', { class: 'cw-p', 'data-prog92': 'set' }, h('b', {}, 'The President’s program: '),
        `${pg.card.lines.map((l) => `${lower(famName(l.fam, l.name))}, “${l.label}”`).join('; ') || 'no standing lines'}${pg.card.bill ? `; at the head of his agenda, the ${pg.card.bill}` : ''}.`));
      if (pg && pg.card) {
        const fol = pg.card.lines.filter((l) => l.followed);
        if (fol.length) lines.push(h('p', { class: 'cw-note', 'data-prog92': 'follows' }, `Follows the program: ${fol.map((l) => `${lower(famName(l.fam, l.name))} (${l.followed === 1 ? 'once' : l.followed + ' times'})`).join(', ')}.`));
      }
      for (const d of (pg && pg.deps) || []) if (d.year === yr) lines.push(h('p', { class: 'cw-p', 'data-prog92': 'departs' }, `The President departed from his program on the ${d.family}: “${d.then}” gave way to “${d.now}”. Those who drafted it remember.`));
      for (const p of (pg && pg.promises) || []) {
        if (p.state === 'broken' && p.year <= yr) lines.push(h('p', { class: 'cw-p', 'data-prog92': 'broken' }, `A promise broken on ${p.issue}: ${p.blocs.join(' and ') || 'its voters'} remember it.`));
        if (p.state === 'blocked' && p.kind === 'bill') lines.push(h('p', { class: 'cw-note', 'data-prog92': 'blocked' }, `His pledge, the ${p.name}, died in Congress: blocked, not broken.`));
      }
      const ac = pg && pg.across;
      if (ac && ac.state === 'resigned' && ac.left === yr) lines.push(h('p', { class: 'cw-p', 'data-prog92': 'resigns' }, `The man from the other side resigns: the program gave his people nothing.`));
      if (lines.length) daily.appendChild(h('div', { class: 'cw-box', 'data-pg92': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The administration'), lines));
      return doc;
    };
  }

  /* ---------------------------------------------------------------------------------------------- 5 the champion */
  if (M && M.show) {   // the convention's stop opens its own board: the champion's line goes at its top
    const show0 = M.show;
    M.show = (m, R, next, sum) => {
      show0(m, R, next, sum);
      const c = m && m.kind === 'convention' ? (m.event || {}).champ92 : null;
      const scr = document.getElementById('screen');
      if (!c || !c.line || !scr) return;
      const doc = scr.querySelector('.cw-doc') || scr;
      const box = h('div', { class: 'cw-box', 'data-champ92': c.lost ? 'lost' : 'new' },
        h('p', { class: 'cw-label', style: 'margin:0' }, 'Your champion'), h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, c.line));
      const h1 = doc.querySelector('h1');
      if (h1) h1.after(box); else doc.prepend(box);
    };
  }
})();
