/* s.1 (P-4a, v1.55): the screen shell. Plain script, no framework; runs from file://.
   The masthead (the year, the President, his term) heads every document, as the canvas agreed; its tabs move between
   screens (Situation is the desk; Congress, Coalition, World and Memory their own screens: the last three P-4b's). The desk lays
   the documents out as panels: the screen's document at the review width, the year's papers (the in-tray) beside it
   on a wide desk and under it on a narrow one. The drawer above the desk picks a recorded run and a year.

   Navigation paints directly; the location hash (#run=…&y=…&s=…&i=…) is kept as a bookmark where the browser allows it
   (opened from file://, a link with one lands on that screen), and the checks visit every screen through CW.S.show.
   CW.S.screenFor(request) names the screen a request opens on; CW.S.render(state) draws it and returns the document. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, DATA = window.CW_SCREENS;
  CW.setNames(DATA.names);
  const S = CW.S = { data: DATA, screens: {} };
  /* v1.65 (Plain_Language_Decisions 7): designer and recorded-run text shows on the screens page only. In play (the
     page opened with ?play) it is not drawn: S.rec(...) gives null there. */
  S.review = !new URLSearchParams(location.search).has('play');
  S.rec = (node) => (S.review ? node : null);
  const MARKS = CW.MARKS;

  /* fill(el, ...kids): replace el's children; arrays flatten, null and false are skipped (replaceChildren would print them) */
  S.fill = (el, ...kids) => { el.replaceChildren(); for (const k of kids.flat(Infinity)) if (k !== null && k !== undefined && k !== false) el.append(k); return el; };
  S.run = (id) => DATA.runs[id];
  S.runIds = () => Object.keys(DATA.runs);
  S.runLabel = (id) => { const R = S.run(id); return `${R.preset === 'labor' ? 'Labor' : 'Historical'} route · seed ${R.seed}`; };
  S.years = (id) => Object.keys(S.run(id).years).map(Number).sort((a, b) => a - b);
  S.ctx = (R, y) => (R.years[String(y)] || {}).ctx || {};
  S.view = (R, j) => (j === null || j === undefined ? null : R.views[j]);
  /* the masthead's President: the one sitting when the paper was asked (the recorder reads it), else the year's */
  S.ctxOf = (R, y, r) => { const c = Object.assign({}, S.ctx(R, y)); if (r && r.sit) Object.assign(c, { president: r.sit, term: r.sit.term }); return c; };
  S.mastCtx = (R, y, r) => {
    const c = S.ctxOf(R, y, r);
    let pres = c.president, term = c.term, elect = null;
    /* v1.74 (PrimPlay 55 g): on the game page a stop carries the President the engine had sitting at that point and the
       President-elect from the night to the inauguration (ui/bridge/play.py stamps each stop; S.mastAt while it shows),
       and a question asked after the inauguration reads the new year and the new President. The cause of the bug:
       v1.72's rule below read `q.sitting` on the screen data, where the slice names the field `sit`, so it never fired,
       and an election year's context is the snapshot taken after the count (the winner); the slice swaps in last year's
       President only when last year is in the run, never for the first election. */
    const at = R.id === 'live' ? S.mastAt : null;
    const inaug = r && r.pl && r.pl.inaug;
    if (at && at.sit) return { year: at.year || y, president: at.sit, term: at.sit.term, elect: at.elect && at.elect.name !== at.sit.name ? at.elect.name : null };
    if (inaug) return { year: inaug, president: r.sit || pres, term: (r.sit || {}).term || term, elect: null };
    /* v1.72 (PrimPlay 15, 37's note): in a live game, from the election night until the inauguration the masthead keeps
       the sitting President and names the President-elect (the engine seats the winner at the count) */
    const n = R.id === 'live' && (R.nights || {})[String(y)];
    if (n && n.result) {
      const w = String(n.result[n.result.winner] || '').replace(/\s*\(.*$/, '');
      const fq = R.requests.find((q) => q.year === y && (q.sit || q.sitting));
      const first = fq ? fq.sit || fq.sitting : null;
      /* v1.91: a successor who took the oath earlier in the election year (sitting at its conventions, which come before
         the count) and then won is the President, not the President-elect (play_check labor1 on v1.91's path: Ashby
         succeeded in 1960, Sandberg in 1964 before the conventions, and the masthead named Sandberg "President-elect") */
      const seated = R.requests.some((q) => q.year === y && (q.kind === 'convention' || q.kind === 'vp') && ((q.sit || q.sitting) || {}).name === w);
      if (first && w && w !== first.name && !seated) { elect = w; if (pres && pres.name === w) { pres = first; term = first.term || term; } }
    }
    return { year: y, president: pres, term, elect };
  };
  S.mast = (R, y, tab, r) => CW.masthead(Object.assign(S.mastCtx(R, y, r), { tab: tab || 'Situation' }));
  S.mastAt = null;

  /* P-4b: the old-line Republicans (Insurgency_Mirror_Probe option 3; R2 decisions, mirror 6), a display label only: in a
     year the Republicans lead on civil rights, the South's Republican House members show as old-line Republicans. The
     engine keeps them Taft or Sun Belt Republicans. oldLine(R, e, seats) splits a House by faction; oldLineStates the
     House lens's delegations. e is the House's election year. */
  S.SOUTH = DATA.tiles.filter((t) => t.region === 'S').map((t) => t.ab);
  const RF = ['EastR', 'TaftR', 'SunR'];
  S.rown = (R, e) => !!(((R.years[String(e)] || {}).rd || {}).rown);
  S.oldLineStates = (R, e) => {
    const hs = (R.house || {})[String(e)];
    if (!hs) return null;
    if (!S.rown(R, e)) return hs;
    const out = {};
    for (const [ab, f] of Object.entries(hs)) {
      if (!S.SOUTH.includes(ab)) { out[ab] = f; continue; }
      const g = {}; let n = 0;
      for (const [k, v] of Object.entries(f)) if (RF.includes(k)) n += v; else g[k] = v;
      if (n) g.OldR = n;
      out[ab] = g;
    }
    return out;
  };
  S.oldLine = (R, e, seats) => {
    const hs = (R.house || {})[String(e)];
    if (!hs || !S.rown(R, e)) return seats;
    const out = Object.assign({}, seats);
    let n = 0;
    for (const ab of S.SOUTH) for (const k of RF) { const v = (hs[ab] || {})[k] || 0; if (v) { out[k] = (out[k] || 0) - v; n += v; } }
    for (const k of RF) if (out[k] <= 0) delete out[k];
    if (n) out.OldR = n;
    return out;
  };
  /* v1.66 (Senate_Build_Brief 5): the Senate lens's seats with the old-line label as on the House (display only) */
  S.oldLineSenate = (R, e) => {
    const ss = (R.senate || {})[String(e)];
    if (!ss) return null;
    if (!S.rown(R, e)) return ss;
    const out = {};
    for (const [ab, seats] of Object.entries(ss)) out[ab] = S.SOUTH.includes(ab) ? seats.map((x) => (RF.includes(x[0]) ? ['OldR'].concat(x.slice(1)) : x)) : seats;
    return out;
  };
  /* v1.66: the delegations map with a House | Senate switch (the coalition page and Congress); e the election year */
  S.chamberMap = (R, e) => {
    const dele = S.oldLineStates(R, e), sen = S.oldLineSenate(R, e);
    if (!dele && !sen) return null;
    const info = (R.years[String(e)] || {}).info;
    const st = { c: dele ? 'house' : 'senate' };
    const slot = h('div', {});
    const draw = () => {
      const lz = st.c === 'house' ? CW.lens.house(dele, info, S.data.tiles, e) : CW.lens.senate(sen, info, S.data.tiles, e);
      S.fill(slot, CW.tileMap(Object.assign({ tiles: S.data.tiles }, lz, { title: st.c === 'house' ? `The House delegations · elected ${e}` : `The senators, state by state · after the ${e} election` })));
    };
    const opts = [['house', 'House delegations', dele], ['senate', 'Senators', sen]].filter((o) => o[2]);
    const btns = opts.map(([c, t]) => h('button', { type: 'button', class: 'cw-btn ghost', 'aria-pressed': String(c === st.c),
      onclick: (ev) => { st.c = c; for (const b of btns) b.setAttribute('aria-pressed', String(b === ev.currentTarget)); draw(); } }, t));
    draw();
    return h('div', { class: 's-chmap' }, opts.length > 1 ? h('div', { class: 's-push', role: 'group', 'aria-label': 'Which chamber the map shows' }, btns) : null, slot);
  };
  S.OLD_NOTE = 'Old-line Republicans: the South’s Republican members in a year the Republicans lead on civil rights, as the period knew them (the Black-and-tan and old-line factions). A label on this screen only: in Congress they vote as Taft or Sun Belt Republicans.';

  /* P-4b: a headline for a reading screen outside Congress and the nominations: wings and factions are named only in
     their places (Presentation_Plan §5.1), so a parenthesis naming one goes, and a line still naming one is dropped */
  S.plainVoc = (text) => {
    const N = CW.names(), names = Object.values(N.wings || {}).concat(Object.values(N.factions || {})).filter((x) => typeof x === 'string')
      .flatMap((x) => [x, x.replace(/s$/, '')]);
    const hit = (t) => names.some((n) => new RegExp('\\b' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(t));
    let t = CW.clean(text || '');
    t = t.replace(/\s*\(([^()]*)\)/g, (m, inner) => (hit(inner) ? '' : m)).trim();
    return t && !hit(t) ? t : '';
  };

  /* the term a year belongs to (R.terms: [fid, name, party, wing, term, first, last]) */
  S.termOf = (R, y) => (R.terms || []).find((t) => t[5] <= y && y <= t[6]) || null;
  /* v1.61 (Review_Decisions 5): a presidency's political time as the engine read it across the term: the record
     (rd.pt) of the latest year that names this President, its labels with their years, what he built and the other
     side's order he presided over. Shown only at the run's end (Memory and the term report hold it back alike). */
  S.ptFor = (R, name, from, to) => {
    let best = null;
    for (const [yy, x] of Object.entries(R.years)) {
      const p = (x.rd || {}).pt;
      if (!p || !p.segs || String(p.president || '') !== String(name || '').replace(/\s*\(.*\)$/, '')) continue;
      if (p.start > to + 1 || p.end < from - 1) continue;
      if (!best || p.end > best.end) best = p;
    }
    return best;
  };
  S.ptView = (p, from, to) => {
    const U = (g, k) => ((CW.names().ui || {})[g] || {})[k] || k;
    if (!p) return h('span', { class: 'cw-note' }, '–');
    const yrs = (a, b) => (a === b ? String(a) : `${a}–${String(b).slice(-2)}`);
    const last = p.segs[p.segs.length - 1][0];
    /* the engine counts a presidency from its election year (the year-end snapshot); the screens from inauguration:
       the first label starts and the last ends with the term as the masthead shows it */
    const segs = p.segs.map(([l, a, b2], k) => [l, k === 0 && from ? Math.max(a, from) : a, k === p.segs.length - 1 && to ? Math.max(b2, to) : b2]).filter(([, a, b2]) => a <= b2);
    if (!segs.length) segs.push([last, from, to]);
    return h('span', {}, segs.map(([l, a, b], k) => [k ? ', then ' : '', h('span', { class: 'cw-est-word' }, U('ptime', l)), segs.length > 1 ? ` (${yrs(a, b)})` : '']),
      h('span', { class: 'cw-note' }, ': ' + U('ptime_meaning', last) +
        (p.built ? `; built the ${CW.nm('orders', p.built)} order (${p.built_year})` : '') +
        (p.presided ? `; ${(CW.names().ui || {}).ptime_presided || 'presided over the installation of the other side’s order'}: the ${CW.nm('orders', p.presided)} order (${p.presided_year})` : '')));
  };
  S.surname = (s) => String(s || '').replace(/\s*\(.*\)$/, '').split(' ').slice(-1)[0];

  /* a request as the kit's decision card wants it: the views, the year's context, the cells expanded */
  S.card = (R, r) => {
    const c = Object.assign({}, r);
    c.view = S.view(R, r.vi);
    c.prev = S.view(R, r.pvi);
    c.ctx = S.ctxOf(R, r.year, r);
    if (r.pl && r.pl.inaug) c.year = r.pl.inaug;   // v1.74 (PrimPlay 55 m): the incoming term's question reads the new year
    c.actors = {};
    for (const [k, a] of Object.entries(r.actors || {})) c.actors[k] = { tier: a.tier, cells: a.cells.map(([m, s]) => ({ mark: MARKS[m], reason: R.strings[s] })) };
    /* v1.65 (decision 12): on the agenda's card each bill carries what it does, why it is on the list, who gains and
       loses, and the whip count's outlook if you push it hardest (choosing a bill is pushing it) */
    if (r.kind === 'agenda' && r.agenda) {
      c.options = c.options.map((op) => {
        const b = r.agenda.eligible.find((x) => x.picked && x.name === op.label);
        if (!b) return op;
        const w = (b.whip || {}).push || (b.whip || {}).free;
        return Object.assign({}, op, { bill: { does: b.does, why: S.whyText(b.why), gains: b.gains, loses: b.loses, whip: w ? S.whipLine(w) : null } });
      });
    }
    return c;
  };
  /* a whip count in one line: each chamber's outlook, the estimate with its band against the votes needed */
  S.outlook = (est, need) => (!est ? null : est.value - est.band >= need ? 'likely to clear' : est.value + est.band < need ? 'likely to fall short' : 'too close to call');
  S.whipLine = (w) => {
    const one = (t, x) => `${t} ${S.outlook(x.est, x.need)} (${Math.round(x.est.value)} ± ${Math.round(x.est.band)} yes, ${x.need} needed)`;
    return `if you push it hardest: ${one('the House', w.house)}; ${one('the Senate', w.senate)}${w.senate.cloture ? ', a filibuster likely' : ''}.`;
  };

  /* v1.70 (P-6a): live play. ui/play/play.js sets S.live = {i, answer(value), sign(sel)} while the page holds the open
     request: the screen drawing that request wires its controls to the game; every other paper is the record. */
  S.live = null;
  S.isLive = (r) => !!(S.live && r && r.i === S.live.i);

  /* which screen a request opens on (v1.70: a live game's own papers too: the standing-order card, the convention's
     steps after the opening, the running mate's vetting, a name, all drawn by ui/play/play.js) */
  S.screenFor = (r) => {
    if (r.kind === 'stance' && S.screens.stance) return 'stance';
    if (r.kind === 'convention') return r.conv || !S.screens.convstep ? 'convention' : 'convstep';
    if (r.kind === 'vp') return (r.vp && r.vp.shortlist && r.vp.shortlist.length) || !S.screens.vpstep ? 'vp' : 'vpstep';
    if (r.kind === 'name') return S.isLive(r) && S.screens.nameplay ? 'nameplay' : 'names';
    return r.reask ? 'reask' : 'decision';
  };
  const KIND = { fork: 'Decision', ladder: 'Theater crisis', roll: 'Decision', reform: 'Party reform', agenda: 'The agenda', stance: 'Standing order', nuke: 'Decision', pregame: 'Decision' };
  const answerOf = (r) => {
    if (r.kind === 'vp') { const o = (r.options || []).find((x) => x.key === r.answer); return o ? 'chose ' + o.label : null; }
    if (typeof r.answer === 'number' && r.options && r.options[r.answer]) return (r.preview ? 'planned: ' : 'answered: ') + r.options[r.answer].label;
    if (typeof r.answer === 'boolean' && r.options) return 'answered: ' + r.options[r.answer ? 0 : 1].label;
    return null;
  };

  /* the year's papers, in the order the desk met them */
  S.items = (id, y) => {
    const R = S.run(id), out = [];
    const reqs = R.requests.filter((r) => r.year === y);
    let names = 0;
    for (const r of reqs) {
      const s = S.screenFor(r);
      if (s === 'names') { names++; continue; }
      if (s === 'convstep' || s === 'vpstep' || s === 'nameplay') {   // v1.70: a live game's step: listed while it is open
        if (S.isLive(r)) out.push({ s, i: r.i, k: r.kind === 'vp' ? 'Running mate' : r.kind === 'name' ? 'Name' : 'Convention', t: CW.clean(r.title) || r.title, a: null });
        continue;
      }
      if (r.kind === 'convention') {
        out.push({ s, i: r.i, k: 'Convention', t: `${CW.party(r.conv.party)} convention`, a: r.conv.reformed ? 'primaries and caucuses' : 'brokers and the unit rule' });
        continue;
      }
      if (r.kind === 'vp') { out.push({ s, i: r.i, k: 'Running mate', t: r.title, a: answerOf(r) }); continue; }
      out.push({ s, i: r.i, k: r.reask ? 'Re-ask' : r.preview ? 'Preview' : KIND[r.kind] || 'Decision', t: CW.clean(r.title) || r.title, a: answerOf(r) });
    }
    if (names) out.push({ s: 'names', k: 'Names', t: `${names} nominee${names > 1 ? 's' : ''} named`, a: 'random by default' });
    out.push({ s: 'congress', k: 'Congress', t: y % 2 && reqs.some((r) => r.kind === 'agenda' && r.agenda) ? 'The agenda and the whip count' : 'The chamber', a: null });
    if (R.nights[String(y)]) {
      out.push({ s: 'campaign', k: 'Campaign weeks', t: `Labor Day to the eve, ${y}`, a: null });
      out.push({ s: 'night', k: 'Election night', t: `The returns, ${y}`, a: null });
    }
    const tm = S.termOf(R, y);
    if (tm && tm[6] === y && tm[5] < y) out.push({ s: 'term', k: 'Term report', t: `${S.surname(tm[1])} (${tm[2]}), ${CW.ordinal(tm[4])} term, ${tm[5]}–${tm[6]}`, a: null });
    return out;
  };

  /* ---------------------------------------------------------------- the drawer, the desk and the tray */
  const state = { run: S.runIds()[0], y: null, s: 'desk', i: null };
  const parse = () => {
    const q = new URLSearchParams(location.hash.slice(1));
    if (q.get('run') && DATA.runs[q.get('run')]) state.run = q.get('run');
    const ys = S.years(state.run);
    state.y = Number(q.get('y')) && ys.includes(Number(q.get('y'))) ? Number(q.get('y')) : (state.y && ys.includes(state.y) ? state.y : ys[0]);
    state.s = q.get('s') || 'desk';
    state.i = q.get('i') !== null && q.get('i') !== '' ? Number(q.get('i')) : null;
    if (state.i !== null && S.run(state.run).requests[state.i]) state.y = S.run(state.run).requests[state.i].year;   // a paper sets its year
  };
  S.go = (st) => {
    Object.assign(state, st);
    const q = new URLSearchParams({ run: state.run, y: state.y, s: state.s });
    if (state.i !== null && state.i !== undefined) q.set('i', state.i);
    try { history.replaceState(null, '', '#' + q.toString()); } catch (e) { /* a sandboxed frame may refuse: the page still moves */ }
    paint();
  };

  function tray(R, y) {
    const items = S.items(state.run, y);
    return h('aside', { class: 'cw cw-doc s-tray', 'aria-label': 'The year’s papers' },
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `On the desk · ${y}`), h('span', { class: 'cw-chip' }, `${items.length} papers`)),
      h('ol', {}, items.map((it) => h('li', {}, h('button', { type: 'button', 'aria-current': String(it.s === state.s && (it.i === undefined || it.i === state.i)),
        onclick: () => S.go({ s: it.s, i: it.i === undefined ? null : it.i }) },
        h('span', { class: 't' }, h('span', { class: 'k' }, it.k + ' · '), it.t, it.a ? h('span', { class: 'a' }, CW.clean(it.a) || it.a) : null))))));
  }

  /* the desk's overview of a year (Situation with no paper picked): the gauges and the papers */
  S.screens.desk = (R, y) => {
    const yr = R.years[String(y)], v = S.view(R, yr.vi), pv = S.view(R, (R.years[String(y - 1)] || {}).vi);
    const items = S.items(state.run, y).filter((x) => x.s !== 'congress');
    const paper = R.id === 'live' && window.CWPlay && (CWPlay.papers || {})[y] && CW.Milestones && CW.Milestones.PAPERS.paper;   // v1.73 (PrimPlay 17, 18)
    return h('article', { class: 'cw cw-doc', 'data-screen': 'desk', 'aria-label': `The desk, ${y}` },
      S.mast(R, y, 'Situation'),
      paper ? h('details', { open: true, 'data-paper-front': '' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, `The morning paper, ${y}`),
        Array.from(CW.Milestones.PAPERS.paper(R, CWPlay.papers[y]).children).slice(1)) : null,
      h('p', { class: 'cw-label', style: 'margin:0' }, yr.asof ? `The situation so far in ${y} (the latest reading; the change is since the end of ${y - 1})` : `The situation at the end of ${y}`),
      v ? CW.gaugesFrom(v, pv) : null,
      h('h2', { class: 'cw-h2', style: 'margin-top:14px' }, items.length ? `${items.length} paper${items.length > 1 ? 's' : ''} came to the desk this year` : 'Nothing came to the desk this year'),
      h('p', { class: 'cw-note' }, 'Open one from the papers beside the desk, or pick another year above.'));
  };
  /* render(state) → the screen's document (and the tray), or throws */
  S.render = (st) => {
    const R = S.run(st.run), y = st.y;
    const fn = S.screens[st.s] || S.screens.desk;
    const r = st.i !== null && st.i !== undefined ? R.requests[st.i] : null;
    return fn(R, y, r, st);
  };

  const root = document.getElementById('screen');
  function draw() {
    parse();
    paint();
  }
  /* show(st): draw a state directly, without the hash (the checks visit every screen this way) */
  S.show = (st) => { Object.assign(state, { i: null, tab: null }, st); paint(); return root; };
  /* v1.74 (PrimPlay 55 e): a paper that is not one of the run's screens (a milestone's: the newspaper, a set piece, a
     result) drawn in the same frame as every screen: the desk's tray on one side, the glance on the other at Wide */
  S.showDoc = (doc, y) => {
    Object.assign(state, { y, s: 'paper', i: null, tab: null }, DATA.runs.live ? { run: 'live' } : {});
    const R = S.run(state.run);
    syncDrawer();
    CW.closeSlip();
    root.replaceChildren(h('div', { class: 's-desk' }, h('div', { class: 's-main' }, doc), tray(R, y)));
    if (S.decorate) { try { S.decorate(root.firstChild, R, state); } catch (e) { console.error(e); } }
    glossNow();
    return root;
  };
  function paint() {
    const R = S.run(state.run);
    syncDrawer();
    let doc;
    try {
      doc = S.render(state);
    } catch (e) {
      doc = h('article', { class: 'cw cw-doc', 'data-screen': 'error' }, h('p', { class: 'cw-p' }, 'This paper could not be drawn: ' + e.message));
      console.error(e);
      S.lastError = e;
    }
    CW.closeSlip();
    root.replaceChildren(h('div', { class: 's-desk' }, h('div', { class: 's-main' }, doc), tray(R, state.y)));
    if (S.decorate) { try { S.decorate(root.firstChild, R, state); } catch (e) { console.error(e); } }   // v1.73 (PrimPlay 18): the game page's rails
    glossNow();
    document.title = `${state.y} · ${S.runLabel(state.run)} · Elections Sim screens`;
  }
  /* v1.65: plain words (kit gloss.js) after every draw, and after a screen redraws itself (a card's option, a ballot) */
  let pend = false;
  const obs = new MutationObserver(() => { if (!pend) { pend = true; queueMicrotask(() => { pend = false; glossNow(); }); } });
  function glossNow() {
    obs.disconnect();
    try { const m = root.querySelector('.s-main'); if (m) CW.gloss(m); } finally { obs.observe(root, { childList: true, subtree: true }); }
  }

  /* the masthead's tabs: every tab is a screen (Coalition, World and Memory since P-4b) */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('.cw-mast nav a');
    if (!a) return;
    e.preventDefault();
    const tab = a.textContent;
    if (tab === 'Situation') S.go({ s: 'desk', i: null });
    else S.go({ s: tab.toLowerCase(), i: null });
  });

  const runSel = document.getElementById('s-run'), yearSel = document.getElementById('s-year');
  for (const id of S.runIds()) runSel.appendChild(h('option', { value: id }, S.runLabel(id)));
  function syncDrawer() {
    runSel.value = state.run;
    yearSel.replaceChildren(...S.years(state.run).map((y) => h('option', { value: y, selected: y === state.y }, String(y))));
  }
  runSel.addEventListener('change', () => S.go({ run: runSel.value, s: 'desk', i: null }));
  yearSel.addEventListener('change', () => S.go({ y: Number(yearSel.value), s: 'desk', i: null }));
  const step = (d) => { const ys = S.years(state.run), k = ys.indexOf(state.y) + d; if (k >= 0 && k < ys.length) S.go({ y: ys[k], s: 'desk', i: null }); };
  document.getElementById('s-prev').addEventListener('click', () => step(-1));
  document.getElementById('s-next').addEventListener('click', () => step(1));
  const rv = document.getElementById('s-review');
  if (rv) rv.addEventListener('click', () => S.go({ s: 'review', i: null }));
  /* v1.65 (Plain_Language_Decisions 1): the Guide switch (the "for you" lines inline; on for a first run, then
     remembered) and the glossary page */
  const gd = document.getElementById('s-guide');
  if (gd) { gd.checked = CW.guideOn(); gd.addEventListener('change', () => { CW.setGuide(gd.checked); paint(); }); }
  const gl = document.getElementById('s-glossary');
  if (gl) gl.addEventListener('click', () => CW.glossaryPage(null));
  if (!S.review) { const r2 = document.getElementById('s-review'); if (r2) r2.closest('.grp').hidden = true; }

  /* the width switch: the review panel (700 px), narrow (480 px), wide (the tray as a column) */
  const setW = (w) => { document.body.dataset.w = w; for (const b of document.querySelectorAll('[data-setw]')) b.setAttribute('aria-pressed', String(b.dataset.setw === w)); try { localStorage.setItem('cw-sw', w); } catch (e) { /* none */ } };
  for (const b of document.querySelectorAll('[data-setw]')) b.addEventListener('click', () => setW(b.dataset.setw));
  /* v1.73 (PrimPlay 18): on the game page Wide is the default on a computer (a window 1,100 px or wider) */
  let w0 = !S.review && window.innerWidth >= 1100 ? 'wide' : '700'; try { w0 = localStorage.getItem('cw-sw') || w0; } catch (e) { /* none */ }
  setW(new URLSearchParams(location.search).get('w') || w0);

  window.addEventListener('hashchange', draw);
  S.start = () => draw();
})();
