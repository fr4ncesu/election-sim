/* s.6 (P-4a, v1.55): election night as a full screen (Presentation_Plan §5.6; P-3's night, kit/night.js): the map in
   the results lens filling by poll-closing batch, the closing list and the wire, the running tally bar, the call; beside
   it the year's campaign summary: the two tickets as the conventions made them, the third tickets that entered and how
   their spring polls finished, and the published weekly polls with their band. The engine decides every state at once;
   the night is presentational. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const surname = (s) => String(s || '').replace(/\s*\(.*\)$/, '');

  S.screens.night = (R, y) => {
    const n = R.nights[String(y)];
    const c = S.ctx(R, y);
    const night = CW.electionNight({ result: n.result, tiles: S.data.tiles, pollclose: S.data.pollclose, events: n.events,
      ctx: S.mastCtx ? S.mastCtx(R, y) : { year: y, president: c.president, term: c.term } });   // v1.74 (PrimPlay 55 g): the President-elect too
    night.dataset.screen = 'night';
    const ticket = (p) => {
      const t = n.tickets[p] || {};
      const name = t.name || surname(n.result[p]);
      return h('div', { class: 'cw-box' }, h('span', { class: 'cw-btnm ' + p, 'aria-hidden': 'true' }, CW.initials(name)),
        h('div', {}, h('p', { class: 'cw-label' }, `The ${CW.party(p)} ticket`), h('p', {}, h('b', {}, name)),
          t.archetype ? h('p', { class: 'cw-note' }, CW.sentence(`${t.archetype}${t.state ? ' from ' + t.state : ''}`)) : null,
          t.vp ? h('p', {}, `Running mate: ${t.vp}${t.vp_state ? ' of ' + t.vp_state : ''}`) : null,
          t.how ? h('p', { class: 'cw-note' }, `Nominated ${t.ballot > 1 ? 'on ballot ' + t.ballot + ' ' : ''}${t.how}.`) : null));
    };
    const poll = n.poll;
    const summary = h('aside', { class: 'cw cw-doc', 'data-screen': 'night-summary', 'aria-label': `The campaign of ${y}` },
      h('p', { class: 'cw-label', style: 'margin:0' }, `The campaign of ${y}`),
      h('h2', { class: 'cw-h2', style: 'margin:4px 0 0' }, 'How the race came to the night'),
      h('div', { class: 's-tickets' }, ticket('D'), ticket('R')),
      n.campaign.length ? [h('p', { class: 'cw-label', style: 'margin:10px 0 0' }, 'Third tickets and the campaign'),
        h('ul', { class: 's-camp' }, n.campaign.map((e) => h('li', {}, CW.sentence(CW.clean(e.text) || ''))))] : null,
      poll && poll.weekly ? [h('div', { style: 'margin-top:12px' }, CW.sparkline({ label: 'The published polls, Labor Day to the eve (Democratic share of the two-party vote, ± band)',
        years: poll.weekly.map((_, k) => k + 1), values: poll.weekly.map((x) => ({ value: x, band: poll.band })), unit: '%', dp: 0 })),
        h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'Week by week from Labor Day. A poll is an estimate: its band covers sampling and the year’s house bias.')] : null);
    return h('div', { class: 's-pair s-night', 'data-screen': 'night' }, night, summary);   // v1.73 (PrimPlay 16): stacked, the night first
  };
})();
