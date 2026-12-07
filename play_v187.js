/* v1.87 (the China build; claude/v187_Build_Brief.md step 8; ChinaRoads_Spec §6's gate). Display only: every line reads
   what the bridge sends (ui/bridge/china87.py through play.py's x73.cn87); nothing here reaches the engine. Loaded last,
   before play.js.
     1  The World tab's China card under a Nationalist government (v1.76 §20 named it "China"): who holds the mainland,
        the Communists in the north, the land, the regime's decay, Washington's terms for its aid. No hindsight (55 n). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  if (!S || !S.screens || !S.screens.world) return;
  const world0 = S.screens.world;
  S.screens.world = (R, y, ...rest) => {
    const doc = world0(R, y, ...rest);
    const x = ((((R || {}).years || {})[String(y)] || {}).x73) || {};
    const c = x.cn87;
    if (!doc || !c) return doc;
    const card = doc.querySelector('.s-power[data-roc]') || Array.from(doc.querySelectorAll('.s-power')).find((k) => (k.querySelector('h3') || {}).textContent === 'China');
    if (!card || card.querySelector('[data-cn87]')) return doc;
    if (c.third) { const chip = card.querySelector('.cw-chip'); if (chip) chip.textContent = 'Third-force government'; }
    const rows = [['Who holds the mainland', c.gov], ['The north', c.north], ['The land', c.land], ['The regime', c.decay],
      ["Washington's terms for its aid", c.aid]].filter((r) => r[1]);
    const dl = card.querySelector('dl') || card.appendChild(h('dl', {}));
    // v1.76's rows written for the People's Republic's card: the mainland's holder (now the first row, which knows a third
    // force), Taiwan's recognition and the Strait (no Strait while the Nationalists hold the mainland) go
    for (const dt of Array.from(dl.querySelectorAll('dt'))) {
      if (['The mainland', 'Taiwan', 'The Taiwan Strait'].includes(dt.textContent)) { const dd = dt.nextElementSibling; if (dd && dd.tagName === 'DD') dd.remove(); dt.remove(); }
    }
    const box = h('div', { 'data-cn87': '' });
    for (const [k, v] of rows) box.append(h('dt', {}, k), h('dd', {}, v));
    if (c.rounds) box.append(h('dt', {}, 'Rounds of the civil war since 1948'), h('dd', {}, String(c.rounds)));
    dl.prepend(...box.childNodes);
    card.dataset.cn87 = '';
    return doc;
  };
})();
