/* v1.96 (Statecraft build 1c-ii; claude/v196_Build_Brief.md steps 2-3). Display only: every line reads what the bridge sends
   (the card's own request, ctx.card96, from coldwar/statecraft.py's page section). The two cards are ordinary fork cards
   (their answers are ordinary answers: saves and replays carry them); this adds what each card must show.
     S18 (OA6)   mass action: how organized and how orderly the movement is (backing an orderly movement, or opposing one,
                 costs the most; MA8)
     OA4         the Southern organizing drive: Southern union membership now, and which way the white South leans */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  if (!h) return;
  const pct = (x) => `${Math.round(100 * x)}%`;
  function line96(c) {
    if (!c || !c.card96) return null;
    if (c.card96 === 'mass') {
      const org = c.org >= .5 ? 'well organized' : 'organized', calm = c.orderly ? 'disciplined and orderly' : 'angry, with a militant edge';
      return `${c.who[0].toUpperCase() + c.who.slice(1)} is ${org} and ${calm}. ${c.orderly
        ? 'Opposing an orderly march costs the most with its own voters.' : 'Calling for order may win some who fear the streets.'}`;
    }
    if (c.card96 === 'drive') {
      const ws = c.ws >= .55 ? 'still leans Democratic' : c.ws > .45 ? 'is torn between the parties' : 'leans Republican';
      return `Union members in the South: ${pct(c.su)} of its workers. The white South ${ws}. A drive needs the whole term.`;
    }
    return null;
  }
  const ch0 = CW.cardHook;
  CW.cardHook = (card, sel, memo, side) => {
    if (ch0) ch0(card, sel, memo, side);
    try {
      const t = line96(card.ctx);
      if (!t) return;
      const anchor = memo.querySelector('[data-spine]') || memo.querySelector('h1');
      const p = h('p', { class: 'cw-p', 'data-card96': card.ctx.card96 }, t);
      if (anchor) anchor.after(p); else memo.prepend(p);
    } catch (e) { console.error(e); }
  };
})();
