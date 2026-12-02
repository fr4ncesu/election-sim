/* Kit piece (v1.65, the plain-language words build; Plain_Language_Decisions 1-2, Plain_Language_Audit Part D): plain
   words on screen, without clutter.
   - CW.gloss(root): after a screen draws, (1) an (i) button on each gauge, tracker and dossier row whose label the
     glossary names (its `info` list: exact text, a ^pattern, or a .selector), first use per screen; (2) a dotted
     underline (a native button) on the first use per screen of each linked term in prose (its `rx` patterns); (3) when
     the Guide is on, the "for you" lines inline: under each gauge row (a fold, open on wide screens, shut on a phone;
     v1.66: shut on decision cards everywhere, one line until tapped) and inside each dossier and theater card.
   - Either button opens one slip (role="dialog", non-modal): the term, its gloss (40 words at most), "For you" (25 at
     most) and "More in the glossary". Tap, click, Enter or Space open it; Escape, the close button or a click outside
     close it, focus going back to the button. No information is only on hover. At 560 px and under it is a sheet from
     the bottom edge.
   - CW.glossaryPage(key): the glossary (A to Z, every entry's gloss, more and for-you), opened at an entry.
   The glossary is data (data.NAMES["glossary"] via names.json); display strings carry no markup. Inside a decision card
   an entry marked cards: false is never linked (the vocabulary rule: no wing, faction or bloc in a slip there).
   The Guide's state is one viewer's convenience (local storage, wrapped; absent means on, for a first run). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h;
  const NARROW = '(max-width: 560px)';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage refused: the default stands */ } },
  };
  /* text set raw: the glossary's own words (its Peking entry says the name is now written Beijing) skip CW.spell */
  const raw = (s) => document.createTextNode(String(s || ''));

  let G = null, BY = {}, LINKS = [], INFO = new Map(), INFO_RX = [], INFO_SEL = [];
  function load() {
    const g = (CW.names().glossary) || [];
    if (G === g) return;
    G = g; BY = Object.fromEntries(G.map((e) => [e.k, e]));
    LINKS = G.filter((e) => e.link).map((e) => [e, e.rx.map((p) => new RegExp(p))]);
    INFO = new Map(); INFO_RX = []; INFO_SEL = [];
    for (const e of G) for (const l of e.info || []) {
      if (l.startsWith('^')) INFO_RX.push([new RegExp(l), e.k]);
      else if (l.startsWith('.')) INFO_SEL.push([l, e.k]);
      else INFO.set(l, e.k);
    }
  }
  CW.glossary = () => { load(); return G; };
  CW.glossEntry = (k) => { load(); return BY[k]; };
  CW.guideOn = () => store.get('cw-guide') !== 'off';
  CW.setGuide = (on) => store.set('cw-guide', on ? 'on' : 'off');
  if (store.get('cw-guide') === null) store.set('cw-guide', 'on');   // on for a first run; the switch is remembered after

  /* ---------------------------------------------------------------- the slip */
  let slip = null, opener = null;
  function ensureSlip() {
    if (slip) return slip;
    slip = h('div', { id: 'cw-slip', class: 'cw cw-slip', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'cw-slip-h', tabindex: '-1', hidden: true });
    document.body.appendChild(slip);
    return slip;
  }
  /* one listener for every trigger on the page (the buttons are drawn and redrawn with the screens) */
  document.addEventListener('click', (ev) => {
      const b = ev.target.closest('.cw-term, .cw-i');
      if (b) { ev.preventDefault(); if (opener === b && slip && !slip.hidden) close(true); else open(b); return; }
      if (ev.target.closest('.cw-slip-x')) { close(true); return; }
      const m = ev.target.closest('.cw-slip-more');
      if (m) { const k = m.dataset.k; close(false); CW.glossaryPage(k); return; }
      if (slip && !slip.hidden && !ev.target.closest('#cw-slip')) close(false);
    }, true);
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && slip && !slip.hidden) { ev.preventDefault(); close(true); } });
  window.addEventListener('resize', () => { if (slip && !slip.hidden && opener) place(opener); });
  function fill(e) {
    slip.replaceChildren(
      h('div', { class: 'cw-slip-top' }, h('p', { id: 'cw-slip-h', class: 'cw-label' }, raw(e.term)),
        h('button', { type: 'button', class: 'cw-slip-x', 'aria-label': 'Close' }, '×')),
      h('p', { class: 'cw-slip-g' }, raw(e.gloss)),
      h('p', { class: 'cw-slip-y' }, h('span', { class: 'cw-label' }, 'For you '), raw(e.you)),
      h('button', { type: 'button', class: 'cw-slip-more', 'data-k': e.k }, 'More in the glossary'));
  }
  function place(btn) {
    const narrow = window.matchMedia(NARROW).matches;
    slip.classList.toggle('sheet', narrow);
    if (narrow) { slip.style.left = slip.style.top = slip.style.width = ''; return; }
    const r = btn.getBoundingClientRect(), w = Math.min(340, document.documentElement.clientWidth - 24);
    slip.style.width = w + 'px';
    slip.style.left = Math.max(12, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - w - 12)) + 'px';
    slip.style.top = (window.scrollY + r.bottom + 6) + 'px';
  }
  function open(btn) {
    load(); ensureSlip();
    const e = BY[btn.dataset.k];
    if (!e) return;
    if (opener && opener !== btn) opener.setAttribute('aria-expanded', 'false');
    opener = btn;
    fill(e);
    btn.setAttribute('aria-expanded', 'true');
    slip.hidden = false;
    place(btn);
    slip.focus();
  }
  function close(back) {
    if (!slip || slip.hidden) return;
    slip.hidden = true;
    if (opener) { opener.setAttribute('aria-expanded', 'false'); if (back) opener.focus(); }
    opener = null;
  }
  CW.closeSlip = () => close(false);
  /* slipFigure(key): the slip as a still figure (the gallery's specimen): the same parts, not a dialog */
  CW.slipFigure = (k) => { load(); const e = BY[k]; if (!e) return null;
    return h('div', { class: 'cw-slip cw-slip-still' }, h('div', { class: 'cw-slip-top' }, h('p', { class: 'cw-label' }, raw(e.term))),
      h('p', { class: 'cw-slip-g' }, raw(e.gloss)), h('p', { class: 'cw-slip-y' }, h('span', { class: 'cw-label' }, 'For you '), raw(e.you)),
      h('button', { type: 'button', class: 'cw-slip-more', 'data-k': e.k }, 'More in the glossary')); };

  /* ---------------------------------------------------------------- the buttons */
  const trig = (k, cls, extra, kids) => h('button', Object.assign({ type: 'button', class: cls, 'data-k': k, 'aria-haspopup': 'dialog',
    'aria-expanded': 'false', 'aria-controls': 'cw-slip' }, extra), kids);
  /* info(label, key): an (i) after a label: an 18 px ring with a 44 px hit area */
  CW.info = (label, k) => trig(k, 'cw-i', { 'aria-label': `What “${label}” means` }, h('span', { 'aria-hidden': 'true' }, 'i'));

  const LABELS = '.cw-gauge > .cw-label, dt, p.cw-label, span.cw-label, legend.cw-label, h2.cw-h2, h3, figcaption';
  const SKIP = 'button, select, input, textarea, label, option, a, summary, .cw-gauge, .cw-mast, .cw-tile, svg, [role=img], .cw-slip, .cw-guide, '
    + '.cw-stamp, .cw-chip, .cw-tag, dt, .cw-label, .cw-sr, [aria-hidden=true], .cw-matrix, .s-tray, h1, h2, h3, figcaption';

  function infos(root, used) {
    for (const el of root.querySelectorAll(LABELS)) {
      if (el.querySelector('.cw-i') || el.closest('.cw-slip, .cw-guide, .s-tray') || (el.parentElement && el.parentElement.querySelector(':scope > .cw-i'))) continue;
      const t = el.textContent.trim();
      let k = INFO.get(t);
      if (!k) { const m = INFO_RX.find(([rx]) => rx.test(t)); if (m) k = m[1]; }
      if (!k || !BY[k] || used.has(k)) continue;
      if (BY[k].cards === false && el.closest('.cw-card')) continue;
      used.add(k);
      if (el.matches('.cw-gauge > .cw-label')) {   // a gauge is one fixed line a row: the (i) sits in its corner
        if (!el.parentElement.querySelector(':scope > .cw-i')) { const b = CW.info(t, k); b.classList.add('corner'); el.parentElement.appendChild(b); }
      } else el.appendChild(CW.info(t, k));
    }
    for (const [sel, k] of INFO_SEL) {
      const el = root.querySelector(sel);
      if (!el || used.has(k) || el.querySelector('.cw-i')) continue;
      used.add(k);
      el.appendChild(CW.info(BY[k].term, k));
    }
  }

  function links(root, used) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && !n.parentElement.closest(SKIP) && /[A-Za-z]{3}/.test(n.textContent)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const ns = []; let n;
    while ((n = tw.nextNode())) ns.push(n);
    for (const t of ns) {
      const onCard = !!t.parentElement.closest('.cw-card');
      let node = t;
      for (;;) {   // more than one term can sit in one text node: each first use is wrapped, left to right
        let best = null;
        for (const [e, ps] of LINKS) {
          if (used.has(e.k) || (onCard && e.cards === false)) continue;
          for (const p of ps) {
            const m = p.exec(node.textContent);
            if (m && m[0].length > 2 && (!best || m.index < best.i)) best = { e, i: m.index, s: m[0] };
          }
        }
        if (!best) break;
        used.add(best.e.k);
        const txt = node.textContent, after = raw(txt.slice(best.i + best.s.length));
        node.replaceWith(raw(txt.slice(0, best.i)), trig(best.e.k, 'cw-term', {}, raw(best.s)), after);
        node = after;
      }
    }
  }

  function guide(root) {
    if (!CW.guideOn()) return;
    const narrow = window.matchMedia(NARROW).matches;
    for (const row of root.querySelectorAll('.cw-gauges')) {
      if (row.nextElementSibling && row.nextElementSibling.classList.contains('cw-guide')) continue;
      const ks = [...row.querySelectorAll('.cw-i')].map((b) => b.dataset.k).filter((k) => BY[k]);
      if (!ks.length) continue;
      const d = h('details', { class: 'cw-guide' }, h('summary', {}, 'Guide: what these gauges mean for you'),
        h('dl', {}, ks.map((k) => [h('dt', {}, raw(BY[k].term)), h('dd', {}, raw(BY[k].you))])));
      d.open = !narrow && !row.closest('.cw-card');   // a phone keeps it folded: one line until tapped; v1.66 (PLBuild_Decisions 1):
      // on a decision card it is shut by default too (one line, open on tap); the desk, the coalition page and the world page keep it open
      row.after(d);
    }
    for (const box of root.querySelectorAll('.s-power, .s-theater, .s-howto')) {
      if (box.querySelector('.cw-guide')) continue;
      const ks = [...new Set([...box.querySelectorAll('.cw-i')].map((b) => b.dataset.k))].filter((k) => BY[k]);
      if (ks.length) box.appendChild(h('div', { class: 'cw-guide', role: 'note', 'aria-label': 'Guide' },
        ks.map((k) => h('p', {}, h('b', {}, raw(BY[k].term + ': ')), raw(BY[k].you)))));
    }
  }

  /* gloss(root): the (i), the underlines and the Guide on a freshly drawn screen (first use per screen) */
  CW.gloss = function gloss(root) {
    load();
    if (!root || !G.length) return root;
    const used = new Set([...root.querySelectorAll('.cw-term, .cw-i')].map((b) => b.dataset.k));   // a redraw keeps what is there
    infos(root, used);
    links(root, used);
    guide(root);
    return root;
  };

  /* ---------------------------------------------------------------- the glossary page */
  let page = null;
  CW.glossaryPage = function glossaryPage(k) {
    load();
    if (!page) {
      const list = G.slice().sort((a, b) => a.term.replace(/^(The|A|An) /, '').localeCompare(b.term.replace(/^(The|A|An) /, '')));
      page = h('dialog', { id: 'cw-glossary', class: 'cw cw-glossary', 'aria-labelledby': 'cw-gl-h' },
        h('div', { class: 'cw-between' }, h('h2', { id: 'cw-gl-h', class: 'cw-h2', style: 'margin:0' }, 'Glossary'),
          h('button', { type: 'button', class: 'cw-btn', onclick: () => page.close() }, 'Close')),
        h('p', { class: 'cw-note' }, 'Every underlined word and every (i) opens its line here: what it is, and what it means for you.'),
        h('dl', {}, list.map((e) => [h('dt', { id: 'cw-g-' + e.k, tabindex: '-1' }, raw(e.term)),
          h('dd', {}, h('p', {}, raw(e.gloss + (e.more ? ' ' + e.more : ''))), h('p', {}, h('span', { class: 'cw-label' }, 'For you '), raw(e.you)))])));
      document.body.appendChild(page);
    }
    if (!page.open) { try { page.showModal(); } catch (e) { page.setAttribute('open', ''); } }
    const t = k && document.getElementById('cw-g-' + k);
    if (t) { t.scrollIntoView({ block: 'start' }); t.focus(); }
    return page;
  };
})();
