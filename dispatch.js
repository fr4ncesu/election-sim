/* Kit piece 6 (Presentation_Plan §3 #9): the dispatch, a newspaper clipping for an event or a chronicle line.
   It reads a typed event (sim.log: kind, year, text) and the kind's category and importance (ui/data/event_kinds.json). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  /* dispatch({year, kind, text, category, importance}, categories) */
  CW.dispatch = function dispatch(ev, cats) {
    let text = CW.clean(ev.text) || ev.text;
    let head = text, body = '';
    const cut = text.search(/: |; /);
    if (cut > 20 && cut < 140) { head = text.slice(0, cut); body = CW.sentence(text.slice(cut + 2)); }
    else if (text.length > 110) { const s = text.search(/\. /); if (s > 20) { head = text.slice(0, s); body = text.slice(s + 2); } }
    head = head.replace(/\.$/, '');
    const cat = (cats || {})[ev.category] || '';
    return h('article', { class: 'cw cw-dispatch' + ((ev.importance || 2) < 2 ? ' minor' : '') },
      h('div', { class: 'kick cw-between' }, h('span', { class: 'cw-label' }, cat), h('span', { class: 'cw-data' }, String(ev.year))),
      h('h3', {}, head),
      body ? h('p', {}, h('span', { class: 'dl' }, `Washington, ${ev.year} —`), body) : null);
  };
})();
