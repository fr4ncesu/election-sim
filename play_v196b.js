/* v1.96b (Statecraft build 1c-ii part 2; claude/v196b_Build_Brief.md steps 1-3). Display only: every line reads what the
   bridge sends (the paper's x76.x96b from ui/bridge/papers96b.py through play.py's lines96b). The set pieces (a leader's
   killing, an attack on the President), the scare's source, the martyr's bill, the machine and the investigator, business's
   reasons and the movement's departures arrive inside the chronicle's and the stories' own text; this adds the paper's box:
     the movement's answer   the year after a civil-rights leader's killing (PV5)
     the answers             each offer the President made and its answer: welcomed, a price as a promise, a snub (S19, S11)
     a deal at stake         a change of course that drops a movement's deal terms (OA9, MA3) */
(function () {
  'use strict';
  const CW = window.CW, h = CW && CW.h, M = CW && CW.Milestones;
  if (!h || !M || !M.PAPERS || !M.PAPERS.paper) return;
  const pap0 = M.PAPERS.paper;
  M.PAPERS.paper = (R, m) => {
    const doc = pap0(R, m);
    const xs = ((m && m.x76) || {}).x96b;
    if (!doc || !(xs || []).length) return doc;
    try {
      const daily = doc.querySelector('[data-paper=daily]') || doc;
      daily.appendChild(h('div', { class: 'cw-box', 'data-x96b': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Also this year'),
        xs.map((x) => h('p', { class: 'cw-p', 'data-x96b-k': x.k, style: 'margin:4px 0 0' }, h('b', {}, `${x.head}: `), x.text))));
    } catch (e) { console.error(e); }
    return doc;
  };
})();
