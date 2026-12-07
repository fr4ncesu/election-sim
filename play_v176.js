/* v1.76 (the news-stand and the readable world; claude/v176_Build_Brief.md; PrimPlay_Decisions 55 o with Frances's
   revisions; Labor_Run_Notes §1, §6, §7 items 2 and 5, §9, §10, §14, §15, §16 c and f, §17; Bills_Decisions 7; Fix4 §7
   items 1 and 5). Drawn from ui/bridge/stand.py's readers (each paper's `stand` and `x76`, each year's `x73.x76` and
   `x73.sbline`, each request's `book.leaders`, the opening card's `extra.chances`, the `program` and `verdict` stops).
   Loaded after play_v175.js, before play.js. Page only.

   1 The news-stand: the year's paper as fictional mastheads clicked through as tabs; each story printed once in its home
     paper, the national daily's front page summing up the biggest; every story that follows from your decisions tagged
     with its ▲/▼ and listed in the daily's index; the interest papers' own takes in their voice, linked to the story.
   2 The new stories: the Cold War's end; the structural changes with the new totals (and the half-circle's, the tally's
     and the map's notes); Sun Belt capital's drivers; the new administration's program and its verdict; the labor left's
     bolt; issue ownership and its hand-overs; the "push neither" line on the agenda card.
   3 Trends you can't miss: sized, tinted arrows on every gauge (the rail, the paper's numbers, the gauges), a rail line
     and a story for a large move, and the parties' "runs on" strips from a year before each election.
   4 The state of the nation on the Situation tab. 5 Each candidate's chances on the convention's opening card.
   6 Every country's leader on the World tab and the People tab's "abroad". */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones;
  const PLAY = () => window.CWPlay || {};
  const clean = (t) => CW.clean(t) || String(t || '');
  const sent = (t) => CW.sentence(clean(t));
  const up = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const V5 = CW.v175 || {};
  const V = CW.v176 = { leaders: {}, tab: {} };
  const sandbox = () => ((PLAY().cfg || {}).settings || {}).view === 'sandbox';
  const x76 = (R, y) => (((R.years || {})[String(y)] || {}).x73 || {}).x76 || null;
  const ISS = () => (CW.names().issues || {});

  /* ---------------------------------------------------------------- the store */
  const req0 = V5.request;
  if (V5.request) {
    V5.request = (req) => {
      req0(req);
      const L = (req._late || {}).leaders || {};
      for (const [k, v] of Object.entries(L)) if (!V.leaders[k]) V.leaders[k] = v;
      const b = req.book || {};
      if (b.leaders) V.leaders[String(b.leaders.year)] = b.leaders;
      V.req = req;
    };
  }
  const done0 = V5.done;
  if (V5.done) V5.done = (s) => { done0(s); const be = s.book_end || {}; for (const [k, v] of Object.entries(be.lead_hist || {})) V.leaders[k] = v; if (be.leaders) V.leaders[String(be.leaders.year)] = be.leaders; };
  V.leadersAt0 = (y) => { const ks = Object.keys(V.leaders).map(Number).filter((k) => k <= y).sort((a, b) => a - b); return ks.length ? V.leaders[String(ks[ks.length - 1])] : null; };
  /* v1.97 (the light page set's v1.76 check): a leader whose whole time fell between two of the player's questions is read,
     for his own years, from a later year's list of past leaders, so each name changes at its own event */
  V.leadersAt = (y) => {
    const L = V.leadersAt0(y);
    if (!L) return L;
    let out = L;
    for (const k of Object.keys(V.leaders).map(Number).filter((k) => k > y).sort((a, b) => a - b))
      for (const [c, p] of Object.entries(V.leaders[String(k)].powers || {}))
        for (const hh of (p && p.hist) || []) {
          const cur = (out.powers || {})[c];
          if (cur && hh.since != null && hh.since <= y && hh.until > y && hh.since > (cur.since == null ? -1 : cur.since)) {
            if (out === L) out = Object.assign({}, L, { powers: Object.assign({}, L.powers) });
            out.powers[c] = Object.assign({}, cur, { name: hh.name, title: hh.title || cur.title, since: hh.since, how: p.how, line: null,
              hist: (p.hist || []).filter((x) => x.until != null && x.until <= hh.since) });
          }
        }
    return out;
  };

  /* ---------------------------------------------------------------- 3: the sized, tinted arrows (§15) */
  /* per-gauge cuts for a small, large and exceptional move, from the 1948–92 record's year-on-year spreads (Gallup's
     yearly approval moves; the BLS's unemployment and prices; the national accounts' growth; union membership's and the
     wage share's yearly changes); word scales move by steps */
  const CUTS = { approval: [2, 6, 12], unemp: [0.3, 1, 2], infl: [0.5, 1.5, 3], growth: [0.5, 1.5, 3], union: [0.5, 1.5, 3],
    ws: [0.5, 1.5, 3], pop: [0.5, 1.5, 3], word: [1, 2, 3] };
  const NAMES = { approval: 'approval', unemp: 'unemployment', infl: 'inflation', growth: 'growth', union: 'union membership', ws: 'the workers’ share',
    pop: 'the population', tension: 'tension', order: 'the order’s strain', capital: 'capital’s restlessness', detente: 'détente' };
  /* what a move means for the President (55 q's tints): +1 good when it rises, −1 bad when it rises, 0 plain ink */
  const MEANS = (key, ctx) => ({ approval: 1, unemp: -1, infl: -1, growth: 1, tension: -1, order: -1, capital: -1, detente: 0, pop: 0,
    union: ctx && ctx.labor > 0.2 ? 1 : ctx && ctx.labor < -0.2 ? -1 : 0, ws: ctx && ctx.labor > 0.2 ? 1 : ctx && ctx.labor < -0.2 ? -1 : 0 })[key] || 0;
  V.size = (key, d) => { const c = CUTS[key] || CUTS.word; const a = Math.abs(d); return a < c[0] * 0.999 ? 0 : a < c[1] ? 1 : a < c[2] ? 2 : 3; };
  V.arrow = (key, now, prev, ctx) => {
    if (now === null || now === undefined || prev === null || prev === undefined || isNaN(+now) || isNaN(+prev)) return null;
    const d = +now - +prev, n = V.size(key, d);
    if (!n) return h('span', { class: 'p-arr flat', 'data-arrow': key, 'data-size': '0', 'aria-label': `${NAMES[key] || key}: steady` }, '–');
    const m = MEANS(key, ctx) * Math.sign(d);
    const word = ['', '', ' sharply', ' exceptionally'][n];
    const tint = m > 0 ? 'good' : m < 0 ? 'bad' : 'plain';
    return h('span', { class: `p-arr ${tint}`, 'data-arrow': key, 'data-size': String(n), 'data-tint': tint, title: `${up(NAMES[key] || key)} ${d > 0 ? 'up' : 'down'}${word}${m ? (m > 0 ? ': good for the President' : ': bad for the President') : ''}`,
      'aria-label': `${NAMES[key] || key} ${d > 0 ? 'up' : 'down'}${word}${m ? (m > 0 ? ', good for the President' : ', bad for the President') : ''}` }, (d > 0 ? '▲' : '▼').repeat(n));
  };
  const wordIdx = (scale, w) => { const xs = (CW.names().words || {})[scale] || []; const i = xs.indexOf(w); return i < 0 ? null : i; };
  V.ctxOf = (R, y) => { const x = x76(R, y); return { labor: x ? x.pres_labor : 0, party: x ? x.pres_party : null }; };
  /* every gauge's reading this year and last, by key */
  V.readings = (R, y) => {
    const v = S.view(R, ((R.years[String(y)] || {}).vi)), p = S.view(R, ((R.years[String(y - 1)] || {}).vi));
    if (!v) return null;
    const x = x76(R, y) || {}, xp = x76(R, y - 1) || {};
    const ex = v.exact || {}, pex = (p && p.exact) || {};
    const pair = (a, b) => [a, b];
    const out = {
      approval: pair(v.estimate.approval.value, p && p.estimate.approval.value),
      unemp: pair(ex.unemployment, pex.unemployment), infl: pair(ex.inflation, pex.inflation), growth: pair(ex.growth, pex.growth),
      union: pair(x.union, xp.union), ws: pair(x.ws === undefined ? null : 100 * x.ws, xp.ws === undefined ? null : 100 * xp.ws),
      pop: pair(x.pop, xp.pop && x.pop ? xp.pop : null),
    };
    for (const k of ['tension', 'order', 'capital', 'detente']) out[k] = pair(wordIdx(k, v.words[k]), p ? wordIdx(k, p.words[k]) : null);
    return out;
  };
  const ARROW_KEY = (k) => (['tension', 'order', 'capital', 'detente'].includes(k) ? 'word' : k);
  V.arrowFor = (R, y, k) => {
    const r = V.readings(R, y);
    if (!r || !r[k]) return null;
    let [a, b] = r[k];
    if (k === 'pop' && a && b) { b = 100; a = 100 * a / r.pop[1]; }   // the population: its growth in percent
    const el = V.arrow(ARROW_KEY(k) === 'word' ? 'word' : k, a, b, V.ctxOf(R, y));
    if (el && ARROW_KEY(k) === 'word') { el.dataset.arrow = k; el.setAttribute('aria-label', el.getAttribute('aria-label').replace('word', NAMES[k])); }
    if (el && ARROW_KEY(k) === 'word') {   // a word scale's tint follows its own meaning
      const d = a - b, m = MEANS(k, V.ctxOf(R, y)) * Math.sign(d);
      el.classList.remove('good', 'bad', 'plain'); el.classList.add(m > 0 ? 'good' : m < 0 ? 'bad' : 'plain'); el.dataset.tint = m > 0 ? 'good' : m < 0 ? 'bad' : 'plain';
    }
    return el;
  };
  /* a large or exceptional move: a line in the rail and a story in the paper */
  const MOVE_WORDS = { approval: ['The President’s approval climbs', 'The President’s approval slides'], unemp: ['Unemployment jumps', 'Unemployment falls'],
    infl: ['Prices surge', 'Inflation cools'], growth: ['Growth picks up', 'Growth slows'], union: ['Union membership grows', 'Union membership falls'],
    ws: ['Workers’ share of income rises', 'Workers’ share of income falls'] };
  const FMT = { approval: (x) => `${Math.round(x)}`, unemp: (x) => `${(+x).toFixed(1)}%`, infl: (x) => `${(+x).toFixed(1)}%`, growth: (x) => `${(+x).toFixed(1)}%`,
    union: (x) => `${(+x).toFixed(1)}%`, ws: (x) => `${(+x).toFixed(1)}%` };
  V.bigMoves = (R, y) => {
    const r = V.readings(R, y);
    if (!r) return [];
    const out = [];
    for (const k of Object.keys(MOVE_WORDS)) {
      const [a, b] = r[k] || [];
      if (a === null || a === undefined || b === null || b === undefined) continue;
      const n = V.size(k, a - b);
      if (n >= 2) out.push({ key: k, size: n, text: `${MOVE_WORDS[k][a > b ? 0 : 1]}${n === 3 ? ' sharply' : ''}: ${FMT[k](b)} → ${FMT[k](a)}`, arrow: V.arrow(k, a, b, V.ctxOf(R, y)) });
    }
    return out;
  };

  /* the rail: arrows on every gauge, the big moves, the parties' strips */
  const glance0 = S.glance;
  S.glance = (R, y) => {
    const g = glance0(R, y);
    if (!g || R.id !== 'live') return g;
    const add = (key, ...ks) => { const li = g.querySelector(`[data-glance=${key}] .w`); if (li) for (const k of ks) { const a = V.arrowFor(R, y, k); if (a) li.append(' ', a); } };
    add('approval', 'approval'); add('economy', 'unemp', 'infl', 'growth'); add('tension', 'tension'); add('order', 'order'); add('capital', 'capital');
    const mv = V.bigMoves(R, y);
    if (mv.length) g.appendChild(h('div', { 'data-glance': 'moves' }, h('p', { class: 'cw-label', style: 'margin:10px 0 2px' }, 'Big moves this year'),
      h('ul', { class: 'p-glist' }, mv.map((m) => h('li', { 'data-move': m.key }, h('span', { class: 'w' }, m.arrow, ' ', m.text))))));
    const st = V.strips(R, y, true);
    if (st) g.appendChild(st);
    return g;
  };
  /* §15: "The opposition runs on" and "Your party runs on", from a year before each election */
  V.strips = (R, y, compact) => {
    if (!(y % 4 === 3 || y % 4 === 0)) return null;
    const x = x76(R, y), xp = x76(R, y - 1);
    if (!x) return null;
    const pres = x.pres_party || 'D', opp = pres === 'D' ? 'R' : 'D';
    const fol = ((PLAY().cfg || {}).settings || {}).follow;
    const mine = fol === 'D' || fol === 'R' ? fol : pres;
    const other = mine === 'D' ? 'R' : 'D';
    const salW = (v) => (v > 0.2 ? 'high on voters’ minds' : v > 0.12 ? 'on voters’ minds' : 'a lesser worry');
    const row = (party) => {
      const iss = (x.runs || {})[party] || [];
      const ch = (x.charges || []).filter((c) => c.against && c.against !== party);
      const items = iss.map((i) => {
        const s = (x.sal || {})[i], sp = xp && (xp.sal || {})[i];
        return h('li', { 'data-runs': i }, h('b', {}, (ISS()[i] || i)), `: ${CW.party(party)}s own it; ${salW(s)}`, sp !== undefined && s !== undefined ? [' ', V.arrow('word', Math.round(s * 40), Math.round(sp * 40), {}) || ''] : null);
      }).concat(ch.map((c) => h('li', { 'data-charge': c.key }, h('b', {}, `The charge: ${c.name}`), ` (since ${c.since})`)));
      return items.length ? items : [h('li', {}, 'no issue of its own stands out yet')];
    };
    return h('div', { class: compact ? '' : 'cw-box', 'data-glance': 'strips', 'data-strips': '' },
      h('p', { class: 'cw-label', style: 'margin:10px 0 2px' }, mine === pres ? 'The opposition runs on' : 'The party in the White House runs on'),
      h('ul', { class: 'p-glist p-strip-list', 'data-side': other }, row(other)),
      h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, 'Your party runs on'),
      h('ul', { class: 'p-glist p-strip-list', 'data-side': mine }, row(mine)));
  };
  /* the gauges (Situation): an arrow on each */
  const gf0 = CW.gaugesFrom;
  CW.gaugesFrom = (v, prev) => {
    const g = gf0(v, prev);
    const R = S.data && S.data.runs && S.data.runs.live;
    const y = V._gy;
    if (!R || !y) return g;
    const map = { Approval: ['approval'], Unemployment: ['unemp'], Inflation: ['infl'], Growth: ['growth'], Tension: ['tension'], 'Détente': ['detente'], 'The order': ['order'], 'Capital’s mood': ['capital'], 'Capital': ['capital'] };
    for (const gg of g.querySelectorAll('.cw-gauge')) {
      const lab = (gg.querySelector('.cw-label') || {}).textContent || '';
      const ks = map[lab.trim()];
      const w = gg.querySelector('.w');
      if (ks && w) for (const k of ks) { const a = V.arrowFor(R, y, k); if (a) w.append(' ', a); }
    }
    return g;
  };

  /* ---------------------------------------------------------------- 4: the state of the nation (§16 f) */
  const STRAIN = { K: 'unrest on the shop floor', C: 'foreign competition', X: 'the grievances of those shut out', W: 'war-weariness', F: 'the strain on money and prices', I: 'inequality and household debt' };
  const sw = (x) => (x < 0.1 ? 'slight' : x < 0.3 ? 'noticeable' : x < 0.55 ? 'serious' : 'severe');
  V.nation = (R, y) => {
    const x = x76(R, y), xp = x76(R, y - 1);
    if (!x) return null;
    const v = S.view(R, (R.years[String(y)] || {}).vi);
    const row = (k, label, val, key) => h('div', { class: 'p-nat', 'data-nation': k }, h('dt', {}, label), h('dd', {}, val, ' ', key ? (V.arrowFor(R, y, key) || '') : ''));
    const growth = xp && xp.pop ? 100 * (x.pop / xp.pop - 1) : null;
    const st = x.strain || {};
    const top = Object.entries(st).filter(([k, val]) => val >= 0.1 && STRAIN[k]).sort((a, b) => b[1] - a[1]);
    return h('section', { class: 'cw-box p-nation', 'data-panel': 'nation', 'aria-label': 'The state of the nation' },
      h('h2', { class: 'cw-h2', style: 'margin:0 0 4px' }, `The state of the nation · ${y}`),
      h('dl', { class: 'p-natl' },
        row('pop', 'Population', `${Math.round(x.pop)} million${growth !== null ? `, growing ${growth.toFixed(1)}% a year` : ''}`, 'pop'),
        row('ws', 'Workers’ share of income', `${(100 * x.ws).toFixed(0)} cents of each dollar the economy earns`, 'ws'),
        row('ineq', 'Inequality', `${sw(st.I || 0)} strain${(st.I || 0) >= 0.1 ? ': household debt is standing in for wages' : ''}`, null),
        row('union', 'Union membership', `${(+x.union).toFixed(0)}% of workers`, 'union'),
        v ? row('econ', 'The economy', CW.econPhrase ? CW.econPhrase(v.exact) : `${v.exact.unemployment}% out of work`, 'growth') : null,
        row('order', 'The order’s strains', top.length ? top.map(([k, val]) => `${STRAIN[k]} ${sw(val)}`).join('; ') : 'none worth the name', 'order')),
      h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'Only what the government’s own statisticians and the press could measure; the arrows show the change since last year.'),
      sandbox() ? h('p', { class: 'cw-note' }, `Sandbox: strains ${Object.entries(st).map(([k, val]) => `${k} ${(+val).toFixed(2)}`).join(', ')}; wage share ${(+x.ws).toFixed(3)}.`) : null);
  };
  const desk0 = S.screens.desk;
  S.screens.desk = (R, y, r, st) => {
    V._gy = y;
    const doc = desk0(R, y, r, st);
    V._gy = null;
    if (doc && R.id === 'live') {
      const n = V.nation(R, y);
      const gs = doc.querySelector('.cw-gauges');
      if (n) { if (gs) gs.after(n); else doc.appendChild(n); }
      const s2 = V.strips(R, y, false);
      if (s2) (n || gs || doc.lastChild).after(s2);
    }
    return doc;
  };

  /* ---------------------------------------------------------------- 1: the news-stand (55 o) */
  const BAD = /\b(fails?|falls?|collaps|defeat|lost|lose|scandal|crushed|blame|fiasco|stalls|recession|slump|strike|riots?|walk out|bolts|deadlock|veto holds|overrid)/i;
  const GOOD = /\b(passed|passes|holds|ratif|wins?|succeed|survives|signed|recover|broken|agree|settle)/i;
  const tone = (t) => (BAD.test(t) ? 'bad news' : GOOD.test(t) ? 'good news' : null);

  function storyEl(s, m, R) {
    const t = tone(s.text), by = s.by;
    const kids = [h('h3', { class: 'p-head', 'data-head': '' }, sent(s.head).replace(/\.$/, '')),
      h('p', { class: 'cw-p', style: 'margin:2px 0 0', 'data-story': '' }, sent(s.text), s.status ? ` Where it stands now: ${s.status}.` : '')];
    const x = m.x76 || {};
    const rv = (x.reversal || {})[String(s.id)];
    if (rv) kids.push(h('p', { class: 'cw-note', style: 'margin:2px 0 0', 'data-reversal': '' }, rv));
    if (s.structural) {   // §6: the new totals and lines
      const b = s.structural.board || {};
      kids.push(h('div', { class: 'p-struct', 'data-structural': s.kind },
        (s.structural.lines || []).map((l) => h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, l)),
        h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `The board now: ${b.states} states, a Senate of ${b.senate}, a House of ${b.house}, ${b.ev} electoral votes (${b.ev_maj} to win).`)));
    }
    if (s.kind === 'cold_war_ends' && x.cold_war) {   // §1
      const c = x.cold_war;
      kids.push(h('div', { class: 'p-struct', 'data-coldwar': '' }, h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, h('b', {}, 'The Cold War is over. '), `It ended ${c.how}.`),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, c.moscow), h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, `In Washington: ${c.wash}`)));
    }
    if ((s.gains || []).length || (s.loses || []).length) kids.push(h('p', { class: 'cw-note', style: 'margin:2px 0 0', 'data-who': '' },
      (s.gains || []).length ? `▲ ${s.gains.slice(0, 3).join(', ')}` : '', (s.gains || []).length && (s.loses || []).length ? '  ' : '', (s.loses || []).length ? `▼ ${s.loses.slice(0, 3).join(', ')}` : ''));
    let cls = 'p-clip';
    const attrs = { 'data-sid': String(s.id), 'data-kind': s.kind };
    if (by) {   // 55 o: "Follows your …" and good or bad for the President, marked on the story itself
      const tag = by.desk ? 'Follows your standing order: your staff decided it' : `Follows your ${by.year} answer: ${clean(by.answer)}`;
      cls += ' p-tag ' + (t === 'good news' ? 'p-good' : t === 'bad news' ? 'p-bad' : '');
      attrs['data-yours'] = ''; attrs['data-tone'] = t || '';
      kids.unshift(h('p', { class: 'p-tagline', style: 'margin:0' }, t ? h('span', { class: 'p-mark', 'aria-label': t }, t === 'good news' ? '▲' : '▼') : null, ' ', tag));
    }
    return h('div', Object.assign({ class: cls }, attrs), kids);
  }

  function numbers(R, y) {   // the numbers strip, every gauge with its sized arrow (the readings at the end of last year)
    const v = S.view(R, (R.years[String(y - 1)] || {}).vi);
    if (!v) return null;
    const ex = v.exact || {};
    const cell = (k, w, key) => h('div', {}, h('b', {}, k), w, ' ', key ? (V.arrowFor(R, y - 1, key) || '') : '');
    return h('div', { class: 'p-strip', 'data-part': 'numbers', role: 'group', 'aria-label': 'The numbers' },
      cell('Approval', `${v.estimate.approval.value} ±${v.estimate.approval.band}`, 'approval'),
      cell('Prices', `up ${(+ex.inflation).toFixed(1)}% a year`, 'infl'), cell('Jobs', `${(+ex.unemployment).toFixed(1)}% out of work`, 'unemp'),
      cell('Growth', `growth ${(+ex.growth).toFixed(1)}%`, 'growth'), cell('Tension', v.words.tension, 'tension'),
      cell('The order', v.words.order, 'order'), cell('Capital’s mood', v.words.capital, 'capital'));
  }

  function panel(R, m, p, ctx) {
    const st = m.stand, y = m.year;
    const box = h('section', { class: 'p-paperpanel', 'data-paper': p.key, role: 'tabpanel', 'aria-label': p.name });
    const meta = (st.mastheads || []).find((x) => x.key === p.key) || p;
    box.appendChild(h('div', { class: 'p-masthead' }, h('p', { class: 'p-mh-name' }, p.name), h('p', { class: 'cw-label', style: 'margin:0' }, `${p.city} · ${p.every} · New Year, ${y}`),
      h('p', { class: 'cw-note', style: 'margin:2px 0 6px' }, meta.beat)));
    const big = p.stories.filter((s) => (s.impact || 0) >= 4 || s.by || s.struct || s.lead);
    const small = p.stories.filter((s) => !big.includes(s));
    const byId = ctx.byId;
    if (p.key === 'daily') {
      const fr = st.front || [];
      if (fr.length) {
        const top = byId[fr[0].ref];
        box.appendChild(h('h1', { class: 'cw-h1 p-banner', 'data-part': 'banner' }, sent(fr[0].head).replace(/\.$/, '')));
        box.appendChild(h('div', { class: 'p-cols', 'data-part': 'front' }, fr.slice(1).map((f) => h('div', { class: 'p-clip p-sum', 'data-sum': String(f.ref) },
          h('p', { class: 'cw-p', style: 'margin:0' }, sent(f.head)), f.paper !== 'daily' ? h('button', { type: 'button', class: 'p-link', onclick: () => ctx.open(f.paper, f.ref) }, `In ${ctx.name(f.paper)} →`) : null))));
        if (top && top.paper === 'daily') { /* the banner's own story prints below with the daily's others */ }
      } else box.appendChild(h('h1', { class: 'cw-h1 p-banner' }, `A quiet year ends; ${y} begins`));
      const ix = st.index || [];
      box.appendChild(h('div', { class: 'cw-box p-index', 'data-part': 'index' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Your decisions in today’s papers: ${ix.length}`),
        ix.length ? h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em' }, ix.map((x) => h('li', { 'data-ix': String(x.ref) },
          h('button', { type: 'button', class: 'p-link', onclick: () => ctx.open(x.paper, x.ref) }, `${sent(x.head).replace(/\.$/, '')} · ${ctx.name(x.paper)} · ${(x.by || {}).desk ? 'your staff’s standing order' : `your ${(x.by || {}).year} answer: ${clean((x.by || {}).answer || '')}`}`))))
          : h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, 'Nothing you decided came to a head since the last paper.')));
      for (const c of (m.x76 || {}).charges_new || []) box.appendChild(h('div', { class: 'p-clip', 'data-charge': c.key }, h('h3', { class: 'p-head' }, `A new charge: ${c.name}`),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, `The ${CW.party(c.against === 'D' ? 'R' : 'D')}s take up ${c.name} against the ${CW.party(c.against)}s in the White House; expect to hear it through the next campaign.`)));
    }
    if (p.key === 'world') {
      for (const l of m.lines_moscow || []) box.appendChild(h('div', { class: 'p-clip', 'data-powerline': l.power }, h('h3', { class: 'p-head' }, `${l.power} changes course`),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, `The new line is ${l.line}, where it was ${l.was}.`, l.verdict ? ` The new leadership’s verdict on the old: ${l.verdict}.` : '', l.abroad ? ` Abroad: ${l.abroad}.` : ''),
        h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, /coexistence|thaw|new thinking|reform/.test(l.line) ? 'Washington’s doves call it a chance to talk; the hawks call it a trick to buy time.' : 'The hawks say it proves what they warned of; the doves fear an arms race without end.')));
      for (const l of (m.x76 || {}).leaders_new || []) box.appendChild(h('div', { class: 'p-clip', 'data-newleader': l.code }, h('h3', { class: 'p-head' }, `${l.name} is ${l.country}’s new ${l.title}`),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, `${l.name} takes over from ${l.was}, ${l.how}.${l.line ? ` His line: ${l.line}.` : ''}`)));
    }
    if (p.key === 'capital') {
      for (const o of (m.x76 || {}).owners || []) box.appendChild(h('div', { class: 'p-clip', 'data-owner': o.key }, h('h3', { class: 'p-head' }, `${up(o.issue)} is now the ${CW.party(o.now)}s’ issue`),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, `The voters now trust the ${CW.party(o.now)}s more on ${o.issue}; until this year it was the ${CW.party(o.was)}s’.`)));
      for (const l of (m.line_changes || []).filter((l) => l && l.family && l.was && l.stance)) box.appendChild(h('p', { class: 'cw-p p-clip', 'data-linechange': '' }, `The President changes his ${l.family}: from “${l.was}” to “${l.stance}”${l.adapting ? ', after conditions changed' : ', with nothing new to point to'}.`));
      if ((m.rungs || []).length) box.appendChild(h('div', { 'data-part': 'stand' }, h('h2', { class: 'cw-h2' }, 'Where they stand'), m.rungs.map((r) => h('p', { class: 'cw-p p-clip' }, `${r.side} ${r.does} (it ${CW.word('rungs', r.was)} a year ago).`))));
      if ((m.moods || []).length) box.appendChild(h('p', { class: 'cw-note', 'data-part': 'moods' }, m.moods.map((x) => `${x.side}: ${x.word}.`).join(' ')));
      const dm = V5.demAt ? V5.demAt(y - 1) : null;   // (48 c, v1.75): each year he is loose, a story on his hearings
      if (dm && dm.rose < y) {
        const n = y - dm.rose;
        box.appendChild(h('div', { class: 'p-clip', 'data-part': 'demagogue' }, h('p', { class: 'cw-p', style: 'margin:0', 'data-dem': '' },
          `Senator ${dm.name}${dm.home ? ' of ' + CW.nm('states', dm.home) : ''} presses his hunt for subversives into a ${n === 1 ? 'second' : n === 2 ? 'third' : 'further'} year, with the security agencies feeding him files. `
          + `While he is loose the President’s standing pays for it${dm.party_same ? ', and his own party’s name on trust in government suffers with him' : ''}.`)));
      }
    }
    if (p.key === 'business') {
      const mv = V.bigMoves(R, y - 1).filter((x) => ['unemp', 'infl', 'growth', 'ws', 'union'].includes(x.key));
      for (const x of mv) box.appendChild(h('div', { class: 'p-clip', 'data-bigmove': x.key }, h('h3', { class: 'p-head' }, x.arrow, ' ', x.text.split(':')[0]),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, `${x.text}, by the year’s figures.`)));
    }
    if (p.key === 'daily') {
      const mv = V.bigMoves(R, y - 1).filter((x) => x.key === 'approval');
      for (const x of mv) box.appendChild(h('div', { class: 'p-clip', 'data-bigmove': x.key }, h('h3', { class: 'p-head' }, x.arrow, ' ', x.text.split(':')[0]),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, `${x.text}, by the published polls.`)));
    }
    for (const s of big) box.appendChild(storyEl(s, m, R));
    if (p.takes.length) box.appendChild(h('div', { 'data-part': 'takes' }, h('h2', { class: 'cw-h2' }, `As ${p.name} sees it`),
      p.takes.map((t) => h('div', { class: 'p-clip p-take' + (t.good === true ? ' p-good' : t.good === false ? ' p-bad' : ''), 'data-take': String(t.ref) },
        h('h3', { class: 'p-head' }, t.good === true ? h('span', { class: 'p-mark', 'aria-label': 'good news for its readers' }, '▲ ') : t.good === false ? h('span', { class: 'p-mark', 'aria-label': 'bad news for its readers' }, '▼ ') : null, sent(t.head).replace(/\.$/, '')),
        t.line ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, t.line) : null,
        h('button', { type: 'button', class: 'p-link', onclick: () => ctx.open(t.home, t.ref) }, `The story: ${ctx.name(t.home)} →`)))));
    if (small.length) box.appendChild(h('details', { 'data-part': 'more' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:8px 0' }, `More news (${small.length})`), small.map((s) => storyEl(s, m, R))));
    if (!p.stories.length && !p.takes.length && box.children.length < 2) box.appendChild(h('p', { class: 'cw-note' }, 'Nothing on this beat since the last issue.'));
    if (p.key === 'daily') {
      const nb = numbers(R, y); if (nb) box.appendChild(nb);
      const tells = ctx.latest ? ((PLAY().req && PLAY().req.tells) || []).map((t) => String(t).trim()).filter((t) => t && t.length < 300 && t.indexOf('\n') < 0) : [];   // v1.77: never the term's designer summary (engine figures, covert lines), as the desk strip
      if (tells.length) box.appendChild(h('details', { 'data-part': 'desk' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:8px 0' }, 'From the desk'), tells.map((t) => h('p', { class: 'cw-p', style: 'margin:4px 0' }, clean(t)))));
      if ((m.top || []).length) box.appendChild(h('p', { class: 'cw-note', 'data-part': 'mind' }, `On the country’s mind: ${m.top.join(', ')}.`));
      const reads = (((V5.book || {}).legacy || {}).reads || []).filter((r) => r.year === y - 1);
      if (reads.length && V5.rankBox) box.appendChild(h('div', { 'data-part': 'historians' }, h('h2', { class: 'cw-h2' }, 'Scholars rate the Presidents'), reads.map((r) => V5.rankBox(r, `A new poll of scholars rates the Presidents · ${r.year}`))));
      box.appendChild(h('h2', { class: 'cw-h2' }, 'On the docket'));
      box.appendChild(h('ul', { class: 'cw-p', 'data-part': 'docket', style: 'padding-left:1.1em' }, (m.docket || []).length ? m.docket.map((t) => h('li', {}, t)) : h('li', {}, 'Nothing scheduled that the desk knows of.')));
    }
    return box;
  }

  V.stand = (R, m) => {
    const y = m.year, st = m.stand;
    const ps = st.papers || [];
    const byId = {};
    for (const p of ps) for (const s of p.stories) byId[s.id] = s;
    const latest = !PLAY().req || (m.year >= (PLAY().req.year || 0));
    const doc = h('article', { class: 'cw cw-doc p-paper p-stand', 'data-screen': 'milestone', 'data-milestone': 'paper', 'aria-label': 'The news-stand' },
      S.mast(R, y, 'Situation'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The news-stand · New Year, ${y}`), h('span', { class: 'cw-stamp' }, 'EXTRA')));
    const tabs = h('div', { class: 'p-tabs', role: 'tablist', 'aria-label': 'The papers' });
    const holder = h('div', { class: 'p-panels' });
    const drawn = {};
    const ctx = { byId, latest, name: (k) => (ps.find((p) => p.key === k) || {}).name || k, open: null };
    const show = (k, ref) => {
      V.tab[y] = k;
      for (const b of tabs.children) { const on = b.dataset.tab === k; b.setAttribute('aria-selected', String(on)); b.classList.toggle('on', on); }
      for (const p of ps) {
        if (p.key === k && !drawn[k]) { drawn[k] = panel(R, m, p, ctx); holder.appendChild(drawn[k]); }
        if (drawn[p.key]) drawn[p.key].hidden = p.key !== k;
      }
      if (ref !== undefined) { const el = holder.querySelector(`[data-sid="${ref}"]`); if (el) { const d = el.closest('details'); if (d) d.open = true; el.scrollIntoView({ block: 'center' }); el.classList.add('p-flash'); } }
    };
    ctx.open = show;
    for (const p of ps) tabs.appendChild(h('button', { type: 'button', role: 'tab', class: 'p-tab', 'data-tab': p.key, 'aria-selected': 'false', onclick: () => show(p.key) },
      h('span', { class: 'n' }, p.name), h('span', { class: 'c' }, p.city), p.stories.some((s) => s.by) ? h('span', { class: 'p-dot', 'aria-label': 'has a story on your decisions' }, '●') : null));
    doc.appendChild(tabs);
    doc.appendChild(holder);
    show(V.tab[y] && ps.some((p) => p.key === V.tab[y]) ? V.tab[y] : 'daily');
    V.drawAll = () => { for (const p of ps) if (!drawn[p.key]) { drawn[p.key] = panel(R, m, p, ctx); drawn[p.key].hidden = true; holder.appendChild(drawn[p.key]); } };
    doc._drawAll = V.drawAll;
    if ((m.covert || []).length) doc.appendChild(h('div', { class: 'cw-box p-eyes', 'data-part': 'briefing', role: 'note' },
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Eyes only · for the President · not for the papers'), h('span', { class: 'cw-stamp' }, 'CLASSIFIED')),
      h('p', { class: 'cw-data', style: 'margin:4px 0' }, 'From the Director: the operations of the past year, as the agency reports them.'),
      m.covert.map((c) => h('p', { class: 'cw-data', 'data-covert': '', style: 'margin:2px 0' }, sent(c.text))),
      h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'None of this is public. It reaches the papers only if it leaks or Congress digs it out.')));
    return doc;
  };
  const paper5 = M.PAPERS.paper;
  M.PAPERS.paper = (R, m) => {
    if (!m.stand || R.id !== 'live') return paper5(R, m);
    (PLAY().papers = PLAY().papers || {})[m.year] = m;
    return V.stand(R, m);
  };

  /* ---------------------------------------------------------------- 2: the program and its verdict (§9) */
  Object.assign(M.LABEL, { program: 'The new administration’s program', verdict: 'The program’s verdict' });
  const label0 = M.label;
  M.label = (m) => (m.kind === 'program' ? M.LABEL.program : m.kind === 'verdict' ? M.LABEL.verdict : label0(m));
  const progBox = (p) => h('div', { class: 'cw-box', 'data-program': p.att || '' },
    h('p', { class: 'cw-p', style: 'margin:0', 'data-prog': 'what' }, h('b', {}, 'The program: '), `${p.what}.`),
    h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-prog': 'why' }, h('b', {}, 'Why he chose it: '), `${(p.why || []).join('; ')}.`),
    h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-prog': 'who' }, h('b', {}, 'Who backs it: '), `${p.backs}. `, h('b', {}, 'Who fights it: '), `${p.fights}.`),
    h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-prog': 'band' }, h('b', {}, 'The balance of forces: '), `${p.band}.`, sandbox() && p.n ? ` (Sandbox: capital ${p.n.cap}, labor ${p.n.lab}; the odds ${p.n.p !== null && p.n.p !== undefined ? Math.round(100 * p.n.p) + '%' : 'unknown'}.)` : ''),
    h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-prog': 'founds' }, h('b', {}, 'If it works: '), `${p.founds}.`),
    h('p', { class: 'cw-note', style: 'margin:4px 0 0', 'data-prog': 'when' }, 'The verdict comes in about two years: whether profits recover under it.'));
  M.PAPERS.program = (R, m) => {
    const p = m.program || {}, e = m.event || {};
    const e2 = Object.assign({}, e, { text: `President ${(p.president || '').split(' ').slice(-1)[0]} stakes his term on a ${p.att || 'new'} program: ${p.what}` });
    const doc = CW.setpiece(R, m, e2, progBox(p));
    doc.dataset.milestone = 'program';
    return doc;
  };
  M.PAPERS.verdict = (R, m) => {
    const v = m.verdict || {}, e = m.event || {};
    const e2 = Object.assign({}, e, { text: `The ${v.att || ''} program fails to restore profits: the crisis drags on` });
    const box = h('div', { class: 'cw-box', 'data-verdict-odds': v.odds || '' }, h('p', { class: 'cw-p', style: 'margin:0' }, `It faced ${v.odds || 'unknown odds'}${v.band ? `: ${v.band}` : ''}.`,
      sandbox() && v.p !== undefined ? ` (Sandbox: ${Math.round(100 * v.p)}%.)` : ''), h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'The next administration will try again: the nominees’ programs decide which resolution comes next.'));
    const doc = CW.setpiece(R, m, e2, box);
    doc.dataset.milestone = 'verdict';
    return doc;
  };
  const sp0 = M.PAPERS.setpiece;
  M.PAPERS.setpiece = (R, m) => {
    const doc = sp0(R, m);
    const e = m.event || {};
    if (e.kind === 'order_installed' && e.verdict) doc.appendChild(h('div', { class: 'cw-box', 'data-verdict-odds': e.verdict.odds || '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The verdict on the program'),
      h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `The ${e.verdict.att || ''} program succeeded against ${e.verdict.odds || 'the odds it faced'}${e.verdict.band ? ` (${e.verdict.band})` : ''}.`)));
    if (e.kind === 'order_crisis') doc.appendChild(h('div', { class: 'cw-box', 'data-next-attempt': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'What comes next'),
      h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, 'The next administration will attempt a resolution of the crisis: the nominees’ programs decide which one, and the balance between business and labor decides whether it works.')));
    return doc;
  };
  /* §10: the labor left's bolt says what it is about */
  const third0 = M.PAPERS.third;
  M.PAPERS.third = (R, m) => {
    const doc = third0(R, m);
    const b = (m.event || {}).bolt;
    if (b && (b.lines || []).length) doc.appendChild(h('div', { class: 'cw-box', 'data-bolt': b.vp_left ? 'left-vp' : 'vp' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'What the bolt is about'),
      b.lines.map((l) => h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, l))));
    return doc;
  };

  /* ---------------------------------------------------------------- Fix4 §7 item 5: the succession and inauguration lines */
  const show0 = M.show;
  M.show = (m, R, next, sum) => {
    show0(m, R, next, sum);
    const main = document.querySelector('#screen .s-main');
    if (!main) return;
    const e = m.event || {};
    if (m.kind === 'succession' && (e.outside_text || e.elect_died)) {
      const at = main.querySelector('h1');
      const box = h('div', { class: 'cw-box', 'data-elect-died': e.elect_died ? '1' : '0' },
        e.outside_text ? h('p', { class: 'cw-note', style: 'margin:0' }, clean(e.outside_text)) : null,
        e.elect_died ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `${(e.data || {}).old} never took the oath: the Vice President-elect, ${(e.data || {}).new}, will be sworn in as President in his place. Until then the sitting President serves out his term.`) : null);
      if (at) at.after(box);
    }
    if (m.kind === 'inauguration' && m.president && m.president.via) {
      const at = main.querySelector('h1');
      if (at) at.after(h('p', { class: 'cw-note', 'data-elect-died': '1' }, `Elected Vice President, he takes the oath as President because the President-elect died before taking office.`));
    }
  };

  /* ---------------------------------------------------------------- §6: the half-circle's and the tally's notes, the map's mark */
  const boardAt = (R, y) => (x76(R, y) || {}).board || null;
  const sinceWhen = (R, y, key, val) => { let s = y; for (let k = y - 1; k >= 1948; k--) { const b = boardAt(R, k); if (!b || b[key] !== val) break; s = k; } return s; };
  const sh0 = S.senateHemi;
  if (sh0) S.senateHemi = (R, y, o) => {
    const fig = sh0(R, y, o);
    const b = boardAt(R, y);
    if (fig && b && b.senate && b.senate !== 96) fig.appendChild(h('p', { class: 'cw-note', 'data-board-note': 'senate' }, `${b.senate} seats from ${sinceWhen(R, y, 'senate', b.senate)}.`));
    return fig;
  };
  const night0 = S.screens.night;
  S.screens.night = (R, y) => {
    const doc = night0(R, y);
    const b = boardAt(R, y);
    if (doc && b && b.ev && b.ev !== 531) {
      const t = doc.querySelector('.cw-tally');
      const note = h('p', { class: 'cw-note', 'data-board-note': 'ev' }, `${b.ev} electoral votes since ${sinceWhen(R, y, 'ev', b.ev)}: a majority is now ${b.ev_maj}.`);
      if (t) t.after(note); else doc.appendChild(note);
    }
    return doc;
  };
  /* the map: a new state's tiles carry a "new state" mark until their first presidential vote */
  V.newStates = (R, y) => {
    const out = [];
    const b = boardAt(R, y);
    if (!b) return out;
    for (const [ab, key] of [['AK', 'senate'], ['HI', 'senate'], ['DC', 'ev']]) {
      let since = null;
      for (let k = 1948; k <= y; k++) { const bk = boardAt(R, k); if (bk && ((key === 'senate' && bk.senate > 96) || (key === 'ev' && ab === 'DC' && bk.ev - (bk.senate > 96 ? 6 : 0) > 531))) { since = k; break; } }
      if (since === null) continue;
      const voted = Object.keys(R.nights || {}).map(Number).some((n) => n >= since && n < y);
      if (!voted) out.push(ab);
    }
    return out;
  };
  const deco0 = S.decorate;
  S.decorate = (desk, R, st) => {
    if (deco0) deco0(desk, R, st);
    if (!desk || !R || R.id !== 'live') return;
    const y = (st && st.y) || 0;
    for (const ab of V.newStates(R, y)) for (const t of desk.querySelectorAll(`.cw-map [data-ab="${ab}"]`)) {
      t.classList.add('p-newstate'); t.dataset.newState = '';
      t.setAttribute('aria-label', (t.getAttribute('aria-label') || ab) + ' (a new state: no presidential vote yet)');
    }
  };

  /* ---------------------------------------------------------------- §14: issue ownership on the Coalition tab */
  V.owners = (R, y) => {
    const x = x76(R, y);
    if (!x) return null;
    const own = (v) => (v === null || v === undefined || Math.abs(v) < 0.05 ? null : v > 0 ? 'D' : 'R');
    const rows = Object.entries(x.own || {}).map(([i, v]) => {
      const o = own(v);
      let since = null;
      for (let k = y; k >= 1948; k--) { const xx = x76(R, k); if (!xx) break; if (own((xx.own || {})[i]) !== o) break; since = k; }
      return { i, o, since, sal: (x.sal || {})[i] || 0 };
    }).sort((a, b) => b.sal - a.sal);
    return h('section', { class: 'cw-box', 'data-panel': 'owners', 'aria-label': 'Who owns each issue' },
      h('h2', { class: 'cw-h2', style: 'margin:0 0 4px' }, 'Who owns each issue'),
      h('p', { class: 'cw-note', style: 'margin:0 0 6px' }, 'Which party the voters trust more on each issue, and since when; the issues higher on voters’ minds first.'),
      h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' }, rows.map((r) => h('li', { 'data-own': r.i },
        h('b', {}, up(ISS()[r.i] || r.i)), ': ', r.o ? `the ${CW.party(r.o)}s’, since ${r.since <= 1948 ? 'before 1948' : r.since}` : 'neither party’s')))) ;
  };
  const coal0 = S.screens.coalition;
  S.screens.coalition = (R, y, r, st) => {
    const doc = coal0(R, y, r, st);
    if (doc && R.id === 'live') { const o = V.owners(R, y); if (o) { const at = doc.querySelector('h2'); if (at) at.before(o); else doc.appendChild(o); } }
    return doc;
  };

  /* ---------------------------------------------------------------- 5: each candidate's chances (§16 c) */
  const conv0 = S.screens.convention;
  S.screens.convention = (R, y, r, st) => {
    const doc = conv0(R, y, r, st);
    if (!doc || !r || R.id !== 'live') return doc;
    const cur = PLAY().req, ex = (r.pl && r.pl.extra) || (cur && cur.kind === 'convention' && cur.year === r.year && (cur.ctx || {}).step === 'open' ? cur.extra : null);
    const ch = ex && ex.chances;
    if (!ch) return doc;
    const box = h('div', { class: 'cw-box', 'data-chances': ch.reformed ? 'reformed' : 'brokers' },
      h('p', { class: 'cw-label', style: 'margin:0' }, `The field’s chances, before you choose · ${ch.basis}`),
      h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em' }, ch.rows.map((x) => h('li', { 'data-chance': x.band, 'data-fid': String(x.fid) },
        h('b', {}, x.name), `: ${x.band}`, (x.backers || []).length ? ` · backed by ${x.backers.join(', ')}` : '',
        sandbox() ? h('small', {}, ch.reformed ? ` (standing ${Math.round(100 * x.n)}%)` : ` (${Math.round(x.n)} projected of ${Math.round(x.need)} needed)`) : null))));
    const part = doc.querySelector('[data-reformed]');
    if (part) part.after(box); else { const h1 = doc.querySelector('h1'); if (h1) h1.after(box); else doc.appendChild(box); }
    return doc;
  };

  /* ---------------------------------------------------------------- Bills_Decisions 7: the "push neither" line */
  const hook0 = CW.cardHook;
  CW.cardHook = (card, sel, memo, side) => {
    if (hook0) hook0(card, sel, memo, side);
    if (card.kind !== 'agenda' || !memo) return;
    const opts = card.options || [];
    const ni = opts.findIndex((o) => o.key === 'neither' || /neither/i.test(o.label || ''));
    if (ni < 0) return;
    const note = h('p', { class: 'cw-note', 'data-neither-line': '' }, 'Pushing neither: the President cannot stop Congress taking up its own bills; his tool is the veto, when a bill reaches his desk.');
    const foot = memo.querySelector('.cw-foot');
    memo.insertBefore(note, foot);
  };

  /* ---------------------------------------------------------------- 6: every country's leader (§17) */
  V.leaderLine = (l) => `${l.title} ${l.name}${l.since ? `, since ${l.since}` : ''}${l.how ? ` (${l.how})` : ''}`;
  const world0 = S.screens.world;
  S.screens.world = (R, y) => {
    const doc = world0(R, y);
    if (!doc || R.id !== 'live') return doc;
    const L = V.leadersAt(y);
    const x = x76(R, y) || {};
    const P = (L && L.powers) || {};
    const card = (title) => Array.from(doc.querySelectorAll('.s-power')).find((c) => (c.querySelector('h3') || {}).textContent === title);
    const put = (c, l) => { if (!c || !l) return; const dl = c.querySelector('dl'); const row = [h('dt', { 'data-leader': l.country }, 'Its leader'), h('dd', {}, V.leaderLine(l), l.line ? h('small', { style: 'display:block' }, `His line: ${l.line}`) : null)]; if (dl) dl.prepend(...row); };
    put(card(CW.nm('powers', 'su')), P.su); put(card(CW.nm('powers', 'cn')), P.cn); put(card(CW.nm('powers', 'uk')), P.uk); put(card(CW.nm('powers', 'ger')), P.de); put(card(CW.nm('powers', 'il')), P.il);
    const cnc = card(CW.nm('powers', 'cn'));   // §20: under a Nationalist China the card is China's, not Peking's
    if (cnc && x.cn_regime && !/^prc/.test(x.cn_regime)) { const t = cnc.querySelector('h3'); if (t) t.textContent = 'China'; const chip = cnc.querySelector('.cw-chip'); if (chip) chip.textContent = 'Nationalist government'; cnc.dataset.roc = '';
      const fix = { 'The mainland': 'held by the Nationalist government, which won the civil war', 'Relations with Washington': 'allies: Washington recognizes the Nationalist government' };
      for (const dt of cnc.querySelectorAll('dt')) if (fix[dt.textContent] && dt.nextSibling) dt.nextSibling.textContent = fix[dt.textContent]; }
    const su = card(CW.nm('powers', 'su'));
    if (su && x.cw_over) { const chip = su.querySelector('.cw-chip'); if (chip) chip.textContent = 'After the Cold War'; su.dataset.afterCw = ''; }   // §1
    const we = card(CW.nm('powers', 'eu'));
    if (we) for (const [code, nm] of [['fr', 'France'], ['it', 'Italy'], ['es', 'Spain'], ['pt', 'Portugal'], ['gr', 'Greece']]) {
      const l = P[code];
      if (!l) continue;
      const dt = Array.from(we.querySelectorAll('dt')).find((d) => d.textContent === nm);
      if (dt && dt.nextSibling) { dt.dataset.leader = l.country; dt.nextSibling.append(h('small', { style: 'display:block' }, V.leaderLine(l))); }
    }
    for (const t of (L && L.theaters) || []) {
      const c = Array.from(doc.querySelectorAll('.s-theater')).find((a) => (a.getAttribute('aria-label') || '') === 'Theater: ' + CW.nm('theaters', t.key));
      if (c) { const p = c.querySelector('p.cw-note'); const el = h('p', { class: 'cw-note', 'data-leader': t.place, style: 'margin:0 0 4px' }, `In power: ${t.name}`); if (p) p.after(el); else c.appendChild(el); }
    }
    return doc;
  };
  const people0 = S.screens.people;
  if (people0) S.screens.people = (R, y) => {
    const doc = people0(R, y);
    const L = V.leadersAt(y);
    if (!doc || !L) return doc;
    const sec = h('section', { class: 's-sec', 'data-abroad-leaders': '' }, h('h2', { class: 'cw-h2' }, 'Abroad: the heads of government'),
      h('ul', { class: 'cw-p', style: 'padding-left:1.1em' }, Object.values(L.powers || {}).map((l) => h('li', { 'data-leader': l.country },
        h('b', {}, `${l.name}`), `, ${l.title} of ${l.country}${l.since ? ` since ${l.since}` : ''}${l.how ? `, ${l.how}` : ''}${l.line ? `. His line: ${l.line}` : ''}.`,
        (l.hist || []).length ? h('small', { style: 'display:block' }, 'Before him: ' + l.hist.slice().reverse().map((x) => `${x.name} (${x.since}–${x.until})`).join('; ')) : null))));
    doc.appendChild(sec);
    return doc;
  };
})();

