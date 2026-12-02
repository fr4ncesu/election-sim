/* s.2 (P-4b, v1.60): Memory (Presentation_Plan §5.8 and §8; the canvas's Memory board). The run so far, up to the
   year on the desk:
   - the ribbon (kit/ribbon.js): the Presidents' names over their terms, the order (its name and form; its crisis
     hatched), the wars, Moscow's and Beijing's lines in their own words, the forks a year, and the election beads;
   - a bead opens that night's map (the results lens) and its electoral count;
   - the forks grouped by administration ("Zeller (R) · 1953–61"); each opens its card as it was shown, with the
     option the desk took (CHOSEN) and what followed (the next two years' headlines in the fork's own field);
   - no comparison with real results (18 Nov review), and no rewind: political time, the historian's label for each
     presidency, is revealed when the run ends (Presentation decision 8: reveal at the end before any rewind). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const PROMPT = new Set(['fork', 'ladder', 'roll', 'agenda', 'reform', 'stance', 'nuke']);
  const FAM_CAT = { civil: 'civil', labor: 'labor', war: 'war', monetary: 'economy', bloc: 'cold_war', china: 'china', mideast_war: 'third_world',
    trade_relief: 'economy', bloc_trade: 'cold_war', congress: 'congress', reckoning: 'order', detente: 'cold_war' };
  const U = (g, k) => ((CW.names().ui || {})[g] || {})[k] || k;
  const W = (p) => (p === 'D' || p === 'R' ? p : 'T');

  /* consecutive years with the same key, as ribbon bands */
  const runs = (ys, keyOf) => {
    const out = [];
    for (const y of ys) {
      const k = keyOf(y);
      if (k === null || k === undefined) continue;
      const last = out[out.length - 1];
      if (last && last.key === k && last.to === y - 1) last.to = y; else out.push({ key: k, from: y, to: y });
    }
    return out;
  };

  /* the administrations: one per President (his terms merged), up to year y */
  S.admins = (R, y) => {
    const out = [];
    for (const t of R.terms || []) {
      if (t[5] > y) break;
      const last = out[out.length - 1];
      const to = Math.min(t[6], y);
      if (last && last.fid === t[0]) { last.to = to; last.terms.push(t[4]); } else out.push({ fid: t[0], name: t[1], party: t[2], wing: t[3], from: t[5], to, terms: [t[4]] });
    }
    return out;
  };
  const adminTitle = (a) => `${S.surname(a.name)} (${a.party}) · ${a.from}–${String(a.to + (a.to === a.from ? 0 : 1)).slice(-2)}`;
  const chosen = (r) => (typeof r.answer === 'number' && r.options && r.options[r.answer] ? r.options[r.answer].label
    : typeof r.answer === 'boolean' && r.options ? r.options[r.answer ? 0 : 1].label : null);

  function followed(R, r, y) {
    const cat = r.kind === 'ladder' ? 'war' : r.kind === 'agenda' ? 'congress' : FAM_CAT[r.family] || null;
    const pick = (imp) => (R.ev || []).filter((e) => e[0] >= r.year && e[0] <= Math.min(r.year + 2, y) && e[3] >= imp && (!cat || e[2] === cat));
    let xs = pick(3);
    if (xs.length < 2) xs = pick(2);
    return xs.map((e) => [e[0], S.plainVoc(e[4])]).filter(([, t]) => t).slice(0, 5);
  }

  function replay(R, r, y) {
    const c = S.card(R, r);
    const card = CW.decisionCard(c, { masthead: false, selected: typeof r.answer === 'number' ? r.answer : undefined });
    const label = chosen(r);
    const fw = followed(R, r, y);
    return h('div', { class: 's-replay' },
      h('div', { class: 'cw-between', style: 'margin:0 0 6px' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Replay · ${r.year} · as it was shown`),
        label ? h('span', { class: 'cw-stamp', 'aria-hidden': 'true' }, r.preview ? 'PLANNED' : 'CHOSEN') : null),
      label ? h('p', { class: 'cw-p' }, h('b', {}, r.preview ? 'The planned line: ' : 'The desk chose: '), label) : null,
      card,
      h('div', { class: 'cw-box', style: 'margin-top:10px' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'What followed'),
        fw.length ? h('ul', { class: 's-camp' }, fw.map(([yy, t]) => h('li', {}, h('span', { class: 'cw-data' }, String(yy) + ' '), CW.sentence(t))))
          : h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'No headline followed in its field within two years.')));
  }

  S.screens.memory = (R, y, r0, st0) => {
    const allYears = Object.keys(R.years).map(Number).sort((a, b) => a - b);
    const years = allYears.filter((x) => x <= y);
    const y0 = Math.min(...allYears), yEnd = Math.max(...allYears), y1 = yEnd + 3;
    const done = y === yEnd;
    const rd = (x) => (R.years[String(x)] || {}).rd || {};
    const admins = S.admins(R, y);
    const elections = Object.keys(R.nights).map(Number).filter((e) => e <= y).sort((a, b) => a - b);
    const forks = R.requests.filter((r) => PROMPT.has(r.kind) && r.year <= y && chosen(r) !== null);
    const st = { admin: null, e: elections[elections.length - 1], fork: null };
    const root = h('article', { class: 'cw cw-doc', 'data-screen': 'memory', 'aria-label': `Memory, to ${y}` });
    const adminOf = (r) => admins.find((a) => a.fid === (r.sit || {}).fid && a.from <= r.year + 1 && r.year <= a.to + 1)
      || admins.find((a) => a.from <= r.year && r.year <= a.to);

    function ribbon() {
      const pres = admins.map((a, k) => ({ from: a.from, to: a.to, text: S.surname(a.name), short: CW.initials(a.name), cls: W(a.party),
        title: adminTitle(a) + (a.terms.length > 1 ? `, ${a.terms.length} terms` : ''), pressed: st.admin === k,
        onclick: () => { st.admin = st.admin === k ? null : k; draw(); } }));
      const order = runs(years, (x) => { const o = rd(x).order || {}; return o.name ? o.name + (o.crisis ? '|c' : '') : null; }).map((b) => {
        const [nm, c] = b.key.split('|'), form = rd(b.to).own_form;
        const text = c ? `Crisis of the ${CW.nm('orders', nm)} order` : `${CW.nm('orders', nm)} order`;
        return { from: b.from, to: b.to, text: nm === 'Socialized' && form ? form : text, short: c ? 'crisis' : CW.nm('orders', nm).split(/[ -]/)[0], cls: c ? 'crisis' : 'tint', title: `${text}, ${b.from}–${b.to}` };
      });
      const wars = runs(years, (x) => (rd(x).war ? rd(x).war.key : null)).map((b) => {
        const w = rd(b.from).war;
        return { from: b.from, to: b.to, text: CW.sentence(w.name).replace(/\.$/, ''), short: CW.nm('theaters', w.key).replace(/^the /, '').slice(0, 4), cls: 'war', title: `The ${w.name}, ${b.from}–${b.to}` };
      });
      const line = (k, who) => runs(years, (x) => (rd(x)[k] || {}).line || null).map((b) => ({ from: b.from, to: b.to, text: b.key, short: CW.initials(b.key.replace(/^the /, '')), cls: 'tint', title: `${who}: ${b.key}, ${b.from}–${b.to}` }));
      const per = {};
      for (const r of forks) per[r.year] = (per[r.year] || 0) + 1;
      const fk = years.filter((x) => per[x]).map((x) => ({ from: x, to: x, text: String(per[x]), short: String(per[x]), cls: 'dots', title: `${per[x]} decision${per[x] > 1 ? 's' : ''} in ${x}` }));
      const beads = elections.map((e) => { const res = R.nights[String(e)].result; return { year: e, w: W(res.winner), ring: (res.thirds || []).some((t) => (res.ev[t] || 0) > 0),
        label: `${e}: won by the ${CW.party(res.winner)} ticket; open that night’s map`, pressed: st.e === e, onclick: () => { st.e = e; draw(); } }; });
      return CW.ribbon({ y0, y1, caption: 'The ribbon · the run so far', beads, rows: [
        { label: 'President', bands: pres }, { label: 'The order', bands: order }, { label: 'Wars', bands: wars },
        { label: 'Moscow’s line', bands: line('su', 'Moscow’s line') }, { label: 'Peking’s line', bands: line('cn', 'Peking’s line') },
        { label: 'Decisions a year', bands: fk }] });
    }

    function night() {
      if (!st.e) return null;
      const res = R.nights[String(st.e)].result;
      const lz = CW.lens.results(res, S.data.tiles);
      return h('section', { class: 's-sec', 'aria-label': `The election of ${st.e}` },
        h('h2', { class: 'cw-h2' }, `The election of ${st.e}: ${S.surname(res[res.winner] || '')} (${W(res.winner)}) elected`),
        CW.tileMap(Object.assign({ tiles: S.data.tiles }, lz, { title: `${st.e}: that night’s returns` })),
        CW.evTally(res),
        h('p', { style: 'margin:8px 0 0' }, h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go({ y: st.e, s: 'night', i: null }) }, `Play the night of ${st.e}`)));
    }

    function groups() {
      const sel = st.admin === null ? null : admins[st.admin];
      const list = (sel ? [sel] : admins).map((a) => {
        const fs = forks.filter((r) => adminOf(r) === a);
        const items = fs.map((r) => h('li', {},
          h('button', { type: 'button', class: 's-fork', 'aria-expanded': String(st.fork === r.i), onclick: () => { st.fork = st.fork === r.i ? null : r.i; draw(); } },
            h('span', { class: 'cw-data' }, String(r.year)), h('span', { class: 't' }, CW.clean(r.title) || r.title,
              h('span', { class: 'a' }, `${S.surname(((r.sit || {}).name) || a.name)} ${r.preview ? 'planned' : 'chose'}: ${chosen(r)}`))),
          st.fork === r.i ? replay(R, r, y) : null));
        const tm = (R.terms || []).filter((t) => t[0] === a.fid && t[6] <= y && t[5] < t[6]);
        const open = sel === a || (!sel && a === admins[admins.length - 1]) || fs.some((r) => r.i === st.fork);
        return h('details', { class: 's-admin', open },
          h('summary', { class: 'cw-between' }, h('span', { class: 's-h3' }, adminTitle(a)),
            h('span', { class: 'cw-chip' }, `${fs.length} decision${fs.length === 1 ? '' : 's'}`)),
          tm.length ? h('p', { class: 's-push', style: 'margin:4px 0 0' }, tm.map((t) => h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go({ y: t[6], s: 'term', i: null }) },
            `Term report, ${t[5]}–${t[6]}`))) : null,
          fs.length ? h('ol', { class: 's-forks' }, items) : h('p', { class: 'cw-note' }, 'No decision came to the desk.'));
      });
      return h('section', { class: 's-sec', 'aria-label': 'Decisions by administration' },
        h('div', { class: 'cw-between' }, h('h2', { class: 'cw-h2' }, 'Decisions, by administration'),
          sel ? h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => { st.admin = null; draw(); } }, 'Show every administration') : null),
        h('p', { class: 'cw-note', style: 'margin:2px 0 6px' }, 'Each reopens as it was shown, with what the desk chose and what followed. Pick a President on the ribbon to see his alone.'),
        list);
    }

    function reveal() {
      if (!done) return h('p', { class: 'cw-note s-sec' }, 'Political time, the historian’s label for each presidency, is revealed when the run ends. Nothing here rewinds a choice.');
      const pt = (a) => S.ptFor(R, a.name, a.from, a.to);   // v1.61: the term's record, labels with their years
      return h('section', { class: 's-sec s-reveal', 'aria-label': 'The run is over' },
        h('div', { class: 'cw-between' }, h('h2', { class: 'cw-h2' }, 'The run is over: the historian’s labels'), h('span', { class: 'cw-stamp', 'aria-hidden': 'true' }, 'REVEALED')),
        h('p', { class: 'cw-note', style: 'margin:2px 0 6px' }, 'Political time: where each President stood toward the order of his day (Skowronek). A label historians give afterwards, so it waits for the end.'),
        h('ul', { class: 's-pt' }, admins.map((a) => h('li', {}, h('b', {}, adminTitle(a)), ' · ', S.ptView(pt(a), a.from, a.to + (a.to === a.from ? 0 : 1))))));
    }

    function draw() {
      const nf = forks.length, nw = runs(years, (x) => (rd(x).war ? rd(x).war.key : null)).length;
      S.fill(root, S.mast(R, y, 'Memory'),
        h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Memory · the run so far · ${S.runLabel(R.id)}`), h('span', { class: 'cw-chip' }, `${y0}–${y}`)),
        h('h1', { class: 'cw-h1' }, `${admins.length} administration${admins.length === 1 ? '' : 's'}, ${nf} decision${nf === 1 ? '' : 's'}, ${nw} war${nw === 1 ? '' : 's'}`),
        h('p', { class: 'cw-note', style: 'margin:0' }, 'Pick an election to see its night, or a President to see what his administration decided.'),
        ribbon(), night(), reveal(), groups());
    }
    draw();
    return root;
  };
})();
