/* Kit piece 4 (Presentation_Plan §3 #5): the dossier card, for people (Presidents, nominees, running mates) and for
   the powers (Moscow, Beijing). Portraits are initials on a campaign button (decided 17 Nov 2026). Only what the
   period could know: a figure's public record; a power's line in its own words and the intelligence estimates with
   their bands. Retrospective labels (political time) wait for the chronicle. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  const rows = (pairs) => h('dl', {}, pairs.filter(([, v]) => v !== null && v !== undefined && v !== '').map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));

  /* dossier({no, role, name, party, wing, home, since, term, vp}) */
  CW.dossier = function dossier(p) {
    const party = CW.partyLetter(p.party);
    return h('article', { class: 'cw cw-doc', 'aria-label': 'Dossier: ' + p.name },
      h('div', { class: 'cw-between', style: 'margin-bottom:8px' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Dossier no. ${p.no || 1} · ${p.role || 'President'}`)),
      h('div', { class: 'cw-dossier' },
        h('span', { class: 'cw-btnm big ' + party, 'aria-hidden': 'true' }, CW.initials(p.name)),
        h('div', { style: 'flex:1 1 auto' },
          h('h2', { class: 'cw-h2' }, `${p.name} (${p.party})`),
          rows([['Party', CW.nm('parties', p.party)], ['Wing', p.wing ? CW.sentence(CW.nm('wings', p.wing)).replace(/\.$/, '') : null],
            ['Home state', p.home ? CW.nm('states', p.home) : null], ['In office from', p.since ? String(p.since) : null],
            ['Term', p.term ? CW.ordinal(p.term) : null], ['Running mate', p.vp]]))));
  };

  /* powerCard({year, name, su|cn label record, reading, arsenal, growth, tension, detente}) */
  CW.powerCard = function powerCard(w, which) {
    const su = which !== 'cn';
    const d = su ? w.su : w.cn;
    const name = CW.nm('powers', su ? 'su' : 'cn');
    const pairs = su ? [
      ['Line, in its own words', d && d.line ? h('span', { class: 'cw-est-word' }, d.line) : null],
      ['Its reading of Washington', w.reading ? h('span', { class: 'cw-est-word' }, w.reading) : null],
      ['Strategic forces', w.arsenal && w.arsenal.value ? h('span', {}, CW.est(w.arsenal, '', 2), h('span', { class: 'cw-note' }, ' index, intelligence estimate')) : null],
      ['Economic growth', w.growth ? h('span', {}, CW.est({ value: 100 * w.growth.value, band: 100 * w.growth.band }, '% a year', 1), h('span', { class: 'cw-note' }, ' estimate')) : null],
      ['Tension', h('span', { class: 'cw-est-word' }, w.tension)], ['Détente', h('span', { class: 'cw-est-word' }, w.detente)],
    ] : [
      ['Line at home', d && d.line ? h('span', { class: 'cw-est-word' }, d.line) : null],
      ['Line abroad', d && d.abroad ? h('span', { class: 'cw-est-word' }, d.abroad) : null],
      ['A verdict on a predecessor', d && d.verdict ? h('span', { class: 'cw-est-word' }, d.verdict) : null],
    ];
    return h('article', { class: 'cw cw-doc', 'aria-label': 'Dossier: ' + name },
      h('div', { class: 'cw-between', style: 'margin-bottom:8px' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Power · ${w.year}`),
        h('span', { class: 'cw-chip' }, su ? 'Moscow' : 'Beijing')),
      h('h2', { class: 'cw-h2' }, name),
      h('div', { class: 'cw-dossier' }, h('div', { style: 'flex:1 1 auto' }, rows(pairs))));
  };
})();
