/* s.3 (P-4b, v1.60): the world page (Presentation_Plan §5.9; the canvas's World board). A schematic board, not a map:
   the theaters as cards and one dossier per power (Moscow, Beijing, Western Europe, Britain, Germany, Israel; the
   "planned" tags of the canvas are gone: every record is built, Presentation_Refresh §c row 21).
   What the period could know (Presentation decision 1): tension and détente as words; Moscow's line and its reading of
   Washington as words; its arsenal and growth as intelligence estimates with their bands; a theater's state and the
   client's hold as words and a High/Low band; the powers' public record (governments, treaties, wars, recognitions)
   as words and years. Nothing of the model (the allies' currents, the locks, the tie and lobby numbers) is shown.
   The player's own record (the highest rung used in each theater, the standing order) is his to see. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const U = (g, k) => ((CW.names().ui || {})[g] || {})[k] || k;
  const RUNGS = () => (CW.names().ladder || {}).rungs || [];
  const rows = (pairs) => h('dl', {}, pairs.filter(([, v]) => v !== null && v !== undefined && v !== '' && v !== false).map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
  const word = (t) => h('span', { class: 'cw-est-word' }, t);
  const list = (xs) => xs.filter(Boolean).join('; ');

  function power(title, chip, pairs, note) {
    return h('article', { class: 'cw-box s-power', 'aria-label': 'Dossier: ' + title },
      h('div', { class: 'cw-between', style: 'margin-bottom:4px' }, h('h3', { class: 's-h3', style: 'margin:0' }, title), chip ? h('span', { class: 'cw-chip' }, chip) : null),
      h('div', { class: 's-dos' }, rows(pairs)),
      note ? h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, note) : null);
  }

  function powers(R, y, v, rd) {
    const W = rd.world || {}, eu = W.eu || {}, uk = W.uk || {}, ger = W.ger || {}, il = W.il || {}, cn = W.cn || {};
    const est = v.estimate || {};
    const su = power(CW.nm('powers', 'su'), 'Moscow', [
      ['Its line, in its own words', rd.su && rd.su.line ? word(rd.su.line) : null],
      ['Its line abroad', rd.su && rd.su.abroad ? word(rd.su.abroad) : null],
      ['A verdict on a predecessor', rd.su && rd.su.verdict ? word(rd.su.verdict) : null],
      ['Its reading of Washington', rd.reading ? word(rd.reading) : null],
      ['Its hold on Eastern Europe', rd.bloc ? U('bloc_form', rd.bloc) : null],   // v1.65 (R15)
      ['Strategic forces', est.moscow_arsenal && est.moscow_arsenal.value ? h('span', {}, CW.est(est.moscow_arsenal, '', 2),
        h('span', { class: 'cw-note' }, ' index, intelligence estimate' + (est.moscow_arsenal.reading ? ` (${est.moscow_arsenal.reading})` : ''))) : null],
      ['Economic growth', est.moscow_growth ? h('span', {}, CW.est({ value: 100 * est.moscow_growth.value, band: 100 * est.moscow_growth.band }, '% a year', 1), h('span', { class: 'cw-note' }, ' estimate')) : null],
    ], 'Kremlinology is judgment: the line and the reading are words; the forces and growth are estimates with their bands.');
    const tieWord = cn.tie ? ((CW.names().stances || {}).china || {})['T' + cn.tie] : null;
    const bj = power(CW.nm('powers', 'cn'), 'Beijing', [
      ['The mainland', cn.regime ? U('cn_regime', cn.regime) + (cn.found ? `, from ${cn.found}` : '') : null],
      ['Line at home', rd.cn && rd.cn.line ? word(rd.cn.line) : null],
      ['Line abroad', rd.cn && rd.cn.abroad ? word(rd.cn.abroad) : null],
      ['A verdict on a predecessor', rd.cn && rd.cn.verdict ? word(rd.cn.verdict) : null],
      ['Relations with Washington', tieWord ? `${tieWord}${(cn.tie_years || {})[String(cn.tie)] ? ', since ' + cn.tie_years[String(cn.tie)] : ''}` : 'no contact'],
      ['Trade with the United States', cn.trade ? U('cn_trade', cn.trade) + (cn.grain ? `; American grain sold, ${cn.grain}` : '') : null],   // v1.80 (ChinaTrade 6)
      ['Taiwan', cn.taiwan ? U('cn_taiwan', cn.taiwan) : null],
      ['The Taiwan Strait', cn.strait ? `a crisis in ${cn.strait}` : 'no crisis yet'],
    ]);
    const al = Object.values(eu.allies || {});
    const south = eu.south || {};
    const we = power(CW.nm('powers', 'eu'), 'The allies', [
      ['Western Europe’s union', eu.form ? U('integ_form', eu.form) + (eu.labels && eu.labels.length ? ': ' + eu.labels.map((l) => U('eu_labels', l)).join(', then ') : '') : 'not yet formed'],
      ...al.map((a) => [a.name, `${U('regime', a.regime)}${a.since && a.since > 1948 ? ' since ' + a.since : ''}` + (a.front ? `; a Popular Front came to power in ${a.front}` : '') + (a.lost ? `; the alliance counted the country lost in ${a.lost}` : '')]),   // v1.65 (R11, R12)
      ['The South', list([south.spain_succ ? `Spain’s succession, ${south.spain_succ}` : null, south.greece_coup ? `Greece’s colonels take power, ${south.greece_coup}` : null,
        south.greece_fall ? `the colonels fall, ${south.greece_fall}` : null]) || null],
      ['Standoffs', eu.standoffs ? `${eu.standoffs} superpower standoff${eu.standoffs > 1 ? 's' : ''} over Germany and Berlin so far` : null],
    ]);
    const gb = power(CW.nm('powers', 'uk'), 'London', [
      ['Government', uk.gov ? `${uk.gov}${uk.since ? ', since ' + uk.since : ''}` : null],
      ['Britain and the common market', uk.ec ? U('uk_ec', uk.ec) : null],   // v1.65 (R9, R10)
      ['The pound (sterling)', list([uk.loan === 'convertibility' ? "a run on the pound in 1947, under the US loan's terms" : null, ...(uk.dev || []).map((d) => `cut in value in ${d}`)]) || 'fixed at its old value against the dollar'],
    ]);
    const de = power(CW.nm('powers', 'ger'), ger.neutral ? 'Neutral' : 'Divided', [
      ['The country', ger.neutral ? 'unified and neutral, outside both alliances' : 'divided: the Federal Republic in the Western camp'],
      ['Property', ger.gprop ? U('gprop', ger.gprop) : null],
      ['The German question', ger.reopen ? `reopened in ${ger.reopen}` : null],
    ]);
    const isr = il.active === false && !il.wars ? null : power(CW.nm('powers', 'il'), il.peace ? 'At peace' : (il.wars ? `${il.wars} war${il.wars > 1 ? 's' : ''}` : 'Watching'), [
      ['Washington’s recognition', il.recog ? CW.sentence(U('il_recog', il.recog)).replace(/\.$/, '') : null],   // v1.65 (R13): what Washington did
      ['Wars with its neighbors', il.wars ? `${il.wars}, the last in ${il.last}` : 'none yet'],
      ['Territory', il.occ ? U('il_occ', il.occ) : null],
      ['Peace', il.peace ? `a peace signed in ${il.peace}` : null],
      ['The Palestinians', il.pal ? `${U('pal', il.pal)} (${il.pal_y})` : null],   // v1.61 (w.11): the peace outcome's Palestinian term
      ['The oil weapon', il.embargo ? `an embargo in ${il.embargo}` : null],
      ['Its neighbors’ politics', il.front ? U('il_front', il.front) : null],
    ]);
    return h('section', { class: 's-sec', 'aria-label': 'The other powers' },
      h('h2', { class: 'cw-h2' }, 'The other powers'),
      h('p', { class: 'cw-note', style: 'margin:2px 0 8px' }, 'One dossier per tracked power. Smaller states appear inside their region, and in a theater card when something happens there.'),
      h('div', { class: 's-powers' }, su, bj, we, gb, de, isr));
  }

  function theaters(R, y, v, rd) {
    const T = v.words.theaters || {};
    const rungs = (rd.world || {}).rungs || {};
    const stance = (v.words.stances || {}).war;
    const sw = stance ? (((CW.names().stances || {}).war || {})[stance] || stance) : null;
    const RG = RUNGS();
    const HEAT = () => (CW.names().ui || {}).heat || [];
    const hot = [], hotA = [], quiet = [];
    for (const [k, t] of Object.entries(T)) {
      const used = rungs[k];
      if (!t.active && t.status === 'open' && (used === null || used === undefined)) { quiet.push(k); continue; }
      const hold = ['open', 'war', 'client'].includes(t.status);
      (t.active ? hotA : hot).push(h('article', { class: 'cw-box s-theater' + (t.active ? ' hot' : ''), 'aria-label': 'Theater: ' + CW.nm('theaters', k) },
        h('div', { class: 'cw-between' }, h('h3', { class: 's-h3', style: 'margin:0' }, CW.sentence(CW.nm('theaters', k)).replace(/\.$/, '')),
          h('span', { class: 'cw-chip' + (t.active ? ' solid' : '') }, t.active ? 'Hot' : 'Quiet')),
        h('p', { class: 'cw-note', style: 'margin:2px 0 6px' }, CW.sentence(U('theater_status', t.status))),
        t.heat ? h('div', { style: 'margin:0 0 6px' }, h('span', { class: 'cw-label' }, 'Heat'),   // v1.61 (P-4b item 4): the canvas's heat bar
          CW.band(1 + HEAT().indexOf(t.heat), 5, true), h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, CW.sentence(t.heat))) : null,
        hold ? h('div', { class: 'cw-between' }, h('span', { class: 'cw-label' }, 'The client’s hold'), h('span', { class: 'cw-chip' + (t.hold === 'high' ? ' solid' : ' dashed') }, t.hold === 'high' ? 'High' : 'Low')) : null,
        h('div', { style: 'margin-top:6px' }, h('span', { class: 'cw-label' }, 'Your furthest step here'),
          h('div', { class: 's-rungs', role: 'img', 'aria-label': used === null || used === undefined ? 'none taken' : RG[used] || String(used) },
            RG.slice(1, 7).map((g, i) => h('i', { class: used && i + 1 <= used ? 'on' : '', title: g }))),
          h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, used === null || used === undefined ? 'No step taken yet.' : used === 0 ? 'Stayed out.' : CW.sentence(RG[used] || ''))),
        sw && hold ? h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, `Standing order: ${sw}.`) : null));
    }
    return h('section', { class: 's-sec', 'aria-label': 'The theaters' },
      h('h2', { class: 'cw-h2' }, `${hotA.length + hot.length} theater${hotA.length + hot.length === 1 ? '' : 's'} on the board, ${hotA.length} hot`),
      h('p', { class: 'cw-note', style: 'margin:2px 0 8px' }, 'A schematic board, not a map: borders change too much over 1948–92. A trouble spot (a theater) is hot while it is in crisis; its heat is your staff’s reading of how likely a crisis is this year; the client’s hold is the embassy’s judgment, High or Low.'),
      h('div', { class: 's-theaters' }, hotA, hot,
        quiet.length ? h('div', { class: 'cw-box s-theater ghost' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Not open'),
          h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `${quiet.map((k) => CW.nm('theaters', k)).join(', ')}: nothing to decide yet. A theater opens when a colonial power’s hold fails there, or a revolution or an invasion comes.`)) : null));
  }

  S.screens.world = (R, y) => {
    const yr = R.years[String(y)], v = S.view(R, yr.vi), pv = S.view(R, (R.years[String(y - 1)] || {}).vi), rd = yr.rd || {};
    if (!v) return h('article', { class: 'cw cw-doc', 'data-screen': 'world' }, S.mast(R, y, 'World'), h('p', { class: 'cw-p' }, 'No reading this year.'));
    const g = (scale, label) => { const w = v.words[scale], p = pv && pv.words[scale]; return CW.gauge({ label, step: CW.wordStep(scale, w), word: w, note: !pv ? 'first reading' : p !== w ? 'was ' + p : 'no change' }); };
    return h('article', { class: 'cw cw-doc', 'data-screen': 'world', 'aria-label': `The world, ${y}` },
      S.mast(R, y, 'World'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `World · theaters and powers · the end of ${y}`), h('span', { class: 'cw-chip' }, 'Between elections')),
      h('div', { class: 'cw-gauges' }, g('tension', 'Tension'), g('detente', 'Détente')),
      h('p', { class: 'cw-p', style: 'margin:10px 0 0' }, rd.war ? `An American war: the ${rd.war.name}, since ${rd.war.start}.` : 'No American war is being fought.'),
      theaters(R, y, v, rd),
      powers(R, y, v, rd));
  };
})();
