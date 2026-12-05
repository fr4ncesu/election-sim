/* v1.84 (page fix B; claude/v184_Build_Brief.md). Display only: every line reads what the bridge sends (ui/bridge/fix84.py:
   the crisis's cause, the Classified folder, the earlier wars, the kinds of government, the gauges' drivers, the tally's
   terms, the nameplates' condition); nothing here reaches the engine.
     1 R27  the crisis page: what set the order's crisis off, ranked, and the answer on the record (v1.83's line kept)
     2 R28  the Classified tab: a stamped folder at the end of the stand's tabs, shown only when the year has something in it
     3 R31  the run's earlier wars in the crisis card's "His record and the record" fold
     4 R35  the kind of government on the World tab's theater cards (the papers' status lines come from the bridge)
     5 R37  every story and set piece marked "Your decision" or "News"; the stand filters by the mark
     6 gap 3 every gauge's arrow taps to its two largest drivers; "Why X won" in the count's own terms
     8 R40  each paper's nameplate in its own face (subset files in fonts/, the title's letters only) */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones;
  const V6 = CW.v176 || {};
  const DATA = () => window.CW_SCREENS || {};
  const live = () => ((DATA().runs || {}).live) || null;
  const sent = (t) => CW.sentence(CW.clean(t) || String(t || ''));
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  /* ---------------------------------------------------------------------------------------------- the styles */
  const FACES = { daily: ['UnifrakturMaguntia', 'normal', 400], capital: ['Bodoni Moda', 'normal', 700], world: ['Cormorant Garamond', 'italic', 600],
    business: ['Old Standard TT', 'normal', 700], labor: ['Alfa Slab One', 'normal', 400], black: ['Abril Fatface', 'normal', 400],
    south: ['IM Fell English SC', 'normal', 400], campus: ['Libre Franklin', 'normal', 700], campus_mob: ['Righteous', 'normal', 400], right: ['Cinzel', 'normal', 700] };
  const css = [];
  for (const [k, [fam, sty, wt]] of Object.entries(FACES)) {
    css.push(`@font-face{font-family:'NP84 ${k}';src:url('fonts/np-${k}.woff2') format('woff2');font-style:${sty};font-weight:${wt};font-display:swap}`);
    const sel = k === 'campus_mob' ? '.np84-mob [data-paper=campus] .p-mh-name, .np84-mob .p-tab[data-tab=campus] .n' : `[data-paper=${k}] .p-mh-name, .p-tab[data-tab=${k}] .n`;
    css.push(`${sel}{font-family:'NP84 ${k}', var(--cw-serif, serif);font-style:${sty};font-weight:${wt}${k === 'business' || k === 'right' ? ';text-transform:uppercase;letter-spacing:.04em' : ''}}`);
  }
  css.push('[data-paper] .p-mh-name{font-size:1.9em;line-height:1.1;margin:0}');
  css.push('.p-folder{border:2px solid #8a6d3b;background:#f6efdc;padding:10px 12px;margin-top:8px}');
  css.push('.p-folder .p-stamp84{display:inline-block;border:2px solid #9b1c1c;color:#9b1c1c;padding:0 6px;font-weight:700;letter-spacing:.08em;transform:rotate(-2deg)}');
  css.push('.p-tab.p-classified{border-style:dashed}');
  css.push('.p-mark84{display:inline-block;font-size:11px;letter-spacing:.04em;padding:0 5px;margin-right:6px;border:1px solid currentColor;border-radius:2px;vertical-align:1px}');
  css.push('.p-mark84.yours{background:#1f3a5f;color:#fff;border-color:#1f3a5f}.p-mark84.news{color:#555}');
  css.push('[data-filter84=yours] [data-mark84=news],[data-filter84=news] [data-mark84=yours]{display:none}');
  css.push('.p-filter84 button{margin-right:4px}.p-filter84 button[aria-pressed=true]{font-weight:700;text-decoration:underline}');
  css.push('[data-because84]{cursor:pointer;text-decoration:underline dotted}');
  css.push('.p-because84{font-size:13px;border-left:3px solid #1f3a5f;padding:4px 8px;margin:4px 0;background:#f3f5f8}');
  const st = document.createElement('style');
  st.textContent = css.join('\n');
  document.head.appendChild(st);

  const badge = (yours) => h('span', { class: 'p-mark84 ' + (yours ? 'yours' : 'news'), 'aria-label': yours ? 'Your decision' : 'News' }, yours ? 'Your decision' : 'News');

  /* ---------------------------------------------------------------------------------------------- 1 R27: the crisis page */
  const sp0 = M.PAPERS.setpiece;
  M.PAPERS.setpiece = (R, m) => {
    const doc = sp0(R, m), e = m.event || {};
    if (!doc) return doc;
    const dec = !!e.lead || /president_chooses$/.test(e.kind || '') || /the President chooses/.test(e.text || '');
    doc.setAttribute('data-mark84', dec ? 'yours' : 'news');   // 5 R37
    const head = doc.querySelector('h1, .cw-h1, h2');
    if (head) head.before(badge(dec));
    const c = m.cause84;
    if (e.kind === 'order_crisis' && c && (c.causes || []).length) {
      const box = h('div', { class: 'cw-box', 'data-cause84': c.causes[0].key },
        h('p', { class: 'cw-label', style: 'margin:0' }, 'What set it off'),
        h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em' }, c.causes.map((x) => h('li', {}, sent(x.words).replace(/\.$/, ''), x.share ? ` (${x.share})` : '', '.'))),
        c.answer ? h('p', { class: 'cw-p', style: 'margin:6px 0 0', 'data-cause-answer': '' }, c.answer) : null,
        h('p', { class: 'cw-note', style: 'margin:6px 0 0' }, 'Ranked by size, as the economists measured the fall in profits that year.'));
      /* the set piece's own "How it came to this" said only that profits fell: the engine's ranked causes take its place */
      const fight = doc.querySelector('[data-part=fight]');
      if (fight) {
        for (const li of Array.from(fight.querySelectorAll('li, p'))) if (/^Profits had fallen and prices were rising/.test(li.textContent.trim())) li.remove();
        fight.prepend(box);
      } else { const next = doc.querySelector('[data-crisis-next], [data-next-attempt]'); if (next) next.before(box); else doc.appendChild(box); }
    }
    return doc;
  };

  /* ---------------------------------------------------------------------------------------------- 2 R28: the Classified tab */
  const CAT = { abroad: 'Covert operation abroad', inherited: 'Inherited operation', home: 'The FBI at home', germany: 'Political action in neutral Germany',
    coverup: 'The cover-up', trade: 'The secret trade', rising: 'The rising in the bloc', elections: 'Covert election funding' };
  function folder(cl) {
    const f = h('section', { class: 'p-folder', 'data-folder': '', role: 'tabpanel', 'aria-label': 'Classified', hidden: true },
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Eyes only · for the President${cl.president ? ` · President ${cl.president}` : ''}`),
        h('span', { class: 'p-stamp84' }, 'CLASSIFIED')),
      h('p', { class: 'cw-note', style: 'margin:4px 0' }, 'None of this is public. It reaches the papers only if it leaks or Congress digs it out.'));
    if ((cl.items || []).length) f.appendChild(h('div', { 'data-part': 'items' }, h('h3', { class: 'p-head' }, `From the Director: ${cl.year}`),
      cl.items.map((x) => h('p', { class: 'cw-data', 'data-secret': x.cat, style: 'margin:3px 0' }, h('b', {}, (CAT[x.cat] || 'Secret') + ': '), sent(x.line)))));
    if ((cl.stamped || []).length) f.appendChild(h('div', { 'data-part': 'exposed' }, h('h3', { class: 'p-head' }, 'Out in the open'),
      cl.stamped.map((x) => h('p', { class: 'cw-data', 'data-exposed': x.exposed, style: 'margin:3px 0' }, h('span', { class: 'p-stamp84', style: 'font-size:11px;margin-right:6px' }, `EXPOSED ${x.exposed}`),
        `${sent(x.line).replace(/\.$/, '')} (${x.year})${x.paper ? `; broken by ${x.paper}` : ''}.`))));
    f.appendChild(h('div', { 'data-part': 'ledger' }, h('h3', { class: 'p-head' }, 'Still secret'),
      (cl.ledger || []).length ? h('ul', { class: 'cw-p', style: 'margin:2px 0;padding-left:1.1em;font-size:14px' }, cl.ledger.map((x) => h('li', { 'data-still': x.cat },
        `${x.year}: ${sent(x.line).replace(/\.$/, '')}${x.whose ? ` (inherited from President ${x.whose})` : ''}.`)))
        : h('p', { class: 'cw-note' }, 'Nothing else on the books.')));
    return f;
  }
  const pap0 = M.PAPERS.paper;
  M.PAPERS.paper = (R, m) => {
    const doc = pap0(R, m);
    if (!doc || !m.stand) return doc;
    const x = m.x76 || {};
    if ((x.np84 || {}).campus === 'mob') doc.classList.add('np84-mob');   // 8 R40
    const tabs = doc.querySelector('.p-tabs'), holder = doc.querySelector('.p-panels');
    const cl = x.classified84;
    if (cl && tabs && holder) {
      const eyes = doc.querySelector('.p-eyes');
      if (eyes) eyes.remove();
      const f = folder(cl);
      holder.after(f);
      const btn = h('button', { type: 'button', role: 'tab', class: 'p-tab p-classified', 'data-tab': 'classified', 'aria-selected': 'false' },
        h('span', { class: 'n' }, 'Classified'), h('span', { class: 'c' }, 'Eyes only'));
      const showF = (on) => { f.hidden = !on; holder.hidden = on; btn.setAttribute('aria-selected', String(on)); btn.classList.toggle('on', on);
        if (on) for (const b of tabs.children) if (b !== btn) { b.setAttribute('aria-selected', 'false'); b.classList.remove('on'); } };
      btn.addEventListener('click', () => showF(true));
      for (const b of Array.from(tabs.children)) b.addEventListener('click', () => showF(false));
      tabs.appendChild(btn);
    }
    /* 5 R37: every story marked, and the stand's filter */
    if (holder) {
      const mark = (root) => root.querySelectorAll('[data-sid]:not([data-mark84])').forEach((el) => {
        const yours = el.hasAttribute('data-yours');
        el.setAttribute('data-mark84', yours ? 'yours' : 'news');
        const hd = el.querySelector('[data-head], .p-head');
        if (hd) hd.prepend(badge(yours)); else el.prepend(badge(yours));
      });
      mark(holder);
      new MutationObserver(() => mark(holder)).observe(holder, { childList: true, subtree: true });
      const da = doc._drawAll;   // the checks and the year's tabs draw every panel at once: mark them in the same turn
      if (da) doc._drawAll = V6.drawAll = () => { da(); mark(holder); };
      const bar = h('div', { class: 'p-filter84 cw-note', role: 'group', 'aria-label': 'Show stories' }, 'Show: ');
      for (const [k, lab] of [['all', 'All'], ['yours', 'Your decisions'], ['news', 'News']]) {
        bar.appendChild(h('button', { type: 'button', class: 'cw-btn', 'data-filter': k, 'aria-pressed': String(k === 'all'),
          onclick: () => { doc.setAttribute('data-filter84', k); bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === k))); } }, lab));
      }
      (tabs || holder).after(bar);
    }
    return doc;
  };

  /* ---------------------------------------------------------------------------------------------- 3 R31: the earlier wars */
  const hook0 = CW.cardHook;
  CW.cardHook = (card, sel, memo, side) => {
    if (hook0) hook0(card, sel, memo, side);
    const w = ((((card.pl || {}).extra || {}).x84) || {}).wars;
    if (!w || !w.length) return;
    let fold = side.querySelector('[data-head=record]') || memo.querySelector('[data-head=record]');
    if (!fold) {
      fold = h('details', { class: 's-fold p-head', 'data-head': 'record' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, 'His record and the record'));
      const heads = side.querySelector('[data-heads]');
      if (heads) heads.appendChild(fold); else side.prepend(fold);
    }
    if (fold.querySelector('[data-wars84]')) return;
    fold.appendChild(h('div', { class: 'cw-box', 'data-wars84': String(w.length) },
      h('p', { class: 'cw-label', style: 'margin:0' }, 'The wars before this one'),
      h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em;font-size:14px' }, w.map((x) => h('li', {}, x.line)))));
  };

  /* ---------------------------------------------------------------------------------------------- 4 R35: the World tab */
  if (S && S.screens && S.screens.world) {
    const world0 = S.screens.world;
    S.screens.world = (R, y, ...rest) => {
      const doc = world0(R, y, ...rest);
      const gov = ((((R.years || {})[String(y)] || {}).x73) || {}).gov84;
      if (!doc || !gov) return doc;
      for (const [k, g] of Object.entries(gov)) {
        const art = doc.querySelector(`.s-theater[aria-label="Theater: ${CW.nm('theaters', k)}"]`);
        if (!art) continue;
        const note = art.querySelector('.cw-note');
        if (note) { note.textContent = `Who holds it: ${g}.`; note.setAttribute('data-gov84', k); }
      }
      return doc;
    };
  }

  /* ---------------------------------------------------------------------------------------------- 6 gap 3: the "because" */
  const KEY = { approval: 'approval', infl: 'infl', unemp: 'unemp', growth: 'growth', tension: 'tension', detente: 'detente', capital: 'capital', order: 'order',
    Approval: 'approval', Unemployment: 'unemp', Inflation: 'infl', Growth: 'growth', Tension: 'tension', 'Détente': 'detente', 'Capital’s mood': 'capital', 'The order': 'order' };
  const NUM = { growth: 'points of growth', infl: 'points of inflation', unemp: 'points of unemployment', approval: 'points of approval' };
  function becauseText(y, k) {
    const R = live();
    const w = (((((R || {}).years || {})[String(y)] || {}).x73) || {}).why84;
    const d = w && w[k];
    if (!d || !(d.top || []).length) return null;
    if (k === 'order') return `What strains the order most this year: ${list(d.top.map((t) => t.words))}.`;
    const parts = d.top.map((t) => `${t.words} (${t.up ? 'pushed it up' : 'pulled it down'}${NUM[k] ? ` ${Math.abs(t.d).toFixed(1)} ${NUM[k]}` : ''})`);
    return `Why it moved in ${y}, its two largest drivers: ${parts.join('; ')}.`;
  }
  function tap(el, y, k) {
    if (!el || el.hasAttribute('data-because84') || !becauseText(y, k)) return;
    el.setAttribute('data-because84', k);
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.title = 'Why it moved: tap for its two largest drivers';
    const go = (ev) => {
      ev.stopPropagation();
      const host = el.closest('.cw-gauges, .p-strip, .p-glance, [data-glance], li, dd') || el.closest('p, div') || el.parentNode;
      const old = host.parentNode && host.parentNode.querySelector(`.p-because84[data-for="${k}-${y}"]`);
      if (old) { old.remove(); return; }
      const box = h('p', { class: 'p-because84', 'data-for': `${k}-${y}`, role: 'note' }, becauseText(y, k));
      host.after(box);
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(ev); } });
  }
  if (V6.arrowFor) {
    const af0 = V6.arrowFor;
    V6.arrowFor = (R, y, k) => { const el = af0(R, y, k); if (el && R && R.id === 'live' && KEY[k]) tap(el, y, KEY[k]); return el; };
  }
  if (CW.gaugesFrom) {
    const gf0 = CW.gaugesFrom;
    CW.gaugesFrom = (v, prev) => {
      const row = gf0(v, prev);
      const y = v && v.year;
      if (row && y && live()) for (const g of row.querySelectorAll('.cw-gauge')) { const lab = (g.querySelector('.cw-label') || {}).textContent; if (KEY[lab]) tap(g, y, KEY[lab]); }
      return row;
    };
  }

  /* "Why X won" in the count's own terms (fix84.why_won: the tally's additive split, points of the two-party vote) */
  if (S && S.screens && S.screens.night) {
    const night0 = S.screens.night;
    S.screens.night = (R, y, ...rest) => {
      const doc = night0(R, y, ...rest);
      const n = ((R || {}).nights || {})[String(y)];
      const w = n && n.why84;
      const ul = doc && doc.querySelector('[data-night-notes] [data-why]');
      if (!w || !ul || ul.querySelector('[data-why84]')) return doc;
      const pts = (x) => `${x.words} (${x.pts > 0 ? '+' : '−'}${Math.abs(x.pts).toFixed(1)})`;
      if (w.pro.length) ul.prepend(h('li', { 'data-why84': 'pro' }, h('b', {}, 'What carried it, by the count itself: '), `${list(w.pro.map(pts))}, in points of the two-party vote.`));
      if (w.con.length) ul.appendChild(h('li', { 'data-why84': 'con' }, `What worked against the winner: ${list(w.con.map(pts))}.`));
      ul.appendChild(h('li', { 'data-why84': 'ext' }, Math.abs(w.ext) < .05 ? 'The candidates’ distance from the middle cost neither side.'
        : `The candidates’ distance from the middle ${w.ext > 0 ? 'helped the winner' : 'cost the winner'} about ${Math.abs(w.ext).toFixed(1)} points: the loser stood ${w.ext > 0 ? 'further from' : 'nearer to'} the middle.`));
      return doc;
    };
  }
})();
