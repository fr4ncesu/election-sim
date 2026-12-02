/* Kit piece 7 (Presentation_Plan §5.3; Standing_Orders_Spec): the stance card and the re-ask card.
   stanceCard: a standing family's first ask: the family's stance labels and meanings (names.json families_scale,
   from data.FAMILIES), "ask me each time". reaskCard: a tripwire (sim.log kind "tripwire": family, then, now, why,
   set_year) with the engine's "what changed" record (v1.54, the request's ctx.changed: each crossed line's quantity
   as a word when the order was set and now; hidden ones only as "conditions changed"): the RE-ASK stamp, the strip,
   the same options plus "drop the standing order".
   Answering sets the order until the next inauguration (every family expires at inauguration). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  const scaleOf = (fam) => ((CW.names().families_scale || {})[fam]) || {};

  function options(fam, name, current, extra) {
    const sc = scaleOf(fam);
    const box = h('fieldset', { class: 'opts' }, h('legend', { class: 'cw-label' }, 'Your line'));
    const add = (val, label, small) => box.appendChild(h('label', {}, h('input', { type: 'radio', name, value: val, checked: val === current }),
      h('span', {}, h('b', {}, label), small ? h('small', {}, CW.sentence(CW.clean(small))) : null)));
    for (const [k, v] of Object.entries(sc)) add(k, v.label, v.meaning);
    add('ask', 'Ask me each time', 'no standing order: every decision of this kind comes to you');
    if (extra) add('drop', 'Drop the standing order', 'the order lapses now');
    return box;
  }

  CW.stanceCard = function stanceCard(o) {
    const fam = o.family, famName = CW.nm('families', fam);
    return h('article', { class: 'cw cw-doc cw-stance', 'aria-label': 'Standing order: ' + famName },
      o.year ? CW.masthead({ year: o.year, president: o.president, term: o.term, tab: 'Situation' }) : null,
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Standing order · ${famName}`), h('span', { class: 'cw-chip' }, 'First ask')),
      h('h2', { class: 'cw-h2', style: 'margin-top:6px' }, `Set your ${famName}`),
      h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, 'Your staff applies this line to every decision of its kind, and asks you again only if conditions change past a point you set.'),
      options(fam, 'st-' + fam + (o.key || ''), o.current),
      h('div', { class: 'cw-foot cw-dbl' }, h('span', { class: 'cw-note' }, 'Answering sets the order until the next inauguration.'), h('button', { type: 'button', class: 'cw-btn' }, 'Confirm')));
  };

  /* the "what changed" strip: one row a changed line (its name, the word then → the word now); a re-ask no line
     caused (a larger fork, the opening, troops) says why in the paragraph instead */
  function strip(c, setYear) {
    if (!c) return null;
    const rows = (c.lines || []).map((x) => x.unseen
      ? h('li', { class: 'hid' }, h('b', {}, 'Conditions your staff watches have changed'), h('span', { class: 'cw-note' }, 'not something the period could measure'))
      : h('li', {}, h('b', {}, CW.sentence(x.name).replace(/\.$/, '')),
          h('span', { class: 'was' }, x.before || '—', h('span', { class: 'cw-sr' }, ` in ${setYear},`)),
          h('span', { class: 'arr', 'aria-hidden': 'true' }, '→'), h('span', { class: 'cw-sr' }, ' now '), h('span', { class: 'now' }, x.now)));
    return rows.length ? h('ul', { class: 'chg', 'aria-label': 'What changed since the order was set' },
      h('li', { class: 'hd', 'aria-hidden': 'true' }, h('span', {}, ''), h('span', { class: 'cw-label' }, `In ${setYear}`), h('span', {}, ''), h('span', { class: 'cw-label' }, 'Now')), ...rows) : null;
  }

  CW.reaskCard = function reaskCard(t, ctx) {
    const fam = t.family, famName = CW.nm('families', fam), sc = scaleOf(fam);
    const lab = (s) => (sc[s] && sc[s].label) || s;
    const cur = Object.keys(sc).find((k) => sc[k].label === t.then) || t.then;
    const c = t.changed;
    let why = CW.clean(t.why);
    if (why.length < 6 || /^[A-Z0-9 ]+$/.test(why)) why = '';   // a terse engine note ("stage", "kind", "BF"): the plain sentence instead
    if (c) why = c.kind === 'trip' ? '' : CW.clean(c.note || why);   // v1.54: the strip names what changed
    return h('article', { class: 'cw cw-doc cw-stance', 'aria-label': 'Re-ask: ' + famName, 'data-lines': String(((c && c.lines) || []).length) },
      ctx ? CW.masthead({ year: t.year, president: ctx.president, term: ctx.term, tab: 'Situation' }) : null,
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Standing order · ${famName} · ${t.year}`), h('span', { class: 'cw-stamp' }, 'RE-ASK')),
      h('h2', { class: 'cw-h2', style: 'margin-top:6px' }, 'Conditions have changed since you set this order'),
      h('p', { class: 'cw-p', style: 'margin-top:6px' }, `Your ${famName} is `, h('b', {}, `“${lab(t.then)}”`), `, set in ${t.set_year} and good until the next inauguration. `,
        why ? `Your staff is asking again: ${why}.` : 'Your staff is asking again: conditions have changed since you set this order.'),
      h('div', { class: 'changed cw-dbl' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'What changed, and what it means'),
        strip(c, t.set_year),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, t.now && t.now !== t.then ? `Under the same line your staff would now answer “${lab(t.now)}”. Keep the standing order, change it, or decide each case yourself.` : 'Keep the standing order, change it, or decide each case yourself.')),
      options(fam, 'ra-' + fam + t.year, cur, true),
      h('div', { class: 'cw-foot cw-dbl' }, h('span', { class: 'cw-note' }, 'Answering sets the order until the next inauguration.'), h('button', { type: 'button', class: 'cw-btn' }, 'Confirm')));
  };
})();