/* v1.76 (Labor_Run_Notes §19): the dossier's "where he stands" as a chart (his mark ●, his party's centre │, a running
   mate's nominee ◆; the two or three widest gaps in words, every row's sentence one tap away) and "in office" as key
   moments (the headliners of his years, where he broke with his party or changed course; every decision one tap away). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, V5 = CW.v175;
  if (!V5 || !V5.card) return;
  const clean = (t) => CW.clean(t) || String(t || '');
  const DIMW = () => CW.names().dims || {};
  const POLE = { civil: ['against', 'for'], south: ['leave the South be', 'reform it'], labor: ['against the unions', 'for the unions'],
    reg: ['free markets', 'regulation'], money: ['tight money', 'easy money'], trade: ['protection', 'open trade'], defense: ['less', 'more'], detente: ['hard line', 'détente'] };
  const pct = (v) => `${Math.round(50 + 50 * Math.max(-1, Math.min(1, +v || 0)))}%`;
  V5.chart = (d, role) => {
    const rows = d.chart || [];
    if (!rows.length) return null;
    const nom = role === 'Running mate' ? d.chart_nom : null;
    const ref = nom ? 'the nominee' : (d.ref || 'his party');
    const gaps = rows.map(([k, me, c]) => [k, (nom ? (nom[k] || 0) : c) - me]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    const big = new Set(gaps.filter(([, g]) => Math.abs(g) >= .25).slice(0, 3).map(([k]) => k));
    return h('div', { class: 'p-dchart', 'data-dchart': '', role: 'group', 'aria-label': `Where he stands, against ${ref}` },
      h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, `Where he stands · ● ${d.name.split(' ').slice(-1)[0]}  ${nom ? '◆ the nominee' : '│ his party’s centre'}`),
      rows.map(([k, me, c]) => {
        const r = nom ? (nom[k] || 0) : c;
        const gap = r - me;
        const word = V5.posWord ? V5.posWord(k, -gap, ref) : '';
        return h('details', { class: 'p-drow', 'data-drow': k },
          h('summary', {}, h('span', { class: 'p-dlab' }, CW.sentence(DIMW()[k] || k).replace(/\.$/, '')),
            h('span', { class: 'p-dpole l' }, (POLE[k] || ['', ''])[0]),
            h('span', { class: 'p-dtrack', 'aria-hidden': 'true' }, h('i', { class: nom ? 'p-dnom' : 'p-dref', style: { left: pct(r) } }, nom ? '◆' : ''), h('i', { class: 'p-dme', style: { left: pct(me) } }, '●')),
            h('span', { class: 'p-dpole r' }, (POLE[k] || ['', ''])[1]),
            big.has(k) && word ? h('span', { class: 'p-dword', 'data-dword': '' }, CW.sentence(word).replace(/\.$/, '')) : null),
          h('p', { class: 'cw-note', style: 'margin:2px 0 4px' }, word ? CW.sentence(word) : `With ${ref}.`));
      }));
  };
  V5.moments = (d) => {
    const m = d.moments;
    if (!m) return null;
    const head = (m.head || []).slice(0, 8), br = (m.broke || []).slice(0, Math.max(0, 8 - Math.min(8, head.length)) || 2);
    const shown = head.slice(0, 8 - Math.min(2, br.length)).concat([]);
    const brs = br.slice(0, 8 - shown.length);
    const byYear = {};
    for (const [y, t, a] of m.all || []) (byYear[y] = byYear[y] || []).push(clean(a) || clean(t));
    return h('div', { class: 'p-moments', 'data-moments': String(shown.length + brs.length) },
      h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, 'In office: the key moments'),
      shown.length || brs.length ? h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' },
        shown.map((x) => h('li', { 'data-moment': '' }, h('span', { class: 'p-mark ' + (x.good ? 'p-mark-up' : 'p-mark-dn'), 'aria-label': x.good ? 'went well for him' : 'went badly for him' }, x.good ? '▲ ' : '▼ '), `${x.year}: ${clean(x.text)}`)),
        brs.map((x) => h('li', { 'data-moment': '', 'data-broke': x.mark }, h('b', {}, `${x.year}: ${x.mark}`), ` (${clean(x.text)})`)))
        : h('p', { class: 'cw-note', style: 'margin:0' }, 'Nothing of note yet.'),
      (m.all || []).length ? h('details', { class: 's-fold', 'data-alldec': String((m.all || []).length) }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, `Show every decision (${(m.all || []).length})`),
        Object.keys(byYear).sort().map((y) => h('p', { class: 'cw-p', style: 'margin:2px 0' }, h('b', {}, `${y}: `), byYear[y].join('; ')))) : null);
  };
  const card0 = V5.card;
  V5.card = (d, o) => {
    const el = card0(d, o);
    if (!d || !el) return el;
    const role = (o && o.role) || d.role;
    const ch = V5.chart(d, role);
    const pos = el.querySelector('.p-dos-pos');
    if (ch) { if (pos) pos.replaceWith(ch); else el.appendChild(ch); }
    /* a dossier read before its moments were kept (a President's first file of the run): his signed laws as the
       headliners, every decision under the one fold */
    const mm = d.moments || ((d.signed || []).length || (d.decided || []).length ? { head: (d.signed || []).slice(-6).map(([yy, n]) => ({ year: yy, text: `signed the ${clean(n)}`, good: true })),
      broke: [], all: (d.decided || []).map(([yy, t, a]) => [yy, t, a]) } : null);
    const mo = mm ? V5.moments(Object.assign({}, d, { moments: mm })) : null;
    const io = el.querySelector('[data-inoffice]');
    if (mo) { if (io) io.replaceWith(mo); else el.appendChild(mo); }
    return el;
  };
})();
