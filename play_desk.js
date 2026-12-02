/* v1.73 (PrimPlay_Decisions 18; claude/v173_Build_Brief.md Step 1): the play layout. At Wide (the default on a computer)
   the page fills the window: the left rail "On the desk" (the question now, this year's papers, those answered, and
   what is on the docket), the paper in the centre, the right rail "At a glance" (approval, the economy, Congress's
   working majority as a word, tension, the order, capital's mood, the country's top three issues, the sides near their
   next step), each opening its tab. Below about 1,100 px the rails fold into two drawers in the play bar; at 700 and
   480 px the single column stays (the rails under the paper). The President's name in the masthead opens a plain card
   (the full dossier is v1.74's). Page only. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  document.body.classList.add('play');   // loaded by the game page only (ui/play/index.html)
  const P = () => window.CWPlay || {};

  /* ---------------------------------------------------------------- Congress: the President's working majority */
  const partyOf = (f) => (/R$/.test(f) ? 'R' : /D$/.test(f) ? 'D' : 'T');
  S.chambers = (R, y) => S.chambersAt(R, ((R.years[String(y)] || {}).cong || {}).elected);
  S.chambersAt = (R, e) => {
    const hs = (R.house || {})[String(e)], ss = (R.senate || {})[String(e)];
    if (!hs || !ss) return null;
    const hc = { D: 0, R: 0, T: 0 }, sc = { D: 0, R: 0, T: 0 }, hf = {}, sf = {};
    for (const f of Object.values(hs)) for (const [k, n] of Object.entries(f)) { hc[partyOf(k)] += n; hf[k] = (hf[k] || 0) + n; }
    for (const seats of Object.values(ss)) for (const x of seats) { sc[partyOf(x[0])] += 1; sf[x[0]] = (sf[x[0]] || 0) + 1; }
    return { e, house: hc, senate: sc, hf, sf };
  };
  S.majorityWord = (R, y, party) => S.majorityWordAt(R, ((R.years[String(y)] || {}).cong || {}).elected, party);
  S.majorityWordAt = (R, e, party) => {
    const c = S.chambersAt(R, e);
    if (!c || !party) return null;
    const sh = (x) => x[party] / Math.max(1, x.D + x.R + x.T);
    const hh = sh(c.house), ss = sh(c.senate);
    if (hh > .5 && ss > .5) return hh >= .55 && ss >= .55 ? 'a working majority' : 'a narrow majority';
    if (hh > .5 || ss > .5) return 'divided government';
    return 'lost: the other party holds Congress';
  };

  /* ---------------------------------------------------------------- the President's card (the plain card) */
  CW.onPresident = (p) => {
    const R = S.data.runs.live || S.data.runs[Object.keys(S.data.runs)[0]];
    const terms = ((R && R.terms) || []).filter((t) => t[1] === p.name);
    const first = terms.length ? terms[0][5] : null;
    const old = document.getElementById('p-prescard');
    if (old) old.remove();
    const box = h('div', { class: 'cw cw-doc p-box p-prescard', id: 'p-prescard', role: 'dialog', 'aria-label': `President ${p.name}` },
      h('div', { class: 's-dos' }, h('span', { class: 'cw-btnm ' + (p.party || ''), 'aria-hidden': 'true' }, CW.initials(p.name || '')),
        h('div', {}, h('p', { class: 'cw-label', style: 'margin:0' }, 'The President'), h('h2', { class: 'cw-h2', style: 'margin:2px 0 0' }, p.name),
          h('dl', {}, h('dt', {}, 'Party'), h('dd', {}, CW.party(p.party) + (p.wing ? `, ${CW.nm('wings', p.wing)}` : '')),
            p.home ? [h('dt', {}, 'Home state'), h('dd', {}, p.home)] : null,
            p.term ? [h('dt', {}, 'Term'), h('dd', {}, `${CW.ordinal(p.term)} term`)] : null,
            first ? [h('dt', {}, 'In office'), h('dd', {}, `since ${first}`)] : null))),
      h('p', { class: 'cw-note' }, 'His full dossier (background, positions, record) comes in a later version.'),
      h('p', {}, h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => box.remove() }, 'Close')));
    document.body.appendChild(box);
    box.querySelector('button').focus();
  };

  /* ---------------------------------------------------------------- the right rail: at a glance */
  const row = (label, word, go, attrs) => h('li', {}, h('button', Object.assign({ type: 'button', onclick: go }, attrs || {}),
    h('span', { class: 'k' }, label), h('span', { class: 'w' }, word)));
  S.glance = (R, y) => {
    const yr = R.years[String(y)] || {}, v = S.view(R, yr.vi);
    const c = S.ctx(R, y), party = (c.president || {}).party;
    const x = yr.x73 || {};
    const go = (s) => () => S.go({ y, s, i: null });
    const pct = (n) => (n === undefined || n === null ? '–' : `${(+n).toFixed(1)}%`);
    const near = Object.values(x.fr || {}).filter((f) => f.band && f.band !== 'steady' && f.band !== 'at its furthest step');
    const war = (yr.rd || {}).war;
    return h('aside', { class: 'cw cw-doc p-glance', 'aria-label': 'At a glance' },
      h('p', { class: 'cw-label', style: 'margin:0' }, `At a glance · ${y}${yr.asof ? ' so far' : ''}`),
      v ? h('ul', { class: 'p-glist' },
        row('Approval', `${v.estimate.approval.value} ±${v.estimate.approval.band}`, go('desk'), { 'data-glance': 'approval' }),
        row('The economy', `jobless ${pct(v.exact.unemployment)} · prices ${pct(v.exact.inflation)} · growth ${pct(v.exact.growth)}`, go('desk'), { 'data-glance': 'economy' }),
        row('Congress', S.majorityWord(R, y, party) || '–', go('congress'), { 'data-glance': 'congress' }),
        row('Tension', v.words.tension, go('world'), { 'data-glance': 'tension' }),
        row('The order', v.words.order, go('coalition'), { 'data-glance': 'order' }),
        row('Capital’s mood', v.words.capital, go('coalition'), { 'data-glance': 'capital' }),
        war ? row('War', `American forces fighting in ${CW.nm('theaters', war.key) || war.name}`, go('world'), { 'data-glance': 'war' }) : null)
        : h('p', { class: 'cw-note' }, 'No reading yet this year.'),
      (x.top || []).length ? h('div', { 'data-glance': 'issues' }, h('p', { class: 'cw-label', style: 'margin:10px 0 2px' }, 'The country’s mind'),
        h('p', { class: 'cw-p', style: 'margin:0' }, (x.top || []).map((t, i) => `${i + 1}. ${t}`).join('  '))) : null,
      near.length ? h('div', { 'data-glance': 'near' }, h('p', { class: 'cw-label', style: 'margin:10px 0 2px' }, 'Near their next step'),
        h('ul', { class: 'p-glist' }, near.map((f) => row(f.side, `${f.band}: next, it ${f.next_does || 'acts'}`, go('coalition'))))) : null);
  };

  /* ---------------------------------------------------------------- the left rail: on the desk */
  function docketBox(y) {
    const pp = (P().papers || {})[y];
    const items = (pp && pp.docket) || [];
    return h('div', { class: 'p-docket', 'data-docket': '' }, h('p', { class: 'cw-label', style: 'margin:10px 0 2px' }, 'On the docket'),
      items.length ? h('ul', { class: 'cw-p', style: 'margin:0;padding-left:1.1em;font-size:14px' }, items.map((t) => h('li', {}, t)))
        : h('p', { class: 'cw-note', style: 'margin:0' }, 'Nothing scheduled that the desk knows of.'));
  }

  S.decorate = (desk, R, st) => {
    if (!desk || R.id !== 'live') return;
    const tray = desk.querySelector('.s-tray');
    if (tray) {
      const items = tray.querySelectorAll('li button');
      let nowItem = null;
      for (const b of items) {
        const it = b.querySelector('.a');
        if (!it) b.closest('li').classList.add('open');
      }
      if (S.live) {
        const r = R.requests[S.live.i];
        for (const b of items) if (b.getAttribute('aria-current') === 'true' || (r && b.textContent.includes(CW.clean(r.title) || r.title))) { nowItem = b; }
        if (nowItem) { nowItem.closest('li').classList.add('now'); nowItem.dataset.now = ''; }
      }
      const head = tray.querySelector('.cw-between .cw-label');
      if (head) head.textContent = `On the desk · ${st.y}`;
      if (S.live) tray.insertBefore(h('p', { class: 'p-nowline' }, h('button', { type: 'button', class: 'cw-btn', onclick: () => P().showCurrent && P().showCurrent() }, 'The question now')), tray.children[1] || null);
      tray.appendChild(docketBox(st.y));
    }
    desk.appendChild(S.glance(R, st.y));
  };

  /* the drawers: below 1,100 px at Wide the rails fold into two buttons in the play bar */
  const bar = document.querySelector('.p-bar');
  if (bar) {
    const grp = h('div', { class: 'grp p-drawers' },
      h('button', { type: 'button', id: 'p-drawer-desk', 'aria-pressed': 'false', onclick: (e) => toggle('desk', e.currentTarget) }, 'On the desk'),
      h('button', { type: 'button', id: 'p-drawer-glance', 'aria-pressed': 'false', onclick: (e) => toggle('glance', e.currentTarget) }, 'At a glance'));
    bar.insertBefore(grp, bar.children[1] || null);
  }
  function toggle(k, b) {
    const on = !document.body.classList.contains('drawer-' + k);
    document.body.classList.remove('drawer-desk', 'drawer-glance');
    for (const x of document.querySelectorAll('.p-drawers button')) x.setAttribute('aria-pressed', 'false');
    if (on) { document.body.classList.add('drawer-' + k); b.setAttribute('aria-pressed', 'true'); }
  }
  document.addEventListener('click', (e) => {   // a choice in a drawer closes it
    if (e.target.closest('.s-tray li button, .p-glance li button')) { document.body.classList.remove('drawer-desk', 'drawer-glance'); for (const x of document.querySelectorAll('.p-drawers button')) x.setAttribute('aria-pressed', 'false'); }
  });
})();
