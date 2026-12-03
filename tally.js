/* Kit piece 1 (Presentation_Plan §3 #2): the tally bar. Segments plus a threshold line: electoral votes, convention
   ballots, whip counts, cloture, treaty votes. Ochre segments are outlined in ink (ochre on paper is 2.46:1), third
   parties hatched, uncounted votes dotted; every number is in the key below the bar, in ink. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  /* tally({title, segments: [{label, value, party: 'D'|'R'|'T'|'O'}], total, line: {value, label}, note}) */
  CW.tally = function tally(o) {
    const total = o.total || o.segments.reduce((a, s) => a + (s.value || 0), 0) || 1;
    const segs = o.segments.filter((s) => s.value > 0);
    const bar = h('div', { class: 'bar', role: 'img', 'aria-label': (o.title || 'Tally') + ': ' + segs.map((s) => `${s.label} ${s.value}`).join(', ') },
      segs.map((s) => h('div', { class: 'seg ' + (s.party || 'O'), style: { width: (100 * s.value / total) + '%' }, title: `${s.label}: ${s.value}` })));
    if (o.line) {
      const at = 100 * o.line.value / total;
      bar.appendChild(h('div', { class: 'line' + (at > 82 ? ' flip' : at < 18 ? ' flop' : '') + (o.both ? ' mid' : ''), style: { left: at + '%' }, 'data-line': o.both ? 'centre' : null }, h('span', {}, o.line.label || String(o.line.value))));
    }
    return h('figure', { class: 'cw-tally' },
      o.title ? h('figcaption', { class: 'cw-label' }, o.title) : null,
      bar,
      h('p', { class: 'key', style: 'margin:0' }, segs.map((s) => h('span', {}, h('i', { class: 'cw-sw ' + (s.party || 'O'), 'aria-hidden': 'true' }), s.label + ' ', h('b', {}, String(s.value))))),
      o.note ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, o.note) : null);
  };

  /* the electoral count of one election (sim.results): D, R, each third party, and the line to win */
  CW.evTally = function evTally(r) {
    const segs = [{ label: CW.nm('parties', 'D'), value: r.ev.D || 0, party: 'D' }];
    for (const [k, v] of Object.entries(r.ev)) if (k !== 'D' && k !== 'R' && v > 0) segs.push({ label: CW.nm('third_parties', k), value: v, party: 'T' });
    segs.push({ label: CW.nm('parties', 'R'), value: r.ev.R || 0, party: 'R' });
    const total = Object.values(r.ev).reduce((a, b) => a + b, 0);
    const name = (s) => String(s || '').replace(/\s*\(.*\)$/, '');
    return CW.tally({ title: `Electoral votes, ${r.year}`, segments: segs, total, line: { value: r.need, label: `${r.need} to win` },
      note: `${name(r.D)} (D) against ${name(r.R)} (R). Popular vote D ${r.pop.D}%, R ${r.pop.R}%.` });
  };

  /* a chamber by faction (display().exact.factions.house / senate): each wing in its own shade of its party's ink,
     ordered across the chamber from the Democrats' left to the Republicans' right, third parties hatched */
  CW.FACTION_ORDER = ['LeftD', 'LibD', 'MachD', 'PopD', 'SouthD', 'EastR', 'OldR', 'TaftR', 'SunR'];   // OldR: P-4b's display label (the South's Republicans when the party leads on civil rights)
  CW.factionTally = function factionTally(title, seats, line) {
    const keys = CW.FACTION_ORDER.filter((k) => seats[k]).concat(Object.keys(seats).filter((k) => !CW.FACTION_ORDER.includes(k)));
    return CW.tally({ title, line, segments: keys.map((k) => ({ label: CW.nm('factions', k), value: seats[k],
      party: CW.FACTION_ORDER.includes(k) ? 'f-' + k : 'T' })) });
  };

  /* a chamber by party (display().exact.house / senate) with a majority or cloture line */
  CW.chamberTally = function chamberTally(title, seats, line) {
    const segs = [{ label: CW.nm('parties', 'D'), value: seats.D || 0, party: 'D' }];
    for (const [k, v] of Object.entries(seats)) if (k !== 'D' && k !== 'R' && v > 0) segs.push({ label: CW.nm('factions', k), value: v, party: 'T' });
    segs.push({ label: CW.nm('parties', 'R'), value: seats.R || 0, party: 'R' });
    return CW.tally({ title, segments: segs, line });
  };
})();
