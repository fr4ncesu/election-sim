/* v1.72 (PrimPlay_Decisions 15, 19, 28; claude/v172_Build_Brief.md Step 5): the milestone stops of live play.
   When the game passes a milestone between two questions, the page stops on its paper first, in the chronicle's order,
   each with "Continue" at the top; the next question opens only after the last one. ui/bridge/play.py sends the list
   with each request (`milestones`): each convention's result, each election night, a change of President off the
   calendar, a war's start, a great power's entry and a war's end, the last answered question's immediate outcome (a
   result paper), the running mate's vetting and any refusal; and, with the game's end, its last stops and the end.
   A convention and a night open their own boards (S.show); the rest are drawn here. Midterms (c) and the yearly
   newspaper (f) plug into the same list in v1.73: a new kind needs only a renderer in PAPERS. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const M = CW.Milestones = {};
  const clean = (t) => CW.clean(t) || String(t || '');
  const surname = (n) => String(n || '').replace(/\s*\(.*$/, '');
  const thousands = (x) => { const n = Math.round(+x || 0); return n < 1 ? 'fewer than a thousand' : `about ${n.toLocaleString('en-US')},000`; };
  const EXIT = { victory: 'a victory: the other side is broken and the client holds the country', armistice: 'an armistice along the front',
    decent_interval: 'a settlement: American troops leave and the client is on its own', defeat: 'a defeat: the client collapses and the Americans leave' };

  /* the label on the bar above each stop */
  const LABEL = { convention: 'The convention’s result', night: 'Election night', succession: 'A change of President', war_start: 'A war begins',
    war_entry: 'A great power enters the war', war_end: 'A war ends', result: 'What your decision did', vp_vetted: 'The running mate’s vetting',
    vp_refused: 'The running mate’s answer', end: 'The end of the game' };
  M.label = (m) => LABEL[m.kind] || 'Before your next question';
  M.LABEL = LABEL;

  const article = (kind, ...kids) => h('article', { class: 'cw cw-doc', 'data-screen': 'milestone', 'data-milestone': kind, 'aria-label': LABEL[kind] || 'Result' }, ...kids);
  const head = (R, y, label, title) => [S.mast(R, y, 'Situation'), h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `${label} · ${y}`), h('span', { class: 'cw-stamp' }, 'RESULT')), h('h1', { class: 'cw-h1' }, title)];
  const para = (t) => h('p', { class: 'cw-p' }, t);

  /* the agenda's bills: the outcome, where it died, the whips' count as published, who gains and loses (words) */
  function billBlock(R, y, e) {
    const d = e.data || {}, passed = e.kind === 'bill_passed';
    const ag = (R.requests.find((q) => q.kind === 'agenda' && q.year === y && q.agenda) || {}).agenda;
    const b = ag ? ag.eligible.find((x) => x.name === d.name || (d.name || '').startsWith(x.name)) : null;
    const where = passed ? 'Passed both chambers and signed' : `Failed${d.note ? ': ' + clean(d.note) : ''}`;
    const w = b && b.whip ? (b.whip.push || b.whip.free) : null;
    const st = (b && b.stakes) || {};
    return h('div', { class: 'cw-box', style: 'margin:10px 0 0', 'data-bill': d.name || '' },
      h('div', { class: 'cw-between' }, h('b', {}, d.name || 'The bill'), h('span', { class: 'cw-chip' }, passed ? 'passed' : 'failed')),
      h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, where + '.'),
      w && S.whipLine ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'The whips’ count before the vote: ' + S.whipLine(w)) : null,
      (st.gains || []).length ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, (passed ? 'Gains: ' : 'Would have gained: ') + st.gains.join(', ')) : null,
      (st.loses || []).length ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, (passed ? 'Loses: ' : 'Spared: ') + st.loses.join(', ')) : null);
  }

  const PAPERS = {
    result(R, m) {
      const a = m.answered || {}, y = m.year;
      const evs = m.events || [];
      const bills = evs.filter((e) => e.kind === 'bill_passed' || e.kind === 'bill_failed');
      const rest = evs.filter((e) => !bills.includes(e));
      const title = a.kind === 'agenda' ? 'The agenda in Congress' : clean(a.title || 'Your decision');
      return article('result', ...head(R, y, LABEL.result, CW.title ? CW.title(title) : title),
        a.answer ? h('p', { class: 'cw-label', style: 'margin:0 0 6px' }, `Your answer: ${clean(a.answer)}`) : null,
        bills.map((e) => billBlock(R, y, e)),
        rest.map((e) => para(clean(e.text))));
    },
    succession(R, m) {
      const e = m.event || {}, d = e.data || {};
      return article('succession', ...head(R, m.year, LABEL.succession, d.new ? `President ${surname(d.new)} takes the oath` : 'A new President'),
        para(clean(e.text)), d.old ? para(`${d.old} leaves office${d.how ? ' (' + clean(d.how) + ')' : ''}.`) : null);
    },
    war_start(R, m) { const e = m.event || {}; return article('war_start', ...head(R, m.year, LABEL.war_start, `American troops go to ${(e.data || {}).theater || 'war'}`), para(clean(e.text))); },
    war_entry(R, m) { const e = m.event || {}, d = e.data || {}; return article('war_entry', ...head(R, m.year, LABEL.war_entry, `${d.power ? d.power[0].toUpperCase() + d.power.slice(1) : 'A great power'} enters the war in ${d.theater || 'the theater'}`), para(clean(e.text))); },
    war_end(R, m) {
      const e = m.event || {}, w = e.war || {}, d = e.data || {};
      return article('war_end', ...head(R, m.year, LABEL.war_end, `The ${d.war || 'war'} is over`), para(clean(e.text)),
        h('ul', { class: 'cw-p', style: 'padding-left:1.2em' },
          w.exit ? h('li', {}, `How it ended: ${EXIT[w.exit] || w.exit}.`) : null,
          w.years !== undefined ? h('li', {}, `It lasted ${w.years} year${w.years === 1 ? '' : 's'} (${w.start}–${w.end}).`) : null,
          w.cas !== undefined ? h('li', {}, `American dead, as the papers printed them: ${thousands(w.cas)}.`) : null,
          w.gp ? h('li', {}, 'A great power fought on the other side.') : null));
    },
    vp_vetted(R, m) {
      const r = m.result || {};
      return article('vp_vetted', ...head(R, m.year, LABEL.vp_vetted, r.found ? `Vetting found a problem in ${r.name}’s past` : `Vetting found nothing in ${r.name}’s past`),
        para(r.found ? 'It could come out during the campaign. The next paper asks whether to keep this running mate or choose someone else from the shortlist.'
          : `${r.name} joins ${r.nominee || 'the nominee'} on the ticket. The dossier now reads VETTED.`));
    },
    vp_refused(R, m) {
      const r = m.result || {};
      return article('vp_refused', ...head(R, m.year, LABEL.vp_refused, `${r.name} turns you down`),
        para(`${r.name} will not run with ${r.nominee || 'the nominee'}. The next paper opens the shortlist: you choose who is asked next.`));
    },
    end(R, m, sum) {
      return article(m.kind, ...head(R, m.year, LABEL[m.kind], `The game is over`),
        sum ? para(`${(sum.win || []).length} elections; the order in 1992: ${clean(sum.order92)}.`) : null,
        para('Continue to Memory for the run as a whole, the ribbon of its years and the forks by administration.'));
    },
  };

  M.PAPERS = PAPERS;   // v1.73: play_news.js adds the newspaper, the set pieces, the midterm, the veto, a tier, a third ticket

  /* draw one stop: a convention or a night on its own board, the rest as papers; the bar with Continue on top */
  M.show = (m, R, next, sum) => {
    const scr = document.getElementById('screen');
    const bar = h('div', { class: 'cw cw-doc p-mile', id: 'p-mile', 'data-milestone-bar': m.kind, role: 'region', 'aria-label': 'Before your next question' },
      h('div', { class: 'cw-between', style: 'align-items:center;gap:8px;flex-wrap:wrap' },
        h('p', { class: 'cw-label', style: 'margin:0' }, `Before your next question · ${M.label(m)}`),
        h('button', { type: 'button', class: 'cw-btn', id: 'p-continue', onclick: next }, m.kind === 'end' ? 'To Memory' : 'Continue')));
    if (m.kind === 'convention' || m.kind === 'night') {
      const y = m.year;
      let st = { run: 'live', y, s: 'night', i: null };
      if (m.kind === 'convention') {
        const party = ((m.event || {}).data || {}).party;
        const i = R.requests.findIndex((q) => q.kind === 'convention' && q.conv && q.year === y && (!party || q.conv.party === party || CW.party(q.conv.party) === party));
        st = { run: 'live', y, s: 'convention', i: i >= 0 ? i : null };
        if (i < 0) { S.fill(scr, article('convention', ...head(R, y, LABEL.convention, 'The convention’s result'), para(clean((m.event || {}).text)))); }
        else S.show(st);
      } else S.show(st);
    } else {
      const f = PAPERS[m.kind] || PAPERS.result;
      S.fill(scr, f(R, m, sum));
    }
    const old = document.getElementById('p-mile');
    if (old) old.remove();
    scr.parentNode.insertBefore(bar, scr);
    window.scrollTo(0, 0);
  };
  M.clear = () => { const old = document.getElementById('p-mile'); if (old) old.remove(); };
})();
