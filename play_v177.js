/* v1.77 (the play review's fix build; claude/v177_Build_Brief.md; Review_v176_Notes R1-R26's page parts, Labor_Run_Notes
   §21, §22 (text), §23 (a), Flavor_Decisions 5-9). Loaded after play_v176.js, before play.js. Page only; the bridge's
   readers are ui/bridge/fix6.py (each card's `extra.x77`, each stop's and paper's `x77`).

   1 The guard (R14): no sentence with a missing field reaches the screen: after each draw a sentence holding
     "undefined", "null", "NaN" or "[object Object]" is dropped (and kept in CW.v177.scrubbed, which the checks read).
   2 The dossier (R9, R1): a dialog that always closes (a sticky ×, Escape, a click outside, a swipe down) and fits the
     screen, its body scrolling inside; a shorter opening view (who he is, two sentences of his story, the chart's four
     widest gaps, up to five key moments) with the rest folded; the chart a clean dot plot that fits any box.
   3 Names link to their dossiers (R4): every person of the cast named in a paper, a set piece, a card, the almanac or
     the end page. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones, V5 = CW.v175 || {};
  const PLAY = () => window.CWPlay || {};
  const clean = (t) => CW.clean(t) || String(t || '');
  const up = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const V = CW.v177 = { scrubbed: [], unlinked: {}, linked: 0 };

  /* ---------------------------------------------------------------- 1: the guard (R14) */
  const BAD = /\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]/;
  V.BAD = BAD;
  V.scrub = (root) => {
    if (!root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const hits = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) if (BAD.test(n.nodeValue)) hits.push(n);
    for (const n of hits) {
      const parts = n.nodeValue.split(/(?<=[.;!?])\s+/);
      const keep = parts.filter((p) => !BAD.test(p));
      if (V.scrubbed.length < 200) V.scrubbed.push(n.nodeValue.slice(0, 160));
      n.nodeValue = keep.join(' ');
    }
  };

  /* ---------------------------------------------------------------- 2: the dossier's chart (R1) */
  const DIMW = () => CW.names().dims || {};
  const POLE = { civil: ['against', 'for'], south: ['leave the South be', 'reform it'], labor: ['against the unions', 'for the unions'],
    reg: ['free markets', 'regulation'], money: ['tight money', 'easy money'], trade: ['protection', 'open trade'], defense: ['less', 'more'], detente: ['hard line', 'détente'] };
  const pct = (v) => `${(50 + 50 * Math.max(-1, Math.min(1, +v || 0))).toFixed(1)}%`;
  V.chart = (d, role) => {
    const rows = d.chart || [];
    if (!rows.length) return null;
    const nom = role === 'Running mate' ? d.chart_nom : null;
    const ref = nom ? 'the nominee' : (d.ref || 'his party');
    const gapOf = ([k, me, c]) => (nom ? (nom[k] || 0) : c) - me;
    const ranked = rows.slice().sort((a, b) => Math.abs(gapOf(b)) - Math.abs(gapOf(a)));
    const top = new Set(ranked.slice(0, 4).map((r) => r[0]));
    const sur = String(d.name || '').split(' ').slice(-1)[0];
    const row = ([k, me, c]) => {
      const r = nom ? (nom[k] || 0) : c, gap = r - me;
      const word = V5.posWord ? V5.posWord(k, -gap, ref) : '';
      const pl = POLE[k] || ['less', 'more'];
      return h('details', { class: 'p-drow7', 'data-drow': k },
        h('summary', { 'aria-label': `${up(DIMW()[k] || k)}: ${word || 'with ' + ref}` }, h('span', { class: 'p-dlab7' }, up(DIMW()[k] || k)),
          h('span', { class: 'p-dtrack7', 'aria-hidden': 'true' }, h('i', { class: 'p-dmid' }), h('i', { class: nom ? 'p-dnom7' : 'p-dref7', style: { left: pct(r) } }, nom ? '◆' : ''), h('i', { class: 'p-dme7', style: { left: pct(me) } }, '●'))),
        h('p', { class: 'cw-note p-dtap' }, h('span', { class: 'p-dpoles' }, `left: ${pl[0]} · right: ${pl[1]}`), ' ', word ? CW.sentence(word) : `With ${ref}.`));
    };
    const shown = rows.filter((r) => top.has(r[0])), rest = rows.filter((r) => !top.has(r[0]));
    const words = ranked.filter((r) => Math.abs(gapOf(r)) >= 0.25).slice(0, 2).map(([k, me, c]) => V5.posWord ? V5.posWord(k, -gapOf([k, me, c]), ref) : '').filter(Boolean);
    return h('div', { class: 'p-dchart7', 'data-dchart': '', role: 'group', 'aria-label': `Where he stands, against ${ref}` },
      h('p', { class: 'cw-label', style: 'margin:8px 0 4px' }, 'Where he stands'),
      h('p', { class: 'cw-note p-dlegend' }, h('span', { class: 'p-dme7k' }, '●'), ` ${sur}  `, h('span', { class: nom ? 'p-dnom7k' : 'p-dref7k' }, nom ? '◆' : '│'), ` ${nom ? 'the nominee' : 'his party’s centre'} · left: less · right: more`),
      h('div', { class: 'p-drows7' }, shown.map(row)),
      rest.length ? h('details', { class: 's-fold p-dall', 'data-dall': String(rows.length) }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:4px 0' }, `All positions (${rows.length})`),
        h('div', { class: 'p-drows7' }, rest.map(row))) : null,
      words.length ? h('div', { 'data-dgaps': String(words.length) }, words.map((t) => h('p', { class: 'cw-p p-dgap', 'data-dword': '' }, CW.sentence(t)))) : null);
  };
  V5.chart = V.chart;

  /* ---------------------------------------------------------------- the dossier card: a short opening view (R9) */
  const stampOf = (d, o) => (o.vet === false ? null : d.vetted === 'problem found' ? 'PROBLEM FOUND' : d.vetted === 'vetted' ? 'VETTED' : o.unvetted ? 'UNVETTED' : null);
  // v1.97 (the light page set's v1.74 check on a new history): the bio's sentences that name a year after the dossier's own
  // year (a past paper's President seen in a later catch-up) are left out, so a past paper never reads ahead
  const bioAsOf = (b, y) => String(b || '').split(/(?<=\.)\s+/).filter((t) => !((t.match(/\b19[4-9]\d\b/g) || []).some((x) => +x > y))).join(' ');
  const firstSentences = (t, n) => { const s = clean(t).split(/(?<=\.)\s+(?=[A-Z])/); return [s.slice(0, n).join(' '), s.slice(n).join(' ')]; };
  const fold = (title, part, kids) => h('details', { class: 's-fold p-dfold', 'data-dfold': part }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, title), kids);
  const recLine = (yy, t) => (t === 'went to the Senate' && yy % 2 ? 'was appointed to fill a vacancy in the Senate' : clean(t));   // §22 (text)
  V.card = (d, o) => {
    o = o || {};
    if (!d) return h('div', { class: 'cw-box' }, h('p', { class: 'cw-note' }, 'No dossier on file.'));
    const y = o.year || (PLAY().req || {}).year || 9999;
    const role = o.role || d.role || 'Dossier';
    const party = d.party ? CW.nm('parties', d.party) : null;
    const sv = role === 'President' || role === 'Former President' || d.office === 'Former President' || d.came ? (V5.served ? V5.served(d.name, y) : null) : null;
    const leg = V5.legacyOf ? V5.legacyOf(d.name) : null;
    const st = stampOf(d, o);
    const vs = o.role === 'Running mate' ? d.vs : null;
    const [bio2, bioRest] = firstSentences(bioAsOf(d.bio, y), 2);   // v1.97: a dossier on a past paper reads his bio as of that year (no later year)
    const who = [d.office && d.office !== role ? d.office : null, [party, d.wing_word ? clean(d.wing_word) : null].filter(Boolean).join(', '),
      d.home ? CW.nm('states', d.home) : null, d.age ? `age ${d.age}` : null].filter(Boolean).join(' · ');
    const more = [['Background', d.background && d.background !== d.office ? d.background : null], ['Came to office', d.came ? d.came.line : null],
      ['Term', sv ? `${sv.label} (${sv.detail})` : null], ['Born', d.born ? String(d.born) : null], ['Style', d.style],
      ['On the stump', d.charisma ? d.charisma + (d.n ? ` (${d.n.charisma})` : '') : null], ['In office', d.competence ? d.competence + (d.n ? ` (${d.n.competence})` : '') : null],
      ['Standing', d.reputation], ['In the party since', d.made && role === 'Bench' ? String(d.made) : null], ['Backed by', d.backer ? CW.nm('fractions', d.backer) : null]].filter(([, v]) => v);
    const mm = d.moments || ((d.signed || []).length || (d.decided || []).length ? { head: (d.signed || []).slice(-6).map(([yy, n]) => ({ year: yy, text: `signed the ${clean(n)}`, good: true })),
      broke: [], all: (d.decided || []).map(([yy, t, a]) => [yy, t, a]) } : null);
    let moments = null, every = null;
    if (mm) {
      const head = (mm.head || []).slice(0, 5), br = (mm.broke || []).slice(0, Math.max(0, 5 - head.length));
      moments = h('div', { class: 'p-moments', 'data-moments': String(head.length + br.length) },
        h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, 'In office: the key moments'),
        head.length || br.length ? h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' },
          head.map((x) => h('li', { 'data-moment': '' }, h('span', { class: 'p-mark ' + (x.good ? 'p-mark-up' : 'p-mark-dn'), 'aria-label': x.good ? 'went well for him' : 'went badly for him' }, x.good ? '▲ ' : '▼ '), `${x.year}: ${clean(x.text)}`)),
          br.map((x) => h('li', { 'data-moment': '', 'data-broke': x.mark }, h('b', {}, `${x.year}: ${x.mark}`), ` (${clean(x.text)})`)))
          : h('p', { class: 'cw-note', style: 'margin:0' }, 'Nothing of note yet.'));
      const byYear = {};
      for (const [yy, t, a] of mm.all || []) (byYear[yy] = byYear[yy] || []).push(clean(a) || clean(t));
      const extraHead = (mm.head || []).slice(5), extraBr = (mm.broke || []).slice(br.length);
      if ((mm.all || []).length || extraHead.length || extraBr.length) {
        every = h('details', { class: 's-fold p-dfold', 'data-alldec': String((mm.all || []).length), 'data-dfold': 'decisions' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, `Every decision (${(mm.all || []).length})`),
          extraHead.concat(extraBr).length ? h('ul', { class: 'cw-p', style: 'margin:0 0 4px;padding-left:1.1em' }, extraHead.map((x) => h('li', {}, `${x.year}: ${clean(x.text)}`)), extraBr.map((x) => h('li', {}, `${x.year}: ${x.mark} (${clean(x.text)})`))) : null,
          Object.keys(byYear).sort().map((yy) => h('p', { class: 'cw-p', style: 'margin:2px 0' }, h('b', {}, `${yy}: `), byYear[yy].join('; '))));
      }
    }
    return h('div', { class: 'cw-box p-dossier p-dossier7', 'data-dossier': d.fid === null || d.fid === undefined ? d.name : String(d.fid), 'data-role': role, 'aria-label': 'Dossier: ' + d.name },
      h('div', { class: 'cw-between', style: 'margin:0 0 6px' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Dossier · ${role}`), st ? h('span', { class: 'cw-stamp' }, st) : null),
      h('div', { class: 's-dos' }, h('span', { class: 'cw-btnm big ' + (CW.partyLetter ? CW.partyLetter(d.party) : d.party || ''), 'aria-hidden': 'true' }, CW.initials(d.name)),
        h('div', { style: 'flex:1 1 auto;min-width:0' }, h('h2', { class: 'cw-h2', style: 'margin:0' }, `${d.name}${d.party ? ` (${d.party})` : ''}`),
          who ? h('p', { class: 'cw-note', style: 'margin:2px 0 0', 'data-dhead': '' }, who) : null,
          (o.lines || d.lines || []).map((l) => h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, l)))),
      bio2 ? h('p', { class: 'cw-p p-bio', 'data-bio': String((d.bio_from || []).length), style: 'margin:6px 0 0' }, bio2) : null,
      vs ? h('div', { class: 'p-dos-vs', 'data-vs': '' }, h('p', { class: 'cw-label', style: 'margin:8px 0 2px' }, `Beside ${vs.name}, the nominee`),
        h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' },
          h('li', {}, `Age ${d.age}, the nominee ${vs.age}${Math.abs(d.age - vs.age) >= 12 ? (d.age < vs.age ? ': a younger man to balance the ticket' : ': the older hand') : ''}.`),
          h('li', {}, vs.same_state ? 'From the nominee’s own state: its electors could not vote for both.' : vs.region !== vs.nregion ? `Brings ${CW.nm('regions', vs.region) || vs.region} to a ticket headed from ${CW.nm('regions', vs.nregion) || vs.nregion}.` : 'From the nominee’s own region.'),
          h('li', {}, vs.same_wing ? 'From the nominee’s own wing: no balance between the wings.' : `From the party’s other wing (${CW.nm('wings', d.wing)}): a balanced ticket.`))) : null,
      V.chart(d, role),
      moments,
      bioRest || more.length ? fold('More about him', 'more', [bioRest ? h('p', { class: 'cw-p', style: 'margin:0 0 4px' }, bioRest) : null,
        more.length ? h('dl', {}, more.map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])) : null]) : null,
      every,
      (d.record || []).length ? fold('His record', 'record', h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' }, d.record.slice().reverse().map(([yy, t]) => h('li', {}, `${yy}: ${recLine(yy, t)}`)))) : null,
      leg ? fold('Standing among the scholars', 'scholars', [h('p', { class: 'cw-p', style: 'margin:0' }, `${leg.band}: ${leg.why}`),
        leg.history.length > 1 ? h('p', { class: 'cw-note', 'data-legacy-hist': '' }, `His standing with the scholars: ${leg.history.map((x) => `${x.band} (${x.year}, ${x.cause})`).join('; then ')}.`) : null]) : null,
      o.foot || null);
  };
  V5.card = V.card;

  /* ---------------------------------------------------------------- the dossier dialog (R9): it always closes */
  let opener = null;
  V.close = () => {
    const bk = document.getElementById('p-dosback');
    if (bk) bk.remove();
    const old = document.getElementById('p-prescard');
    if (old) old.remove();
    if (opener && document.contains(opener)) { try { opener.focus(); } catch (e) { /* none */ } }
    opener = null;
  };
  V.open = (d, o) => {
    const prev = document.activeElement;
    V.close();
    opener = prev;
    const back = h('div', { id: 'p-dosback', class: 'p-dosback', 'aria-hidden': 'true', onclick: () => V.close() });
    const x = h('button', { type: 'button', class: 'p-dosx', 'aria-label': 'Close the dossier', 'data-dosclose': '', onclick: () => V.close() }, '×');
    const body = h('div', { class: 'p-dosbody' }, V.card(d, o));
    const box = h('div', { class: 'cw cw-doc p-box p-prescard p-dosdlg', id: 'p-prescard', role: 'dialog', 'aria-modal': 'true', 'aria-label': d ? d.name : 'Dossier' },
      h('div', { class: 'p-doshead' }, h('p', { class: 'cw-label', style: 'margin:0' }, d ? d.name : 'Dossier'), x), body);
    let y0 = null;
    box.addEventListener('touchstart', (e) => { y0 = body.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 80) V.close(); y0 = null; }, { passive: true });
    document.body.appendChild(back);
    document.body.appendChild(box);
    for (const a of box.querySelectorAll('a, button, summary')) a.addEventListener('keydown', (e) => { if (e.key === 'Escape') V.close(); });
    x.focus();
    return box;
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.getElementById('p-prescard')) { e.preventDefault(); V.close(); } });
  V5.open = V.open;
  /* the masthead's and the People tab's buttons call V5.open through CW.onPresident (play_v175.js) */

  /* ---------------------------------------------------------------- 3: names open their dossiers (R4) */
  const TITLES = ['President', 'Vice President', 'Senator', 'Governor', 'Representative', 'Secretary', 'General', 'Admiral', 'Chairman', 'Mayor', 'Chancellor', 'Premier', 'Prime Minister', 'General Secretary', 'the Rev\\.', 'Reverend', 'Dr\\.', 'Judge', 'Justice'];
  const castCache = { y: null, n: 0, list: [] };
  V.cast = (y) => {
    const pp = V5.peopleAt ? V5.peopleAt(y) : null;
    if (!pp) return [];
    const key = JSON.stringify([y, pp.year, Object.keys(pp.by || {}).length, Object.keys((V5.book || {}).people || {}).length]);
    if (castCache.y === key) return castCache.list;
    const out = new Map();
    const add = (d, role) => { if (d && d.name && !out.has(d.name)) out.set(d.name, { d, role }); };
    add(pp.president, 'President'); add(pp.vp, 'Vice President'); add(pp.opposition, null);
    for (const d of Object.values(pp.by || {})) add(d, d.role || d.office);
    for (const d of pp.gone || []) add(d, d.role || d.office);
    for (const side of Object.values(pp.bench || {})) for (const fids of Object.values(side || {})) for (const f of (Array.isArray(fids) ? fids : [])) add((pp.by || {})[String(f)], 'Bench');
    for (const grp of Object.values(pp.named || {})) for (const d of (Array.isArray(grp) ? grp : [])) add(d, d.role || d.office);
    const lead = (L) => { if (L) for (const l of Object.values(L.powers || {}).concat(L.allies || [], L.theaters || [])) if (l && l.name) add({ name: l.name, role: l.title, office: `${l.title}${l.country ? ', ' + l.country : ''}`, lines: [CW.v176.leaderLine ? CW.v176.leaderLine(l) : l.title], display: true }, l.title); };
    lead(CW.v176 && CW.v176.leadersAt ? CW.v176.leadersAt(y) : null);
    /* the earlier years' cast too (a departed President, a leader abroad the papers say was replaced) */
    const B = (V5.book || {}).people || {};
    for (const k of Object.keys(B).map(Number).filter((x) => x < y).sort((a, b) => b - a)) {
      const q = B[String(k)]; if (!q) continue;
      add(q.president, 'President'); add(q.vp, 'Vice President');
      for (const d of Object.values(q.by || {})) add(d, d.role || d.office);
    }
    for (const k of Object.keys((CW.v176 || {}).leaders || {}).map(Number).filter((x) => x < y)) lead(CW.v176.leaders[String(k)]);
    castCache.y = key; castCache.list = Array.from(out.values()).sort((a, b) => b.d.name.length - a.d.name.length);
    return castCache.list;
  };
  const SKIP = 'button, a, input, select, textarea, label, summary, .p-dossier, .p-namelink, [data-nolink], [data-rollcall], svg, table.p-stage, .cw-masthead, h1.cw-h1 .p-namelink';
  V.link = (root, y) => {
    if (!root || !y) return 0;
    const cast = V.cast(y);
    if (!cast.length) return 0;
    const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const surCount = {};
    for (const c of cast) { const s = c.d.name.split(' ').slice(-1)[0]; surCount[s] = (surCount[s] || 0) + 1; }
    const full = cast.map((c) => esc(c.d.name));
    const titled = cast.filter((c) => surCount[c.d.name.split(' ').slice(-1)[0]] === 1).map((c) => [c, c.d.name.split(' ').slice(-1)[0]]);
    if (castCache.rxKey !== castCache.y) {   // the pattern, built once a cast
      castCache.rx = new RegExp(`\\b(${full.join('|')})\\b` + (titled.length ? `|\\b(?:${TITLES.join('|')}) (${titled.map(([, s]) => esc(s)).join('|')})\\b` : ''), 'g');
      castCache.bySur = Object.fromEntries(titled.map(([c, s]) => [s, c]));
      castCache.byName = Object.fromEntries(cast.map((c) => [c.d.name, c]));
      castCache.rxKey = castCache.y;
    }
    const rx = castCache.rx, bySur = castCache.bySur, byName = castCache.byName;
    /* elements and text: a skipped element's whole subtree is passed over at once (FILTER_REJECT), so the walk stays quick */
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeType === 1
      ? (n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : (n.nodeValue && n.nodeValue.length > 3 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)) });
    const nodes = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) nodes.push(n);
    let k = 0;
    for (const n of nodes) {
      const t = n.nodeValue;
      rx.lastIndex = 0;
      let m, last = 0;
      const frag = document.createDocumentFragment();
      while ((m = rx.exec(t))) {
        const c = m[1] ? byName[m[1]] : bySur[m[2]];
        if (!c) continue;
        const nameText = m[1] || m[2], at = m.index + (m[1] ? 0 : m[0].length - m[2].length);
        frag.appendChild(document.createTextNode(t.slice(last, at)));
        frag.appendChild(h('button', { type: 'button', class: 'p-namelink', 'data-namelink': c.d.fid === undefined || c.d.fid === null ? c.d.name : String(c.d.fid),
          title: `Open ${c.d.name}’s dossier`, onclick: (e) => { e.stopPropagation(); V.open(c.d, { role: c.role || c.d.role || c.d.office || 'Dossier', year: y, vet: false }); } }, nameText));
        last = at + nameText.length;
        k++;
      }
      if (last) { frag.appendChild(document.createTextNode(t.slice(last))); n.replaceWith(frag); }
    }
    V.linked += k;
    return k;
  };
  /* names the reader cannot open (a title and a capitalized name with no dossier on file), counted for the report */
  V.unlinkedIn = (root) => {
    const out = [];
    const rx = new RegExp(`\\b(?:${TITLES.join('|')}) ([A-Z][a-z]+(?: [A-Z][a-z]+)?)\\b`, 'g');
    const sd = (root.closest && root.closest('#screen') || document).querySelector('[data-screen]');
    if (sd && ['vp', 'vpstep', 'convstep', 'convention', 'start'].includes(sd.dataset.screen)) return out;   // the papers the linker leaves (their people are dossiers already)
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    for (let n = w.nextNode(); n; n = w.nextNode()) { let m; rx.lastIndex = 0; while ((m = rx.exec(n.nodeValue))) out.push(m[0]); }
    return out;
  };

  /* ---------------------------------------------------------------- after every draw: the guard, then the links */
  const yearOf = (o) => (o && o.y) || ((PLAY().req || {}).year) || null;
  const NOLINK = ['vp', 'vpstep', 'convstep', 'convention', 'start'];
  const after = (y) => {
    const scr = document.getElementById('screen');
    if (!scr) return;
    V.scrub(scr);
    const sd = scr.querySelector('[data-screen]');
    if (sd && NOLINK.includes(sd.dataset.screen)) return;   // the running mate's and the convention's papers: their people are dossiers already
    try { V.link(scr.querySelector('.s-main') || scr, y); } catch (e) { if (V.scrubbed.length < 200) V.scrubbed.push('link: ' + e.message); }
  };
  V.after = after;
  /* (the guard and the links run once a draw, from the outermost wrappers: part 3's S.show and M.show) */
  const open0 = V.open;
  V.open = (d, o) => { const b = open0(d, o); V.scrub(b); return b; };
  V5.open = V.open;
})();

/* v1.77, part 2: the rail and the gauges (R2, R5), Moscow's reading (R20), the race panel. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, V6 = CW.v176 || {}, V = CW.v177;
  const PLAY = () => window.CWPlay || {};
  const clean = (t) => CW.clean(t) || String(t || '');
  const ISS = () => (CW.names().issues || {});
  const x76 = (R, y) => (((R.years || {})[String(y)] || {}).x73 || {}).x76 || null;
  const x77 = (R, y) => (((R.years || {})[String(y)] || {}).x73 || {}).x77 || null;
  const raceYear = (y) => y % 4 === 3 || y % 4 === 0;
  const arrow = (R, y, k) => (V6.arrowFor ? V6.arrowFor(R, y, k) : null);

  /* R5: every arrow beside its own number: the economy as three cells, each its label, value and arrow */
  V.econCells = (R, y, v) => {
    const ex = (v && v.exact) || {};
    const cell = (lab, val, k) => h('span', { class: 'p-ecell', 'data-ecell': k }, h('small', {}, lab), h('span', { class: 'p-ev' }, val, ' ', arrow(R, y, k) || ''));
    return h('span', { class: 'p-ecells' }, cell('Prices', `up ${(+ex.inflation).toFixed(1)}%`, 'infl'), cell('Jobless', `${(+ex.unemployment).toFixed(1)}%`, 'unemp'),
      cell('Growth', `${(+ex.growth).toFixed(1)}%`, 'growth'));
  };

  /* R2: the race, one line on the rail; the panel on the Situation tab (and at the head of the Labor Day paper) */
  const salW = (v) => (v > 0.2 ? 'high on voters’ minds' : v > 0.12 ? 'on voters’ minds' : 'a lesser worry');
  const fromWhere = (R, c) => {
    const e = (R.ev || []).find((x) => x[1] === c.key && x[0] === c.since) || (R.ev || []).find((x) => x[1] === c.key);
    return e ? `First made in ${e[0]}: ${CW.sentence(clean(e[4]))}` : `First made in ${c.since}.`;
  };
  V.race = (R, y, compact) => {
    if (!raceYear(y)) return null;
    const x = x76(R, y), xp = x76(R, y - 1);
    if (!x) return null;
    const pres = x.pres_party || 'D';
    const fol = ((PLAY().cfg || {}).settings || {}).follow;
    const mine = fol === 'D' || fol === 'R' ? fol : pres, other = mine === 'D' ? 'R' : 'D';
    const side = (party) => {
      const iss = (x.runs || {})[party] || [];
      const ch = (x.charges || []).filter((c) => c.against && c.against !== party);
      return h('div', { class: 'p-raceside', 'data-race-side': party },
        h('p', { class: 'cw-label', style: 'margin:6px 0 2px' }, party === mine ? `Your party (${CW.party(party)}s) runs on` : `The ${CW.party(party)}s run on`),
        h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' },
          iss.length ? iss.map((i) => { const s = (x.sal || {})[i], sp = xp && (xp.sal || {})[i];
            return h('li', { 'data-runs': i }, h('b', {}, ISS()[i] || i), `: the ${CW.party(party)}s own it; ${salW(s)}`, sp !== undefined && s !== undefined && V6.arrow ? [' ', V6.arrow('word', Math.round(s * 40), Math.round(sp * 40), {}) || ''] : null); })
            : h('li', {}, 'no issue of its own stands out yet'),
          ch.map((c) => { const s = (x.sal || {})[c.issue], sp = xp && (xp.sal || {})[c.issue];
            return h('li', { 'data-charge': c.key }, h('details', { class: 'p-whocard' }, h('summary', {}, h('b', {}, `The charge: ${c.name}`), ` (since ${c.since})`,
              s !== undefined && sp !== undefined && V6.arrow ? [' ', V6.arrow('word', Math.round(s * 40), Math.round(sp * 40), {}) || ''] : null),
              h('p', { class: 'cw-note', style: 'margin:2px 0 0', 'data-charge-from': '' }, fromWhere(R, c)))); })));
    };
    const v = S.view(R, (R.years[String(y)] || {}).vi);
    const poll = v && v.estimate && v.estimate.poll;
    return h('section', { class: 'cw-box p-race', 'data-panel': 'race', 'data-strips': '', 'aria-label': 'The race' },
      h('h2', { class: 'cw-h2', style: 'margin:0 0 2px' }, `The race · ${y % 4 === 0 ? y : y + 1}`),
      h('div', { class: 'p-race-grid' }, side(other), side(mine)),
      poll && poll.value !== undefined ? h('p', { class: 'cw-p', style: 'margin:6px 0 0', 'data-race-poll': '' }, h('b', {}, 'The published poll: '),
        `Democrats ${Math.round(poll.value)}%, Republicans ${100 - Math.round(poll.value)}% of the two-party vote, ±${poll.band || 3}.`) : null);
  };
  V.raceLine = (R, y) => {
    if (!raceYear(y)) return null;
    const x = x76(R, y), xp = x76(R, y - 1);
    if (!x) return null;
    const pres = x.pres_party || 'D', fol = ((PLAY().cfg || {}).settings || {}).follow;
    const mine = fol === 'D' || fol === 'R' ? fol : pres, other = mine === 'D' ? 'R' : 'D';
    const iss = ((x.runs || {})[other] || []).slice(0, 2).map((i) => ISS()[i] || i);
    const seen = new Set(((xp || {}).charges || []).map((c) => c.key));
    const nw = (x.charges || []).filter((c) => c.against && c.against !== other && !seen.has(c.key)).length;
    return h('li', { 'data-glance': 'race' }, h('button', { type: 'button', onclick: () => { S.go({ y, s: 'desk', i: null }); setTimeout(() => { const p = document.querySelector('#screen [data-panel=race]'); if (p) p.scrollIntoView({ block: 'start' }); }, 0); } },
      h('span', { class: 'k' }, 'The race'), h('span', { class: 'w' }, `${iss.length ? `they run on ${iss.join(' and ')}` : 'no issue of theirs stands out'}${nw ? ` · ${nw} new charge${nw > 1 ? 's' : ''} ▲` : ''}`)));
  };

  /* the rail: one line an item; the economy in cells; the race one line; the longer items folded */
  const glance0 = S.glance;
  S.glance = (R, y) => {
    const g = glance0(R, y);
    if (!g || R.id !== 'live') return g;
    const yr = R.years[String(y)] || {};
    const v = S.view(R, yr.vi);
    const ec = g.querySelector('[data-glance=economy] .w');
    if (ec && v) { ec.textContent = ''; ec.appendChild(V.econCells(R, y, v)); }
    const st = g.querySelector('[data-strips]');
    if (st) st.remove();
    const rl = V.raceLine(R, y), ul = g.querySelector('.p-glist');
    if (rl && ul) ul.appendChild(rl);
    for (const [sel, title] of [['[data-glance=moves]', 'Big moves this year'], ['[data-glance=near]', 'Near their next step']]) {
      const d = g.querySelector(sel);
      if (!d) continue;
      const items = Array.from(d.querySelectorAll('li'));
      const lab = d.querySelector('.cw-label'); if (lab) lab.remove();
      const f = h('details', { class: 'p-gfold', 'data-glance': d.dataset.glance, 'data-gfold': String(items.length) },
        h('summary', { class: 'cw-label' }, `${title} (${items.length})`), Array.from(d.childNodes));
      d.replaceWith(f);
    }
    return g;
  };

  /* the Situation tab: the race panel at the top in its years; the economy row of the state of the nation in cells */
  const desk0 = S.screens.desk;
  S.screens.desk = (R, y, r, st) => {
    const doc = desk0(R, y, r, st);
    if (doc && R.id === 'live') {
      for (const s0 of doc.querySelectorAll('[data-strips]')) s0.remove();
      const rc = V.race(R, y);
      if (rc) { const at = doc.querySelector('.cw-gauges') || doc.querySelector('h1') || doc.firstChild; if (at && at.parentNode) at.parentNode.insertBefore(rc, at); else doc.prepend(rc); }
      const er = doc.querySelector('[data-nation=econ] dd');
      const v = S.view(R, (R.years[String(y)] || {}).vi);
      if (er && v) { er.textContent = ''; er.appendChild(V.econCells(R, y, v)); }
    }
    return doc;
  };

  /* R20: Moscow's reading on the World tab's Soviet card, level and trend with détente, and a line of why */
  V.decorateWorld = (root, y) => {
    const R = S.data.runs.live, x = R && x77(R, y);
    if (!root || !x || !x.moscow) return;
    for (const dt of root.querySelectorAll('dt')) {
      if (!/Its reading of Washington/.test(dt.textContent)) continue;
      const dd = dt.nextElementSibling;
      if (!dd) continue;
      dd.textContent = '';
      dd.append(x.moscow.reading, h('small', { class: 'cw-note', style: 'display:block', 'data-moscow-why': '' }, CW.sentence(x.moscow.why)));
      dd.dataset.moscow = x.moscow.reading;
    }
  };
  const show0 = S.show;
  S.show = (o) => {
    const r = show0(o);
    if (o && o.s === 'world') V.decorateWorld(document.getElementById('screen'), o.y);
    return r;
  };
})();

/* v1.77, part 3: the stops' and the cards' additions, drawn after the v1.73-v1.76 renderers: the bolt threat (R11, R12,
   R18), the brokers' running mate (R3), the levers read and re-read (R6), the trade and Germany cards (R10, R22), the
   Southern elite's line on the convention (R25 a), the campaign kit and the editorial page (D1, D2), the columnists and
   the letters (D3), the cabinet walkout (D4), the early edition (D5). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones, V = CW.v177;
  const PLAY = () => window.CWPlay || {};
  const clean = (t) => CW.clean(t) || String(t || '');
  const sent = (t) => CW.sentence(clean(t));
  const sandbox = () => ((PLAY().cfg || {}).settings || {}).view === 'exact' || ((PLAY().cfg || {}).settings || {}).view === 'sandbox';
  const plainName = (t) => clean(t).replace(/\b([DR]-(?:South|Liberal|Center|Left|East|Taft|Sunbelt))\b/g, (m) => `the ${CW.nm('wings', m)}s`);
  const PAPER_NAME = { daily: 'The National Ledger', capital: 'The Capitol Dispatch', world: 'The Meridian Weekly', business: 'The Exchange Bulletin',
    labor: 'The Union Banner', black: 'The Southside Clarion', south: 'The Delta Sentinel', campus: 'The Commons', right: 'The Keystone Review' };

  /* R15: the way on to the end page names it in the period's words, not the game's */
  if (M.LABEL) M.LABEL.end = 'The record of these years';
  /* ---------------------------------------------------------------- the stops */
  const ms0 = M.show;
  M.show = (m, R, next, sum) => {
    const r = ms0(m, R, next, sum);
    try { decorate(m, R); } catch (e) { V.scrubbed.push('decorate: ' + e.message); }
    V.after(m && m.year);
    return r;
  };
  function main() { const scr = document.getElementById('screen'); return scr && (scr.querySelector('.s-main [data-milestone]') || scr.querySelector('[data-milestone]') || scr.querySelector('.s-main')); }
  function decorate(m, R) {
    const doc = main();
    if (!doc) return;
    const e = m.event || {};
    if (m.kind === 'campaign') {
      for (const t of m.threats77 || []) doc.insertBefore(h('div', { class: 'cw-box', 'data-threat-out': t.ran ? 'ran' : 'stayed' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The walkout threat'),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, t.line)), doc.children[3] || null);
      const kit = m.kit77;
      if (kit) doc.appendChild(h('section', { class: 'cw-box p-kit', 'data-kit': '' }, h('h2', { class: 'cw-h2', style: 'margin:0 0 4px' }, 'The campaign kit'),
        h('div', { class: 'p-race-grid' }, ['D', 'R'].filter((p) => kit[p]).map((p) => h('div', { 'data-kit-party': p },
          h('p', { class: 'p-slogan' }, `“${kit[p].slogan}”`),
          h('p', {}, h('span', { class: 'p-button77 ' + p }, kit[p].button), ' ', h('span', { class: 'p-button77 ' + p }, kit[p].button2)),
          h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `${kit[p].medium === 'television' ? 'The television spot' : 'The radio talk'}: ${kit[p].spot}.`))))));
      const ed = m.ed77;
      if (ed) doc.appendChild(h('section', { class: 'cw-box', 'data-editorials': String((ed.papers || []).length) }, h('h2', { class: 'cw-h2', style: 'margin:0 0 4px' }, 'The editorial page'),
        h('p', { class: 'cw-p', style: 'margin:0 0 4px', 'data-roundup': '' }, ed.roundup),
        h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' }, (ed.papers || []).map((x) => h('li', { 'data-endorse': x.paper }, h('b', {}, `${PAPER_NAME[x.paper] || x.paper}: `), x.line))),
        h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'A paper’s choice shows where the interest it speaks for stands; the money and votes behind it already count.')));
    }
    if (m.kind === 'morning' && m.early77) {
      const x = m.early77;
      doc.insertBefore(h('div', { class: 'cw-box p-early', 'data-early': '' }, h('span', { class: 'cw-stamp' }, 'EARLY EDITION'),
        h('p', { class: 'p-early-banner', style: 'margin:4px 0', 'aria-label': 'The early edition’s banner' }, x.banner),
        h('p', { class: 'cw-p', style: 'margin:0' }, x.line), h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, 'Column: The pollsters’ long night.')), doc.children[1] || null);
    }
    if (m.kind === 'third' && e.threat77) {
      const why = doc.querySelector('[data-part=why]');
      (why || doc).after(h('p', { class: 'cw-p', 'data-threat-start': '' }, e.threat77));
    }
    if (m.kind === 'convention' && e.conv) {
      const vw = e.vpwhy77, box = doc.querySelector('[data-vpwhy]');
      const mine = R.requests.some((x) => x.kind === 'vp' && x.year === m.year && x.vp && x.vp.party === e.conv.party && x.answer !== null && x.answer !== undefined);
      if (vw && box && !mine && !/rival released|bring the South back/.test(box.textContent)) {
        const w = box.querySelector('b') && box.querySelector('b').parentNode;
        const line = h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-vp-chose': '' }, h('b', {}, 'Why: '), `${vw.nominee} chose ${vw.name} himself: ${vw.why.join('; ')}.`);
        if (w) w.replaceWith(line); else box.appendChild(line);
      }
      if (e.south77 && !e.conv.reformed) {
        const n = doc.querySelector('[data-conv-notes]');
        (n || doc).appendChild(h('p', { class: 'cw-note', style: 'margin:4px 0 0', 'data-south77': '' }, e.south77));
      }
    }
    if (m.kind === 'paper') paperAdds(doc, m, R);
  }
  /* D3 and D4 on the news-stand: the columnists' bylines, two letters in the daily, a walkout's story */
  function paperAdds(doc, m, R) {
    const x = m.x76 || {}, st = doc.querySelector('.p-stand') || doc;
    const panel = (k) => st.querySelector(`.p-paperpanel[data-paper="${k}"]`) || st.querySelector(`[data-paper="${k}"]`);
    const cols = x.cols77 || {};
    for (const [k, c] of Object.entries(cols)) {
      const p = panel(k);
      if (!p || p.querySelector('[data-column]')) continue;
      const takes = p.querySelectorAll('[data-take]');
      const by = h('p', { class: 'cw-label p-byline', style: 'margin:10px 0 2px', 'data-column': k }, `${c.title} · by ${c.name}`);
      if (takes.length) takes[0].before(by);
      else p.appendChild(h('div', { 'data-column-box': k }, by, h('p', { class: 'cw-note', style: 'margin:0' }, 'The column takes the week off: nothing in these pages calls for comment.')));
    }
    const d = panel('daily');
    if (d && (x.letters77 || []).length && !d.querySelector('[data-letters]')) d.appendChild(h('section', { 'data-letters': String(x.letters77.length) }, h('h3', { class: 'p-head' }, 'Letters to the editor'),
      x.letters77.map((l) => h('p', { class: 'cw-p', style: 'margin:4px 0', 'data-letter': l.bloc }, h('i', {}, 'To the Editor: '), l.text, h('span', { class: 'cw-note' }, ` — ${l.name}, ${l.town}${l.state && l.state !== l.town ? ', ' + l.state : ''}`)))));
    for (const w of x.walkouts77 || []) {
      const home = w.side === 'LAB' ? 'labor' : w.side === 'CAP' ? 'business' : 'capital';
      const p = panel(home) || panel('capital') || d;
      if (!p || p.querySelector(`[data-walkout="${w.post}"]`)) continue;
      p.prepend(h('div', { class: 'p-clip', 'data-walkout': w.post }, h('h3', { class: 'p-head' }, `${w.post === 'Justice' ? 'THE ATTORNEY GENERAL' : 'SECRETARY OF ' + w.post.toUpperCase()} QUITS: “${w.quote}”`),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, w.line)));
    }
  }

  /* ---------------------------------------------------------------- the cards */
  const show0 = S.show;
  S.show = (o) => {
    const r = show0(o);
    try { cards(o); } catch (e) { V.scrubbed.push('cards: ' + e.message); }
    V.after(o && o.y);
    return r;
  };
  function cards(o) {
    const scr = document.getElementById('screen');
    const R = S.data.runs.live;
    if (!scr || !R || !o || o.i === null || o.i === undefined) return;
    const q = R.requests[o.i] || {};
    const ex = ((q.pl || {}).extra) || {};
    const x7 = ex.x77 || {};
    const card = scr.querySelector('[data-screen=decision], [data-screen=stance], [data-screen=convstep], [data-screen=convention]');
    if (!card) return;
    if (x7.note && !card.querySelector('[data-note77]')) {   // R10: what normal trade does and doesn't do
      const h1 = card.querySelector('h1');
      (h1 || card).after(h('p', { class: 'cw-p p-note77', 'data-note77': 'trade' }, x7.note));
    }
    if (x7.ger && !card.querySelector('[data-ger77]')) {   // R22 (a), (b): the words of the settlement's age; its filing
      const g = x7.ger, h1 = card.querySelector('h1');
      if (g.title && h1) h1.textContent = g.title;
      if (g.labels) { const opts = card.querySelectorAll('.cw-opt b, .cw-opt .lab b'); g.labels.forEach((t, i) => { if (opts[i] && !/Ask me|This time only/.test(opts[i].textContent)) opts[i].textContent = t; }); }
      for (const el of card.querySelectorAll('.cw-label')) if (/war line/i.test(el.textContent)) el.textContent = el.textContent.replace(/war line/i, 'covert political action');
      (h1 || card).after(h('p', { class: 'cw-note', 'data-ger77': g.young ? 'young' : 'old' }, `Filed as ${g.file}. ${g.why}`));
    }
    const st = (q.pl || {}).ctx || {};
    if (scr.querySelector('[data-screen=convention]') && ex.brokers77 && !card.querySelector('[data-brokers77]')) {   // R3
      const b = card.querySelector('[data-reformed]');
      if (b) b.querySelector('.cw-p').after(h('p', { class: 'cw-note', 'data-brokers77': '' }, b.dataset.reformed === 'true'
        ? 'The voters choose the nominee, and he chooses his running mate.' : 'The brokers choose the nominee, and he chooses his running mate.'));
    }
    if (st.step === 'threat' && ex.threat77 && !card.querySelector('[data-threat77]')) threatCard(card, ex.threat77, st);
    if (st.step === 'lever' && ex.levers77 && !card.querySelector('[data-levers77]')) leverCard(card, ex.levers77, st);
  }
  /* R11, R12: what each answer to the bolt threat does, the odds as words, who gains and loses */
  function threatCard(card, t, c) {
    const ps = Array.from(card.querySelectorAll('.cw-p')).filter((p) => /Pay their price|talk of running a ticket/.test(p.textContent));
    const odds = (p) => (sandbox() ? ` (${Math.round(100 * p)}%)` : '');
    const box = h('div', { class: 'cw-box', 'data-threat77': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'What each answer does'),
      t.vp_line ? h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-vp-own': '' }, t.vp_line) : null,
      h('dl', { class: 'p-does' },
        h('dt', {}, 'Pay the price'), h('dd', { 'data-threat-pay': '' }, t.pay, h('span', { class: 'cw-note', style: 'display:block' }, `A walkout in November: ${t.band1}${odds(t.p1)}, against ${t.band0} if you let them go.`)),
        h('dt', {}, 'Let them go'), h('dd', { 'data-threat-go': '' }, t.go, h('span', { class: 'cw-note', style: 'display:block' }, `A walkout in November: ${t.band0}${odds(t.p0)}. Its ticket would draw on ${t.draw.join(', ')}.`))),
      h('div', { 'data-threat-who': '' }, h('p', { class: 'cw-label', style: 'margin:6px 0 2px' }, 'Who gains, who loses'),
        h('p', { class: 'cw-p', style: 'margin:0' }, h('b', {}, 'Pay: '), `▲ ${t.who.pay.gains.map(plainName).join(', ') || 'the wing'}; ▼ ${t.who.pay.loses.map(plainName).join(', ') || 'the voters in the middle'}.`),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, h('b', {}, 'Let them go: '), `▲ ${t.who.go.gains.map(plainName).join(', ') || 'the nominee’s own wing'}; ▼ ${t.who.go.loses.map(plainName).join(', ')}.`)));
    if (ps.length) ps[ps.length - 1].replaceWith(box); else card.appendChild(box);
  }
  /* R6 items 1-2: the projection now, what the moves so far did, each lever's expected gain */
  function leverCard(card, L, c) {
    const nm = (fid) => (((c.rivals || []).find((x) => String(x.fid) === String(fid)) || {}).name) || 'a rival';
    const REGN = CW.names().regions || {};
    const n = sandbox() ? (v) => ` (${Math.round(v)})` : () => '';
    const mineNow = (L.now || {})[String(L.mine)] || 0;
    const did = L.moved || L.flips ? `Your moves so far moved ${L.flips} delegation${L.flips === 1 ? '' : 's'}${n(L.moved)}; your candidate now projects ${Math.round(mineNow)}, ${L.short > 0 ? `${Math.round(L.short)} short` : 'past the majority'}.`
      : `Your candidate projects ${Math.round(mineNow)} on the first ballot, ${L.short > 0 ? `${Math.round(L.short)} short of the ${Math.round(L.need)} needed` : 'past the majority'}.`;
    const exp = (L.expected || []).map((x) => h('li', { 'data-expect': `${x.lever}:${x.target}` },
      x.lever === 'region' ? `Work the ${REGN[x.target] || x.target}: ` : x.lever === 'vp' ? `Offer ${nm(x.target)} the vice presidency: ` : `Concede to ${x.target}: `,
      gainBand(x.gain, L.need, x.lever), n(x.gain)));
    const box = h('div', { class: 'cw-box', 'data-levers77': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Where the floor stands'),
      h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-lever-did': '' }, did),
      exp.length ? [h('p', { class: 'cw-label', style: 'margin:6px 0 2px' }, 'What each move would do now'), h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em' }, exp)] : null);
    const adv = card.querySelector('[data-adv], .p-adv, .cw-advice');
    if (adv) adv.before(box); else { const f = card.querySelector('.cw-foot'); if (f) f.before(box); else card.appendChild(box); }
  }
  function gainBand(g, need, lever) {
    if (lever === 'vp') return 'his delegates may come with him';
    if (g < 0.5) return 'unlikely to move anyone now';
    if (g < Math.max(15, 0.02 * need)) return 'likely to move a delegation or two';
    if (g < Math.max(45, 0.06 * need)) return 'likely to move two or three delegations';
    return 'likely to move several delegations';
  }
})();
