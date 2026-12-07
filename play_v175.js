/* v1.75 (the people and the record; claude/v175_Build_Brief.md; PrimPlay_Decisions 12, 14, 48, 49's label, 32, 33, 43,
   51, 54, 44 a, 47 a; Labor_Run_Notes §11 a and §12's text). The game page's new screens and lines, drawn from the
   record book that ui/bridge/book.py reads from the live game (each request's `book`; the end summary's `book_end`).
   Loaded after play_fix3.js, before play.js (which calls CW.v175.request and CW.v175.done). Page only.

   1 People: one shared dossier card for every person (the President, the Vice President, the opposition's leader, the
     bench, convention candidates, running mates, the named figures), opened from the masthead (the President and his
     Vice President), a People tab, the convention's field and the running mate's shortlist; the term label counts every
     term served (49). 2 The world: the war room on the World tab and in the rail (32); Central America's episodes named
     by their form (§11 a). 3 Trends on the Coalition tab and the parties' wings on Congress (33). 4 The almanac in Memory
     (43), with the primaries map in each reformed convention's entry. 5 The endings (51): the nuclear risk on every card
     that can lead to nuclear use, the nuclear ending's set piece, the end-of-run page. 6 Legacy (54): the verdict at
     departure, the historians' re-readings, the final ranking. 7 Bill versions on the agenda card (44 a). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones;
  const PLAY = () => window.CWPlay || {};
  const clean = (t) => CW.clean(t) || String(t || '');
  const sent = (t) => CW.sentence(clean(t));
  const surname = (n) => String(n || '').replace(/\s*\(.*$/, '').split(' ').slice(-1)[0];
  const V = CW.v175 = { book: { people: {}, war: {}, risk: null, ca: [], legacy: null, end: null }, ver: {} };
  const B = V.book;
  const live = () => S.data.runs.live;
  const sandbox = () => ((PLAY().cfg || {}).settings || {}).view === 'sandbox';

  /* ---------------------------------------------------------------- the store: each request's record book, by year */
  const late = (L) => {   // a loaded game's past files (the first question after a load; the end of the run)
    for (const [k, v] of Object.entries((L && L.people) || {})) if (!B.people[k]) B.people[k] = v;
    for (const [k, v] of Object.entries((L && L.war) || {})) if (!B.war[k]) B.war[k] = v;
  };
  V.request = (req) => {
    if (req._late) late(req._late);
    const b = req.book || {}, y = req.year;
    if (b.people) B.people[String(b.people.year)] = b.people;
    if (b.war) B.war[String(y)] = b.war;
    if (b.risk) B.risk = b.risk;
    if (b.ca) B.ca = b.ca;
    if (b.legacy) B.legacy = b.legacy;
    if (b.statutes) B.statutes = b.statutes;
    versionsSign(req);
  };
  V.done = (s) => {
    B.end = s.book_end || null;
    if (B.end) late({ people: B.end.people_hist, war: B.end.war_hist });
    if (B.end && B.end.statutes) B.statutes = B.end.statutes;
    if (B.end && B.end.people) B.people[String(B.end.people.year)] = B.end.people;
    if (B.end && B.end.war) B.war[String(B.end.people ? B.end.people.year : 9999)] = B.end.war;
    if (B.end && B.end.ca) B.ca = B.end.ca;
    if (B.end && B.end.reads) B.legacy = Object.assign({}, B.legacy || {}, { reads: B.end.reads });
  };
  const yk = new WeakMap();   // the sorted years of a store, kept until it grows
  const yearsOf = (o) => { const n = Object.keys(o).length, c = yk.get(o); if (c && c.n === n) return c.ys; const ys = Object.keys(o).map(Number).sort((a, b) => a - b); yk.set(o, { n, ys }); return ys; };
  V.peopleAt = (y) => { const ys = yearsOf(B.people); const k = ys.filter((x) => x <= y).pop() || ys[0]; return k === undefined ? null : B.people[String(k)]; };
  V.warAt = (y) => { const ys = yearsOf(B.war); const k = ys.filter((x) => x <= y).pop(); return k === undefined ? null : B.war[String(k)]; };
  /* a figure's dossier by id: the snapshot of that year, else the nearest one that has him */
  V.figure = (fid, y) => {
    if (fid === null || fid === undefined) return null;
    const p = V.peopleAt(y === undefined ? 9999 : y);
    if (p && p.by && p.by[String(fid)]) return p.by[String(fid)];
    for (const k of yearsOf(B.people).slice().reverse()) { const q = B.people[String(k)]; if (q.by && q.by[String(fid)]) return q.by[String(fid)]; }
    return null;
  };
  V.byName = (name, y) => {
    const look = (p) => p && Object.values(p.by || {}).find((d) => d.name === name);
    const p = V.peopleAt(y === undefined ? 9999 : y);
    let d = look(p);
    if (!d) for (const k of yearsOf(B.people).slice().reverse()) { d = look(B.people[String(k)]); if (d) break; }
    return d || null;
  };

  /* ---------------------------------------------------------------- words */
  const DIM = { civil: 'civil rights', south: 'reforming the South', labor: 'labor’s rights', reg: 'regulation', money: 'easy money', trade: 'open trade', defense: 'defense spending', detente: 'détente' };
  V.posWord = (dim, gap, ref) => {
    const a = Math.abs(gap || 0);
    if (a < .15) return `with ${ref} on ${DIM[dim]}`;
    return `${a >= .35 ? 'much ' : ''}${gap > 0 ? 'more' : 'less'} for ${DIM[dim]} than ${ref}`;
  };
  const ord = (n) => CW.ordinal ? CW.ordinal(n) : `${n}th`;
  /* (49): every term served, from the run's terms (a term is a stretch under one term number; a returning President's
     terms count again), with "non-consecutive" when there was a gap */
  V.served = (name, y) => {
    const R = live();
    const ts = ((R && R.terms) || []).filter((t) => t[1] === name && t[5] <= y).sort((a, b) => a[5] - b[5]);
    if (!ts.length) return null;
    const spans = [];
    for (const t of ts) { const s = spans[spans.length - 1]; if (s && t[5] <= s[1] + 1) s[1] = Math.max(s[1], t[6]); else spans.push([t[5], t[6]]); }
    const n = ts.length, nc = spans.length > 1;
    const yy = (a, b) => (a === b ? String(a) : `${a}–${String(b).slice(2)}`);
    return { n, nc, label: `${ord(n)} term${nc ? ', non-consecutive' : ''}`, short: `${ord(n)} term`,
      detail: nc ? `served ${yy(spans[0][0], spans[0][1])}; returned ${spans[spans.length - 1][0]}` : `in office since ${spans[0][0]}` };
  };

  /* ---------------------------------------------------------------- the shared dossier card (12, 14) */
  const stampOf = (d, o) => (o.vet === false ? null : d.vetted === 'problem found' ? 'PROBLEM FOUND' : d.vetted === 'vetted' ? 'VETTED' : o.unvetted ? 'UNVETTED' : null);
  const bioAsOf = (b, y) => String(b || '').split(/(?<=\.)\s+/).filter((t) => !((t.match(/\b19[4-9]\d\b/g) || []).some((x) => +x > y))).join(' ');   // v1.97: as of the dossier's year
  V.card = (d, o) => {
    o = o || {};
    if (!d) return h('div', { class: 'cw-box' }, h('p', { class: 'cw-note' }, 'No dossier on file.'));
    const y = o.year || (PLAY().req || {}).year || 9999;
    const role = o.role || d.role || 'Dossier';
    const party = d.party ? CW.nm('parties', d.party) : null;
    const sv = role === 'President' || role === 'Former President' || d.office === 'Former President' || d.came ? V.served(d.name, y) : null;
    const leg = V.legacyOf(d.name);
    const pos = (d.positions || []).map(([k, g]) => V.posWord(k, g, d.ref || 'his party'));
    const rows = [
      ['Party and wing', [party, d.wing_word ? CW.sentence(d.wing_word).replace(/\.$/, '') : null].filter(Boolean).join(', ')],
      ['Home state', d.home ? CW.nm('states', d.home) : null],
      ['Background', d.background && d.background !== d.office ? d.background : null],
      ['Office', d.office],
      ['Born', d.born ? `${d.born} (age ${d.age})` : null],
      ['Came to office', d.came ? d.came.line : null],
      ['Term', sv ? `${sv.label} (${sv.detail})` : null],
      ['Style', d.style],
      ['On the stump', d.charisma + (d.n ? ` (${d.n.charisma})` : '')],
      ['In office', d.competence + (d.n ? ` (${d.n.competence})` : '')],
      ['Standing', d.reputation],
      ['In the party since', d.made && role === 'Bench' ? String(d.made) : null],
      ['Backed by', d.backer ? CW.nm('fractions', d.backer) : null],
      ['The scholars’ verdict now', leg ? `${leg.band}: ${leg.why}` : null]];
    const st = stampOf(d, o);
    const vs = o.role === 'Running mate' ? d.vs : null;
    return h('div', { class: 'cw-box p-dossier', 'data-dossier': d.fid === null || d.fid === undefined ? d.name : String(d.fid), 'data-role': role, 'aria-label': 'Dossier: ' + d.name },
      h('div', { class: 'cw-between', style: 'margin:0 0 6px' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Dossier · ${role}`), st ? h('span', { class: 'cw-stamp' }, st) : null),
      h('div', { class: 's-dos' }, h('span', { class: 'cw-btnm big ' + (CW.partyLetter ? CW.partyLetter(d.party) : d.party || ''), 'aria-hidden': 'true' }, CW.initials(d.name)),
        h('div', { style: 'flex:1 1 auto' }, h('h2', { class: 'cw-h2' }, `${d.name}${d.party ? ` (${d.party})` : ''}`),
          (o.lines || d.lines || []).map((l) => h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, l)),
          d.bio && bioAsOf(d.bio, y) ? h('p', { class: 'cw-p p-bio', 'data-bio': String((d.bio_from || []).length), style: 'margin:4px 0 0' }, clean(bioAsOf(d.bio, y))) : null,
          h('dl', {}, rows.filter(([, v]) => v).map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])))),
      vs ? h('div', { class: 'p-dos-vs', 'data-vs': '' }, h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, `Beside ${vs.name}, the nominee`),
        h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' },
          h('li', {}, `Age ${d.age}, the nominee ${vs.age}${Math.abs(d.age - vs.age) >= 12 ? (d.age < vs.age ? ': a younger man to balance the ticket' : ': the older hand') : ''}.`),
          h('li', {}, vs.same_state ? 'From the nominee’s own state: its electors could not vote for both.' : vs.region !== vs.nregion ? `Brings ${CW.nm('regions', vs.region) || vs.region} to a ticket headed from ${CW.nm('regions', vs.nregion) || vs.nregion}.` : 'From the nominee’s own region.'),
          h('li', {}, vs.same_wing ? 'From the nominee’s own wing: no balance between the wings.' : `From the party’s other wing (${CW.nm('wings', d.wing)}): a balanced ticket.`),
          (d.positions_nom || []).filter(([, g]) => Math.abs(g) >= .15).slice(0, 4).map(([k, g]) => h('li', {}, CW.sentence(V.posWord(k, g, 'the nominee')).replace(/\.$/, '') + '.')))) : null,
      pos.length ? h('details', { class: 'p-dos-pos' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, `Where he stands, against ${d.ref || 'his party'}`),
        h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' }, pos.map((t) => h('li', {}, CW.sentence(t).replace(/\.$/, '') + '.')))) : null,
      (d.record || []).length ? h('details', { class: 'p-dos-rec' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, 'His record'),
        h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' }, d.record.slice().reverse().map(([yy, t]) => h('li', {}, `${yy}: ${clean(t)}`)))) : null,
      (d.signed || []).length || (d.decided || []).length ? h('details', { class: 'p-dos-rec', 'data-inoffice': '' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, 'In office: signed and decided'),
        h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' }, (d.signed || []).map(([yy, n]) => h('li', {}, `${yy}: signed the ${clean(n)}`)),
          (d.decided || []).map(([yy, t, a]) => h('li', {}, `${yy}: ${clean(t)}: ${clean(a)}`)))) : null,
      leg && leg.history.length > 1 ? h('p', { class: 'cw-note', 'data-legacy-hist': '' }, `His standing with the scholars: ${leg.history.map((x) => `${x.band} (${x.year}, ${x.cause})`).join('; then ')}.`) : null,
      o.foot || null);
  };
  /* a dialog with the card (the masthead's buttons, the People tab's rows) */
  V.open = (d, o) => {
    const old = document.getElementById('p-prescard');
    if (old) old.remove();
    const box = h('div', { class: 'cw cw-doc p-box p-prescard', id: 'p-prescard', role: 'dialog', 'aria-label': d ? d.name : 'Dossier' },
      V.card(d, o), h('p', {}, h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => box.remove() }, 'Close')));
    document.body.appendChild(box);
    box.querySelector('button').focus();
    return box;
  };

  /* ---------------------------------------------------------------- the masthead: the President, his Vice President, the terms */
  if (!CW.TABS.includes('People')) CW.TABS.splice(CW.TABS.indexOf('Memory'), 0, 'People');
  const mast0 = CW.masthead;
  CW.masthead = (o) => {
    const el = mast0(o);
    const p = o.president || {};
    const sv = p.name ? V.served(p.name, o.year) : null;
    const lab = el.querySelector('.when .cw-label');
    if (lab && sv) {
      for (const n of Array.from(lab.childNodes)) if (n.nodeType === 3 && /term/.test(n.textContent)) n.textContent = n.textContent.replace(/ · \d+\w\w term| · (\d+)(st|nd|rd|th) term/, '');
      const tn = Array.from(lab.childNodes).find((n) => n.nodeType === 3);
      const add = document.createTextNode(` · ${sv.short}`);
      if (tn) lab.insertBefore(add, tn); else lab.appendChild(add);
      lab.dataset.served = String(sv.n);
    }
    const pp = V.peopleAt(o.year);
    const vp = pp && pp.vp && (!o.elect) && pp.president && pp.president.name === p.name ? pp.vp : null;
    if (vp && el.querySelector('.when')) {
      el.querySelector('.when').appendChild(h('p', { class: 'cw-label', style: 'margin:2px 0 0' },
        h('button', { type: 'button', class: 'cw-presbtn', 'data-vpbtn': '', onclick: () => V.open(vp, { role: 'Vice President', year: o.year }) }, `Vice President ${surname(vp.name)}`)));
    }
    return el;
  };
  CW.onPresident = (p, o) => {
    const y = (o && o.year) || (PLAY().req || {}).year;
    const pp = V.peopleAt(y);
    let d = pp && pp.president && pp.president.name === p.name ? pp.president : V.byName(p.name, y);
    if (!d) d = { name: p.name, party: p.party, wing: p.wing, home: p.home, role: 'President', positions: [] };
    V.open(d, { role: 'President', year: y });
  };

  /* ---------------------------------------------------------------- the People tab (12, 48) */
  const HEADS = [['congress', 'Congress'], ['military', 'The military'], ['agencies', 'The agencies'], ['labor', 'Labor'], ['movements', 'The movements'], ['abroad', 'Abroad']];
  const row = (d, role, y) => h('li', { class: 'p-prow', 'data-person': d.fid === null || d.fid === undefined ? d.name : String(d.fid) },
    h('button', { type: 'button', class: 'cw-linkbtn', onclick: () => V.open(d, { role, year: y }) }, h('b', {}, d.name)),
    ` · ${[role, d.party ? CW.nm('parties', d.party) : null, d.home ? CW.nm('states', d.home) : null, d.age ? `age ${d.age}` : null].filter(Boolean).join(' · ')}`,
    (d.lines || []).length ? h('small', { style: 'display:block' }, d.lines[0]) : null);
  S.screens.people = (R, y) => {
    const pp = V.peopleAt(y);
    const doc = h('article', { class: 'cw cw-doc', 'data-screen': 'people', 'aria-label': `People, ${y}` }, S.mast(R, y, 'People'),
      h('p', { class: 'cw-label', style: 'margin:0' }, `People · ${y}`), h('h1', { class: 'cw-h1' }, 'Who matters in Washington and beyond'));
    if (!pp) { doc.appendChild(h('p', { class: 'cw-note' }, 'The desk has no files yet this game.')); return doc; }
    /* the President the masthead names (the sitting one until the inauguration); the files' newer President, if any,
       as the President-elect with his Vice President-elect */
    const mc = S.mastCtx(R, y), sit = mc.president || {};
    const same = pp.president && pp.president.name === sit.name;
    const pres = same ? pp.president : (V.byName(sit.name, y) || pp.president);
    doc.appendChild(h('div', { class: 'p-pgrid' }, pres ? V.card(pres, { role: 'President', year: y }) : null,
      same && pp.vp ? V.card(pp.vp, { role: 'Vice President', year: y }) : same ? h('div', { class: 'cw-box' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Vice President'), h('p', { class: 'cw-p' }, 'The office is vacant.')) : null,
      !same && pp.president ? V.card(pp.president, { role: 'President-elect', year: y }) : null,
      !same && pp.vp ? V.card(pp.vp, { role: 'Vice President-elect', year: y }) : null));
    if (pp.opposition) doc.appendChild(h('div', {}, h('h2', { class: 'cw-h2' }, `The opposition’s leader (${pp.opposition.why})`), V.card(pp.opposition, { role: 'Opposition leader', year: y })));
    doc.appendChild(h('h2', { class: 'cw-h2' }, 'The bench: the next nominees in waiting'));
    for (const p of ['D', 'R']) {
      const wings = (pp.bench || {})[p] || {};
      doc.appendChild(h('div', { 'data-bench': p }, h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, CW.nm('parties', p)),
        Object.keys(wings).length ? Object.entries(wings).map(([w, fids]) => h('div', {}, h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, CW.sentence(CW.nm('wings', w)).replace(/\.$/, '')),
          h('ul', { class: 'cw-p p-plist' }, fids.map((f) => pp.by[String(f)]).filter(Boolean).map((d) => row(Object.assign({}, d, { lines: [d.backer ? `Backed by ${CW.nm('fractions', d.backer)}; on the bench since ${d.made}.` : `On the bench since ${d.made}.`] }), 'Bench', y)))))
          : h('p', { class: 'cw-note' }, 'No one on this bench.')));
    }
    for (const [k, t] of HEADS) {
      const list = (pp.named || {})[k] || [];
      if (!list.length) continue;
      doc.appendChild(h('div', { 'data-named': k }, h('h2', { class: 'cw-h2' }, t), h('ul', { class: 'cw-p p-plist' }, list.map((d) => row(d, d.role, y)))));
    }
    doc.appendChild(h('p', { class: 'cw-note' }, 'Every figure is fictional; the states and institutions are real. Those who leave the stage (retired, dead, defeated, censured) move to Memory.'));
    return doc;
  };
  /* who has left the stage: every figure in an earlier year's files who is not in this year's (Memory) */
  V.departed = (y) => {
    const now = V.peopleAt(y);
    if (!now) return [];
    const here = new Set(Object.values(now.by || {}).filter((d) => d.alive && !d.retired).map((d) => d.name));
    for (const l of Object.values(now.named || {})) for (const d of l) here.add(d.name);
    const out = new Map();
    for (const k of yearsOf(B.people)) {
      if (k > y) break;
      const p = B.people[String(k)];
      for (const d of Object.values(p.by || {})) if (!here.has(d.name) && !out.has(d.name)) out.set(d.name, Object.assign({ last: k }, d));
      for (const d of (p.gone || [])) if (!out.has(d.name)) out.set(d.name, Object.assign({ last: k }, d));
    }
    for (const d of now.gone || []) if (!out.has(d.name)) out.set(d.name, Object.assign({ last: y }, d));
    return Array.from(out.values());
  };

  /* ---------------------------------------------------------------- candidates and running mates (14): the same card */
  const dossier0 = S.dossier;
  S.dossier = (f, o) => {
    const d = f && V.figure(f.fid, (PLAY().req || {}).year);
    if (!d) return dossier0(f, o);
    return V.card(d, Object.assign({}, o, { role: (o && o.role) || 'Candidate', unvetted: o && o.unvetted }));
  };
  const strip0 = CW.vpStrip;
  CW.vpStrip = (r, x) => {
    const a = strip0 ? strip0(r, x) : null;
    const d = V.figure(x.fid, r.year);
    const w = d ? h('small', { class: 'p-vpwords', 'data-vpwords': String(x.fid) }, `${CW.sentence(d.charisma).replace(/\.$/, '')}; ${d.competence}${d.n ? ` (${d.n.charisma} / ${d.n.competence})` : ''}`) : null;
    return h('span', {}, w, a);
  };
  const vp1 = S.screens.vp;
  S.screens.vp = (R, y, r) => {
    const doc = vp1(R, y, r);
    if (!doc || !r.vp) return doc;
    const list = r.vp.shortlist.concat(r.vp.bench || []);
    const nom = V.figure(r.vp.nom, y);
    const fix = () => {
      const lab = doc.querySelector('.cw-opt.sel b');
      const f = lab && list.find((x) => x.name === lab.textContent);
      const side = doc.querySelector('aside.side');
      const d = f && V.figure(f.fid, y);
      if (side && d && !side.querySelector(`[data-dossier="${d.fid}"]`)) {
        const vet = PLAY().vetted || {};
        S.fill(side, V.card(Object.assign({}, d, nom && !d.vs ? { vs: { name: nom.name, age: nom.age, home: nom.home, wing: nom.wing, same_state: nom.home === d.home, same_wing: nom.wing === d.wing } } : {}),
          { role: 'Running mate', unvetted: !d.vetted, year: y }));
      }
    };
    fix();
    doc.addEventListener('change', () => setTimeout(fix, 0));
    return doc;
  };

  /* ---------------------------------------------------------------- the war room (32): the World tab and the rail */
  V.warPanel = (y, compact) => {
    const W = V.warAt(y);
    if (!W) return null;
    const w = W.war;
    const done = W.done || [];
    if (!w && !done.length) return null;
    const lines = w ? [
      ['The front', w.front], ['American forces', w.level_word],
      ['Losses this year', `${w.losses_year} Americans killed`], ['Losses in all', `${w.losses_total} since ${w.start}`],
      ['At home', w.support + (w.antiwar ? `; ${w.antiwar}` : '')], ['Talks', w.talks],
      ['Who is fighting', [`the government the United States backs (${w.client})`, w.foe ? `the other side under ${w.foe}` : null, w.gp ? `${w.gp}, which has entered the war` : null].filter(Boolean).join('; ')],
      ['The cost', `defense takes ${w.defense}% of the economy${w.defense0 !== null && w.defense0 !== undefined && w.defense0 !== w.defense ? ` (${w.defense0}% when the war began)` : ''}${(w.taxes || []).length ? `; paid for with the ${w.taxes.join(', the ')}` : '; no war tax yet'}`]] : [];
    const series = w ? w.series.map((x) => x[2]) : [];
    return h('div', { class: 'cw-box p-war', 'data-war': w ? w.key : 'done', 'data-warroom': '' },
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, w ? `The war room · ${w.place}` : 'The wars since 1948'), w ? h('span', { class: 'cw-stamp' }, 'AT WAR') : null),
      w ? h('h2', { class: 'cw-h2', style: 'margin:4px 0' }, `The war in ${w.place}, year ${w.years + 1}`) : null,
      w ? h('dl', { class: 'p-wardl' }, lines.map(([k, v]) => [h('dt', {}, k), h('dd', { 'data-wf': k }, v)])) : null,
      w && series.length > 1 && CW.sparkline && !compact ? CW.sparkline({ label: 'Americans killed, in all (thousands)', years: w.series.map((x) => x[0]), values: series, unit: '', dp: 1 }) : null,
      w && w.n ? h('p', { class: 'cw-note' }, `Sandbox: the front ${w.n.ctrl}, resolve ${w.n.resolve}, losses ${w.n.cas} this year (${w.n.cas_cum} in all, thousands), the war's weight ${w.n.sal}.`) : null,
      done.length && !compact ? h('div', { 'data-wars-done': '' }, h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, 'Wars ended'), done.map((d) => h('p', { class: 'cw-p', style: 'margin:2px 0' }, d.line))) : null);
  };
  const world1 = S.screens.world;
  S.screens.world = (R, y) => {
    const doc = world1(R, y);
    const p = V.warPanel(y);
    if (doc && p) { const at = doc.querySelector('h1') || doc.querySelector('.cw-mast'); if (at) at.after(p); else doc.prepend(p); }
    /* §11 (a): the World card reads "Central America" with the country beneath */
    const ep = V.caAt(y);
    if (doc && ep) {
      const hd = Array.from(doc.querySelectorAll('h2, h3, b, .cw-h2')).find((x) => x.textContent.trim() === 'Central America');
      if (hd) { hd.dataset.caKeep = ''; hd.after(h('p', { class: 'cw-note', 'data-ca': ep.country, 'data-ca-keep': '' }, `Now: ${ep.country}, ${ep.why}.`)); }
    }
    return doc;
  };
  const glance1 = S.glance;
  S.glance = (R, y) => {
    const g = glance1(R, y);
    const W = V.warAt(y), w = W && W.war;
    const b = g && g.querySelector('[data-glance=war]');
    if (w && b) { const wd = b.querySelector('.w'); if (wd) wd.textContent = `${w.place}: ${w.front}; ${w.losses_total} killed; ${w.support}`; }
    const dm = V.demAt(y), ul = g && g.querySelector('.p-glist');
    if (dm && ul && dm.rose <= y) ul.appendChild(h('li', { 'data-glance': 'demagogue' }, h('button', { type: 'button', onclick: () => V.open(dm, { role: 'The demagogue', year: y }) },
      h('span', { class: 'k' }, 'The demagogue'), h('span', { class: 'w' }, `Senator ${dm.name}, hearings since ${dm.rose}`))));
    return g;
  };

  /* ---------------------------------------------------------------- Central America (§11 a): the country, by the episode's form */
  V.caAt = (y) => { const eps = (B.ca || []).filter((e) => e.opened <= y); return eps.length ? eps[eps.length - 1] : (B.ca || [])[0] || null; };
  const CA_RX = /Central America/g;
  V.caWalk = (root, y) => {
    const ep = V.caAt(y);
    if (!root || !ep) return 0;
    let n = 0;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const hits = [];
    while (tw.nextNode()) { const t = tw.currentNode; if (CA_RX.test(t.nodeValue) && !(t.parentElement && t.parentElement.closest('[data-ca-keep]'))) hits.push(t); CA_RX.lastIndex = 0; }
    for (const t of hits) { t.nodeValue = t.nodeValue.replace(CA_RX, ep.country); n++; }
    return n;
  };
  /* (48): the demagogue by name: in a year he is loose (from his rise to his censure), "the demagogue" and "a demagogic
     senator" in the papers and on the cards read "Senator X" (the People tab and the dossiers keep the role) */
  V.demAt = (y) => {
    const pp = V.peopleAt(9999) || V.peopleAt(y);
    const all = [].concat(((pp || {}).named || {}).congress || [], (pp || {}).gone || []).filter((d) => d.demagogue);
    return all.filter((d) => d.rose <= y && !(d.record || []).some(([yy, t]) => /censured/.test(t) && yy < y)).pop() || null;
  };
  V.demWalk = (root, y) => {
    const d = V.demAt(y);
    if (!root || !d) return 0;
    const sn = d.name.split(' ').slice(-1)[0], st = d.home ? CW.nm('states', d.home) : '';
    const RX = [[/\bA demagogic senator\b/g, `Senator ${d.name}${st ? ' of ' + st : ''}`], [/\ba demagogic senator\b/g, `Senator ${d.name}${st ? ' of ' + st : ''}`],
      [/\bThe demagogue\b/g, `Senator ${sn}`], [/\bthe demagogue\b/g, `Senator ${sn}`]];
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
    while (tw.nextNode()) { const t = tw.currentNode; if (/demagog/i.test(t.nodeValue) && !(t.parentElement && t.parentElement.closest('.p-prow, .p-dossier, [data-dem-keep]'))) hits.push(t); }
    for (const t of hits) for (const [rx, to] of RX) t.nodeValue = t.nodeValue.replace(rx, to);
    return hits.length;
  };
  const deco0 = S.decorate;
  S.decorate = (desk, R, st) => {
    if (deco0) deco0(desk, R, st);
    if (desk && R && R.id === 'live') { const main = desk.querySelector('.s-main'), y = (st && st.y) || 9999; V.caWalk(main, y); V.demWalk(main, y); }
  };

  /* ---------------------------------------------------------------- stops: §12, the verdicts (54 a), the end (51 c) */
  const show1 = M.show;
  M.show = (m, R, next, sum) => {
    if (m.kind === 'end') {   // the end of the run: its page, for every ending (51 c); the nuclear ending's set piece first (51 b)
      return show1(Object.assign({}, m), R, next, sum);
    }
    show1(m, R, next, sum);
    const main = document.querySelector('#screen .s-main');
    if (!main) return;
    const e = m.event || {};
    if (m.kind === 'convention' && e.notrun) {   // §12: why the sitting President is not running, and whom the party turns to
      const at = main.querySelector('h1');
      const box = h('div', { class: 'cw-box', 'data-notrun': e.notrun.case }, h('p', { class: 'cw-label', style: 'margin:0' }, `Why President ${surname(e.notrun.name)} is not running`),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, e.notrun.text));
      if (at) at.after(box); else main.prepend(box);
    }
    const out = m.kind === 'inauguration' ? m.outgoing : m.kind === 'succession' ? e.outgoing : null;
    if (out && out.line) {   // (54 a) how he left
      const box = h('div', { class: 'cw-box', 'data-verdict': out.name }, h('p', { class: 'cw-label', style: 'margin:0' }, `How ${out.name} left the White House`),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `${out.name} (${out.party}), President from ${out.start}: ${out.line}`));
      const art = main.querySelector('article') || main;
      art.appendChild(box);
    }
    V.caWalk(main, m.year);
    V.demWalk(main, m.year);
  };

  /* ---------------------------------------------------------------- legacy (54 b, c): the historians' re-readings */
  V.legacyOf = (name) => {
    const reads = (B.legacy && B.legacy.reads) || [];
    const hist = [];
    for (const r of reads) { const x = (r.rows || []).find((q) => q.name === name); if (x && (!hist.length || hist[hist.length - 1].band !== x.band)) hist.push({ band: x.band, year: r.year, cause: r.cause, why: x.why }); }
    const fin = B.end && B.end.final && (B.end.final.rows || []).find((q) => q.name === name);
    if (fin) hist.push({ band: fin.band, year: B.end.ledger ? B.end.ledger.year : 1992, cause: 'the run’s end', why: fin.why });
    if (!hist.length) return null;
    const last = hist[hist.length - 1];
    return { band: last.band, why: last.why, history: hist };
  };
  V.rankBox = (r, title) => h('div', { class: 'cw-box', 'data-ranking': r.year || 'final' },
    h('p', { class: 'cw-label', style: 'margin:0' }, title || `A poll of scholars rates the Presidents · ${r.year}`),
    h('p', { class: 'cw-p', style: 'margin:4px 0' }, r.cause ? `With ${r.cause}, the scholars of the presidency rate the Presidents again, now prizing ${r.lens}.` : `The scholars of the ${r.order} order prize ${r.lens}.`),
    h('ol', { class: 'cw-p', style: 'margin:0;padding-left:1.3em' }, (r.rows || []).map((x) => h('li', { 'data-rank': x.name },
      h('b', {}, x.name), ` (${x.party}, ${x.start}${x.end ? '–' + x.end : '–'}): ${x.band}`, x.was && x.was !== x.band ? h('span', { class: 'cw-note' }, ` (was ${x.was})`) : null, h('small', { style: 'display:block' }, x.why)))),
    (r.rows || []).some((x) => x.moved) ? h('p', { class: 'cw-note' }, 'The biggest movers: ' + r.rows.filter((x) => x.moved).sort((a, b) => Math.abs(b.moved) - Math.abs(a.moved)).slice(0, 3)
      .map((x) => `${x.name} ${x.moved > 0 ? 'rises' : 'falls'} to ${x.band}, because ${r.cause}`).join('; ') + '.') : null);
  const paper2 = M.PAPERS.paper;
  M.PAPERS.paper = (R, m) => {
    const doc = paper2(R, m);
    const dm = V.demAt(m.year - 1);   // (48 c): each year he is loose, a story on his hearings and what they cost the President
    if (doc && dm && dm.rose < m.year) {
      const at = doc.querySelector('[data-part=other]') || doc.querySelector('[data-part=docket]');
      const n = m.year - dm.rose;
      const story = h('div', { class: 'p-clip', 'data-part': 'demagogue' }, h('p', { class: 'cw-p', style: 'margin:0', 'data-story': '' },
        `Senator ${dm.name}${dm.home ? ' of ' + CW.nm('states', dm.home) : ''} presses his hunt for subversives into a ${n === 1 ? 'second' : n === 2 ? 'third' : 'further'} year, with the security agencies feeding him files. `
        + `While he is loose the President’s standing pays for it${dm.party_same ? ', and his own party’s name on trust in government suffers with him' : ''}.`));
      if (at) at.before(story); else doc.appendChild(story);
    }
    const reads = ((B.legacy && B.legacy.reads) || []).filter((r) => r.year === m.year - 1);
    if (doc && reads.length) {
      const at = doc.querySelector('[data-part=docket]');
      const box = h('div', { 'data-part': 'historians' }, h('h2', { class: 'cw-h2' }, 'Scholars rate the Presidents'), reads.map((r) => V.rankBox(r, `A new poll of scholars rates the Presidents · ${r.year}`)));
      if (at && at.previousSibling) at.previousSibling.before(box); else doc.appendChild(box);
    }
    return doc;
  };

  /* ---------------------------------------------------------------- the cards: the nuclear risk (51 a), bill versions (44 a) */
  V.nuclear = (card) => {
    const f = card.fork || '';
    if (['siege', 'siege_strike', 'nuke_called'].includes(f) || card.kind === 'nuke') return true;
    return (card.options || []).some((o) => /nuclear/i.test(o.label || ''));
  };
  const NUKE_NOTE = {
    siege: 'If the ally and Congress agree, you choose next between conventional air strikes and tactical nuclear weapons.',
    siege_strike: 'The nuclear strike is a real strike, not a study or a threat.',
    nuke_called: 'Carrying out the threat is a limited nuclear strike.',
    threat: 'A threat can be called: you would then choose between a limited nuclear strike and backing down.' };
  const hook0 = CW.cardHook;
  CW.cardHook = (card, sel, memo, side) => {
    if (hook0) hook0(card, sel, memo, side);
    if (V.nuclear(card) && B.risk) {
      const f = card.fork || '';
      memo.insertBefore(h('div', { class: 'cw-box p-warn', 'data-nuke-risk': B.risk.word, role: 'note' },
        h('p', { class: 'cw-label', style: 'margin:0' }, 'The nuclear risk'),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, `${NUKE_NOTE[f] || NUKE_NOTE.threat} ${B.risk.line}${B.risk.p !== undefined ? ` (sandbox: ${(100 * B.risk.p).toFixed(1)}% that a strike becomes general war)` : ''}`),
        h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'Asked every time: no standing order can choose a nuclear step for you; the decision is always yours.')), memo.querySelector('.cw-foot'));
    }
    const vv = card.kind === 'agenda' && card.pl && card.pl.extra && card.pl.extra.versions;
    const b = vv && vv[String(sel)];
    if (b) {
      const st = V.ver[card.i] = V.ver[card.i] || {};
      const cur = st[sel] || b.mine;
      const op = (card.options || [])[sel] || {};
      const gains = ((op.stakes || {}).gains || []).join(', '), loses = ((op.stakes || {}).loses || []).join(', ');
      const box = h('fieldset', { class: 'cw-ledger p-versions', 'data-versions': b.key },
        h('legend', { class: 'cw-label' }, `The version to push: ${b.bill}`),
        b.rows.map((x) => h('label', { class: 'cw-opt' + (x.label === cur ? ' sel' : ''), 'data-version': x.label },
          h('input', { type: 'radio', name: 'ver-' + card.i + '-' + sel, checked: x.label === cur, onchange: () => { st[sel] = x.label; for (const l of box.querySelectorAll('.cw-opt')) l.classList.toggle('sel', l.dataset.version === x.label); } }),
          h('span', { class: 'lab' }, h('b', {}, CW.sentence(x.label).replace(/\.$/, '')), x.label === b.mine ? h('span', { class: 'cw-chip', style: 'margin-left:6px' }, 'the President’s own pick') : null,
            h('small', {}, `${CW.sentence(x.strength).replace(/\.$/, '')}${x.sup ? '; the President supports it' : '; unlike him'}`),
            h('small', { 'data-outlook': '' }, `Floor outlook: ${x.house ? `the House ${x.house}; ` : ''}the Senate ${x.senate}`),
            gains || loses ? h('small', { 'data-who': '' }, x.S >= .95 ? `▲ ${gains || 'its backers'} gain the most; ▼ ${loses || 'its opponents'} lose the most` : `▲ ${gains || 'its backers'} gain less; ▼ ${loses || 'its opponents'} lose less`) : null))),
        h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'Pushing a version other than the President’s own is your call as his kingmaker; the outlook is the whips’ count before the vote.'));
      const foot = memo.querySelector('.cw-foot');
      memo.insertBefore(box, foot);
    }
  };
  function versionsSign(req) {
    if (req.kind !== 'agenda' || !S.live) return;
    const s0 = S.live.sign;
    S.live.sign = (sel) => {
      const vv = ((req.extra || {}).versions || {})[String(sel)];
      const ch = (V.ver[req.i] || {})[sel];
      if (vv && ch && ch !== vv.mine) S.live.answer({ k: sel, v: ch }); else s0(sel);
    };
  }

  /* ---------------------------------------------------------------- the endings (51 b, c) */
  V.stops = (ms) => {
    const q = (ms || []).slice();
    const ch = B.end && B.end.chain;
    if (ch) { const k = q.findIndex((x) => x.kind === 'end'); q.splice(k < 0 ? q.length : k, 0, { kind: 'nuclear', year: ch.year, sit: (q[k] || {}).sit }); }
    return q;
  };
  M.LABEL.nuclear = 'The end: general war';
  M.LABEL.end = 'The end of the run';
  M.PAPERS.nuclear = (R, m) => {
    const ch = (B.end && B.end.chain) || {};
    const wd = ch.world || {};
    return h('article', { class: 'cw cw-doc p-sp p-nuclear', 'data-screen': 'milestone', 'data-milestone': 'nuclear', 'aria-label': 'The end: general war' },
      S.mast(R, m.year, 'Situation'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The last dispatch · ${m.year}`), h('span', { class: 'cw-stamp' }, 'FLASH')),
      h('h1', { class: 'cw-h1 p-banner', 'data-part': 'banner' }, 'General war'),
      h('p', { class: 'cw-p', 'data-part': 'lead' }, `In ${m.year} a limited nuclear strike did not stay limited. Moscow answered, and the exchange could not be stopped. There is no further news.`),
      h('h2', { class: 'cw-h2' }, 'How it came to this'),
      h('ol', { class: 'cw-p', 'data-part': 'chain' }, (ch.steps || []).map((s) => h('li', {}, `${s.year}: ${clean(s.text)}`)),
        (ch.yours || []).map((a) => h('li', { 'data-yours': '' }, h('b', {}, `${a.year}, your answer: `), `${clean(a.title)}: ${clean(a.answer)}`))),
      h('h2', { class: 'cw-h2' }, 'The world at that hour'),
      h('ul', { class: 'cw-p', 'data-part': 'world' }, h('li', {}, `Moscow’s arsenal: ${wd.arsenal >= 1 ? 'at parity or beyond' : wd.arsenal >= .5 ? 'large and growing' : 'smaller than Washington’s, but enough'}.`),
        h('li', {}, `The order of the day: the ${wd.order} order.`), (wd.theaters || []).length ? h('li', {}, `Open trouble spots: ${wd.theaters.map((t) => t.name).join(', ')}.`) : null),
      h('p', { class: 'cw-note', 'data-part': 'end' }, 'The war ends the story here. What follows is how the years before it went.'));
  };
  M.PAPERS.end = (R, m, sum) => h('article', { class: 'cw cw-doc', 'data-screen': 'milestone', 'data-milestone': 'end', 'aria-label': 'The end of the run' },
    S.mast(R, m.year, 'Situation'), h('p', { class: 'cw-label', style: 'margin:0' }, `The end of the run · ${m.year}`),
    h('h1', { class: 'cw-h1' }, B.end && B.end.chain ? 'The run ended in general war' : 'The game is over'),
    sum ? h('p', { class: 'cw-p' }, `${(sum.win || []).length} elections; the order at the end: ${clean(sum.order92)}.`) : null,
    h('p', { class: 'cw-p' }, 'Continue to the end of the run: the Presidents, the orders, your decisions and what came of them, and the historian’s ledger.'));
  V.ending = () => { const R = live(); if (!R) return; const ys = S.years('live'); S.show({ run: 'live', y: ys[ys.length - 1], s: 'ending', i: null }); window.scrollTo(0, 0); };
  const sec = (title, part, ...kids) => h('section', { 'data-part': part }, h('h2', { class: 'cw-h2' }, title), ...kids);
  /* a section built when opened (the end page draws in one go otherwise: over 50 ms on a long run) */
  const lsec = (title, part, make) => { const d = h('details', { 'data-part': part, class: 'p-lazy' }, h('summary', { class: 'cw-h2', style: 'cursor:pointer' }, title));
    d.addEventListener('toggle', () => { if (d.open && d.childNodes.length === 1) d.appendChild(make()); }); return d; };
  /* every President of the run: the terms the mastheads show, and any who served too briefly to head a year's paper (the
     legacy record: elected and gone at the turn of the year) */
  V.presidents = (R, y) => {
    const men = [];
    for (const t of R.terms || []) if (t[5] <= y && !men.find((x) => x.name === t[1])) men.push({ name: t[1], party: t[2], fid: t[0], start: t[5] });
    for (const t of ((B.legacy || {}).terms || [])) if (t.start <= y && !men.find((x) => x.name === t.name)) men.push({ name: t.name, party: t.party, fid: t.fid, start: t.start });
    return men.sort((a, b) => a.start - b.start);
  };
  S.screens.ending = (R, y) => {
    const E = B.end || {}, sum = PLAY().summary || {};
    const ch = E.chain;
    const men = V.presidents(R, 9999);
    const evs = R.ev || [];
    const orders = evs.filter((e) => e[1] === 'order_installed' || e[1] === 'order_crisis' || e[1] === 'crisis_outcome' && false);
    const nights = Object.entries(R.nights || {}).sort((a, b) => a[0] - b[0]);
    const papers = PLAY().papers || {};
    const yours = [];
    for (const p of Object.values(papers)) for (const e of p.yours || []) yours.push(e);
    const ans = (E.answered || []).filter((a) => a.answer);
    const L = E.ledger || {};
    let rib = null;
    try { const md = mem0(R, y, null, {}); const r0 = md && md.querySelector('.cw-ribbon'); if (r0) rib = r0; } catch (e) { rib = null; }
    return h('article', { class: 'cw cw-doc', 'data-screen': 'ending', 'aria-label': 'The end of the run' },
      S.mast(R, y, 'Memory'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The end of the run · ${(L.year || y)}`), h('span', { class: 'cw-stamp' }, ch ? 'GENERAL WAR' : 'THE RECORD')),
      h('h1', { class: 'cw-h1' }, ch ? `The run ended in ${ch.year}, in general war` : `The run reached ${L.year || y}`),
      sec('The timeline', 'timeline', rib || h('p', { class: 'cw-note' }, 'The ribbon is on the Memory tab.'),
        h('ul', { class: 'cw-p' }, men.map((m) => { const sv = V.served(m.name, 9999); return h('li', {}, `${m.name} (${m.party}): ${sv ? sv.label + ', ' + sv.detail : ''}`); }))),
      sec('Every President', 'presidents', men.map((m) => {
        const d = V.figure(m.fid) || V.byName(m.name) || { name: m.name, party: m.party, positions: [] };
        const det = h('details', { 'data-pres': m.name }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, `${m.name} (${m.party})${V.legacyOf(m.name) ? ': ' + V.legacyOf(m.name).band : ''}`));
        det.addEventListener('toggle', () => { if (det.open && det.childNodes.length === 1) det.appendChild(V.card(d, { role: 'President', year: 9999, vet: false })); });
        return det;
      })),
      sec('The orders', 'orders', orders.length ? h('ul', { class: 'cw-p' }, orders.map((e) => h('li', {}, `${e[0]}: ${clean(e[4])}`))) : h('p', { class: 'cw-p' }, 'One order held from start to finish.'),
        (L.true || {}).orders ? h('p', { class: 'cw-note' }, 'The orders in force: ' + L.true.orders.map((o) => `${o[1]} from ${o[0]}`).join('; ') + '.') : null),
      lsec(`The elections (${nights.length})`, 'elections', () => h('ul', { class: 'cw-p' }, nights.map(([yy, n]) => { const r = n.result || {}; return h('li', {}, `${yy}: ${clean(r[r.winner] || r.winner || '')}${r.ev ? ` (${Object.entries(r.ev).map(([k, v]) => `${k} ${v}`).join(', ')})` : ''}`); }))),
      lsec(`Your decisions and what came of them (${ans.length})`, 'decisions', () => h('ul', { class: 'cw-p' }, ans.map((a) => {
        const came = yours.filter((e) => (e.by || {}).year === a.year && clean((e.by || {}).answer) === clean(a.answer));
        return h('li', { 'data-decision': a.year }, h('b', {}, `${a.year}: `), `${clean(a.title)} → ${clean(a.answer)}`, came.length ? h('small', { style: 'display:block' }, 'What came of it: ' + came.map((e) => sent(e.text)).join(' ')) : null);
      }))),
      lsec('The historian’s ledger', 'ledger', () => h('div', {},
        h('p', { class: 'cw-note' }, 'What the period could not see, now that the run is over.'),
        ((E.ledger77 || []).length ? h('div', { 'data-ledger77': '' }, h('p', { class: 'cw-label', style: 'margin:6px 0 2px' }, 'The record’s figures'),   // v1.77 (R26)
          h('ul', { class: 'cw-p' }, E.ledger77.map(([yy, t]) => h('li', {}, `${yy}: ${t}`)))) : null),
        (R.outside || []).length ? h('div', { 'data-player-acts': '' }, h('p', { class: 'cw-label', style: 'margin:6px 0 2px' }, 'Outside the run’s own logic'),   // v1.77 (R15): the meta note lives here
          h('ul', { class: 'cw-p' }, R.outside.map((o) => h('li', {}, `${o.year}: ${clean(o.text)}`)))) : null,
        (L.ptime || []).length ? h('div', { 'data-ptime': '' }, h('p', { class: 'cw-label', style: 'margin:6px 0 2px' }, 'Political time'),
          h('ul', { class: 'cw-p' }, L.ptime.map((p) => h('li', {}, `${p.name}: ${p.label}${(CW.names().ui || {}).ptime_meaning ? ' (' + ((CW.names().ui.ptime_meaning || {})[p.label] || '') + ')' : ''}`)))) : null,
        L.hidden ? h('div', { 'data-hidden': '' }, h('p', { class: 'cw-label', style: 'margin:6px 0 2px' }, 'The hidden quantities at the end'),
          h('p', { class: 'cw-data' }, `Profit gap ${L.hidden.Q}; strain ${Object.entries(L.hidden.strain || {}).map(([k, v]) => `${k} ${v}`).join(', ')}; capital’s mobilization ${L.hidden.cap_mob}; tension ${L.hidden.tension}; détente ${L.hidden.detente}.`)) : null,
        L.true ? h('p', { class: 'cw-data' }, `The true values: approval ${L.true.approval}; union density ${L.true.union}%; Moscow’s arsenal ${L.true.arsenal}; Moscow’s hostility ${L.true.soviet}.`) : null,
        E.final ? V.rankBox(Object.assign({}, E.final, { year: null }), `The final ranking, by the historians of the ${E.final.order} order`) : null)),   // ledger: the end of the run
      sec('The almanac', 'almanac', h('p', { class: 'cw-p' }, h('button', { type: 'button', class: 'cw-btn ghost', 'data-to-almanac': '', onclick: () => S.go({ run: 'live', y, s: 'memory', i: null, tab: 'almanac' }) }, 'Open the almanac of the run'))),
      h('div', { class: 'cw-foot cw-dbl', 'data-part': 'foot' }, h('span', { class: 'cw-note' }, 'Save the run to come back to it, or begin again.'),
        h('span', { class: 'cw-row', style: 'gap:8px' }, h('button', { type: 'button', class: 'cw-btn', onclick: () => { const b = document.getElementById('p-save'); if (b) b.click(); } }, 'Save the run'),
          h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => { const b = document.getElementById('p-new'); if (b) b.click(); } }, 'New game'))));
  };

  /* ---------------------------------------------------------------- trends (33): blocs, fractions, then and now */
  const BLOCS = () => Object.keys(CW.names().blocs || {});
  const yrsTo = (R, y) => Object.keys(R.years).map(Number).filter((x) => x <= y).sort((a, b) => a - b);
  const leanOf = (R, x, b) => { const v = S.view(R, (R.years[String(x)] || {}).vi); const e = v && v.estimate && v.estimate.blocs && v.estimate.blocs[b]; return e ? { value: e.value, band: e.band } : null; };
  const lastElection = (R, y) => Object.keys(R.nights || {}).map(Number).filter((x) => x < y).pop();
  const drift = (a, b) => (a === null || b === null ? 'no reading' : Math.abs(b - a) < 3 ? 'holding' : b > a ? `drifting Democratic (${b - a > 0 ? '+' : ''}${b - a})` : `drifting Republican (${b - a})`);
  const TIER_CLS = { Veto: 'v', Voice: 'o', Base: 'b', Excluded: 'x' };
  const STANCE_MK = { loyal: '·', voicing: '!', disrupting: '✕' };
  V.trends = (R, y) => {
    const ys = yrsTo(R, y);
    if (ys.length < 2) return h('p', { class: 'cw-note', 'data-trends': '0' }, 'The trends draw from the second year on.');
    const e0 = lastElection(R, y);
    const rows = BLOCS().map((b) => {
      const vals = ys.map((x) => leanOf(R, x, b));
      const now = vals[vals.length - 1], then = e0 ? leanOf(R, e0, b) : vals[0];
      return { b, vals, d: now && then ? now.value - then.value : 0, word: drift(then ? then.value : null, now ? now.value : null) };
    });
    const movers = rows.slice().sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3).filter((x) => Math.abs(x.d) >= 3);
    const actors = Object.keys(((R.years[String(y)] || {}).rd || {}).actors || {});
    const pick = { a: ys[0], b: ys[ys.length - 1] };
    const tn = h('div', { 'data-thennow': '' });
    const drawTN = () => S.fill(tn, h('table', { class: 'cw-data p-tn' }, h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, String(pick.a)), h('th', {}, String(pick.b)))),
      h('tbody', {}, BLOCS().map((b) => { const a1 = leanOf(R, pick.a, b), b1 = leanOf(R, pick.b, b); return h('tr', {}, h('td', {}, CW.nm('blocs', b)), h('td', {}, a1 ? `${a1.value}% D` : '–'), h('td', {}, b1 ? `${b1.value}% D` : '–')); }),
        actors.map((f) => { const ra = (((R.years[String(pick.a)] || {}).rd || {}).actors || {})[f], rb = (((R.years[String(pick.b)] || {}).rd || {}).actors || {})[f];
          const w = (r) => (r ? `${CW.nm('tiers', r[0]) || r[0]}${r[3] ? ', ' + r[3] : ''}` : '–'); return h('tr', {}, h('td', {}, CW.nm('fractions', f)), h('td', {}, w(ra)), h('td', {}, w(rb))); }))));
    const sel = (k) => h('select', { 'aria-label': k === 'a' ? 'Then' : 'Now', onchange: (ev) => { pick[k] = Number(ev.target.value); drawTN(); } }, ys.map((x) => h('option', { value: x, selected: x === pick[k] }, String(x))));
    drawTN();
    return h('section', { class: 'p-trends', 'data-trends': String(ys.length) },
      movers.length ? h('p', { class: 'cw-p', 'data-movers': '' }, h('b', {}, 'The biggest movers since the last election: '), movers.map((x) => `${CW.nm('blocs', x.b)} ${x.word}`).join('; ') + '.') : h('p', { class: 'cw-note', 'data-movers': '' }, 'No group of voters has moved more than the polls’ margin since the last election.'),
      h('div', { class: 'p-tgrid' }, rows.map((x) => h('div', { 'data-trend-bloc': x.b, 'data-n': String(x.vals.filter(Boolean).length) },
        CW.sparkline({ label: `${CW.nm('blocs', x.b)}: the lean to the Democrats`, years: ys, values: x.vals.map((v) => v || null), unit: '%', dp: 0 }),
        h('p', { class: 'cw-note', style: 'margin:0' }, `Since the last election: ${x.word}.`)))),
      h('h3', { class: 'cw-label', style: 'margin:12px 0 4px' }, 'The fractions, year by year: their say (shade) and their stance (· loyal, ! voicing, ✕ disrupting)'),
      h('div', { class: 'p-fstrips' }, actors.map((f) => h('div', { class: 'p-fstrip', 'data-trend-fraction': f, 'data-n': String(ys.length) }, h('span', { class: 'k' }, CW.nm('fractions', f)),
        h('span', { class: 'cells' }, ys.map((x) => { const r = ((((R.years[String(x)] || {}).rd || {}).actors) || {})[f]; return h('i', { class: 'c-' + (r ? TIER_CLS[r[0]] || 'x' : 'x'), title: `${x}: ${r ? `${CW.nm('tiers', r[0]) || r[0]}${r[3] ? ', ' + r[3] : ''}` : 'no reading'}` }, r ? STANCE_MK[r[3]] || '' : ''); }))))),
      h('h3', { class: 'cw-label', style: 'margin:12px 0 4px' }, 'Then and now'), h('p', { class: 'cw-p' }, 'Compare ', sel('a'), ' with ', sel('b')), tn);
  };
  /* drawn when opened (a section of sparklines costs tens of milliseconds; the tab itself stays quick) */
  V.lazy = (label, attr, make) => {
    const d = h('details', { class: 'p-lazy', [attr]: '' }, h('summary', { class: 'cw-h2', style: 'cursor:pointer;margin-top:14px' }, label));
    d.addEventListener('toggle', () => { if (d.open && d.childNodes.length === 1) { const n = make(); if (n) d.appendChild(n); } });
    return d;
  };
  const coal0 = S.screens.coalition;
  S.screens.coalition = (R, y) => { const doc = coal0(R, y); if (doc && R.id === 'live') doc.appendChild(V.lazy('How the coalitions are moving', 'data-trends-open', () => V.trends(R, y))); return doc; };

  /* ---------------------------------------------------------------- the parties' wings over time (33 d), on Congress */
  const WINGF = { D: ['LeftD', 'LibD', 'MachD', 'PopD', 'SouthD'], R: ['EastR', 'TaftR', 'SunR'] };
  V.wings = (R, y) => {
    const es = Object.keys(R.house || {}).map(Number).filter((e) => e <= y).sort((a, b) => a - b);
    if (!es.length) return null;
    const seats = (e) => { const o = {}; for (const st of Object.values(R.house[String(e)] || {})) for (const [k, n] of Object.entries(st)) o[k] = (o[k] || 0) + n;
      for (const st of Object.values((R.senate || {})[String(e)] || {})) for (const x of st) o[x[0]] = (o[x[0]] || 0) + 1; return o; };
    const S0 = es.map((e) => seats(e));
    const convs = R.requests.filter((q) => q.kind === 'convention' && q.conv && q.conv.nominee !== null && q.conv.nominee !== undefined && q.year <= y);
    const won = {};
    for (const q of convs) { const c = (q.conv.candidates || []).find((x) => String(x.fid) === String(q.conv.nominee)); if (c) won[c.wing] = (won[c.wing] || 0) + 1; }
    const mom = (k) => { if (S0.length < 3) return 'too early to tell'; const a = S0[S0.length - 3][k] || 0, b = S0[S0.length - 2][k] || 0, c = S0[S0.length - 1][k] || 0; const d = (c - b) + (b - a) / 2; return d >= 6 ? 'rising' : d <= -6 ? 'fading' : 'holding'; };
    return h('section', { class: 'p-wings', 'data-wings': String(es.length) },
      h('p', { class: 'cw-note' }, 'Seats in the House and Senate together, Congress by Congress; the momentum word reads the last two elections.'),
      ['D', 'R'].map((p) => h('div', { 'data-wingparty': p }, h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, CW.nm('parties', p)),
        h('div', { class: 'p-tgrid' }, WINGF[p].map((k) => h('div', { 'data-wing': k },
          CW.sparkline({ label: `${CW.nm('factions', k)}: seats`, years: es, values: S0.map((o) => o[k] || 0), unit: '', dp: 0 }),
          h('p', { class: 'cw-note', style: 'margin:0' }, h('i', { class: 'cw-sw f-' + k, 'aria-hidden': 'true' }), ` ${CW.sentence(mom(k)).replace(/\.$/, '')}.`)))))),
      Object.keys(won).length ? h('p', { class: 'cw-p', 'data-nominations': '' }, 'Nominations won, by wing: ' + Object.entries(won).map(([w, n]) => `${CW.nm('wings', w)} ${n}`).join(', ') + '.') : null);
  };
  /* ---------------------------------------------------------------- the statute book (the addendum): every law, what came of it */
  V.statuteBook = (y) => {
    const sb = B.statutes;
    if (!sb) return h('p', { class: 'cw-note' }, 'No law has passed yet.');
    const P = sb.passed.filter((x) => x.year <= y), F = sb.failed.filter((x) => x.year <= y);
    const row = (x) => h('li', { 'data-law': `${x.year}|${x.name}`, 'data-inforce': x.in_force ? '1' : '0' },
      h('b', {}, clean(x.name)), ` (${x.year})`, x.version && x.has_versions ? h('span', { class: 'cw-chip', style: 'margin-left:6px', 'data-ver': x.version }, `version: ${x.version}`) : null,
      h('small', { style: 'display:block' }, [x.does ? clean(x.does) : null, `Pushed by ${x.who}.`, x.repealed ? `No longer in force: ${x.repealed}.` : null,
        x.amended ? `Amended: ${x.amended}.` : null, x.force ? `Now ${x.force}.` : null, (x.moves || []).length ? `What it moves: ${x.moves.join('; ')}.` : null].filter(Boolean).join(' ')));
    return h('section', { 'data-statutes': String(P.length) },
      h('p', { class: 'cw-note' }, `As the desk knows it in ${sb.year}: every law passed in these years, what it does, the version passed, who pushed it, and what has become of it since.`),
      h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, `In force (${P.filter((x) => x.in_force).length})`), h('ul', { class: 'cw-p p-plist' }, P.filter((x) => x.in_force).map(row)),
      P.some((x) => !x.in_force) ? [h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, 'Repealed'), h('ul', { class: 'cw-p p-plist' }, P.filter((x) => !x.in_force).map(row))] : null,
      F.length ? [h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, `Bills that failed (${F.length})`),
        h('ul', { class: 'cw-p p-plist' }, F.map((x) => h('li', { 'data-failed': `${x.year}|${x.name}` }, h('b', {}, clean(x.name)), ` (${x.year}): ${clean(x.where)}.`)))] : null);
  };
  const cong0 = S.screens.congress;
  S.screens.congress = (R, y) => {
    const doc = cong0(R, y);
    if (doc && R.id === 'live') {
      doc.appendChild(V.lazy('The statute book', 'data-statutes-open', () => V.statuteBook(y)));
      if (Object.keys(R.house || {}).length) doc.appendChild(V.lazy('The parties’ wings over time', 'data-wings-open', () => V.wings(R, y)));
    }
    return doc;
  };

  /* ---------------------------------------------------------------- the almanac (43), in Memory */
  const slug = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  V.almanac = (R, y) => {
    const E = [];
    const add = (o) => { E.push(o); return o; };
    const terms = R.terms || [];
    const presAt = (yy) => { const t = terms.find((x) => x[5] <= yy && yy <= x[6]); return t ? t[1] : null; };
    const pid = (n) => n ? 'pres-' + slug(n) : null;
    for (const [yy, n] of Object.entries(R.nights || {})) {
      const r = n.result || {}, Y = Number(yy);
      if (Y > y) continue;
      const prev = (R.nights || {})[String(Y - 4)];
      const sw = prev && prev.result && prev.result.pop ? (r.pop.D - prev.result.pop.D).toFixed(1) : null;
      const winner = String(r[r.winner] || '').replace(/\s*\(.*$/, '');
      add({ id: `el-${Y}`, year: Y, kind: 'election', title: `The ${Y} election`, links: [`conv-${Y}-D`, `conv-${Y}-R`, pid(winner)],
        fields: [['The tickets', (n.tickets ? Object.entries(n.tickets).map(([p, t]) => `${p}: ${clean(t.name || t[0] || t)}${t.vp ? ` and ${clean(t.vp)}` : ''}`).join('; ') : `D ${clean(r.D)}; R ${clean(r.R)}`)],
          ['Winner', winner], ['Electoral votes', Object.entries(r.ev || {}).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(', ')],
          ['Popular vote', Object.entries(r.pop || {}).map(([k, v]) => `${k} ${v}%`).join(', ')], ['The swing', sw !== null ? `${sw > 0 ? '+' : ''}${sw} points to the Democrats since ${Y - 4}` : 'the first election of the run'],
          ['What decided it', (Array.isArray(n.issues) ? n.issues.slice(0, 3).map((i) => (typeof i === 'string' ? i : i.name || i[0]))
            : Object.entries(n.issues || {}).sort((a, b) => (+b[1] || 0) - (+a[1] || 0)).slice(0, 3).map(([k]) => CW.nm('issues', k) || k)).join(', ') || '–']],
        go: { s: 'night', y: Y } });
    }
    for (const yy of Object.keys(R.years).map(Number).filter((x) => x % 4 === 2 && x <= y)) {
      const a = (R.house || {})[String(yy - 2)], b = (R.house || {})[String(yy)];
      if (!b) continue;
      const cnt = (hs) => { const o = { D: 0, R: 0 }; for (const st of Object.values(hs || {})) for (const [k, n] of Object.entries(st)) o[/R$/.test(k) ? 'R' : 'D'] += n; return o; };
      const c0 = cnt(a), c1 = cnt(b);
      add({ id: `mid-${yy}`, year: yy, kind: 'midterm', title: `The ${yy} midterm`, links: [pid(presAt(yy))],
        fields: [['The House', `Democrats ${c1.D}, Republicans ${c1.R}${a ? ` (before: ${c0.D} to ${c0.R})` : ''}`], ['The President', presAt(yy) || '–']], go: { s: 'congress', y: yy + 1 <= y ? yy + 1 : yy } });
    }
    for (const q of R.requests) {
      if (q.kind !== 'convention' || !q.conv || q.year > y || q.conv.nominee === null || q.conv.nominee === undefined) continue;
      const c = q.conv, nom = (c.candidates || []).find((x) => String(x.fid) === String(c.nominee));
      const id = `conv-${q.year}-${c.party}`;
      if (E.find((x) => x.id === id)) continue;
      const vpq = R.requests.find((x) => x.kind === 'vp' && x.year === q.year && x.vp && x.vp.party === c.party && x.answer !== null && x.answer !== undefined);
      const vp = vpq ? (vpq.vp.shortlist.concat(vpq.vp.bench || [])).find((x) => x.fid === vpq.answer) : null;
      add({ id, year: q.year, kind: 'convention', title: `The ${q.year} ${CW.nm('parties', c.party)} convention`, links: [`el-${q.year}`], req: q.i, reformed: !!c.reformed,
        fields: [['The field', (c.candidates || []).map((x) => x.name).join(', ')], ['How it was decided', c.reformed ? 'in the primaries and caucuses' : `${c.ballots || 1} ballot${(c.ballots || 1) > 1 ? 's' : ''}, by the brokers`],
          ['The nominee', nom ? `${nom.name} (${CW.nm('wings', nom.wing)})` : '–'], ['The running mate', (vp ? vp.name : 'chosen by the convention') + (((((R.nights || {})[String(q.year)] || {}).tickets || {})[c.party] || {}).vp_first ? `; replaced on the ticket during the campaign by ${R.nights[String(q.year)].tickets[c.party].vp}` : '')],   // v1.83: the first choice kept, marked replaced
          ['The deals', ((c.events || []).filter((e) => /release|exchange|withdraw/.test(e.kind || '')).map((e) => clean(e.text)).join(' ')) || 'none recorded']] });
    }
    const W = V.warAt(y);
    for (const w of (W && W.done) || []) add({ id: `war-${w.key}-${w.start}`, year: w.start, kind: 'war', title: `The war in ${w.place}, ${w.start}–${w.end}`, links: [pid(presAt(w.start))],
      fields: [['Length', `${w.years} years`], ['How it ended', w.line.split(': ').slice(1).join(': ')], ['American losses', `${w.total} killed`], ['A great power in it', w.gp ? 'yes' : 'no']], go: { s: 'world', y: w.end } });
    if (W && W.war) add({ id: `war-${W.war.key}-${W.war.start}`, year: W.war.start, kind: 'war', title: `The war in ${W.war.place}, from ${W.war.start}`, links: [pid(presAt(W.war.start))],
      fields: [['The front', W.war.front], ['American losses', W.war.losses_total], ['At home', W.war.support]], go: { s: 'world', y } });
    for (const e of R.ev || []) {
      if (e[0] > y) continue;
      if (e[1] === 'bill_passed' || e[1] === 'bill_failed') {
        const sb = B.statutes || { passed: [], failed: [] };
        const st = (e[1] === 'bill_passed' ? sb.passed : sb.failed).find((x) => x.year === e[0] && clean(e[4]).includes(clean(x.name).split(' (')[0]));
        const nm = st ? clean(st.name) : (clean(e[4]).match(/^(?:The |Congress passes the |Congress rejects the )?(.+?)(?: passes| fails| is| dies|:|\.)/) || [])[1] || clean(e[4]).slice(0, 60);
        add({ id: `law-${e[0]}-${slug(nm)}`, year: e[0], kind: e[1] === 'bill_passed' ? 'law' : 'law failed', title: `${nm} (${e[0]})`, links: [pid(st && st.president || presAt(e[0]))],
          fields: [['Outcome', e[1] === 'bill_passed' ? 'passed and signed' : `failed: ${st ? clean(st.where) : 'see the record'}`], ['The record', clean(e[4])], ['President', presAt(e[0]) || '–']]
            .concat(st && e[1] === 'bill_passed' ? [['What it does', st.does ? clean(st.does) : 'as its title says'], ['The version', st.version || 'its one form'], ['Pushed by', st.who],
              ['Since', [st.repealed ? `no longer in force: ${st.repealed}` : 'in force', st.amended, st.force].filter(Boolean).join('; ')]] : []), go: { s: 'congress', y: e[0] } });
      } else if (e[1] === 'order_installed' || e[1] === 'order_crisis') {
        add({ id: `order-${e[0]}-${e[1]}`, year: e[0], kind: e[1] === 'order_installed' ? 'order founded' : 'order in crisis', title: clean(e[4]).split(':')[0], links: [pid(presAt(e[0]))],
          fields: [['What happened', clean(e[4])], ['President', presAt(e[0]) || '–']].concat(((pk) => (e[1] === 'order_installed' && pk && pk.length > 3
            ? [['The program chosen', `${String(pk[3]).toLowerCase()}, over ${pk[1].filter((k) => k !== pk[3]).map((k) => String(k).toLowerCase()).join(' and ')} (your pick in ${pk[0]}${pk[2] === pk[3] ? ', as the President leaned' : ''})`]] : []))(
            (R.picks || []).filter((x) => x[0] < e[0] && x[0] >= e[0] - 3 && x.length > 3 && String(x[3]).toLowerCase() === String(((e[4] || '').match(/(\w[\w-]*) order/i) || [])[1] || '').toLowerCase()).pop()
            || (R.picks || []).filter((x) => x[0] < e[0] && x[0] >= e[0] - 3 && x.length > 3).pop())) });   // v1.83: the pick and its rival
      }
    }
    for (const [i, c] of (R.cbills || []).entries()) {
      if (c.year > y) continue;
      add({ id: `veto-${c.year}-${i}`, year: c.year, kind: 'veto', title: `Congress’s bill (${c.key}), ${c.year}: ${c.outcome}`, links: [pid(c.president)],
        fields: [['Outcome', c.outcome], ['The vote', (c.passage || {}).note || '–'], ['President', c.president || '–']] });
    }
    const men = V.presidents(R, y);
    for (const m of men) {
      const sv = V.served(m.name, y), lg = V.legacyOf(m.name);
      add({ id: pid(m.name), year: m.start, kind: 'President', title: `President ${m.name} (${m.party})`, fid: m.fid,
        links: Object.keys(R.nights || {}).filter((yy) => String(((R.nights[yy].result || {})[(R.nights[yy].result || {}).winner]) || '').startsWith(m.name)).map((yy) => `el-${yy}`),
        fields: [['Terms', sv ? `${sv.label}, ${sv.detail}` : `took office in ${m.start} and left before the year was out`], ['The scholars’ verdict', lg ? `${lg.band}: ${lg.why}` : 'not yet rated']]
          .concat((R.outside || []).filter((o) => o.old === m.name).map((o) => ['Removed by the player', `${o.year}: the player’s act, outside the run’s own logic (${{ resigns: 'he resigns', incapacitated: 'incapacitated', dies: 'he dies in office' }[o.how] || o.how})`])) });   // v1.77 (R15)
    }
    const ids = new Set(E.map((x) => x.id));   // a link only to an entry that exists (a President elected and gone before a year's paper has none)
    for (const x of E) x.links = (x.links || []).filter((l) => l && ids.has(l));
    return E;
  };
  V.almanacView = (R, y) => {
    const E = V.almanac(R, y).sort((a, b) => (a.year || 0) - (b.year || 0));
    const ids = new Set(E.map((e) => e.id));
    for (const e of E) e.links = e.links.filter((l) => ids.has(l));
    const kinds = Array.from(new Set(E.map((e) => e.kind)));
    const list = h('div', { class: 'p-alm-list' });
    let filt = 'all';
    const open = (id) => { const d = list.querySelector(`[data-alm="${CSS.escape(id)}"]`); if (d) { d.open = true; d.scrollIntoView({ block: 'nearest' }); } };
    const box = (e) => {
      const body = h('div', { class: 'cw-box p-alm-box' });
      const d = h('details', { 'data-alm': e.id, 'data-kind': e.kind }, h('summary', { class: 'cw-p', style: 'cursor:pointer' }, h('b', {}, String(e.year || '')), ` · ${e.kind} · ${e.title}`), body);
      d.addEventListener('toggle', () => {
        if (!d.open || body.childNodes.length) return;
        S.fill(body, h('dl', {}, e.fields.map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])),
          e.kind === 'President' && e.fid !== undefined ? V.card(V.figure(e.fid) || V.byName(e.title.replace(/^President /, '').replace(/ \(\w\)$/, '')) || { name: e.title, positions: [] }, { role: 'President', vet: false }) : null,
          e.kind === 'convention' && e.reformed && e.req !== undefined ? V.primap(R, e.req) : null,
          e.links.length ? h('p', { class: 'cw-p' }, 'See also: ', e.links.map((l) => h('button', { type: 'button', class: 'cw-linkbtn', 'data-alm-link': l, onclick: () => open(l) }, (E.find((x) => x.id === l) || {}).title || l)).reduce((a, b) => (a.length ? a.concat([' · ', b]) : [b]), [])) : null,
          e.go ? h('p', {}, h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go(Object.assign({ run: 'live', i: null }, e.go)) }, 'Open its paper')) : null);
      });
      return d;
    };
    const draw = () => S.fill(list, E.filter((e) => filt === 'all' || e.kind === filt).map(box));
    draw();
    return h('section', { class: 'p-almanac', 'data-almanac': String(E.length), id: 'p-almanac' }, h('h2', { class: 'cw-h2' }, 'The almanac'),
      h('p', { class: 'cw-note' }, 'Every election, convention, war, law, veto, order and President so far, by year. Open an entry for its box and its links.'),
      h('p', { class: 'cw-p' }, 'Show ', h('select', { 'aria-label': 'Kind', onchange: (ev) => { filt = ev.target.value; draw(); } }, h('option', { value: 'all' }, 'everything'), kinds.map((k) => h('option', { value: k }, k)))), list);
  };
  /* the primaries map of a reformed convention, from its own board (the convention screen's map, skipped to the nominee) */
  V.primap = (R, i) => {
    try {
      const q = R.requests[i];
      const doc = S.screens.convention(R, q.year, q, {});
      const skip = Array.from(doc.querySelectorAll('button')).find((b) => /Skip to the nominee|to the end/i.test(b.textContent));
      if (skip) skip.click();
      const m = doc.querySelector('[data-primap]');
      return m ? m : h('p', { class: 'cw-note' }, 'The primaries map is on the convention’s board.');
    } catch (e) { return h('p', { class: 'cw-note' }, 'The primaries map is on the convention’s board.'); }
  };
  const mem0 = S.screens.memory;
  S.screens.memory = (R, y, r0, st0) => {
    const doc = mem0(R, y, r0, st0);
    if (doc && R.id === 'live') {
      const gone = V.departed(y);
      if (gone.length) doc.appendChild(h('section', { 'data-departed': String(gone.length) }, h('h2', { class: 'cw-h2' }, 'Those who have left the stage'),
        h('ul', { class: 'cw-p p-plist' }, gone.map((d) => h('li', {}, h('button', { type: 'button', class: 'cw-linkbtn', onclick: () => V.open(d, { role: d.role || d.office, vet: false }) }, h('b', {}, d.name)),
          ` · ${d.role || d.office || ''}${d.party ? ' · ' + CW.nm('parties', d.party) : ''}; last on file ${d.last}`)))));
      const a = V.almanacView(R, y);
      doc.appendChild(a);
      if (st0 && st0.tab === 'almanac') setTimeout(() => { const el = document.getElementById('p-almanac'); if (el) el.scrollIntoView(); }, 0);
    }
    return doc;
  };
})();
