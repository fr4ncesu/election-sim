/* v1.86 (the lived-world build; claude/v186_Build_Brief.md, Lived_World_Decisions LW1-LW10, Care_Family_Decisions CF1-CF4,
   CF8). Display only: every line reads what the bridge sends (ui/bridge/lived.py through play.py); nothing here reaches the
   engine. Loaded last, before play.js.
     1 LW5, CF3  The State of the Nation: a page of its own (six sections, words and untinted arrows; numbers only in the
                 sandbox), opened from the Situation tab's one line and the rail; it replaces v1.76's panel
     2 LW6, CF4  Families to follow: their cards (who, work, home, health, children, care, "This year"), each change's cause
     3 LW7       the families' letters to the President, on their cards; the year's paper's pointer lines
     4 LW8, CF8  "How we live now" beside the census story, the Cold War's end and in the new order's paper
     5 LW9       the end page's "How people lived" (the families' endings, the arc); "Beside the record" in the ledger */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones;
  const PLAY = () => window.CWPlay || {};
  const sandbox = () => ((PLAY().cfg || {}).settings || {}).view === 'sandbox';
  const V6 = CW.v176 || {}, V7 = CW.v177 || {}, V5 = CW.v175 || {};
  const st = document.createElement('style');
  st.textContent = ['.p-nat86 h2{margin:14px 0 4px}.p-nat86 ul{list-style:none;margin:0;padding:0}.p-nat86 li{margin:3px 0;line-height:1.45}',
    '.p-arr86{display:inline-block;min-width:1.2em;font-weight:700;color:inherit}',
    '.p-num86{font-family:ui-monospace,monospace;font-size:12px;color:#444;margin-left:6px}',
    '.p-sub86{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}.p-sub86 button[aria-current=page]{font-weight:700;text-decoration:underline}',
    '.p-fam86{border-top:1px solid currentColor;padding-top:8px;margin-top:12px}.p-fam86 dt{font-weight:700;margin-top:4px}.p-fam86 dd{margin:0 0 2px 0}',
    '.p-letter86{border-left:3px solid #555;padding:6px 10px;margin:6px 0;background:#f6f4ee;font-style:italic}',
    '.p-snap86{border-top:3px double currentColor;margin-top:10px;padding-top:6px}.p-snap86 .scn{margin:6px 0}',
    '.p-art86{border:1px dashed #777;padding:4px 8px;margin:4px 0;font-size:12px;color:#333;background:#fafafa}',
    '.p-arc86{border-collapse:collapse;margin:6px 0}.p-arc86 td,.p-arc86 th{border-bottom:1px solid #ccc;padding:2px 8px;text-align:left;font-size:14px}',
    '.p-natline86{margin:10px 0}'].join('\n');
  document.head.appendChild(st);
  const ARR = { 1: '▲', '-1': '▼', 0: '' };
  /* the bridge sends each year's State of the Nation once (lw86_full on a pass's first slice); the page keeps them */
  const LWS = { y: {} };
  const merge = (R) => { if (!R || R._lw86m) return; if (R.lw86_full || R.id !== 'live') LWS.y = {}; Object.assign(LWS.y, R.lw86 || {}); R.lw86 = LWS.y; R._lw86m = 1; };
  const yearsOf = (R) => { merge(R); return Object.keys(R.lw86 || {}).map(Number).sort((a, b) => a - b); };
  const natAt = (R, y) => { const ys = yearsOf(R).filter((x) => x <= y); return ys.length ? (R.lw86 || {})[String(ys[ys.length - 1])] : null; };
  const goMem = (y) => S.go({ run: 'live', y, s: 'memory', i: null });
  const causeBtn = (c) => (c ? h('button', { type: 'button', class: 'cw-linkbtn', 'data-cause86': String(c.year || ''), onclick: () => goMem((c.link || {}).y || c.year) }, c.text) : null);
  const sub = (R, y, on) => h('nav', { class: 'p-sub86', 'aria-label': 'How the country lives' },
    h('button', { type: 'button', class: 'cw-btn ghost', 'aria-current': on === 'nation' ? 'page' : null, onclick: () => S.go({ run: 'live', y, s: 'nation', i: null }) }, 'The state of the nation'),
    h('button', { type: 'button', class: 'cw-btn ghost', 'aria-current': on === 'families' ? 'page' : null, onclick: () => S.go({ run: 'live', y, s: 'families', i: null }) }, 'Families to follow'),
    h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go({ run: 'live', y, s: 'desk', i: null }) }, 'Back to the desk'));

  /* ---------------------------------------------------------------------------------------------- 1 the State of the Nation */
  const lineEl = (l) => h('li', { 'data-nation': l.k }, h('span', { class: 'p-arr86', 'aria-label': l.a > 0 ? 'up since last year' : l.a < 0 ? 'down since last year' : '' }, ARR[String(l.a || 0)]),
    ' ', l.t, sandbox() && l.n ? h('span', { class: 'p-num86', 'data-num86': '' }, `Sandbox: ${l.n}`) : null);
  S.screens.nation = (R, y) => {
    const n = natAt(R, y);
    const doc = h('article', { class: 'cw cw-doc', 'data-screen': 'nation', 'aria-label': `The state of the nation, ${y}` }, S.mast(R, y, 'Situation'),
      h('p', { class: 'cw-label', style: 'margin:0' }, n && n.y < y ? `The state of the nation · as last counted, at the end of ${n.y}` : `The state of the nation · ${y}`),
      h('h1', { class: 'cw-h1' }, 'How the country lives'), sub(R, y, 'nation'));
    if (!n) { doc.appendChild(h('p', { class: 'cw-note' }, 'The first count comes at the end of the first year.')); return doc; }
    const v = S.view(R, (R.years[String(n.y)] || {}).vi);
    const box = h('section', { class: 'cw-box p-nat86', 'data-panel': 'nation', 'aria-label': 'The state of the nation' });
    for (const s of n.secs) {
      const ul = h('ul', { class: 'cw-p' }, s.lines.map(lineEl));
      if (s.k === 'work' && v && V7.econCells) ul.prepend(h('li', { 'data-nation': 'econ' }, h('span', { class: 'p-arr86' }, ''), ' The economy: ', V7.econCells(R, n.y, v)));
      box.appendChild(h('section', { 'data-lw-section': s.k }, h('h2', { class: 'cw-h2' }, s.h), ul));
    }
    doc.appendChild(box);
    doc.appendChild(h('p', { class: 'cw-note', style: 'margin:8px 0 0' }, 'Only what the government’s statisticians and the press of the day could measure. An arrow shows the change since last year; it says nothing of whether the change is good, or for whom.'));
    return doc;
  };
  /* the Situation tab: one line in place of v1.76's panel */
  const pick = ['pay', 'unemp', 'poverty', 'own', 'insured', 'prisons'];
  const WORD = { pay: 'pay', unemp: 'out of work', poverty: 'the poor', own: 'homeowners', insured: 'the uninsured', prisons: 'the prisons' };
  V6.nation = (R, y) => {
    if (!R || !R.lw86) return null;
    const n = natAt(R, y);
    if (!n) return null;
    const all = n.secs.flatMap((s) => s.lines);
    const moved = pick.map((k) => all.find((l) => l.k === k)).filter((l) => l && l.a).map((l) => `${WORD[l.k]} ${ARR[String(l.a)]}`);
    return h('section', { class: 'cw-box p-natline86', 'data-nation-line': String(n.y) },
      h('p', { class: 'cw-p', style: 'margin:0' }, h('b', {}, 'The state of the nation: '), moved.length ? `since last year, ${moved.join(', ')}. ` : 'little changed since last year. ',
        h('button', { type: 'button', class: 'cw-linkbtn', 'data-open-nation': '', onclick: () => S.go({ run: 'live', y, s: 'nation', i: null }) }, 'How the country lives'),
        ' · ', h('button', { type: 'button', class: 'cw-linkbtn', 'data-open-families': '', onclick: () => S.go({ run: 'live', y, s: 'families', i: null }) }, 'Families to follow')));
  };
  /* the rail: one line */
  const glance0 = S.glance;
  if (glance0) S.glance = (R, y) => {
    const g = glance0(R, y);
    if (!g || !R || R.id !== 'live' || !natAt(R, y)) return g;
    const ul = g.querySelector('.p-glist') || g.querySelector('ul');
    if (ul && !ul.querySelector('[data-glance=nation]')) ul.appendChild(h('li', { 'data-glance': 'nation' }, h('button', { type: 'button', onclick: () => S.go({ run: 'live', y, s: 'nation', i: null }) },
      h('span', { class: 'k' }, 'The nation'), h('span', { class: 'w' }, 'how people live: work, homes, health, who is left out'))));
    return g;
  };

  /* ---------------------------------------------------------------------------------------------- 2, 3 the families and their letters */
  const cardAt = (f, y) => { const vs = (f.cards || []).filter((c) => c[0] <= y); return vs.length ? vs[vs.length - 1][1] : null; };
  const letterEl = (lt) => h('blockquote', { class: 'p-letter86', 'data-letter86': lt.act || '' }, h('p', { class: 'cw-p', style: 'margin:0' }, lt.text), h('p', { class: 'cw-note', style: 'margin:4px 0 0;font-style:normal' }, `— ${lt.sign}`));
  S.screens.families = (R, y) => {
    const F = R.fam86 || [];
    const doc = h('article', { class: 'cw cw-doc', 'data-screen': 'families', 'aria-label': `Families to follow, ${y}` }, S.mast(R, y, 'Situation'),
      h('p', { class: 'cw-label', style: 'margin:0' }, `Families to follow · ${y}`), h('h1', { class: 'cw-h1' }, 'How ordinary families are living'), sub(R, y, 'families'),
      h('p', { class: 'cw-note' }, 'Each family stands at the middle of its group: its life changes when the group’s does. When an act of government changes it, the family may write to the President.'));
    for (const f of F) {
      const c = cardAt(f, y);
      if (!c) continue;
      const now = (f.ch || []).filter((x) => x.y === y || x.y === y - 1);
      const past = (f.ch || []).filter((x) => x.y < y - 1);
      doc.appendChild(h('section', { class: 'p-fam86', 'data-family': f.key, 'aria-label': f.label },
        h('h2', { class: 'cw-h2', style: 'margin:0' }, `${f.label}: ${f.name}`),
        h('p', { class: 'cw-p', style: 'margin:2px 0' }, `${c.who}, ${c.where}.`),
        h('dl', { class: 'cw-p', style: 'margin:4px 0' }, [['Work', c.work], ['Home', c.home], ['Health', c.health], ['The children', c.kids], ['Care', c.care]]
          .filter((x) => x[1]).map(([k, t]) => [h('dt', {}, k), h('dd', { 'data-card86': k }, t)])),
        now.length ? h('div', { 'data-thisyear86': '' }, h('p', { class: 'cw-label', style: 'margin:6px 0 2px' }, 'This year'),
          now.map((x) => h('div', {}, h('p', { class: 'cw-p', style: 'margin:2px 0' }, `${x.y}: ${x.line} `, x.cause ? ['Because of ', causeBtn(x.cause), '.'] : null),
            x.letter ? letterEl(x.letter) : null))) : null,
        past.length ? h('details', { class: 's-fold', 'data-past86': String(past.length) }, h('summary', { class: 'cw-label', style: 'cursor:pointer' }, `Their years so far (${past.length})`),
          h('ul', { class: 'cw-p' }, past.map((x) => h('li', {}, `${x.y}: ${x.line}`, x.letter ? letterEl(x.letter) : null)))) : null));
    }
    if (!F.length) doc.appendChild(h('p', { class: 'cw-note' }, 'The families come to the desk after the first year.'));
    return doc;
  };

  /* ---------------------------------------------------------------------------------------------- 4 the snapshots; the pointers */
  const snapEl = (sn) => h('section', { class: 'p-snap86', 'data-snap86': sn.why, 'aria-label': 'How we live now' },
    h('p', { class: 'cw-label', style: 'margin:0' }, `${sn.head} · ${sn.y}`),
    sn.form ? h('p', { class: 'cw-p', style: 'margin:4px 0', 'data-form86': '' }, h('b', {}, 'The family under the new order: '), sn.form) : null,
    (sn.scenes || []).map((x) => h('div', { class: 'scn', 'data-scene86': x.k }, h('p', { class: 'cw-p', style: 'margin:0' }, h('b', {}, `${x.h}. `), x.t),
      h('p', { class: 'p-art86', 'data-art86': '' }, `Illustration: ${x.art}`))),
    h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, h('button', { type: 'button', class: 'cw-linkbtn', onclick: () => S.go({ run: 'live', y: sn.y + 1, s: 'nation', i: null }) }, 'See the state of the nation')));
  const pap0 = M && M.PAPERS && M.PAPERS.paper;   // (the check page, ui/play/check.html, has no milestones)
  if (pap0) M.PAPERS.paper = (R, m) => {
    const doc = pap0(R, m);
    const x = (m || {}).x76 || {};
    if (!doc) return doc;
    for (const [sid, sn] of Object.entries(x.snap86 || {})) {
      const el = doc.querySelector(`[data-sid="${CSS.escape(sid)}"]`);
      if (el && !el.querySelector('[data-snap86]')) el.appendChild(snapEl(sn));
      else if (!el && !doc.querySelector(`[data-snap86-for="${sid}"]`)) { const b = snapEl(sn); b.dataset.snap86For = sid; (doc.querySelector('[data-paper=daily]') || doc).appendChild(b); }
    }
    const fp = x.fam86 || [];
    if (fp.length && !doc.querySelector('[data-fam86]')) {
      const daily = doc.querySelector('[data-paper=daily]') || doc;
      daily.appendChild(h('div', { class: 'cw-box', 'data-fam86': String(fp.length) }, h('p', { class: 'cw-label', style: 'margin:0' }, `The families we follow: ${m.year - 1}`),
        fp.map((p) => h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-famline': p.fam }, h('b', {}, `${p.label} (${p.name}): `), p.line, ' ',
          h('button', { type: 'button', class: 'cw-linkbtn', onclick: () => S.go({ run: 'live', y: m.year - 1, s: 'families', i: null }) }, p.letter ? 'Their card, and their letter to the President' : 'Their card')))));
    }
    return doc;
  };
  const sp0 = M && M.PAPERS && M.PAPERS.setpiece;
  if (sp0) M.PAPERS.setpiece = (R, m) => {
    const doc = sp0(R, m);
    if (doc && m && m.snap86 && !doc.querySelector('[data-snap86]')) doc.appendChild(snapEl(m.snap86));
    return doc;
  };

  /* ---------------------------------------------------------------------------------------------- 5 the end page */
  const ledgerNote86 = 'This run’s readings beside the real record’s own figures (the Census, the Bureau of Labor Statistics, the Bureau of Justice Statistics). The record is the history that happened; it is evidence for the historical route only, not a verdict on this one.';
  const end0 = S.screens.ending;
  if (end0) S.screens.ending = (R, y) => {
    const doc = end0(R, y);
    const L = ((V5.book || {}).end || {}).lived86;
    if (!doc || !L || doc.querySelector('[data-part=lived86]')) return doc;
    const sec = h('section', { 'data-part': 'lived86' }, h('h2', { class: 'cw-h2' }, 'How people lived'),
      h('p', { class: 'cw-note' }, 'The families we followed, and how the country’s life changed over these years.'),
      h('dl', { class: 'p-ends85' }, (L.families || []).map((f) => [h('dt', { 'data-famend': f.key }, `${f.label} (${f.name})`),
        h('dd', { class: 'cw-p' }, f.line, ' ', (f.why || []).length ? ['Because of ', f.why.map((w, i) => [i ? '; ' : '', causeBtn(w)]), '.'] : null)])),
      h('p', { class: 'cw-p', 'data-form86': '' }, h('b', {}, `The family under the ${L.order} order: `), L.form),
      h('table', { class: 'p-arc86', 'data-arc86': String((L.arc || []).length) }, h('thead', {}, h('tr', {}, h('th', {}, 'Reading'), h('th', {}, 'At the first count'), h('th', {}, 'At the end'), h('th', {}, ''))),
        h('tbody', {}, (L.arc || []).map((a) => h('tr', { 'data-arc': a.k }, h('td', {}, a.label), h('td', {}, `${a.v0} (${a.y0})`), h('td', {}, `${a.v1} (${a.y1})`), h('td', {}, a.w))))));
    const bec = doc.querySelector('[data-part=became]'), pres = doc.querySelector('[data-part=presidents]');
    if (bec) bec.after(sec); else if (pres) pres.before(sec); else doc.appendChild(sec);
    const led = doc.querySelector('[data-part=ledger]');
    if (led && (L.beside || []).length && !led.querySelector('[data-beside86]')) {
      led.appendChild(h('details', { 'data-beside86': String(L.beside.length) }, h('summary', { class: 'cw-label', style: 'cursor:pointer' }, 'Beside the record'),
        h('p', { class: 'cw-note' }, ledgerNote86),
        h('table', { class: 'p-arc86' }, h('tbody', {}, L.beside.map((b) => h('tr', {}, h('td', {}, b.label), h('td', {}, String(b.y)), h('td', {}, `this run ${b.game}`), h('td', {}, `the record ${b.record}`)))))));
    }
    return doc;
  };
})();
