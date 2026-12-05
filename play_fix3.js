/* v1.74 (fix build 3, the look and its fixes; PrimPlay_Decisions 55; claude/v174_Build_Brief.md): the game page changes
   after the short play look at v1.73 by Frances. Loaded after play_news.js and play_desk.js, before play.js. Page only: the engine's
   side is ui/bridge/play.py's stops (each stamped with the sitting President and the President-elect, every year its own
   paper, the vetting in place, the campaign, the morning after, the inauguration) and ui/bridge/news.py's readers.

   Group 1, the flow: (d) every stop's Continue at the top (it stays in view) and at the foot, saying what opens next;
   (e) every stop drawn in the desk's frame with both rails, the vetting result in place on the running-mate paper;
   (g) the masthead from the stop's own President; (m) the inauguration stop; (y) each convention's result from its own
   party's record. Group 2 (h): the fall campaign, a Labor Day paper and the weeks as a ticker. Group 3: (j) the night
   keeps "Why X won" until the returns are in, then the morning-after front page. Group 4 (c): the convention's ballots as
   a chart and the delegations on the map with a slider. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones;
  const PLAY = () => window.CWPlay || {};
  const clean = (t) => CW.clean(t) || String(t || '');
  const sent = (t) => CW.sentence(clean(t));
  const surname = (n) => String(n || '').replace(/\s*\(.*$/, '').split(' ').slice(-1)[0];
  const full = (n) => String(n || '').replace(/\s*\(.*$/, '');
  const ISS = () => (CW.names().issues || {});

  /* (b): the economy in full phrases, the same words on the rail, the paper's strip and the morning paper */
  CW.econPhrase = (x) => (!x ? '' : `prices up ${(+x.inflation).toFixed(1)}% a year · ${(+x.unemployment).toFixed(1)}% out of work · growth ${(+x.growth).toFixed(1)}%`);

  Object.assign(M.LABEL, { campaign: 'The fall campaign', morning: 'The morning after', inauguration: 'The inauguration', briefing: 'Eyes only' });
  const label0 = M.label;
  M.label = (m) => (m.kind === 'campaign' ? 'The fall campaign' : m.kind === 'morning' ? 'The morning after' : m.kind === 'inauguration' ? 'The inauguration'
    : m.kind === 'vp_vetted' ? 'Your running mate’s vetting' : m.kind === 'convention' ? 'The convention’s result' : label0(m));

  /* ---------------------------------------------------------------- (d, e, g): every stop in the desk's frame */
  const nextLabel = (q) => {
    if (q.length > 1) return `Continue: ${M.label(q[1]).replace(/^./, (c) => c.toLowerCase())}`;
    return PLAY().over ? 'Continue' : 'Continue to your question';
  };
  M.show = (m, R, next, sum) => {
    const scr = document.getElementById('screen');
    const y = m.year;
    S.mastAt = m.sit ? { year: y, sit: m.sit, elect: m.elect } : null;
    const q = PLAY().milestones ? PLAY().milestones() : [m];
    const go = () => { S.mastAt = null; next(); };
    let doc = null;
    if (m.kind === 'night') {
      S.show({ run: 'live', y, s: 'night', i: null });
    } else if (m.kind === 'vp_vetted') {
      vetInPlace(R, m);
    } else if (m.kind === 'convention' && (m.event || {}).conv) {
      doc = convResult(R, m);
    } else if (m.kind === 'convention') {
      const party = ((m.event || {}).data || {}).party;
      const i = R.requests.findIndex((x) => x.kind === 'convention' && x.conv && x.year === y && (!party || x.conv.party === party));
      if (i >= 0) S.show({ run: 'live', y, s: 'convention', i }); else doc = h('article', { class: 'cw cw-doc', 'data-screen': 'milestone', 'data-milestone': 'convention' }, S.mast(R, y, 'Situation'), h('p', { class: 'cw-p' }, sent((m.event || {}).text)));
    } else {
      const f = M.PAPERS[m.kind] || M.PAPERS.result;
      doc = f(R, m, sum);
    }
    if (doc) S.showDoc(doc, y);
    const main = scr.querySelector('.s-main');
    if (main && m.kind !== 'end') {   // (d): the way on at the paper's foot too, naming what opens next
      main.appendChild(h('p', { class: 'p-cont-foot', 'data-cont-foot': '' }, h('button', { type: 'button', class: 'cw-btn', onclick: go }, nextLabel(q))));
    }
    const bar = h('div', { class: 'cw cw-doc p-mile', id: 'p-mile', 'data-milestone-bar': m.kind, role: 'region', 'aria-label': 'Before your next question' },
      h('div', { class: 'cw-between', style: 'align-items:center;gap:8px;flex-wrap:wrap' },
        h('p', { class: 'cw-label', style: 'margin:0' }, `Before your next question · ${M.label(m)}${q.length > 1 ? ` · ${q.length - 1} more` : ''}`),
        h('button', { type: 'button', class: 'cw-btn', id: 'p-continue', onclick: m.kind === 'end' ? next : go }, m.kind === 'end' ? (CW.v175 ? 'To the end of the run' : 'To Memory') : nextLabel(q))));
    const old = document.getElementById('p-mile');
    if (old) old.remove();
    scr.parentNode.insertBefore(bar, scr);
    window.scrollTo(0, 0);
  };
  const clear0 = M.clear;
  M.clear = () => { S.mastAt = null; clear0(); };

  /* the glance for a year the run has not reached (the inauguration's new year): the latest reading */
  const glance0 = S.glance;
  S.glance = (R, y) => {
    if (R.years[String(y)]) return glance0(R, y);
    const ys = Object.keys(R.years).map(Number).filter((x) => x <= y);
    return glance0(R, ys.length ? Math.max(...ys) : y);
  };

  /* ---------------------------------------------------------------- (e, k): the vetting in place */
  function pickReq(R, y, party, fid) {
    const vs = R.requests.filter((x) => x.kind === 'vp' && x.year === y && x.vp && x.vp.shortlist && x.vp.shortlist.length && (!party || x.vp.party === party));
    return vs.reverse().find((x) => String(x.answer) === String(fid)) || vs[0] || null;
  }
  function vetBox(r, found) {
    return h('div', { class: 'cw-box p-vet', 'data-vet': found ? 'found' : 'clean', role: 'status' },
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The vetting'), h('span', { class: 'cw-stamp' }, found ? 'PROBLEM FOUND' : 'VETTED')),
      h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, found ? `Vetting found a problem in ${r.name}’s past: something that could come out during the campaign. Keep this running mate, or choose someone else from the shortlist.`
        : `Vetting found nothing in ${r.name}’s past. ${r.name} joins ${r.nominee || 'the nominee'} on the ticket.`));
  }
  function vetInPlace(R, m) {
    const r = m.result || {};
    const pr = pickReq(R, m.year, r.party, r.fid);
    if (!pr) { S.showDoc(h('article', { class: 'cw cw-doc', 'data-screen': 'milestone', 'data-milestone': 'vp_vetted' }, S.mast(R, m.year, 'Situation'), vetBox(r, !!r.found)), m.year); return; }
    S.show({ run: 'live', y: m.year, s: 'vp', i: pr.i });
    const art = document.querySelector('#screen [data-screen=vp]');
    if (!art) return;
    art.dataset.milestone = 'vp_vetted';
    const h1 = art.querySelector('h1');
    if (h1) { h1.textContent = `${r.nominee || 'The nominee'}’s running mate: ${r.name}`; h1.after(vetBox(r, !!r.found)); }
    for (const b of art.querySelectorAll('.cw-foot .cw-btn')) b.remove();
    const note = art.querySelector('.cw-foot .cw-note');
    if (note) note.textContent = 'Your choice, vetted.';
  }
  /* a found problem: the request itself (vpstep "found") drawn as the running-mate paper with the vetting in place */
  const vpstep0 = S.screens.vpstep;
  S.screens.vpstep = (R, y, r) => {
    const pl = r.pl || {}, c = pl.ctx || {};
    if (c.step !== 'found') return vpstep0(R, y, r);
    const pr = pickReq(R, y, c.party, c.fid);
    if (!pr) return vpstep0(R, y, r);
    const doc = S.screens.vp(R, y, pr);
    doc.dataset.screen = 'vpstep';
    const nm = (CW.clean(r.title) || '').replace(/^Vetting found a problem in /, '').replace(/’s past$|'s past$/, '');
    const h1 = doc.querySelector('h1');
    const opts = pl.options || r.options || [];
    const box = vetBox({ name: nm, nominee: c.nominee }, true);
    if (S.isLive(r)) box.appendChild(h('div', { class: 'cw-foot cw-dbl' }, h('span', { class: 'cw-note' }, 'Choosing someone else opens the shortlist again: you pick.'),
      h('span', { class: 'cw-row', style: 'gap:8px' }, opts.map((o, i) => h('button', { type: 'button', class: 'cw-btn' + (i ? ' ghost' : ''), onclick: () => S.live.answer(o.key) }, o.label)))));
    if (h1) { h1.textContent = `${c.nominee || 'The nominee'}’s running mate: ${nm}`; h1.after(box); }
    for (const b of doc.querySelectorAll('.s-card .cw-foot')) b.remove();
    return doc;
  };
  /* a refusal: the shortlist again, with the answer in place */
  const vp0 = S.screens.vp;
  S.screens.vp = (R, y, r) => {
    const doc = vp0(R, y, r);
    const c = (r.pl || {}).ctx || {};
    const ex = (r.pl || {}).extra || {};
    if (c.again === 'refused' && doc) {
      const who = (CW.clean(r.title) || '').split(' turns you down')[0];
      const h1 = doc.querySelector('h1');
      if (h1) h1.after(h('div', { class: 'cw-box p-vet', 'data-vet': 'refused' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'His answer'),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `${who} will not run with ${c.nominee || 'the nominee'}. Choose who is asked next.`)));
    }
    /* (bb): the adviser's pick from the engine's own running-mate score, never from the nominee's state; same-state figures marked */
    const va = ex.vpadvice;
    if (va && doc) {
      for (const fid of va.same || []) {
        const inp = Array.from(doc.querySelectorAll('.cw-opt')).find((l) => (l.querySelector('b') || {}).textContent === ((r.vp.shortlist.concat(r.vp.bench || [])).find((x) => String(x.fid) === String(fid)) || {}).name);
        if (inp) inp.querySelector('.lab').appendChild(h('small', { class: 'p-warn', 'data-samestate': String(fid) }, 'Same state as the nominee: his state’s electors could not vote for both.'));
      }
      if (va.pick) doc.dataset.vpadv = String(va.pick);
    }
    return doc;
  };

  /* ---------------------------------------------------------------- (m): the inauguration */
  M.PAPERS.inauguration = (R, m) => {
    const p = m.president || m.sit || {};
    const again = !!m.again;
    return h('article', { class: 'cw cw-doc p-sp', 'data-screen': 'milestone', 'data-milestone': 'inauguration', 'aria-label': 'The inauguration' },
      S.mast(R, m.year, 'Situation'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The inauguration · January ${m.year}`), h('span', { class: 'cw-stamp' }, 'SWORN IN')),
      h('h1', { class: 'cw-h1' }, again ? `President ${surname(p.name)} begins his ${CW.ordinal((p.term || 1))} term` : `${full(p.name)} takes the oath as President`),
      h('div', { class: 's-dos' }, h('span', { class: 'cw-btnm big ' + (p.party || ''), 'aria-hidden': 'true' }, CW.initials(p.name || '')),
        h('div', {}, h('p', { class: 'cw-p', style: 'margin:0' }, `${CW.party(p.party)}${p.wing ? ', ' + CW.nm('wings', p.wing) : ''}${p.home ? ', of ' + CW.nm('states', p.home) : ''}.`),
          h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, again ? 'The oath again on the Capitol steps; the questions on the desk are his for four more years.' : 'The questions on the desk are his from today. The year’s paper comes next.'))));
  };

  /* ---------------------------------------------------------------- (h): the fall campaign */
  M.PAPERS.campaign = (R, m) => {
    const c = m.camp || {}, y = m.year, n = (R.nights || {})[String(y)] || {};
    const poll = n.poll, wk = (poll && poll.weekly) || (c.weeks || []).map((w) => w.poll);
    const band = poll ? poll.band : null;
    const t = c.tickets || {};
    const ticket = (p) => {
      const x = t[p] || {};
      return h('div', { class: 'cw-box', 'data-ticket': p }, h('div', { class: 's-dos' }, h('span', { class: 'cw-btnm ' + p, 'aria-hidden': 'true' }, CW.initials(x.name || '')),
        h('div', {}, h('p', { class: 'cw-label', style: 'margin:0' }, `The ${CW.party(p)} ticket`), h('p', { style: 'margin:2px 0' }, h('b', {}, full(x.name))),
          h('p', { class: 'cw-note', style: 'margin:0' }, [x.wing, x.state ? 'of ' + x.state : null, x.background].filter(Boolean).join(' · ')),
          x.vp ? h('p', { style: 'margin:2px 0 0' }, `Running mate: ${x.vp}${x.vp_state ? ` of ${x.vp_state}` : ''}`) : null,
          x.vp_first ? h('p', { class: 'cw-note', style: 'margin:0', 'data-vp-replaced': '' }, `Named${x.vp_week ? ` in week ${x.vp_week}` : ' in the campaign'}, after ${x.vp_first} left the ticket.`) : null)));   // v1.83
    };
    const issuesOf = (p) => ((n.issues || {})[p] || []).map((i) => ISS()[i] || i);
    const weeks = c.weeks || [];
    const est = (v) => (band !== null && band !== undefined ? `${Math.round(v)} ±${Math.round(band)}` : `${Math.round(v)}`);
    let k = 0;
    const tick = h('div', { class: 'p-ticker', 'data-part': 'weeks' });
    const pollLine = (i) => {
      const v = wk[i], pv = i ? wk[i - 1] : null;
      if (v === undefined || v === null) return 'No poll this week.';
      const lead = v >= 50 ? 'the Democrats' : 'the Republicans';
      const mv = pv === null ? '' : Math.abs(v - pv) < .6 ? ' The race holds steady.' : v > pv ? ' The Democrats gain on the week.' : ' The Republicans gain on the week.';
      return `The published poll: the Democrats ${est(v)}% of the two-party vote; ${lead} lead.${mv}`;
    };
    const drawTick = () => {
      const w = weeks[k] || { n: k + 1, events: [], top: [] };
      const sur = (w.events || []).filter((e) => e.surprise);
      const evs = (w.events || []).filter((e) => !e.surprise && e.text && !/^note$/.test(e.kind));
      const top = w.top || [];
      const prevTop = k ? (weeks[k - 1] || {}).top || [] : [];
      const rising = top.filter((x) => !prevTop.includes(x));
      S.fill(tick,
        h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Week ${k + 1} of ${weeks.length || 9}${k === weeks.length - 1 ? ' · the eve of the election' : ''}`),
          h('span', { class: 'cw-chip' }, k < 4 ? 'September' : k < 8 ? 'October' : 'November')),
        h('p', { class: 'cw-p', 'data-week-poll': String(k + 1) }, pollLine(k)),
        sur.length ? h('div', { class: 'cw-box p-surprise', 'data-part': 'surprise' }, h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The October surprise'), h('span', { class: 'cw-stamp' }, 'BULLETIN')),
          sur.map((e) => h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, sent(e.text)))) : null,
        evs.length ? h('ul', { class: 'cw-p', style: 'padding-left:1.1em;margin:4px 0' }, evs.map((e) => h('li', {}, sent(e.text)))) : null,
        h('p', { class: 'cw-note', 'data-week-note': String(k + 1) }, top.length ? `The commentary: the campaign turns on ${top.slice(0, 2).join(' and ')}${rising.length && k ? `; ${rising[0]} rises this week` : ''}.` : ''),
        h('p', { class: 'cw-row', style: 'gap:8px;margin:6px 0 0' },
          h('button', { type: 'button', class: 'cw-btn ghost', disabled: k === 0 ? true : null, onclick: () => { k = Math.max(0, k - 1); drawTick(); } }, 'The week before'),
          h('button', { type: 'button', class: 'cw-btn ghost', 'data-next-week': '', disabled: k >= weeks.length - 1 ? true : null, onclick: () => { k = Math.min(weeks.length - 1, k + 1); drawTick(); } }, 'Next week'),
          h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => { const b = document.getElementById('p-continue'); if (b) b.click(); } }, 'Skip to election night')));
    };
    drawTick();
    const thirds = c.thirds || [];
    return h('article', { class: 'cw cw-doc p-paper', 'data-screen': 'milestone', 'data-milestone': 'campaign', 'aria-label': 'The fall campaign' },
      S.mast(R, y, 'Situation'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Labor Day · ${y}`), h('span', { class: 'cw-stamp' }, 'CAMPAIGN')),
      h('h1', { class: 'cw-h1 p-banner', 'data-part': 'banner' }, wk.length ? `The fall campaign opens: ${wk[0] >= 50 ? 'the Democrats' : 'the Republicans'} lead on Labor Day` : 'The fall campaign opens'),
      h('div', { class: 's-tickets', 'data-part': 'tickets' }, ticket('D'), ticket('R')),
      h('div', { class: 'p-cols', 'data-part': 'issues' },
        ['D', 'R'].map((p) => h('div', { class: 'p-clip' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The ${CW.party(p)} campaign runs on`), h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, issuesOf(p).join(' and ') || 'its record')))),
      thirds.length ? h('div', { 'data-part': 'thirds' }, h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, 'On the ballot too'), thirds.map((e) => h('p', { class: 'cw-p', style: 'margin:2px 0' }, sent(e.text)))) : null,
      h('h2', { class: 'cw-h2', style: 'margin-top:12px' }, 'The campaign, week by week'),
      tick);
  };

  /* ---------------------------------------------------------------- (j): the night keeps its verdict until the returns are in */
  const night0 = S.screens.night;
  S.screens.night = (R, y) => {
    const doc = night0(R, y);
    if (!doc || R.id !== 'live') return doc;
    const notes = doc.querySelector('[data-night-notes]');
    const night = doc.querySelector('.cw-night');
    if (!notes || !night) return doc;
    notes.hidden = true;
    notes.dataset.held = '';
    const done = () => { const b = night.querySelector('[data-night-buttons] .cw-btn'); return !!(b && b.disabled); };
    const sync = () => { if (done()) { notes.hidden = false; delete notes.dataset.held; } };
    new MutationObserver(sync).observe(night, { childList: true });
    sync();
    return doc;
  };

  /* ---------------------------------------------------------------- (j): the morning-after front page */
  const REG = () => (CW.names().regions || {});
  const regionOf = (ab) => ((S.data.tiles || []).find((t) => t.ab === ab) || {}).region;
  function whyLines(R, y) {
    const n = R.nights[String(y)];
    if (!n) return [];
    const r = n.result, w = r.winner;
    const prev = R.nights[String(y - 4)];
    const v = S.view(R, (R.years[String(y)] || {}).vi), pv = prev ? S.view(R, (R.years[String(y - 4)] || {}).vi) : null;
    const out = [];
    if (r.pop && prev && prev.result.pop) {
      const d = (r.pop[w] || 0) - (prev.result.pop[w] || 0);
      out.push(`The ${CW.party(w)} share of the vote ${d >= 0 ? 'rose' : 'fell'} ${Math.abs(d).toFixed(1)} points since ${y - 4}.`);
    }
    if (v) out.push(`On election day ${CW.econPhrase ? CW.econPhrase(v.exact) : ''}; the President’s approval stood near ${v.estimate.approval.value}.`);
    const iss = (n.issues || {})[w] || [];
    if (iss.length) out.push(`The winners ran on ${iss.map((i) => ISS()[i] || i).join(' and ')}, and it carried.`);
    if (v && pv && v.estimate.blocs && pv.estimate.blocs) {
      const mv = Object.keys(v.estimate.blocs).filter((b) => pv.estimate.blocs[b]).map((b) => [b, v.estimate.blocs[b].value - pv.estimate.blocs[b].value]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2);
      if (mv.length && Math.abs(mv[0][1]) >= 2) out.push('The voters who moved most: ' + mv.map(([b, d]) => `${CW.nm('blocs', b)} ${d > 0 ? 'toward the Democrats' : 'toward the Republicans'} by about ${Math.round(Math.abs(d))} points`).join('; ') + '.');
    }
    if (prev && r.states && prev.result.states) {
      const fl = {};
      for (const [ab, x] of Object.entries(r.states)) { const a = Array.isArray(x) ? x[0] : x, b = prev.result.states[ab]; const bb = Array.isArray(b) ? b[0] : b; if (a && bb && a !== bb && a === w) { const g = regionOf(ab); fl[g] = (fl[g] || 0) + 1; } }
      const fr = Object.entries(fl).sort((a, b) => b[1] - a[1]);
      if (fr.length) out.push(`States that changed hands for the winner: ${fr.map(([g, k]) => `${k} in the ${REG()[g] || g}`).join(', ')}.`);
    }
    return out;
  }
  CW.nightWhy = whyLines;
  M.PAPERS.morning = (R, m) => {
    const y = m.year, n = (R.nights || {})[String(y)];
    const art = (kids) => h('article', { class: 'cw cw-doc p-paper p-front', 'data-screen': 'milestone', 'data-milestone': 'morning', 'aria-label': 'The morning after' }, kids);
    if (!n) return art([S.mast(R, y, 'Situation'), h('p', { class: 'cw-p' }, sent((m.event || {}).text))]);
    const r = n.result, w = r.winner, l = w === 'D' ? 'R' : 'D';
    const wn = full(r[w]), ln = full(r[l]);
    const tk = (n.tickets || {})[w] || {};
    const map = CW.tileMap({ tiles: S.data.tiles, info: CW.lens.infoOf(r, S.data.tiles), cells: Object.fromEntries(Object.keys(r.states).map((ab) => [ab, CW.lens.resultCell(ab, r, CW.nm('states', ab))])), title: `The returns, ${y}` });
    const cong = (n.events || []).find((e) => e.kind === 'congress_elected');
    const res = (n.events || []).find((e) => e.kind === 'election_result');
    const thirds = (r.thirds || []).filter((t) => (r.pop || {})[t]);
    const mood = (n.issues || {})[w] || [];
    const big = r.ev[w] >= .7 * Object.values(r.ev).reduce((a, b) => a + b, 0);
    return art([
      S.mast(R, y, 'Situation'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The morning paper · the day after the election, November ${y}`), h('span', { class: 'cw-stamp' }, 'FINAL')),
      h('h1', { class: 'cw-h1 p-banner', 'data-part': 'banner' }, `${surname(wn).toUpperCase()} ELECTED${big ? ' IN A LANDSLIDE' : ''}`),
      h('div', { class: 'p-cols', 'data-part': 'front' },
        h('div', { class: 'p-clip' }, h('div', { class: 's-dos' }, h('span', { class: 'cw-btnm big ' + w, 'aria-hidden': 'true' }, CW.initials(wn)),
          h('div', {}, h('p', { style: 'margin:0' }, h('b', {}, wn)), h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, [tk.archetype ? CW.sentence(tk.archetype).replace(/\.$/, '') : null, tk.state].filter(Boolean).join(' · ')),
            tk.vp ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `With ${tk.vp}${tk.vp_state ? ` of ${tk.vp_state}` : ''}`) : null))),
        h('div', { class: 'p-clip', 'data-part': 'count' }, h('p', { class: 'cw-p', style: 'margin:0' }, `Electoral votes: ${wn} ${r.ev[w]}, ${ln} ${r.ev[l]}${thirds.map((t) => `, ${CW.nm('third_parties', t)} ${r.ev[t] || 0}`).join('')} (${r.need} to win).`),
          h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `The popular vote: ${CW.party(w)} ${r.pop[w]}%, ${CW.party(l)} ${r.pop[l]}%${thirds.map((t) => `, ${CW.nm('third_parties', t)} ${r.pop[t]}%`).join('')}.`))),
      h('div', { 'data-part': 'map' }, map),
      h('div', { class: 'p-cols', 'data-part': 'stories' },
        h('div', { class: 'p-clip', 'data-part': 'why' }, h('p', { class: 'cw-label', style: 'margin:0' }, `How ${surname(wn)} won`), h('ul', { class: 'cw-p', style: 'padding-left:1.1em;margin:4px 0', 'data-why': '' }, whyLines(R, y).map((t) => h('li', {}, t)))),
        h('div', { class: 'p-clip', 'data-part': 'concession' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The loser'),
          h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `${ln} conceded in the early morning and wished the President-elect well.`),
          thirds.length ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, thirds.map((t) => `The ${CW.nm('third_parties', t)} ticket took ${r.pop[t]}% of the vote and ${r.ev[t] || 0} electoral votes.`).join(' ')) : null),
        h('div', { class: 'p-clip', 'data-part': 'congress' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The Congress elected with him'),
          h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, cong ? sent(cong.text) : 'The new Congress meets in January.'))),
      h('div', { class: 'cw-box p-editorial', 'data-part': 'editorial' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The editorial'),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `${big ? 'The country has given' : 'The country has handed'} ${surname(wn)} ${big ? 'a mandate few Presidents have held' : 'the White House by a margin that asks for caution'}. ${mood.length ? `He ran on ${mood.map((i) => ISS()[i] || i).join(' and ')}; now he must deliver on them.` : 'Now he must govern.'} The inauguration comes in January.`)),
      res ? h('p', { class: 'cw-note' }, sent(res.text)) : null]);
  };

  /* ---------------------------------------------------------------- (c, y): the convention's result, its own party's record */
  const WCLS = { 'D-South': 'f-SouthD', 'D-Liberal': 'f-LibD', 'D-Center': 'f-MachD', 'D-Left': 'f-LeftD', 'R-East': 'f-EastR', 'R-Taft': 'f-TaftR', 'R-Sunbelt': 'f-SunR' };
  const TCLS = ['3', 's3', 's2', 's1'];
  function convResult(R, m) {
    const cv = m.event.conv, y = m.year, party = cv.party;
    const by = Object.fromEntries(cv.field.map((f) => [String(f.fid), f]));
    const nm = (fid) => (by[String(fid)] || {}).name || 'a candidate';
    const nom = String(cv.nominee);
    const order = Object.keys(cv.first).sort((a, b) => cv.first[b] - cv.first[a]);
    const rank = {};
    [nom].concat(order.filter((x) => x !== nom)).forEach((fid, i) => { rank[fid] = i; });
    const cls = (fid) => { const k = rank[String(fid)]; return k === 0 ? `t-${party}3` : `t-${TCLS[Math.min(3, k)] || 's1'}`; };
    const ballots = cv.reformed && cv.windows ? null : (cv.roll && cv.roll.length ? cv.roll : [cv.first]);
    const evs = cv.events || [];
    const deal = evs.find((e) => e.kind === 'releases_delegates_exchange_vice');
    const rm = evs.find((e) => e.kind === 'running_mate');
    const south = evs.find((e) => e.kind === 'bring_south_back_democrats');
    const kids = [];
    /* the ballot-by-ballot chart: each ballot as a bar, the majority line, the nominee marked, the shifts labelled */
    const chart = h('div', { class: 'p-ballots', 'data-part': 'ballots' });
    if (ballots) {
      ballots.forEach((t, k) => {
        const segs = Object.keys(t).sort((a, b) => rank[a] - rank[b]).map((fid) => ({ label: nm(fid) + (fid === nom ? ' (nominee)' : ''), value: Math.round(t[fid]), party: WCLS[(by[fid] || {}).wing] || party }));
        chart.appendChild(CW.tally({ title: `Ballot ${k + 1}`, total: cv.total, segments: segs, line: { value: cv.needed, label: `${cv.needed} to nominate` } }));
        const nx = ballots[k + 1];
        if (nx) {
          const gone = Object.keys(t).filter((fid) => !(fid in nx));
          const why = gone.map((fid) => (evs.some((x) => x.kind === 'releases_delegates_exchange_vice' && x.rival === nm(fid)) ? `${nm(fid)} released his delegates in exchange for the vice presidency` : `${nm(fid)} withdrew`));
          chart.appendChild(h('p', { class: 'cw-note p-shift', 'data-shift': String(k + 1) }, why.length ? `Between ballots: ${why.join('; ')}.` : 'Between ballots: the brokers moved their delegations.'));
        }
      });
    } else {
      let cum = {};
      (cv.windows || []).forEach((w, k) => {
        for (const [fid, v] of Object.entries(w.won || {})) cum[fid] = (cum[fid] || 0) + v;
        const segs = Object.keys(cum).sort((a, b) => (rank[a] ?? 9) - (rank[b] ?? 9)).map((fid) => ({ label: nm(fid) + (fid === nom ? ' (nominee)' : ''), value: Math.round(cum[fid]), party: WCLS[(by[fid] || {}).wing] || party }));
        chart.appendChild(CW.tally({ title: `After primary window ${k + 1} (${(w.states || []).length} states)`, total: cv.total, segments: segs, line: { value: cv.needed, label: `${cv.needed} to nominate` } }));
        if ((w.out || []).length) chart.appendChild(h('p', { class: 'cw-note p-shift' }, `Out of the race after this window: ${w.out.map(nm).join(', ')}.`));
      });
      /* v1.77 (Review_v176 R17): the season ended when the rivals conceded; the remaining states held their primaries
         for the presumptive nominee, uncontested, so the map is complete and the count runs to the convention */
      const won = Object.values(cum).reduce((a, b) => a + b, 0), rest = Math.round((cv.total || 0) - won);
      if (rest > 0 && (cv.windows || []).length) {
        cum[nom] = (cum[nom] || 0) + rest;
        const segs = Object.keys(cum).sort((a, b) => (rank[a] ?? 9) - (rank[b] ?? 9)).map((fid) => ({ label: nm(fid) + (fid === nom ? ' (nominee)' : ''), value: Math.round(cum[fid]), party: WCLS[(by[fid] || {}).wing] || party }));
        chart.appendChild(h('p', { class: 'cw-p p-shift', 'data-conceded': String(cv.windows.length) }, `After primary window ${cv.windows.length}, ${nm(nom)}’s rivals withdrew: the nomination is his. The states still to vote held their primaries for him, uncontested.`));
        chart.appendChild(CW.tally({ title: 'With the uncontested primaries', total: cv.total, segments: segs, line: { value: cv.needed, label: `${cv.needed} to nominate` } }));
        cv._uncontested = rest;
      }
    }
    /* v1.77 (Review_v176 R6 item 3): the first ballot as a roll call, delegation by delegation in the roll's order, the
       running count against the majority line; step through it, or skip to the result */
    if (ballots && (cv.roll_st || [])[0] && cv.votes77) {
      const st0 = cv.roll_st[0], order0 = Object.keys(st0).sort((a, b) => String(CW.nm('states', a)).localeCompare(String(CW.nm('states', b))));
      const rc = h('div', { class: 'cw-box', 'data-rollcall': String(order0.length) });
      let k = 0;
      const drawRoll = () => {
        const cnt = {};
        for (const ab of order0.slice(0, k)) cnt[st0[ab]] = (cnt[st0[ab]] || 0) + (cv.votes77[ab] || 0);
        const segs = Object.keys(cv.first).sort((a, b) => rank[a] - rank[b]).map((fid) => ({ label: nm(fid), value: Math.round(cnt[fid] || 0), party: WCLS[(by[fid] || {}).wing] || party }));
        const last = order0.slice(Math.max(0, k - 3), k).reverse();
        S.fill(rc, h('p', { class: 'cw-label', style: 'margin:0' }, `Ballot 1, the roll call: ${k} of ${order0.length} delegations`),
          CW.tally({ title: 'The running count', total: cv.total, segments: segs, line: { value: cv.needed, label: `${cv.needed} to nominate` } }),
          last.length ? h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em', 'data-roll-last': '' }, last.map((ab) => h('li', {}, `${CW.nm('states', ab)} casts ${cv.votes77[ab] || 0} votes for ${nm(st0[ab])}.`))) : null,
          k < order0.length ? h('p', { style: 'margin:6px 0 0' }, h('button', { type: 'button', class: 'cw-btn ghost', 'data-roll-next': '', onclick: () => { k += 1; drawRoll(); } }, 'Next delegation'), ' ',
            h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => { k = Math.min(order0.length, k + 10); drawRoll(); } }, 'Next ten'), ' ',
            h('button', { type: 'button', class: 'cw-btn ghost', 'data-roll-end': '', onclick: () => { k = order0.length; drawRoll(); } }, (cv.ballots || 1) > 1 ? 'To the end of ballot 1' : 'Skip to the nominee'))
            : h('p', { class: 'cw-p', style: 'margin:6px 0 0', 'data-roll-done': '' }, (cv.ballots || 1) > 1 ? 'No one has a majority: the brokers move between ballots, and the next ballot follows (the chart above).' : `${nm(nom)} has the majority on the first ballot.`));
      };
      drawRoll();
      chart.prepend(rc);
    }
    /* the delegations on the map, by whom they voted for, with a slider over the ballots (or the windows) */
    const stages = ballots ? (cv.roll_st || []) : (cv.windows || []).map((w) => w.st || {});
    if (!ballots && cv._uncontested && stages.length) {   // v1.77 (R17): the full map, the uncontested states marked
      const all = Object.assign({}, ...stages);
      const nights = Object.keys(R.nights || {}).map(Number).filter((x) => x <= y).sort((a, b) => b - a);
      const pool = nights.length ? Object.keys(((R.nights[String(nights[0])] || {}).result || {}).states || {}) : (S.data.tiles || []).map((t) => t.ab);
      const unc = {};
      for (const ab of pool) if (!(ab in all) && ab !== 'DC') unc[ab] = 'u:' + nom;
      stages.push(Object.assign({}, all, unc));
    }
    const mapBox = h('div', { 'data-part': 'map' });
    let at = stages.length ? (ballots ? 0 : stages.length - 1) : -1;   // after reform the finished primaries first (Labor_Run_Notes §5)
    const legend = [nom].concat(order.filter((x) => x !== nom)).map((fid) => ({ label: nm(fid) + ((by[fid] || {}).wingname ? `, ${(by[fid] || {}).wingname}` : '') + (fid === nom ? ' (nominee)' : ''), swatches: [{ cls: cls(fid), v: CW.initials(nm(fid)) }] }));   // every candidate named, with his wing (Labor_Run_Notes §5)
    const drawMap = () => {
      const st = stages[at] || {};
      const cells = {};
      for (const [ab, fid0] of Object.entries(st)) { const u = String(fid0).startsWith('u:'), fid = u ? String(fid0).slice(2) : fid0;
        cells[ab] = { cls: cls(fid) + (u ? ' p-uncontested' : ''), v: CW.initials(nm(fid)), line: `${CW.nm('states', ab)} · ${ballots ? 'voted' : u ? 'an uncontested primary' : 'won'} for ${nm(fid)}`, uncontested: u || undefined }; }
      const title = ballots ? (at === 0 ? 'The delegations on the first ballot' : at === stages.length - 1 ? 'The delegations on the last ballot' : `The delegations on ballot ${at + 1}`)
        : cv._uncontested && at === stages.length - 1 ? 'Every state, with the uncontested primaries (lighter)' : `The states won through primary window ${at + 1}`;
      S.fill(mapBox, CW.tileMap({ tiles: S.data.tiles, cells, title, legend }),
        stages.length > 1 ? h('label', { class: 'p-slider' }, h('span', { class: 'cw-label' }, ballots ? 'Ballot' : 'Window'),
          h('input', { type: 'range', min: 0, max: stages.length - 1, value: at, 'aria-label': ballots ? 'Ballot' : 'Window', oninput: (e) => { at = +e.target.value; drawMap(); } }),
          h('span', { class: 'cw-data' }, `${at + 1} of ${stages.length}`)) : null);
    };
    if (stages.length) drawMap(); else mapBox.appendChild(h('p', { class: 'cw-note' }, 'The delegations’ votes by state were not recorded for this convention.'));
    const f1 = cv.first, tot = Object.values(f1).reduce((a, b) => a + b, 0) || 1;
    const why = cv.reformed ? `${nm(nom)} led the delegates won in the primaries and caucuses${(cv.windows || []).length > 1 ? ' and held the lead as the field narrowed' : ''}.`
      : `${nm(order[0])} opened with ${Math.round(100 * f1[order[0]] / tot)}% of the first ballot${order[1] ? `, ${nm(order[1])} ${Math.round(100 * f1[order[1]] / tot)}%` : ''}. ${(cv.ballots || 1) > 1 ? `It took ${cv.ballots} ballots: no one held a majority until the brokers moved.` : 'The brokers’ delegations settled it on the first ballot.'}`;
    const mine = R.requests.some((x) => x.kind === 'vp' && x.year === y && x.vp && x.vp.party === party && x.answer !== null && x.answer !== undefined);
    const followed = (PLAY().cfg && PLAY().cfg.settings && PLAY().cfg.settings.follow) || 'D';
    const pending = !rm && (followed === 'both' || followed === party);
    const vpWhy = rm ? (deal && rm.vp && deal.rival === rm.vp ? 'a rival released his delegates in exchange for the vice presidency' : south ? 'to bring the South back, the party softened its civil-rights plank and chose a Southerner' : mine ? 'you chose him from the shortlist' : 'the nominee chose him to balance the ticket: another region, another wing, standing in Washington') : null;
    kids.push(S.mast(R, y, 'Situation'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The ${CW.party(party)} convention · ${y}`), h('span', { class: 'cw-stamp' }, 'NOMINATED')),
      h('h1', { class: 'cw-h1', 'data-part': 'headline' }, cv.reformed ? `${nm(nom)} wins the ${CW.party(party)} primaries and the nomination` : `${nm(nom)} is the ${CW.party(party)} nominee on ballot ${cv.ballots || 1}`),
      h('h2', { class: 'cw-h2' }, cv.reformed ? 'The season, window by window' : 'The ballots'), chart,
      h('h2', { class: 'cw-h2' }, 'The delegations'), mapBox,
      h('div', { class: 'cw-box', 'data-conv-notes': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The commentary'), h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-why': '' }, why)),
      h('div', { class: 'cw-box', 'data-vpwhy': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The running mate'),
        rm ? [h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, sent(rm.text)), h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, h('b', {}, 'Why: '), vpWhy + '.')]
          : h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, pending ? 'The running mate is chosen next: the shortlist is your next paper.' : 'The nominee names his running mate next.')));
    return h('article', { class: 'cw cw-doc', 'data-screen': 'milestone', 'data-milestone': 'convention', 'data-party': party, 'aria-label': `The ${CW.party(party)} convention` }, kids);
  }
  CW.convResult = convResult;

  /* ---------------------------------------------------------------- (ee): the succession: who took the oath, and how */
  M.PAPERS.succession = (R, m) => {
    const e = m.event || {}, o = e.oath || {};
    const box = h('div', { class: 'cw-box', 'data-part': 'oath' },
      h('p', { class: 'cw-label', style: 'margin:0' }, 'Who took the oath'),
      h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, h('b', {}, full(o.new || (e.data || {}).new)), o.via === 'Speaker'
        ? `, the Speaker of the House, ${o.law || 'under the Succession Act of 1947'}.` : ', the Vice President, as the Constitution provides.'),
      o.party ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `${CW.party(o.party)}${o.wing ? ', ' + o.wing : ''}${o.home ? ', of ' + o.home : ''}${o.age ? `; ${o.age} years old` : ''}${o.years_in_washington ? `; ${o.years_in_washington} years in Washington` : ''}.`) : null,
      o.passed ? h('p', { class: 'cw-p p-warn', style: 'margin:4px 0 0', 'data-passed': '' }, `The presidency passes to the other party: from the ${CW.party(o.old_party)}s to the ${CW.party(o.party)}s, without an election.`) : null,
      o.vp ? h('p', { class: 'cw-note', style: 'margin:4px 0 0', 'data-vpafter': '' }, o.vp) : null);
    return CW.setpiece(R, m, Object.assign({}, e, { kind: 'succession' }), box);
  };

  /* ---------------------------------------------------------------- (l): a third ticket's formation paper, every path */
  const third0 = M.PAPERS.third;
  M.PAPERS.third = (R, m) => {
    const w = m.why || {};
    const e = m.event || {};
    const box = h('div', { class: 'cw-box', 'data-part': 'formed' },
      h('p', { class: 'cw-label', style: 'margin:0' }, `Why the ${w.name ? CW.nm('third_parties', w.name) + ' ' : ''}ticket formed`),
      (w.lines || []).length ? h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em', 'data-why': '' }, w.lines.map((t) => h('li', {}, sent(t)))) : h('p', { class: 'cw-p', 'data-why': '' }, sent(e.text)),
      (w.draws || []).length ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `It draws most from: ${w.draws.join(', ')}.`) : null);
    if (m.setpiece || ['southern_delegates_walk_out', 'labor_left_bolts_runs', 'segregationist_populist_runs_independent', 'enters_race'].includes(e.kind)) {
      const doc = CW.setpiece(R, Object.assign({}, m, { setpiece: true }), Object.assign({}, e, { kind: 'enters_race' }), box);
      doc.dataset.milestone = 'third';
      doc.dataset.ticket = w.name || '';
      return doc;
    }
    return third0(R, m);
  };

  /* ---------------------------------------------------------------- (b): the economy in full phrases on the rail */
  const glance1 = S.glance;
  S.glance = (R, y) => {
    const g = glance1(R, y);
    const b = g.querySelector('[data-glance=economy] .w');
    const ys = Object.keys(R.years).map(Number).filter((x) => x <= y);
    const yy = R.years[String(y)] ? y : (ys.length ? Math.max(...ys) : y);
    const v = S.view(R, (R.years[String(yy)] || {}).vi);
    if (b && v) b.textContent = CW.econPhrase(v.exact);
    return g;
  };

  /* ---------------------------------------------------------------- (w): no sentence repeats within a paper */
  CW.dedupe = (root) => {
    if (!root) return 0;
    const seen = new Set();
    let n = 0;
    for (const el of root.querySelectorAll('p, li')) {
      if (el.querySelector('p, li, input, svg, .cw-btn')) continue;
      const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length < 30) continue;
      if (seen.has(t)) { el.remove(); n++; } else seen.add(t);
    }
    return n;
  };
  const show1 = M.show;
  M.show = (m, R, next, sum) => {
    show1(m, R, next, sum);
    const main = document.querySelector('#screen .s-main');
    if (main) CW.dedupe(main);
  };

  /* ---------------------------------------------------------------- (p): the answer's confirmation */
  CW.doneLine = (t) => {
    const box = document.getElementById('p-note');
    if (!box || !t) return;
    box.hidden = false;
    box.prepend(h('p', { class: 'cw-p p-done', 'data-done': '', style: 'margin:0 0 4px' }, h('b', {}, 'Done: '), CW.sentence(clean(t))));
  };

  /* ---------------------------------------------------------------- (u): the World tab says why Moscow's line is what it is */
  const WHY = { 'the two camps': 'the founder’s own line: the world divided into two camps, war between them in the end inevitable',
    'peaceful coexistence': 'the new leaders fear a nuclear war more than they trust their own strength, and want time to build',
    'developed socialism': 'the hard-liners hold the Kremlin: the system is built, and the West must be faced down',
    'new thinking': 'the economy has stalled, and the reformers want out of the arms race',
    'reform socialism (the thaw)': 'reformers lead, and they want a breathing space abroad to change things at home',
    'reform socialism (the economic reform)': 'the planners want markets at home and calm abroad' };
  const world0 = S.screens.world;
  if (world0) S.screens.world = (R, y) => {
    const doc = world0(R, y);
    const rd = (R.years[String(y)] || {}).rd || {};
    const ln = rd.su && rd.su.line;
    if (doc && ln && WHY[ln]) {
      const dt = Array.from(doc.querySelectorAll('dt')).find((x) => /Its line, in its own words/.test(x.textContent));
      if (dt && dt.nextSibling) dt.nextSibling.after(h('dt', {}, 'Why this line'), h('dd', { 'data-su-why': '' }, WHY[ln]));
    }
    return doc;
  };
})();
