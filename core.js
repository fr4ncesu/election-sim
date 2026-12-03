/* Elections Sim kit (P-2, v1.52): core helpers. Plain script, no framework, no build step: every kit file adds to
   window.CW. Load core.js first, then the pieces, then call CW.setNames(names) with ui/data/names.json.
   Engine text is always set with textContent (never as markup). */
(function () {
  'use strict';
  const CW = window.CW = window.CW || {};
  let NAMES = {};

  /* h(tag, attrs, ...kids): attrs.class, attrs.style (object or string), on<event> functions, data-*, aria-*,
     everything else setAttribute. Kids: nodes, strings (as text), arrays, null. */
  CW.h = function h(tag, attrs, ...kids) {
    const svg = tag.startsWith('svg:');
    const el = svg ? document.createElementNS('http://www.w3.org/2000/svg', tag.slice(4)) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.setAttribute('class', v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : (k === 'title' || k === 'aria-label' ? CW.spell(String(v)) : String(v)));
    }
    const add = (c) => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(add);
      else if (c instanceof Node) el.appendChild(c);
      else el.appendChild(document.createTextNode(CW.spell(String(c))));
    };
    kids.forEach(add);
    return el;
  };
  const h = CW.h;
  /* v1.65 (Plain_Language_Decisions 3): one spelling on screen, the period's: Peking. The engine's text keeps its own
     words (the chronicle is unchanged); the glossary's Peking entry, which says it is now written Beijing, is set raw. */
  CW.spell = (s) => {
    if (s.indexOf('Beijing') >= 0) s = s.replace(/\bBeijing\b/g, 'Peking');
    if (s.indexOf('race strain') >= 0) s = s.replace(/\bthe race strain eases\b/g, 'racial tension eases');   // v1.71: a hidden word in a stance meaning, on every screen (the data waits for the P-7 words pass, PlayBuild_Decisions 5)
    if (s.indexOf('(') >= 0) { const W = (NAMES.ui || {}).idwords; if (W) s = s.replace(/\(([a-z_]+)\)/g, (m, k) => (W[k] ? `(${W[k]})` : m)); }   // the chronicle's raw words, plainly
    return s;
  };

  CW.setNames = (n) => { NAMES = n || {}; };
  CW.names = () => NAMES;
  /* nm(group, key): the display name of an engine id (names.json, exported from data.NAMES), else the id itself */
  CW.nm = (group, key) => {
    const g = NAMES[group];
    if (g && typeof g[key] === 'string') return g[key];
    if (group === 'factions' && typeof key === 'string' && key.startsWith('3P-')) return key.slice(3);
    return key;
  };
  CW.word = (group, key) => ((NAMES[group] || {})[key]) || key;   // v1.54: the words for unnamed ids live in data.NAMES now
  /* party(w): a party's name (data.NAMES parties; a third party's from third_parties) */
  CW.party = (w) => (w === 'D' || w === 'R' ? CW.nm('parties', w) : CW.nm('third_parties', w));
  CW.ordinal = (n) => {
    const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };
  CW.initials = (name) => String(name || '?').split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  CW.partyLetter = (p) => (p === 'D' || p === 'R') ? p : 'T';

  /* ---------------------------------------------------------------- the hidden-term filter (Presentation decision 1)
     The stakes records and tripwire notes were written for the engine's readers and sometimes name its machinery
     (strain counters, σ, the locks, contest ids, version notes). On screen those clauses are dropped. */
  const CODE = [
    /σ|θ/, /\b[A-Za-z]+_[A-Za-z_]+\b/, /\bv\d+(\.\d+)*\b/i, /\brider\b/, /\b(?!AFL-CIO\b)[A-Z]{1,3}-[A-Z0-9]{1,6}\b/,
    /\b(?:K|Q|F|X|S2|E)\b(?!['’.])/, /\bescalation\b/i, /\bstrain\b/i, /\bprofit rate\b/i, /\bsigma\b/i, /\bskeleton\b/i,
    /\block\b/i, /\bmemory\b/, /\bfitted\b/i, /(^|\s)[+−-]\.?\d/, /\b\d*\.\d{2,}\b/, /\bresolve\b/, /\bfr\.[a-z]/, /\bthe line is now\b/i, /\bramp\b/,
  ];
  CW.isCode = (s) => CODE.some((re) => re.test(s));
  /* clean(text): parentheticals that look like engine notes go; then any clause (split on ; or :) still naming
     machinery goes. Returns '' if nothing plain is left. */
  CW.clean = function clean(text) {
    if (!text) return '';
    let t = String(text).replace(/\s*\(([^()]*)\)/g, (m, inner) => (CW.isCode(inner) ? '' : m));
    const parts = t.split(/;\s*/).map((p) => p.trim()).filter((p) => p && !CW.isCode(p));
    return CW.nomLine(parts.join('; ').replace(/\s+([,.;:])/g, '$1').trim());
  };
  /* v1.74 (Labor_Run_Notes §5): the engine's nominee line says "nominated on ballot N (in primaries and caucuses)" for a
     reformed party too (events.py's one template, kept as it is so the chronicle stays byte-identical); on screen a
     reformed party's nominee "won the primaries", and only a convention that went past its confirming ballot names one */
  CW.nomLine = (t) => String(t || '').replace(/is nominated on ballot (\d+) \(in primaries and caucuses\)/g,
    (m, n) => (+n > 1 ? `won the primaries, then the nomination on ballot ${n}` : 'won the primaries and caucuses'));
  /* v1.65 (the plain-language words build): an advisor note's voice by role (Words_Decisions 1; the faction-named voices
     as roles, names.ui.voices) and its substance; a decision title's plain form where the chronicle keeps the engine's
     words (names.ui.titles: exact, or the title's head before its colon); a record's group in plain words */
  CW.voice = (s) => {
    const t = CW.clean(s), m = t.match(/^([^:]{2,48}):\s+(.+)$/);
    if (!m) return { voice: '', text: t };
    const V = (NAMES.ui || {}).voices || {};
    return { voice: V[m[1]] || m[1], text: m[2] };
  };
  CW.title = (t) => {
    const T = (NAMES.ui || {}).titles || {}, s = String(t || '');
    if (T[s]) return T[s];
    const k = Object.keys(T).find((x) => s.startsWith(x + ':') || s.startsWith(x + ' ('));
    return k ? T[k] + s.slice(k.length).replace(/^: [^(]*/, '') : s;
  };
  CW.group = (g) => ((NAMES.ui || {}).groups || {})[g] || g;
  CW.sentence = (s) => { s = (s || '').trim(); if (!s) return ''; s = s[0].toUpperCase() + s.slice(1); return /[.!?]$/.test(s) ? s : s + '.'; };

  /* ---------------------------------------------------------------- the four marks (shape as well as colour)
     preferred: filled diamond, ink · acceptable: open circle, grey · objects: open triangle, ink · acts against you:
     heavy cross, stamp red. Each reads in greyscale by its shape alone. */
  CW.MARKS = ['preferred', 'acceptable', 'objects', 'acts against you'];
  CW.MARK_WORD = { preferred: 'Preferred', acceptable: 'Acceptable', objects: 'Objects', 'acts against you': 'Acts against you' };
  CW.mark = function mark(kind, size) {
    const s = size || 16;
    const svg = h('svg:svg', { class: 'cw-mark', viewBox: '0 0 16 16', width: s, height: s, role: 'img', 'aria-label': CW.MARK_WORD[kind] || kind });
    let shape;
    if (kind === 'preferred') shape = h('svg:path', { d: 'M8 1.2 L14.8 8 L8 14.8 L1.2 8 Z', fill: '#1E2733' });
    else if (kind === 'acceptable') shape = h('svg:circle', { cx: 8, cy: 8, r: 5.4, fill: 'none', stroke: '#4A5563', 'stroke-width': 1.8 });
    else if (kind === 'objects') shape = h('svg:path', { d: 'M8 2.2 L14.2 13.6 L1.8 13.6 Z', fill: 'none', stroke: '#1E2733', 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
    else shape = h('svg:path', { d: 'M3 3 L13 13 M13 3 L3 13', stroke: '#A23B2A', 'stroke-width': 2.8, 'stroke-linecap': 'square' });
    svg.appendChild(h('svg:title', {}, CW.MARK_WORD[kind] || kind));
    svg.appendChild(shape);
    return svg;
  };
  CW.legend = () => h('p', { class: 'cw-legend' }, CW.MARKS.map((m) => h('span', {}, CW.mark(m, 14), CW.MARK_WORD[m])));

  /* band(n, of, small): n filled cells of `of` (default 5) */
  CW.band = (n, of, small) => {
    const k = of || 5;
    return h('div', { class: 'cw-band' + (small ? ' small' : ''), role: 'img', 'aria-label': `${n} of ${k}` },
      Array.from({ length: k }, (_, i) => h('i', { class: i < n ? 'on' : '' })));
  };
  /* a fraction's strength as a band (weight × tier, Presentation decision 1: a band without percentages) */
  const TIER = { Veto: 1, Voice: .6, Base: .3, Excluded: 0 };
  CW.strength = (actor) => {
    if (!actor) return 0;
    const s = (actor.weight || 0) * (TIER[actor.tier] || 0);
    return s <= 0 ? 0 : Math.max(1, Math.min(5, Math.ceil(s / .066)));
  };

  /* ---------------------------------------------------------------- the masthead (every card: year, President, term) */
  CW.TABS = ['Situation', 'Congress', 'Coalition', 'World', 'Memory'];
  CW.masthead = function masthead(o) {
    const p = o.president || {};
    const party = p.party ? ` (${p.party})` : '';
    const term = o.term ? ` · ${CW.ordinal(o.term)} term` : '';
    return h('header', { class: 'cw-mast' },
      h('nav', { 'aria-label': 'Screens' }, CW.TABS.map((t) => h('a', { href: '#' + t.toLowerCase(), 'aria-current': t === o.tab ? 'page' : null }, t))),
      h('div', { class: 'when' },
        h('p', { class: 'year' }, String(o.year)),
        /* v1.73 (PrimPlay 18): on the game page the President's name is a button (CW.onPresident opens his card) */
        h('p', { class: 'cw-label', style: 'margin:4px 0 0' }, CW.onPresident && p.name
          ? h('button', { type: 'button', class: 'cw-presbtn', onclick: () => CW.onPresident(p, o) }, `President ${(p.name || '').split(' ').slice(-1)[0]}${party}`) : `President ${(p.name || '').split(' ').slice(-1)[0]}${party}`,
          `${term}${o.elect ? ` · President-elect ${String(o.elect).split(' ').slice(-1)[0]}` : ''}`)));
  };
  CW.doc = (kids, extra) => h('div', { class: 'cw cw-doc' + (extra ? ' ' + extra : '') }, kids);
})();
