/* Kit piece 11 (Presentation_Plan §5.6; P-3, v1.53): election night. The engine decides every state at once; the
   night is presentational. States come in by poll-closing batch (ui/data/pollclose.json: the order is the data, the
   hours a 2024 stand-in), with the running electoral count as a tally bar, the closing list and the wire side by side
   beside the map, and the headline rewritten after each batch from the count and the closest races. A state under
   2 points is stamped too close (dashed stamp-red border) and held out of the count until the late count. The call
   comes when a ticket passes the year's majority; if none does, the House decides.
   The wire's lines are the UI's words over the returns (which ticket carried which states), plus the run's own typed
   events for the year (the campaign's headlines before the polls close, the engine's result line at the call, the
   Congress line at the end), passed through the hidden-term filter. No new engine text.

   CW.electionNight({result, tiles, pollclose, events, ctx}) → a document with Next returns / Skip to the result. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, L = CW.lens;
  const surname = (s) => String(s || '').replace(/\s*\(.*\)$/, '').split(' ').slice(-1)[0];
  const listing = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const pname = CW.party;

  CW.electionNight = function electionNight(o) {
    const r = o.result, tiles = o.tiles, info = L.infoOf(r, tiles);
    const nm = Object.fromEntries(tiles.map((t) => [t.ab, t.name]));
    const timeOf = {};
    for (const g of o.pollclose.order) for (const ab of g.states) timeOf[ab] = g.time;
    // the batches this year (states not yet admitted drop out; an empty batch is skipped)
    const batches = o.pollclose.batches.map((b) => ({ ...b, states: b.states.filter((ab) => r.states[ab]) })).filter((b) => b.states.length);
    const close = Object.keys(r.states).filter((ab) => { const [w, s] = r.states[ab]; return (w === 'D' || w === 'R') && Math.abs(2 * s - 100) < L.CLOSE; });
    const steps = batches.length + (close.length ? 1 : 0);
    const evs = (ab) => r.ev_by_state[ab];
    const winners = ['D', 'R'].concat(r.thirds || []);
    const events = (o.events || []).map((e) => ({ ...e, text: CW.clean(e.text) || '' })).filter((e) => e.text);
    const camp = events.filter((e) => !['election_result', 'congress_elected'].includes(e.kind));
    const resultEv = events.find((e) => e.kind === 'election_result');
    const congEv = events.find((e) => e.kind === 'congress_elected');

    // precompute every step: which states are in, which are held too close, the count, the wire, the call
    const states = [];
    let wire = camp.slice(-4).map((e) => ({ t: 'earlier', text: e.text }));
    let called = null;
    const inS = new Set();
    for (let k = 0; k <= steps; k++) {
      const add = [];
      if (k >= 1 && k <= batches.length) {
        const b = batches[k - 1];
        const byTime = {};
        for (const ab of b.states) (byTime[timeOf[ab] || b.times[0]] = byTime[timeOf[ab] || b.times[0]] || []).push(ab);
        for (const [t, abs] of Object.entries(byTime)) {
          const lines = [];
          for (const w of winners) {
            const got = abs.filter((ab) => r.states[ab][0] === w && !close.includes(ab)).map((ab) => nm[ab]);
            if (got.length) lines.push(`${listing(got)} ${got.length > 1 ? 'go' : 'goes'} to the ${pname(w)} ticket.`);
          }
          const tc = abs.filter((ab) => close.includes(ab)).map((ab) => nm[ab]);
          if (tc.length) lines.push(`${listing(tc)}: too close to call.`);
          lines.forEach((x) => add.push({ t, text: x }));
          abs.forEach((ab) => inS.add(ab));
        }
      } else if (k > batches.length) {
        for (const w of winners) {
          const got = close.filter((ab) => r.states[ab][0] === w).map((ab) => nm[ab]);
          if (got.length) add.push({ t: 'late', text: `After a long count, ${listing(got)} ${got.length > 1 ? 'go' : 'goes'} to the ${pname(w)} ticket.` });
        }
      }
      const held = k <= batches.length ? new Set(close) : new Set();
      const ev = {};
      for (const ab of inS) if (!held.has(ab)) { const w = r.states[ab][0]; ev[w] = (ev[w] || 0) + evs(ab); }
      const lead = Object.keys(ev).find((w) => ev[w] >= r.need);
      if (lead && !called) {
        called = { k, w: lead };
        add.push({ t: add.length ? add[add.length - 1].t : 'late', text: `The ${pname(lead)} ticket passes ${r.need}: the networks call the election.`, call: true });
        if (resultEv) add.push({ t: add[add.length - 1].t, text: resultEv.text });
      }
      if (k === steps) {
        if (!called) {
          add.push({ t: 'late', text: `No ticket has ${r.need} electoral votes: the House will choose, one vote a state delegation.`, call: true });
          if (resultEv) add.push({ t: 'late', text: resultEv.text });
        }
        if (congEv) add.push({ t: 'late', text: congEv.text });
      }
      wire = wire.concat(add);
      states.push({ inS: new Set(inS), held, ev, wire: wire.slice(), called: called && called.k <= k ? called : null });
    }

    const root = h('div', { class: 'cw cw-doc cw-night' });
    let k = 0;
    const render = () => {
      const S = states[k];
      const cells = {};
      for (const ab of Object.keys(r.states)) {
        if (!S.inS.has(ab)) { cells[ab] = { cls: 't-open', v: String(evs(ab)), line: `${nm[ab]} · ${evs(ab)} electoral votes · polls open (they close at ${timeOf[ab] || 'the last hour'} Eastern)` }; continue; }
        if (S.held.has(ab)) { cells[ab] = { cls: 't-paper', close: true, v: String(evs(ab)), line: `${nm[ab]} · ${evs(ab)} electoral votes · too close to call` }; continue; }
        cells[ab] = L.resultCell(ab, r, nm[ab]);
      }
      const counted = Object.values(S.ev).reduce((a, b) => a + b, 0);
      const total = Object.values(r.ev_by_state).reduce((a, b) => a + b, 0);
      /* v1.74 (PrimPlay 55 i): the network board's form: the Democrats fill from the left, the Republicans from the
         right, the votes not yet in sit in the middle, and the majority line stands at the centre; a third ticket's
         votes, hatched, sit at the centre's edge */
      const segs = [{ label: 'Democratic', value: S.ev.D || 0, party: 'D' }]
        .concat((r.thirds || []).map((t) => ({ label: CW.nm('third_parties', t), value: S.ev[t] || 0, party: 'T' })))
        .concat([{ label: 'Not yet in', value: total - counted, party: 'O' }, { label: 'Republican', value: S.ev.R || 0, party: 'R' }]);
      const heldNames = [...S.held].filter((ab) => S.inS.has(ab)).sort((a, b) => evs(b) - evs(a)).map((ab) => nm[ab]);
      let head;
      if (S.called) head = `${surname(r[S.called.w]) || pname(S.called.w)} elected`;
      else if (k === 0) head = 'The polls are open';
      else if (k === steps) head = 'No majority: the House will choose';
      else {
        const d = S.ev.D || 0, rr = S.ev.R || 0;
        head = d === rr ? `Even at ${d}` : `${d > rr ? 'Democrats' : 'Republicans'} ahead, ${Math.max(d, rr)} to ${Math.min(d, rr)}`;
        if (heldNames.length) head += `; too close in ${listing(heldNames.slice(0, 2))}`;
      }
      const chip = k === 0 ? 'Before the polls close' : k <= batches.length ? `Batch ${k} of ${batches.length} · ${batches[k - 1].times[0]} Eastern` : 'The late count';
      const map = CW.tileMap({ tiles, info, cells, title: `Returns, ${r.year}`, legend: [
        { label: 'Called: winner’s ink by margin, letter and votes', swatches: [{ cls: 't-D3', v: 'D' }, { cls: 't-R2', v: 'R' }] },
        { label: 'Too close to call', swatches: [{ cls: 't-paper', close: true }] },
        { label: 'Polls open', swatches: [{ cls: 't-open' }] }, L.NOT_YET].concat(r.thirds && r.thirds.length ? [{ label: 'Third party (hatched)', swatches: [{ cls: 't-T', pat: true, v: 'T' }] }] : []) });
      const closing = h('div', { class: 'cw-box cw-closing' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Polls closing'),
        h('p', { class: 'cw-data', style: 'margin:2px 0 4px' }, 'Eastern time; states per round of returns'),
        batches.map((b, i) => h('div', { class: 'row' + (i < k ? ' done' : '') },
          h('i', { class: 'dot', 'aria-hidden': 'true' }), h('span', { class: 'nm' }, b.times.join(', ')),
          h('span', { class: 'cw-data' }, `${b.states.length} · ${b.states.reduce((a, ab) => a + evs(ab), 0)} EV`),
          h('span', { class: 'cw-sr' }, i < k ? 'reported' : 'not yet'))));
      const wireBox = h('div', { class: 'cw-box cw-wire' }, h('p', { class: 'cw-between', style: 'margin:0 0 2px' }, h('span', { class: 'cw-label' }, 'Wire'), h('span', { class: 'cw-label' }, 'Eastern')),
        S.wire.slice().reverse().slice(0, 9).map((x) => h('div', { class: 'row' + (x.call ? ' call' : '') }, h('span', { class: 'cw-data' }, x.t), h('span', { class: 'tx' }, x.text))));
      root.replaceChildren(
        CW.masthead({ ...o.ctx, tab: 'Situation' }),
        h('div', { class: 'cw-between', style: 'margin:0 0 6px' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Election night'),
          h('div', { class: 'cw-row' }, h('span', { class: 'cw-chip tint' }, chip), k > 0 ? h('span', { class: 'cw-stamp' + (S.called ? ' thump' : '') }, S.called ? 'CALLED' : 'RETURNS IN') : null)),
        h('h1', { class: 'cw-h1', 'aria-live': 'polite' }, head),
        h('p', { class: 'cw-note', style: 'margin:0 0 4px' }, 'The headline is rewritten after each round of returns from the electoral count and the closest races.'),
        CW.tally({ title: 'Electoral votes', segments: segs, total, line: { value: total / 2, label: `${r.need} to win` }, both: true }),
        /* v1.73 (PrimPlay 16): the map at the full width, the buttons directly under it, the closing list and the wire
           below as secondary boxes (a grid at Wide, stacked narrower) */
        h('div', { class: 'cw-night-body' }, h('div', { class: 'mapcol' }, map),
          h('div', { class: 'cw-row', style: 'margin-top:10px', 'data-night-buttons': '' },
          h('button', { type: 'button', class: 'cw-btn', disabled: k >= steps ? true : null, onclick: () => { k = Math.min(steps, k + 1); render(); root.querySelector('.cw-btn').focus(); } }, 'Next returns'),
          h('button', { type: 'button', class: 'cw-btn ghost', disabled: k >= steps ? true : null, onclick: () => { k = steps; render(); } }, 'Skip to the result'),
          h('button', { type: 'button', class: 'cw-btn ghost', disabled: k === 0 ? true : null, onclick: () => { k = 0; render(); } }, 'Start the night again')),
          h('div', { class: 'sidecol' }, closing, wireBox)));
    };
    render();
    root._go = (n) => { k = Math.max(0, Math.min(steps, n)); render(); };
    root._steps = steps;
    return root;
  };
})();
