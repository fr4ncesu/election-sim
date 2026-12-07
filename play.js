/* v1.70 (P-6a; Presentation_Refresh §f P-6; claude/v170_Build_Brief.md Y.2): the game's page. The screens (ui/screens/)
   drawn from the live game in the Worker (ui/bridge/: worker.mjs runs ui/bridge/play.py) instead of recorded runs.

   Each request the game puts to the player arrives with the live run's screen data (the same cut as a recorded run's:
   ui/tools/screens_slice.py) and opens on its screen; that screen's controls answer it (S.live, ui/screens/shell.js).
   The other papers of the run so far stay readable from the tray, the year arrows and the masthead's tabs.
   Here too: the start panel and its settings (follow one party, name the nominees, the chance dial, the period's view
   or the sandbox's exact numbers, text size), save and load, Remove the President, and the play-only papers: the
   standing-order card, the convention's steps after its opening, the running mate's vetting, a name, a pre-game
   question. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, DATA = S.data;
  const Q = new URLSearchParams(location.search);
  const PYODIDE = Q.get('pyodide') || window.CW_PYODIDE || 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
  const PATHS = Object.assign({ worker: '../bridge/worker.mjs', bundle: '../bridge/engine_bundle.json' }, window.CW_PLAY_PATHS || {});   // ui/dist/play/ sets them flat
  const abs = (u) => new URL(u, location.href).href;
  const OPTS = { workerURL: abs(PATHS.worker), indexURL: abs(PYODIDE), bundleURL: abs(PATHS.bundle), path: Q.get('path') || 'auto' };
  S.review = false;   // play: no designer or recorded-run text (Plain_Language_Decisions 7)
  const $ = (id) => document.getElementById(id);
  const P = window.CWPlay = { b: null, info: null, cfg: null, req: null, pl: {}, over: false, removals: [], waiting: false, onrequest: null };

  const PRESETS = [['historical', 'Historical'], ['labor', 'Labor'], ['truman_left', 'Truman left'], ['byrnes', 'Byrnes'],
    ['open', 'Open'], ['accommodation', 'Accommodation'], ['fortress', 'Fortress'], ['rollback', 'Rollback']];
  const HOW = [['resigns', 'Resigns'], ['incapacitated', 'Incapacitated by a health crisis'], ['dies', 'Dies in office']];
  /* v1.72 (PrimPlay 10): the chance dial's three named steps over the same contingency values (a save made with an
     in-between value shows the nearest step with its value: P.chanceStep) */
  const CHANCE = [[0.5, 'Steadier', 'conditions decide more; histories stay closer to their start'],
    [1, 'As tuned', 'the default: what the game’s checks assume'],
    [1.5, 'Wilder', 'more and bigger surprises; histories drift further']];
  P.chanceStep = (c) => { const k = CHANCE.reduce((b, x) => Math.abs(x[0] - c) < Math.abs(b[0] - c) ? x : b); return k[0] === c ? k[1] : `${k[1]} (${c})`; };
  const NAMES_ON = 'On: you name each nominee', NAMES_OFF = 'Off: names drawn at random';

  /* ------------------------------------------------------------------ the status line and the dispatch strip */
  const say = (t) => { $('p-status').textContent = t; };
  function dispatches(list) {
    const box = $('p-note');
    const lines = (list || []).map((t) => String(t).trim()).filter((t) => t && t.length < 300 && t.indexOf('\n') < 0);
    box.hidden = !lines.length;
    S.fill(box, lines.length ? [h('p', { class: 'cw-label', style: 'margin:0' }, 'From the desk'), lines.map((t) => h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, CW.clean(t) || t))] : null);
  }

  /* ------------------------------------------------------------------ the engine */
  function connect() {
    if (P.b) P.b.stop();
    P.info = null;
    const b = P.b = new CWBridge(OPTS);
    say('Loading the engine…');
    b.ready.then((i) => {
      P.info = i;
      say(i.path === 'jspi' ? 'The engine is ready.' : 'The engine is ready. This browser replays the game from its start after each answer, so each answer takes a moment.');
      for (const el of document.querySelectorAll('[data-needs=engine]')) el.disabled = false;
    }, (e) => say('The engine did not load: ' + e.message));
    b.onrequest = (req) => onrequest(req);
    b.ondone = (s) => ondone(s);
    b.onerror = (m) => { P.waiting = false; say('Something went wrong: ' + m); };
    b.onremoval = (k, how) => { P.removals.push([k, how]); paintBar(); };
    return b.ready;
  }

  /* ------------------------------------------------------------------ a request */
  function onrequest(req) {
    P.waiting = false;
    P.req = req;
    if (req.screen) DATA.runs.live = req.screen;
    const R = DATA.runs.live;
    if (R && req.i !== undefined) {
      P.pl[req.i] = { ctx: req.ctx, extra: req.extra, suggested: req.suggested, options: req.options, title: req.title, kind: req.kind, inaug: req.inaug, fork: req.fork };   // v1.83: the fork (the card spine reads it)   // v1.74 (55 m): the incoming term's question
      for (const [k, v] of Object.entries(P.pl)) if (R.requests[k]) R.requests[k].pl = v;
    }
    S.live = { i: req.i === undefined ? -1 : req.i, answer, sign: (sel) => answer(signValue(req, sel)) };
    dispatches(req.tells);
    if (P.done && CW.doneLine) CW.doneLine(P.done);
    P.done = null;
    say(`${req.year || ''} · question ${req.n + 1}`);
    P.mq = (req.milestones || []).slice();   // v1.72 (PrimPlay 15, 19): the stops before this question, in order
    paintBar();
    if (P.onrequest) P.onrequest(req);
    if (CW.v175) CW.v175.request(req);   // v1.75: the record book (people, the war room, legacy) and the versions' answer
    if (CW.story85) CW.story85.request(req);   // v1.85 (ST11): the story so far, once, on a loaded game
    showCurrent();
  }
  /* v1.72: a milestone's paper first, each with Continue; the question opens only after the last */
  function showMilestone(done) {
    const m = P.mq[0], R = DATA.runs.live;
    say(`${m.year || ''} · ${CW.Milestones.label(m)}${P.mq.length > 1 ? ` (${P.mq.length - 1} more before your question)` : ''}`);
    CW.Milestones.show(m, R, () => { P.mq.shift(); if (P.mq.length) showMilestone(done); else { CW.Milestones.clear(); done(); } }, P.summary);
  }
  P.milestones = () => (P.mq || []).slice();
  function signValue(req, sel) {
    if (req.kind === 'reform' || req.kind === 'pregame') return (req.options[sel] || req.options[0]).key;
    return sel;
  }
  function showCurrent() {
    const req = P.req, R = DATA.runs.live;
    if (!req) return;
    if (P.mq && P.mq.length && R) { showMilestone(showCurrent); return; }
    CW.Milestones.clear();
    say(`${req.year || ''} · question ${req.n + 1}`);   // v1.74: the bar names the question again after the stops
    if (!R || req.i === undefined) { pregamePaper(req); return; }
    const r = R.requests[req.i];
    S.show({ run: 'live', y: r.year, s: S.screenFor(r), i: req.i });
    if (CW.story85) CW.story85.after();   // v1.85 (ST11)
    window.scrollTo(0, 0);
  }
  function answer(v) {
    if (!P.req || P.waiting) return;
    /* v1.74 (PrimPlay 55 p): the card's own confirmation, shown with the next paper ("Done: …") */
    const o = typeof v === 'number' && (P.req.options || [])[v];
    P.done = o && ['fork', 'ladder', 'roll', 'agenda', 'nuke', 'stance'].includes(P.req.kind) ? o.label : null;
    P.waiting = true;
    S.live = null;
    P.req = null;
    say('The year moves on…');
    P.b.answer(v === undefined ? null : v);
  }
  P.answer = answer;
  P.showCurrent = showCurrent;

  function ondone(s) {
    P.waiting = false; P.over = true; P.req = null; S.live = null;
    if (s.screen) DATA.runs.live = s.screen;
    P.summary = s;
    if (CW.v175) CW.v175.done(s);   // v1.75 (PrimPlay 51): the end of the run's record
    dispatches([]);
    paintBar();
    const R = DATA.runs.live;
    const toMemory = () => {
      CW.Milestones.clear();
      say(`The game is over: ${s.win.length} elections, the order at the end: ${s.order92}.`);
      if (R && CW.v175) { CW.v175.ending(); return; }   // v1.75 (PrimPlay 51 c): the end-of-run page, for every ending
      if (R) { const ys = S.years('live'); S.show({ run: 'live', y: ys[ys.length - 1], s: 'memory', i: null }); }
    };
    P.mq = CW.v175 ? CW.v175.stops(s.milestones) : (s.milestones || []).slice();   // v1.72 (PrimPlay 15 e): the last stops, then the game's end (v1.75: the nuclear ending's set piece before it)
    if (R && P.mq.length) showMilestone(toMemory); else toMemory();
  }

  /* ------------------------------------------------------------------ the pre-game question (asked before the run exists) */
  function pregamePaper(req) {
    const card = { title: req.title, kind: 'fork', year: 1948, preview: false, planned: null, ctx: { president: null, term: null, actors: {} }, pl: { extra: req.extra || null },   // v1.77 (R21): what each option moves
      options: req.options.map((o) => ({ label: o.label, stakes: o.stakes ? { pro: o.stakes.pro, con: o.stakes.con, gains: o.stakes.gains, loses: o.stakes.loses } : null })) };
    const doc = CW.decisionCard(card, { selected: Math.max(0, req.options.findIndex((o) => o.key === req.suggested)), onSign: (sel) => answer(req.options[sel].key) });
    S.fill($('screen'), h('div', { class: 's-desk' }, h('div', { class: 's-main' }, doc)));
  }

  const foot = (note, ...btns) => h('div', { class: 'cw-foot cw-dbl' }, h('span', { class: 'cw-note', style: 'max-width:46ch' }, note || ''), h('span', { class: 'cw-row', style: 'align-items:center;gap:8px;flex-wrap:wrap' }, btns));

  /* ------------------------------------------------------------------ the play bar: back to the question, save, settings, remove */
  function paintBar() {
    const live = !!P.req;
    $('p-back').disabled = !live;
    $('p-save').disabled = !(live || P.over);
    $('p-remove').disabled = !live || P.req.i === undefined;
    const out = (DATA.runs.live || {}).outside || [];
    const pend = P.removals.length > out.length;
    $('p-flag').hidden = !(out.length || pend);
    $('p-flag').textContent = pend ? 'A removal is waiting for the turn of the year' : 'This run left its own logic: the player removed a President';
  }
  $('p-back').addEventListener('click', () => showCurrent());
  $('p-save').addEventListener('click', async () => {
    const sv = await P.b.save();
    const txt = JSON.stringify(sv);
    $('p-saved').value = txt;
    $('p-savebox').hidden = false;
    const a = $('p-download');
    try { a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = `cold-war-game-${sv.preset}-${sv.seed}-${(sv.answers || []).length}.json`; a.hidden = false; } catch (e) { a.hidden = true; }
  });
  $('p-saveclose').addEventListener('click', () => { $('p-savebox').hidden = true; });

  /* Remove the President (Identity_Decisions 21) */
  $('p-remove').addEventListener('click', () => { $('p-removebox').hidden = false; });
  $('p-removeno').addEventListener('click', () => { $('p-removebox').hidden = true; });
  $('p-removeyes').addEventListener('click', () => {
    const how = (document.querySelector('input[name=p-how]:checked') || {}).value || 'resigns';
    $('p-removebox').hidden = true;
    P.b.remove(how);
  });

  /* text size: the page only (not part of a save) */
  const sizes = { normal: '1', large: '1.15', larger: '1.3' };
  function setSize(k) {
    document.body.style.zoom = sizes[k] || '1';
    try { localStorage.setItem('cw-size', k); } catch (e) { /* none */ }
    for (const b of document.querySelectorAll('[data-size]')) b.setAttribute('aria-pressed', String(b.dataset.size === k));
  }
  for (const b of document.querySelectorAll('[data-size]')) b.addEventListener('click', () => setSize(b.dataset.size));
  let s0 = 'normal'; try { s0 = localStorage.getItem('cw-size') || 'normal'; } catch (e) { /* none */ }
  setSize(s0);

  /* ------------------------------------------------------------------ the start panel */
  function startPanel() {
    const f = { preset: 'historical', seed: 1 + Math.floor(Math.random() * 999), contingency: 1, follow: 'D', names: false, view: 'period', role: 'champion' };
    const lab = (t, el) => h('label', { style: 'display:grid;gap:4px;margin:10px 0' }, h('span', { class: 'cw-label' }, t), el);
    const inputStyle = 'min-height:44px;font:inherit;border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:4px 8px;max-width:100%';
    const choice = (name, items, cur, set) => h('fieldset', { class: 'cw-ledger' }, h('legend', { class: 'cw-label' }, items.legend),
      items.map(([v, t, small]) => h('label', { class: 'cw-opt' + (v === cur ? ' sel' : ''), 'data-value': String(v) }, h('input', { type: 'radio', name, value: String(v), checked: v === cur, onchange: (e) => {
        set(v);   /* v1.72 (PrimPlay 11): the checked option is marked, and stays marked when focus moves */
        for (const l of e.target.closest('fieldset').querySelectorAll('.cw-opt')) l.classList.toggle('sel', l.querySelector('input').checked);
      } }), h('span', { class: 'lab' }, h('b', {}, t), small ? h('small', {}, small) : null))));
    const namesState = h('small', { 'data-state': 'names' }, NAMES_OFF);
    /* v1.74 (PrimPlay 55 a): at Wide the start screen is centred and uses the width: a title band, the settings in
       columns, a short "how the game works" panel beside them, Start and Load at the foot; 700 and 480 px keep the column */
    const sec = (...kids) => h('section', { class: 'p-start-sec' }, kids);
    const doc = h('article', { class: 'cw cw-doc p-start', 'data-screen': 'start', 'aria-label': 'A new game' },
      h('div', { class: 'p-start-band' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Cold War elections, 1948 to 1992'),
        h('h1', { class: 'cw-h1' }, 'A new game'),
        h('p', { class: 'cw-p' }, 'You play your party’s champion: its President in office, its contender at nomination time. You set his program and answer his questions. Every candidate is fictional. The game runs from 1948 to 1992.')),
      h('div', { class: 'p-start-grid' },
        sec(lab('Where the game starts', h('select', { style: inputStyle, onchange: (e) => { f.preset = e.target.value; } }, PRESETS.map(([v, t]) => h('option', { value: v }, t)))),
          lab('Game number (the same number plays the same game)', h('input', { type: 'number', min: 1, value: f.seed, style: inputStyle, oninput: (e) => { f.seed = Math.max(1, +e.target.value || 1); } })),
          choice('p-chance', Object.assign(CHANCE.map(([v, t, small]) => [v, t, small]), { legend: 'Chance: how much luck decides close contests' }), f.contingency, (v) => { f.contingency = v; })),
        sec(choice('p-follow', Object.assign([['D', 'Follow the Democrats', 'their conventions, running mates and party reform come to you'], ['R', 'Follow the Republicans', 'theirs come to you'],
          ['both', 'Follow both parties', 'about twice the nominating papers']], { legend: 'Follow one party' }), f.follow, (v) => { f.follow = v; }),
          h('fieldset', { class: 'cw-ledger' }, h('legend', { class: 'cw-label' }, 'Names'),
            h('label', { class: 'cw-opt cw-switch' }, h('input', { type: 'checkbox', role: 'switch', 'aria-checked': 'false', onchange: (e) => { f.names = e.target.checked; e.target.setAttribute('aria-checked', String(f.names)); namesState.textContent = f.names ? NAMES_ON : NAMES_OFF; } }),
              h('span', { class: 'lab' }, h('b', {}, 'Name the nominees'), namesState)))),
        sec(choice('p-view', Object.assign([['period', 'The period’s view', 'polls and estimates with their error, insiders’ judgments as words'], ['exact', 'Exact numbers (sandbox)', 'every estimate at its true value']], { legend: 'What you see' }), f.view, (v) => { f.view = v; }),
          h('fieldset', { class: 'cw-ledger', 'data-role92': '' }, h('legend', { class: 'cw-label' }, 'Your part'),   // v1.92 (PC1): the champion by default; the kingmaker stays
            h('label', { class: 'cw-opt cw-switch' }, h('input', { type: 'checkbox', role: 'switch', 'aria-checked': 'false', onchange: (e) => { f.role = e.target.checked ? 'kingmaker' : 'champion'; e.target.setAttribute('aria-checked', String(e.target.checked)); } }),
              h('span', { class: 'lab' }, h('b', {}, 'Play as the kingmaker'), h('small', {}, 'no man of your own')))),
          h('p', { class: 'cw-note' }, 'Text size: the A buttons in the bar above.'),
          h('p', { class: 'cw-note', style: 'margin:4px 0 0', 'data-howlose85': '' }, h('b', {}, 'Losing isn’t the end: '), 'a beaten party wins back seats, changes its leaders, settles its scores or builds for the long game.')),   // v1.85 (ST2): beside the panel, which is at its height at 1280 × 800
        h('aside', { class: 'p-start-how', 'aria-label': 'How the game works' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'How the game works'),
          h('ul', { class: 'cw-p' },
            h('li', {}, h('b', {}, 'You are your party’s champion. '), 'In office you set your President’s program; his circle sits at the table. The other party’s President decides for himself. The kingmaker answers every card.'),
            h('li', {}, h('b', {}, 'On the desk '), '(the left rail): the question in front of you, this year’s papers, and what is coming.'),
            h('li', {}, h('b', {}, 'The paper '), '(the centre): each year opens with the morning paper; big moments get a page of their own.'),
            h('li', {}, h('b', {}, 'At a glance '), '(the right rail): approval, the economy, Congress, the world, the sides close to acting.'),
            h('li', {}, h('b', {}, 'Standing orders: '), 'a line you set once for a kind of decision; your staff answers by it and asks again only when conditions change.')))),
      h('div', { class: 'p-start-foot' },
        foot('', h('button', { type: 'button', class: 'cw-btn', 'data-needs': 'engine', disabled: !P.info, onclick: () => begin({ preset: f.preset, seed: f.seed, contingency: f.contingency, settings: { follow: f.follow, names: f.names, view: f.view, role: f.role } }) }, 'Start the game')),
        h('details', { class: 'p-start-load' }, h('summary', { class: 'cw-btn ghost', style: 'display:inline-flex;align-items:center;cursor:pointer' }, 'Load a saved game'),
          h('textarea', { id: 'p-loadtext', rows: 4, style: 'width:100%;box-sizing:border-box;font:13px/1.3 monospace;margin-top:8px', placeholder: 'Paste a saved game here, or open its file below.' }),
          h('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'A saved game’s file', onchange: async (e) => { const fl = e.target.files[0]; if (fl) $('p-loadtext').value = await fl.text(); } }),
          foot('', h('button', { type: 'button', class: 'cw-btn ghost', 'data-needs': 'engine', disabled: !P.info, onclick: () => load($('p-loadtext').value) }, 'Load this game')))));
    S.fill($('screen'), h('div', { class: 'p-startwrap' }, doc));
  }

  function begin(cfg) {
    P.cfg = cfg; P.over = false; P.pl = {}; P.removals = (cfg.removals || []).slice(); P.req = null;
    DATA.runs.live = null;
    say('The game begins…');
    P.waiting = true;
    P.b.play(cfg);
  }
  /* v1.75 (Fix3 §7 item 1): every save carries the build it was made on; a save from before v1.74 (no stamp: v1.73 and
     earlier saved none) is converted in the Worker first (the one-bill questions v1.74 added answered "push it", as the
     older build did, its "push neither" answers kept as they were), and the loader says so plainly */
  const BUILD = P.BUILD = 'v1.97-b';   // v1.97-b F3 on and the signer's credit at the campaign (batch; legacy key f397); v1.97 the war step (batch; legacy key ws97); v1.96-b Statecraft build 1c-ii part 2 (legacy key pg96b; written as v1.81-b was); v1.96 Statecraft build 1c-ii (legacy key pg96); v1.95 Statecraft build 1c-iii-b (legacy key sh95); v1.94 Statecraft build 1c-iii-a (legacy key br94); v1.93 Statecraft build 1c-i (legacy key sc93); v1.92 Statecraft build 1b (legacy key sc92); v1.83: was left at v1.77 since that build; v1.86 the lived-world build; v1.87 the China build; v1.88 the board build (legacy key b88); v1.89 MW.1a (legacy key mw89); v1.90 MW.1b (legacy key co90); v1.91 Statecraft build 1a (legacy key sc91)
  const olderBuild = (b) => { if (!b) return true; const v = String(b).replace(/^v/, '').split('-')[0].split('.').map(Number); return v[0] < 1 || (v[0] === 1 && v[1] < 74); };
  function loadNote(parts) {
    const box = $('p-loadnote');
    if (!box) return;
    box.hidden = !parts;
    S.fill(box, parts ? [h('p', { class: 'cw-label', style: 'margin:0' }, 'About this saved game'), parts,
      h('button', { type: 'button', class: 'cw-btn ghost', style: 'margin-top:6px', onclick: () => { box.hidden = true; } }, 'Close')] : null);
  }
  function load(txt, asIs) {
    let sv;
    try { sv = JSON.parse(txt); } catch (e) { say('That is not a saved game.'); return; }
    if (!sv || !sv.preset || !Array.isArray(sv.answers)) { say('That is not a saved game.'); return; }
    const b = sv.build;
    if (!asIs && olderBuild(b)) {
      say('Converting a game saved on an earlier build…');
      P.b.convert(sv).then((cv) => {
        const n = ((cv && cv.converted) || {}).asks || 0;
        loadNote([h('p', { class: 'cw-p', 'data-loadnote': 'converted' }, `This game was saved ${b ? 'on ' + b : 'before saves carried their build (v1.73 or earlier)'}. It now plays on ${BUILD}: `
          + `${n === 0 ? 'no' : n} one-bill question${n === 1 ? '' : 's'} that build never asked ${n === 1 ? 'is' : 'are'} answered “push it”, as it did, and any “push neither” you chose keeps the meaning it had then. `
          + `Your game is the same game. Saving it again stamps it ${BUILD}.`),
          b ? null : h('p', { class: 'cw-p' }, 'Saved it on v1.74? ', h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => { P.req = null; load(txt, true); } }, 'Load it as a v1.74 save'))]);
        begin(Object.assign(cv, { hist_at: cv.answers.length }));
      });
      return;
    }
    loadNote(asIs && !b ? [h('p', { class: 'cw-p', 'data-loadnote': 'v174' }, `Loaded as a game saved on v1.74, as it is. Saving it again stamps it ${BUILD}.`)]
      : b && b !== BUILD ? [h('p', { class: 'cw-p', 'data-loadnote': 'other' }, `This game was saved on ${b}; this page is ${BUILD}. It loads as it is${olderBuild(b) ? '' : ', but if the two builds differ in what they ask, it may part from your game'}.`)] : null);
    begin(Object.assign(sv, { hist_at: sv.answers.length }));   // v1.75: the first question after the load carries the past years' files
  }
  P.begin = begin; P.load = load; P.connect = connect;

  $('p-new').addEventListener('click', () => { P.req = null; S.live = null; P.over = false; paintBar(); startPanel(); });
  startPanel();
  paintBar();
  connect();
})();
