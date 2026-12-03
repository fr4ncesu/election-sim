/* Kit piece 10a (Presentation_Plan §4; P-3, v1.53): the map's lenses. Each builds the cells and legend the tile map
   draws, from what the period could know (Presentation_Refresh §d; Presentation decision 1):
     results     returns, exact after the count: the winner's ink in three tints by margin (safe 15+ points, likely
                 5–15, lean under 5), third parties hatched, close states (under 2 points) with a dashed stamp-red border
     polls       the estimate layer's eve-of-election state leans: a word before national exit polls, a lead ± band
                 after; never the true margin
     bloc        the strongest bloc: the voter group with the largest net pull for either party in the state, from the
                 period's group estimates (national, ± band) and the state's electorate; an estimate, not attachment
     turnout     exact, after the count: votes cast over adults, four ink tints
     house       each state's House delegation as one bar by faction (the tally bar's faction shades)
     senate      v1.66: each state's two senators as one bar of two seats by faction, each seat's class and next year up
     convention  each state's delegation by its controller (the convention request's structured data, P-1a)
     history     this run's own elections by year, on a year strip (no comparison with real results, 18 Nov review)
   Every party mark carries a letter as well as a tint (D, R, T), so the map reads in greyscale. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  const L = CW.lens = {};
  const ticket = (w) => `the ${CW.party(w)} ticket`;
  const pname = CW.party;
  L.band = (m) => (m >= 15 ? 3 : m >= 5 ? 2 : 1);
  L.CLOSE = 2;
  L.NOT_YET = { cls: 't-ghost', label: 'Not yet a state' };

  /* infoOf(result): the year's active states and electoral votes, from the returns */
  L.infoOf = (r, tiles) => {
    const active = {}, ev = {};
    for (const t of tiles) active[t.ab] = !!(r.ev_by_state && r.ev_by_state[t.ab] !== undefined);
    Object.assign(ev, r.ev_by_state || {});
    return { active, ev };
  };

  /* ---- results (also the history lens, Memory's mini-map, and election night once a state is in) */
  L.resultCell = (ab, r, name) => {
    const [w, s] = r.states[ab];
    const ev = (r.ev_by_state || {})[ab];
    const m = Math.abs(2 * s - 100);
    if (w !== 'D' && w !== 'R') {
      return { cls: 't-T', pat: true, v: `T ${ev}`, close: false, win: w,
        line: `${name} · ${ev} electoral votes · carried by ${ticket(w)} · two-party split D ${s.toFixed(1)}%, R ${(100 - s).toFixed(1)}%` };
    }
    const close = m < L.CLOSE;
    return { cls: `t-${w}${L.band(m)}`, v: `${w} ${ev}`, close, win: w,
      line: `${name} · ${ev} electoral votes · ${pname(w)}, by ${m.toFixed(1)} points (D ${s.toFixed(1)}% of the two-party vote)` +
        (close ? ' · too close to call: under 2 points' : '') };
  };
  L.resultsLegend = (r) => {
    const items = [
      { label: 'Democratic: safe, likely, lean', swatches: [{ cls: 't-D3', v: 'D' }, { cls: 't-D2', v: 'D' }, { cls: 't-D1', v: 'D' }] },
      { label: 'Republican: safe, likely, lean', swatches: [{ cls: 't-R3', v: 'R' }, { cls: 't-R2', v: 'R' }, { cls: 't-R1', v: 'R' }] }];
    if (!r || (r.thirds || []).some((t) => (r.ev[t] || 0) > 0)) items.push({ label: 'Third party (hatched)', swatches: [{ cls: 't-T', pat: true, v: 'T' }] });
    items.push({ label: 'Under 2 points (dashed red)', swatches: [{ cls: 't-D1', close: true, v: 'D' }] }, L.NOT_YET);
    return items;
  };
  L.results = (r, tiles) => {
    const nm = Object.fromEntries(tiles.map((t) => [t.ab, t.name]));
    const cells = {};
    for (const ab of Object.keys(r.states)) cells[ab] = L.resultCell(ab, r, nm[ab]);
    return { cells, info: L.infoOf(r, tiles), legend: L.resultsLegend(r),
      note: 'Returns, after the count. Safe: 15 points or more; likely: 5 to 15; lean: under 5. The letter is the winner; the number, the state’s electoral votes.' };
  };

  /* ---- polls: the estimate layer's eve-of-election leans (never the true margin) */
  const WORD = { 'safe D': ['t-D3', 'D'], 'leans D': ['t-D2', 'D?'], 'toss-up': ['t-tu', '?'], 'leans R': ['t-R2', 'R?'], 'safe R': ['t-R3', 'R'] };
  const wordOf = (m) => (m <= -15 ? 'safe R' : m <= -5 ? 'leans R' : m <= 5 ? 'toss-up' : m <= 15 ? 'leans D' : 'safe D');
  L.polls = (leans, info, tiles, year) => {
    const nm = Object.fromEntries(tiles.map((t) => [t.ab, t.name]));
    const cells = {};
    let numeric = false;
    for (const [ab, x] of Object.entries(leans)) {
      const ev = info.ev[ab];
      if (typeof x === 'string') {
        const [cls, v] = WORD[x] || ['t-tu', '?'];
        cells[ab] = { cls, v, line: `${nm[ab]} · ${ev} electoral votes · state polls on the eve of the election: ${x}` };
      } else {
        numeric = true;
        const m = x.value, lead = Math.abs(m) < .5 ? 'even' : (m > 0 ? 'D+' : 'R+') + Math.round(Math.abs(m));
        const [cls] = WORD[wordOf(m)];
        cells[ab] = { cls, v: lead, line: `${nm[ab]} · ${ev} electoral votes · state polls on the eve of the election: ` +
          (Math.abs(m) < .5 ? 'even' : `${m > 0 ? 'Democratic' : 'Republican'} lead ${Math.abs(m).toFixed(1)}`) + ` ± ${x.band} points` };
      }
    }
    const legend = numeric
      ? [{ label: 'Democratic lead: over 15, 5 to 15', swatches: [{ cls: 't-D3', v: 'D+' }, { cls: 't-D2', v: 'D+' }] },
        { label: 'Within 5 points', swatches: [{ cls: 't-tu', v: '±' }] },
        { label: 'Republican lead: 5 to 15, over 15', swatches: [{ cls: 't-R2', v: 'R+' }, { cls: 't-R3', v: 'R+' }] }, L.NOT_YET]
      : [{ label: 'Safe D, leans D', swatches: [{ cls: 't-D3', v: 'D' }, { cls: 't-D2', v: 'D?' }] },
        { label: 'Toss-up', swatches: [{ cls: 't-tu', v: '?' }] },
        { label: 'Leans R, safe R', swatches: [{ cls: 't-R2', v: 'R?' }, { cls: 't-R3', v: 'R' }] }, L.NOT_YET];
    return { cells, info, legend,
      note: numeric ? `State polls on the eve of the ${year} election: the lead in points with its error band (national exit polls from the 1970s sharpen state estimates). An estimate, not the count.`
        : `State polls on the eve of the ${year} election, as the period read them: a word, since state polling was thin before national exit polls. An estimate, not the count.` };
  };

  /* ---- the strongest bloc (from the period's view: national group estimates and the state's electorate) */
  L.tagOf = (b) => CW.nm('bloc_tags', b);   // two letters a bloc (names.json bloc_tags, from data.NAMES; v1.54)
  L.bloc = (strong, est, info, tiles, year) => {
    const nm = Object.fromEntries(tiles.map((t) => [t.ab, t.name]));
    const cells = {}, used = new Set();
    for (const [ab, x] of Object.entries(strong)) {
      used.add(x.b);
      const e = est[x.b] || {};
      cells[ab] = { cls: `t-${x.side}${x.pts >= 10 ? 2 : 1}`, v: `${L.tagOf(x.b)} ${x.side}`,
        line: `${nm[ab]} · ${info.ev[ab]} electoral votes · strongest bloc: ${CW.nm('blocs', x.b)}, leaning ${pname(x.side)} ` +
          `(the group estimate: ${e.value}% Democratic ± ${e.band}); worth about ${x.pts} points of the state’s vote to the ${x.side === 'D' ? 'Democrats' : 'Republicans'}` };
    }
    const legend = [{ label: 'Pulls for the Democrats (D): 10 points or more, under 10', swatches: [{ cls: 't-D2', v: 'D' }, { cls: 't-D1', v: 'D' }] },
      { label: 'Pulls for the Republicans (R): 10 points or more, under 10', swatches: [{ cls: 't-R2', v: 'R' }, { cls: 't-R1', v: 'R' }] }, L.NOT_YET]
      .concat(Object.keys(CW.names().bloc_tags || {}).filter((b) => used.has(b)).map((b) => ({ label: CW.nm('blocs', b), swatches: [{ cls: 't-tag', v: L.tagOf(b) }] })));
    return { cells, info, legend,
      note: `The voter group with the largest net pull for either party in each state, ${year}: the period’s group estimates (national, with their bands) applied to the state’s electorate. An estimate.` };
  };

  /* ---- turnout (exact, after the count) */
  L.TURN_CUTS = [45, 55, 60];
  L.turnout = (t, info, tiles, year) => {
    const nm = Object.fromEntries(tiles.map((x) => [x.ab, x.name]));
    const cells = {};
    const step = (p) => 1 + L.TURN_CUTS.filter((c) => p >= c).length;
    for (const [ab, p] of Object.entries(t)) cells[ab] = { cls: 't-s' + step(p), v: Math.round(p) + '%',
      line: `${nm[ab]} · ${info.ev[ab]} electoral votes · turnout ${p.toFixed(1)}% of adults (after the count)` };
    const c = L.TURN_CUTS;
    return { cells, info, legend: [{ label: `Turnout: under ${c[0]}%, ${c[0]}–${c[1]}, ${c[1]}–${c[2]}, ${c[2]}% and over`,
      swatches: [1, 2, 3, 4].map((i) => ({ cls: 't-s' + i })) }, L.NOT_YET],
      note: `Votes cast in ${year} over the state’s adults, as counted. Darker is higher.` };
  };

  /* ---- House delegations by faction (one bar a tile; D wings to the left, R wings to the right) */
  L.house = (dele, info, tiles, year) => {
    const nm = Object.fromEntries(tiles.map((x) => [x.ab, x.name]));
    const cells = {}, used = new Set();
    for (const [ab, f] of Object.entries(dele)) {
      const keys = CW.FACTION_ORDER.filter((k) => f[k]).concat(Object.keys(f).filter((k) => !CW.FACTION_ORDER.includes(k)));
      keys.forEach((k) => used.add(k));
      const d = keys.filter((k) => k.endsWith('D') && CW.FACTION_ORDER.includes(k)).reduce((a, k) => a + f[k], 0);
      const r = keys.filter((k) => k.endsWith('R') && CW.FACTION_ORDER.includes(k)).reduce((a, k) => a + f[k], 0);
      const o = keys.filter((k) => !CW.FACTION_ORDER.includes(k)).reduce((a, k) => a + f[k], 0);
      const n = d + r + o;
      const maj = d * 2 > n ? 'a Democratic majority' : r * 2 > n ? 'a Republican majority' : 'no party’s majority';
      cells[ab] = { cls: 't-h', bar: keys.map((k) => ({ k, n: f[k] })), v: `${d}–${r}${o ? '+' + o : ''}`,
        line: `${nm[ab]} · ${n} House seat${n === 1 ? '' : 's'}: ` + keys.map((k) => `${CW.nm('factions', k)} ${f[k]}`).join(', ') +
          ` · ${maj} (a contingent election votes by delegation)` };
    }
    const legend = CW.FACTION_ORDER.filter((k) => used.has(k)).map((k) => ({ label: CW.nm('factions', k), swatches: [{ cls: 'fsw f-' + k }] }));
    if ([...used].some((k) => !CW.FACTION_ORDER.includes(k))) legend.push({ label: 'Third party (hatched)', swatches: [{ cls: 'fsw f-T' }] });
    legend.push(L.NOT_YET);
    return { cells, info, legend,
      note: `The House elected in ${year}, state by state: each bar is the delegation by faction, Democratic wings to the left, Republican to the right. The numbers are Democratic–Republican seats.` };
  };

  /* ---- v1.66 (Senate_Build_Brief 5): each state's two senators, one bar of two seats by faction (as the House lens), with
     each seat's class and the year it is next up in the state's line. sen: {ab: [[faction, class, next], [..]]} */
  L.senate = (sen, info, tiles, year) => {
    const nm = Object.fromEntries(tiles.map((x) => [x.ab, x.name]));
    const cells = {}, used = new Set();
    const ord = (k) => (CW.FACTION_ORDER.includes(k) ? CW.FACTION_ORDER.indexOf(k) : 99);
    for (const [ab, seats] of Object.entries(sen)) {
      const ss = seats.slice().sort((a, b) => ord(a[0]) - ord(b[0]));
      ss.forEach((x) => used.add(x[0]));
      const d = ss.filter((x) => x[0].endsWith('D')).length, r = ss.filter((x) => x[0].endsWith('R')).length;
      const one = (k) => CW.nm('factions', k).replace(/s$/, '');   // one senator: the faction's name in the singular
      const seat = (x) => (/^[AEIOU]/i.test(one(x[0])) ? 'an ' : 'a ') + one(x[0]) + (x[1] ? ` (class ${x[1]} seat, up in ${x[2]})` : '');
      cells[ab] = { cls: 't-h', bar: ss.map((x) => ({ k: x[0], n: 1 })), v: `${d}–${r}`,
        line: `${nm[ab]} · two senators: ` + ss.map(seat).join('; ') };
    }
    const legend = CW.FACTION_ORDER.filter((k) => used.has(k)).map((k) => ({ label: CW.nm('factions', k), swatches: [{ cls: 'fsw f-' + k }] }));
    legend.push(L.NOT_YET);
    return { cells, info, legend,
      note: `The Senate after the ${year} election, state by state: each bar is the state's two senators by faction, Democratic wings to the left, Republican to the right. The numbers are Democratic–Republican senators. A third of the seats is elected every two years, each for six years; tap a state for the year each seat is next up.` };
  };

  /* ---- convention delegations by controller (P-1a's structured convention request) */
  /* a controller's tag and names (names.json controllers, from data.NAMES; v1.54): [tag, the tile's class] */
  const ctrl = (k) => (CW.names().controllers || {})[k] || (CW.names().controllers || {}).other || { tag: 'OT' };
  L.CTRL = (k) => { const t = ctrl(k).tag; return [t, 'c-' + t]; };
  L.ctrlKey = (c) => (c[0] === 'actor' ? c[1] : c[0]);
  L.ctrlName = (c, party) => {
    const k = L.ctrlKey(c), x = ctrl(k);
    return x.line ? x.line.replace('{party}', pname(party)) : 'the ' + CW.nm('fractions', k);
  };
  /* ---- v1.61 (Review_Decisions 4): the primaries, window by window: each state in its winner's ink (his wing's shade,
     his initials on the tile), a split delegation hatched with the split in its line; states not yet voted open */
  /* v1.74 (Labor_Run_Notes §5): `clsOf(c)`, when given, colours each state by its winning candidate (so two candidates of
     one wing are told apart) in place of the wing's shade; the legend names every candidate in the field with his wing */
  L.primaries = (wins, byFid, tiles, shadeOf, winName, clsOf, field) => {
    const nm = Object.fromEntries(tiles.map((x) => [x.ab, x.name]));
    const cells = {}, seen = {};
    let splits = 0;
    for (const t of tiles) cells[t.ab] = { cls: 't-open', v: '', line: `${t.name} · has not voted yet` };
    for (const w of wins) {
      for (const [ab, rec] of Object.entries(w.st || {})) {
        const c = byFid[String(rec[0])] || { name: '?', wing: '' };
        const parts = Object.entries(rec[1] || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
        const split = parts.length > 1;
        splits += split ? 1 : 0;
        seen[c.fid] = c;
        const sh = shadeOf(c) || 'MachD';
        const tot = Math.round(parts.reduce((a, [, n]) => a + n, 0));
        cells[ab] = { cls: (clsOf ? clsOf(c) : `t-pw t-pw-${sh}`) + (split ? ' split' : ''), pat: split, v: CW.initials(c.name) + (split ? '+' : ''),
          line: `${nm[ab]} · ${(winName && winName[w.n]) || 'window ' + (w.n + 1)} · won by ${c.name}` + (split
            ? ` · split delegation: ${parts.map(([f, n]) => `${(byFid[f] || {}).name || '?'} ${Math.round(n)}`).join(', ')}`
            : ` · all ${tot} delegates`) };
      }
    }
    const lg = clsOf && field ? field : Object.values(seen);
    const legend = lg.map((c) => ({ label: clsOf ? `${c.name}${c.wing ? ' (' + CW.nm('wings', c.wing) + ')' : ''}` : c.name,
      swatches: [{ cls: clsOf ? clsOf(c) : `t-pw t-pw-${shadeOf(c) || 'MachD'}`, v: CW.initials(c.name) }] }));
    if (splits) legend.push({ label: 'Split delegation (hatched; initials of the winner, then +)', swatches: [{ cls: (clsOf ? 't-s2' : 't-pw t-pw-MachD') + ' split', pat: true, v: '+' }] });
    legend.push({ label: 'Not yet voted', swatches: [{ cls: 't-open', v: '' }] });
    return { cells, legend, note: 'Each state in the colour of the candidate who won the most of its delegates; the tile carries his initials.' };
  };

  L.convention = (conv, info, tiles) => {
    const nm = Object.fromEntries(tiles.map((x) => [x.ab, x.name]));
    const cells = {}, count = {};
    let mvn = 0;
    for (const d of conv.dels) {
      const k = L.ctrlKey(d.controller);
      const [tag, cls] = L.CTRL(k);
      count[k] = (count[k] || 0) + d.votes;
      if (d.mv) mvn += d.votes;
      cells[d.ab] = { cls: `t-${cls} p-${conv.party}`, pat: true, v: tag + (d.mv ? '*' : ''),
        line: `${nm[d.ab]} · ${d.votes} delegates to the ${pname(conv.party)} convention · ` +
          (k === 'primary' ? 'won in the primaries' : `held by ${L.ctrlName(d.controller, conv.party)}`) +
          (d.mv ? ' · held by a movement: its delegates vote for the cause and pay no price for a candidate who would lose in November' : '') };   // v1.65
    }
    const order = Object.keys(count).sort((a, b) => count[b] - count[a]);
    const legend = order.map((k) => {
      const [tag, cls] = L.CTRL(k);
      const label = ctrl(k).legend || CW.nm('fractions', k);
      return { label: `${label} · ${count[k]}`, swatches: [{ cls: `t-${cls} p-${conv.party}`, pat: true, v: tag }] };
    });
    if (mvn) legend.push({ label: `* Held by a movement: votes its cause, not who can win · ${mvn}`, swatches: [{ cls: 't-open', v: '*' }] });
    legend.push(L.NOT_YET);
    return { cells, info, legend,
      note: `${conv.year} ${pname(conv.party)} convention: ${conv.total} delegates, ${Math.floor(conv.total / 2) + 1} to nominate. ` +
        (conv.reformed ? 'After the party’s reform most delegations are won in the primaries.' : 'Before the primaries mattered, each delegation voted as the group that controlled it decided.') +
        ' The numbers in the legend are delegates.' };
  };

  /* ---- the history lens: this run's own elections on a year strip; the results lens for the year picked */
  L.history = function history(o) {
    const els = o.elections, tiles = o.tiles;
    const slot = h('div', { class: 'cw-hist-map' });
    const strip = h('div', { class: 'cw-years', role: 'group', 'aria-label': 'Elections of this run' });
    const pick = (r) => {
      for (const b of strip.children) b.setAttribute('aria-pressed', String(b.dataset.year === String(r.year)));
      const lz = L.results(r, tiles);
      const name = (s) => String(s || '').replace(/\s*\(.*\)$/, '');
      slot.replaceChildren(
        CW.tileMap({ tiles, ...lz, title: `${r.year}: ${name(r[r.winner] || '')} (${r.winner === 'D' || r.winner === 'R' ? r.winner : 'T'}) elected`, note: null }),
        CW.evTally(r));
    };
    for (const r of els) {
      const w = r.winner === 'D' || r.winner === 'R' ? r.winner : 'T';
      strip.appendChild(h('button', { type: 'button', class: 'yr', 'data-year': r.year, 'aria-pressed': 'false', onclick: () => pick(r),
        'aria-label': `${r.year}, won by the ${pname(r.winner)} ticket` },
        h('i', { class: 'bead ' + w + ((r.thirds || []).some((t) => (r.ev[t] || 0) > 0) ? ' ring' : ''), 'aria-hidden': 'true' }, w), String(r.year)));
    }
    pick(els.find((r) => r.year === o.start) || els[els.length - 1]);
    return h('div', { class: 'cw-history' },
      h('p', { class: 'cw-label', style: 'margin:0 0 6px' }, o.title || 'This run’s elections'),
      strip, slot,
      h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, 'Pick a year: the map shows that night’s returns. Each bead is the winner’s ink and letter; a ring marks a third party carrying states.'));
  };
})();
