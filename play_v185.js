/* v1.85 (the story build; claude/v185_Build_Brief.md, Story_Spec_Decisions ST1-ST12). Display only: every line reads
   what the bridge sends (ui/bridge/story.py through play.py); nothing here reaches the engine. Loaded last, before play.js.
     1 ST2-ST3  "The road back" on the morning-after paper; the network cards' pointer; the convention's recap
     2 ST5      the candidate's past on the convention's result (the other ghosts ride in the stories' own text)
     3 ST8/10   the end page: the run's title, "What became of them", then the Presidents and the existing sections
     4 ST9      the elder statesman on the convention's opening card; the last of a generation in the year-end roundup
     5 ST11     "The story so far", once, on a loaded game's first question
     6 v184_Review 3  secret lines stamped "Classified" or "Exposed YEAR" in the almanac and Memory; every line on the end page
     ST3-ST4 on the dossier: the comeback's chances in words, the memoir, the former President's favorites */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones;
  const V = CW.v175 || {};
  const live = () => ((window.CW_SCREENS || {}).runs || {}).live || null;
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const PW = { D: 'Democrats', R: 'Republicans' };
  const st = document.createElement('style');
  st.textContent = ['.p-road85{border-top:3px double currentColor;padding-top:8px;margin-top:10px}',
    '.p-road85 ul{margin:4px 0;padding-left:1.1em}',
    '.p-stamp85{display:inline-block;border:1.5px solid #9b1c1c;color:#9b1c1c;font-size:11px;font-weight:700;letter-spacing:.06em;padding:0 5px;margin-right:6px;transform:rotate(-1.5deg)}',
    '.p-stamp85.out{border-color:#555;color:#555}',
    '.p-ends85 dt{font-weight:700;margin-top:8px}.p-ends85 dd{margin:2px 0 0 0}',
    '.p-sofar85{border-left:4px solid #1f3a5f;background:#f3f5f8;padding:8px 12px;margin:0 0 10px}'].join('\n');
  document.head.appendChild(st);
  const fig = (fid, name) => (V.figure && (V.figure(fid) || (V.byName && V.byName(name)))) || null;
  const who = (x) => { const d = fig(x.fid, x.name);
    return d && V.open ? h('button', { type: 'button', class: 'cw-linkbtn', 'data-fid': String(x.fid), onclick: () => V.open(d, { role: d.role || d.office, vet: false }) }, x.name) : h('b', {}, x.name); };

  /* ---------------------------------------------------------------------------------------------- 1 the road back */
  const mor0 = M.PAPERS.morning;
  M.PAPERS.morning = (R, m) => {
    const doc = mor0(R, m), r = m.road85;
    if (!doc || !r) return doc;
    const ld = r.leader;
    const head = [ld ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, 'Who leads it now: ', who(ld), `, ${ld.how}.`) : null,
      (r.roads || []).length ? h('div', { 'data-roads': String(r.roads.length) }, h('p', { class: 'cw-label', style: 'margin:6px 0 0' }, 'The roads open to it'),
        h('ul', { class: 'cw-p' }, r.roads.map((x) => h('li', { 'data-road': x.key }, x.line))))
        : h('p', { class: 'cw-p', style: 'margin:6px 0 0', 'data-roads': '0' }, 'No reckoning yet: the same men hold the party, and the way back runs through the next campaign.')];
    const more = h('details', { class: 's-fold' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:4px 0' }, 'Who is in line, the voters it lost, what it still owns'),
      (r.inline || []).length ? h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-inline': String(r.inline.length) }, 'Who is in line: ',
        r.inline.map((x, i) => [i ? '; ' : '', who(x), ` of the ${x.wing}${x.out ? ' (out of favor after the failed program)' : ''}`]), '.') : null,
      h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, (r.lost || []).length ? `The voters it lost since the last election: ${list(r.lost)}.` : 'No group of its voters moved far against it since the last election.'),
      (r.owns || []).length ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `What it still owns: ${list(r.owns)}.`) : null);
    const box = h('section', { class: 'p-clip p-road85', 'data-road85': r.party, 'aria-label': 'The road back' },
      h('p', { class: 'cw-label', style: 'margin:0' }, `The road back for the ${PW[r.party] || r.party}`),
      head, more, h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, 'A beaten party wins seats back, changes its leaders, settles its scores or builds for the long game; none of these roads is sure.'));
    const at = doc.querySelector('[data-part=stories]');
    if (at) at.after(box); else doc.appendChild(box);
    return doc;
  };

  /* the cards: the network cards' pointer back to the defeat; the story so far waits for the screen (5) */
  const hook0 = CW.cardHook;
  CW.cardHook = (card, sel, memo, side) => {
    if (hook0) hook0(card, sel, memo, side);
    const x = (((card.pl || {}).extra || {}).x85) || {};
    if (x.pointer && !memo.querySelector('[data-pointer85]')) {
      const h1 = memo.querySelector('h1');
      const p = h('p', { class: 'cw-note', 'data-pointer85': '' }, x.pointer);
      if (h1) h1.after(p); else memo.prepend(p);
    }
  };

  /* ---------------------------------------------------------------------------------------------- 1, 4 the convention's opening card */
  const conv0 = S.screens.convention;
  S.screens.convention = (R, y, r, ...rest) => {
    const doc = conv0(R, y, r, ...rest);
    const x = ((((r || {}).pl || {}).extra || {}).x85) || {};
    if (doc && (x.recap || x.elder) && !doc.querySelector('[data-conv85]')) {
      const box = h('div', { class: 'cw-box', 'data-conv85': '' },
        x.recap ? h('p', { class: 'cw-p', style: 'margin:0', 'data-recap85': '' }, x.recap) : null,
        x.elder ? h('p', { class: 'cw-p', style: 'margin:' + (x.recap ? '4px' : '0') + ' 0 0', 'data-elder85': '' }, x.elder,
          h('span', { class: 'cw-note' }, ' His word is a signal to the delegates, not a command.')) : null);
      const h1 = doc.querySelector('h1');
      if (h1) h1.after(box); else doc.prepend(box);
    }
    return doc;
  };

  /* ---------------------------------------------------------------------------------------------- 2 G3: the nominee's past */
  const show0 = M.show;
  M.show = (m, R, next, sum) => {
    show0(m, R, next, sum);
    const g = m && m.kind === 'convention' && (m.event || {}).past85;
    if (!g) return;
    const art = document.querySelector('#screen article[data-milestone], #screen .cw-doc');
    if (art && !art.querySelector('[data-past85]')) {
      const foot = art.querySelector('[data-cont-foot]');
      const p = h('p', { class: 'cw-p', 'data-past85': '' }, h('b', {}, 'From his record: '), g);
      if (foot) foot.before(p); else art.appendChild(p);
    }
  };

  /* ---------------------------------------------------------------------------------------------- 4 the last of a generation */
  const pap0 = M.PAPERS.paper;
  M.PAPERS.paper = (R, m) => {
    const doc = pap0(R, m);
    const lg = ((m || {}).x76 || {}).lastgen85;
    if (!doc || !lg) return doc;
    const daily = doc.querySelector('[data-paper=daily]') || doc;
    let box = daily.querySelector('[data-leaving]');
    if (!box) { box = h('div', { class: 'cw-box', 'data-leaving': '0' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Leaving the stage: ${m.year - 1}`)); daily.appendChild(box); }
    box.appendChild(h('p', { class: 'cw-p', style: 'margin:6px 0 0', 'data-lastgen85': String(lg.year) }, lg.line));
    return doc;
  };

  /* ---------------------------------------------------------------------------------------------- ST3, ST4, ST9: the dossier */
  if (V.card) {
    const card0 = V.card;
    V.card = (d, o) => {
      const el = card0(d, o);
      const s = (d || {}).story85;
      if (el && s && !el.querySelector('[data-story85]')) {
        el.appendChild(h('div', { 'data-story85': '' },
          s.memoir ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, s.memoir) : null,
          s.cb ? h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-cb85': '' }, s.cb) : null,
          s.favored ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `Whom he favored at his party’s conventions: ${s.favored}.`) : null));
      }
      return el;
    };
  }

  /* ---------------------------------------------------------------------------------------------- 6 the secret record */
  const stamp = (x, end) => (x.exposed ? h('span', { class: 'p-stamp85 out', 'data-stamp85': 'exposed' }, `EXPOSED ${x.exposed}`)
    : h('span', { class: 'p-stamp85', 'data-stamp85': 'classified' }, end ? 'NEVER EXPOSED' : 'CLASSIFIED'));
  const secAt = (R, y) => (R.sec85 || []).filter((x) => x.year <= y).map((x) => Object.assign({}, x, { exposed: x.exposed && x.exposed <= y ? x.exposed : null }));
  if (V.almanac) {
    const alm0 = V.almanac;
    V.almanac = (R, y) => {
      const E = alm0(R, y);
      if (R.id !== 'live') return E;
      for (const [i, x] of secAt(R, y).entries()) {
        /* v1.92: a standing line's re-ask whose new line is covert action reads "The line is now …", a clause clean()
           drops as machinery, which left the entry empty (labor seed 1 through the page on v1.92's path): said plainly */
        const line = CW.clean(x.line) || CW.clean(String(x.line || '').replace(/\bThe line is now\b/i, 'The new line:')) || String(x.line || '');
        E.push({ id: `secret-${x.year}-${i}`, year: x.year, kind: 'classified', title: `${x.exposed ? `Exposed ${x.exposed}` : 'Classified'}: ${line.slice(0, 80)}`,
          links: [], fields: [['The record', line], ['Its stamp', x.exposed ? `out in the open since ${x.exposed}` : 'still secret: none of this is public']] });
      }
      return E;
    };
  }
  const mem0 = S.screens.memory;
  S.screens.memory = (R, y, ...rest) => {
    const doc = mem0(R, y, ...rest);
    if (!doc || !R || R.id !== 'live') return doc;
    const sec = secAt(R, y);
    if (!sec.length) return doc;
    for (const el of doc.querySelectorAll('li, p')) {   // the chronicle's own lines: each secret one stamped
      if (el.querySelector('[data-stamp85]') || el.closest('.p-almanac')) continue;
      const t = el.textContent;
      const x = sec.find((s) => { const k = CW.clean(s.text).slice(0, 50); return k.length > 20 && t.includes(k); });
      if (x) el.prepend(stamp(x, false));
    }
    return doc;
  };

  /* ---------------------------------------------------------------------------------------------- 3 the end page */
  const go = (lk) => {
    if (lk && lk.alm) {
      S.go({ run: 'live', y: lk.y || 9999, s: 'memory', i: null, tab: 'almanac' });
      setTimeout(() => { const d = document.querySelector(`[data-alm="${CSS.escape(lk.alm)}"]`); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); } }, 50);
    } else if (lk && lk.y) S.go({ run: 'live', y: lk.y, s: 'memory', i: null });
  };
  const cause = (w) => h('button', { type: 'button', class: 'cw-linkbtn', 'data-cause85': String(w.year || ''), onclick: () => go(w.link) }, w.text);
  const end0 = S.screens.ending;
  S.screens.ending = (R, y) => {
    const doc = end0(R, y);
    const E = ((V.book || {}).end || {}).story85;
    if (!doc) return doc;
    const h1 = doc.querySelector('h1');
    if (E && E.title && h1 && !doc.querySelector('[data-title85]')) h1.after(h('p', { class: 'cw-h2', style: 'margin:4px 0 8px', 'data-title85': '' }, E.title));
    if (E && (E.endings || []).length && !doc.querySelector('[data-part=became]')) {
      const sec = h('section', { 'data-part': 'became' }, h('h2', { class: 'cw-h2' }, 'What became of them'),
        h('p', { class: 'cw-note' }, 'Each group’s ending, read from its own record now that the years are over.'),
        h('dl', { class: 'p-ends85' }, E.endings.map((e) => [h('dt', { 'data-ending': e.key }, `${e.group}: ${e.cls}.`),
          h('dd', { class: 'cw-p' }, e.line ? e.line + ' ' : '', (e.why || []).length ? ['Because of ', (e.why || []).map((w, i) => [i ? '; ' : '', cause(w)]), '.'] : null)])));
      const tl = doc.querySelector('[data-part=timeline]'), pres = doc.querySelector('[data-part=presidents]');
      if (tl) { tl.before(sec); if (pres) sec.after(pres); } else if (h1) (doc.querySelector('[data-title85]') || h1).after(sec);
    }
    const sec85 = R && R.id === 'live' ? (R.sec85 || []) : [];
    if (sec85.length && !doc.querySelector('[data-part=secrets85]')) {
      const box = h('details', { 'data-part': 'secrets85', class: 'p-lazy' }, h('summary', { class: 'cw-h2', style: 'cursor:pointer' }, `The secret record (${sec85.length})`),
        h('p', { class: 'cw-note' }, 'Every secret line of these years, stamped: what came out, and when, and what never did.'),
        h('ul', { class: 'cw-p' }, sec85.map((x) => h('li', { 'data-secret85': String(x.year) }, stamp(x, true), `${x.year}: ${CW.clean(x.line)}`))));
      const led = doc.querySelector('[data-part=ledger]');
      if (led) led.before(box); else doc.appendChild(box);
    }
    return doc;
  };

  /* ---------------------------------------------------------------------------------------------- 5 the story so far */
  const SF = CW.story85 = { pending: null, shown: false };
  SF.request = (req) => { const x = ((req || {}).extra || {}).x85 || {}; if (x.so_far && !SF.shown) SF.pending = x.so_far; };
  SF.after = () => {
    const s = SF.pending;
    if (!s || SF.shown) return;
    const scr = document.getElementById('screen');
    if (!scr) return;
    SF.shown = true; SF.pending = null;
    const box = h('section', { class: 'cw-box p-sofar85', 'data-sofar85': String(s.year), 'aria-label': 'The story so far' },
      h('p', { class: 'cw-p', style: 'margin:0' }, `${s.year}. ${CW.sentence(s.orders || '')}`),
      (s.turns || []).length ? h('ul', { class: 'cw-p', style: 'margin:4px 0;padding-left:1.1em' }, s.turns.map((t) => h('li', {},
        h('button', { type: 'button', class: 'cw-linkbtn', onclick: () => S.go({ run: 'live', y: t.year, s: 'memory', i: null }) }, String(t.year)), `: ${CW.clean(t.text)}`,
        t.yours ? h('span', { class: 'p-mark84 yours', style: 'margin-left:6px' }, 'Your decision') : null))) : null,
      s.president ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, s.president) : null,
      (s.party || []).map((t) => h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, t)),
      s.top && s.top.head ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `Last year’s top story (${s.top.year}): ${CW.clean(s.top.head)}.`) : null,
      h('p', { style: 'margin:6px 0 0' }, h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => box.remove() }, 'Read on')));
    scr.prepend(box);
  };
})();
