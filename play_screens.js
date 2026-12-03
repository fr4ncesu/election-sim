/* v1.70 (P-6a): the play-only papers, drawn from a live run's own records (ui/bridge/play.py keeps each one's step data
   on the run as `pl`): the standing-order card, the convention's opening and its later steps, the running mate's vetting,
   a name. Loaded by the game page (ui/play/index.html) and by the checks' page of recorded live runs; their controls
   answer only while the paper is the open request (S.live, ui/screens/shell.js). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  /* ------------------------------------------------------------------ the play-only papers */
  const mast = (R, y, r) => S.mast(R, y, 'Situation', r);
  const foot = (note, ...btns) => h('div', { class: 'cw-foot cw-dbl' }, h('span', { class: 'cw-note', style: 'max-width:46ch' }, note || ''), h('span', { class: 'cw-row', style: 'align-items:center;gap:8px;flex-wrap:wrap' }, btns));
  const btn = (label, fn, ghost) => h('button', { type: 'button', class: 'cw-btn' + (ghost ? ' ghost' : ''), onclick: fn }, label);
  const radios = (name, items, sel, onpick) => h('fieldset', { class: 'cw-ledger' }, items.legend ? h('legend', { class: 'cw-label' }, items.legend) : null,
    items.map((it, i) => h('label', { class: 'cw-opt' + (i === sel ? ' sel' : '') },
      h('input', { type: 'radio', name, checked: i === sel, onchange: () => onpick(i) }),
      h('span', { class: 'no' }, String(i + 1)),
      h('span', { class: 'lab' }, h('b', {}, it.label), it.small ? h('small', {}, it.small) : null))));

  /* v1.71 (P-6b): the strategy adviser's line (ui/bridge/advise.py: a reader over the paper's own data) and the paper's
     stakes record (data.STAKES[fork]: the option's for and against) */
  const advBox = (r) => {
    const a = r.pl && r.pl.extra && r.pl.extra.advice;
    if (!a || !a.line) return null;
    return h('div', { class: 'cw-box cw-advisor', style: 'margin:10px 0 0' }, h('span', { class: 'cw-btnm', 'aria-hidden': 'true' }, 'AD'),
      h('div', {}, h('p', { class: 'cw-label', style: 'margin:0;font-style:normal' }, `Your adviser · ${a.band || ''}`),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, `${a.role}: ${a.line}`),
        h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, 'Advice from what this paper shows; it is sometimes wrong.')));
  };
  const stakeNotes = (c, label) => {
    const o = ((c.stakes || {}).options || {})[label];
    if (!o) return null;
    const pro = CW.voice(o.pro), con = CW.voice(o.con);
    return pro.text || con.text ? h('div', { class: 'cw-box', style: 'margin:10px 0 0' }, pro.text ? CW.note('For', pro) : null, con.text ? CW.note('Against', con) : null) : null;
  };
  const selectBox = (lab, items, val, onpick) => h('label', { style: 'display:grid;gap:4px;margin:8px 0' }, h('span', { class: 'cw-label' }, lab),
    h('select', { style: 'min-height:44px;font:inherit;border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:4px 8px;max-width:100%', onchange: (e) => onpick(e.target.value) },
      items.map(([v, t]) => h('option', { value: v, selected: String(v) === String(val) }, t))));

  /* the standing-order card: the family's lines that answer this decision, "this time only", "ask me each time" */
  const ROW = /^(.*?): now, (.*?)\. Over the term: (.*)$/;
  /* a stance's meaning is the engine's data (data.FAMILIES); a phrase there that names a hidden quantity is said in the
     period's words on screen (Presentation decision 1). P-7 can fix the data itself. */
  const PERIOD = [[/\bthe race strain eases\b/g, 'racial tension eases']];
  const period = (t) => PERIOD.reduce((x, [re, w]) => x.replace(re, w), String(t || ''));
  function stanceRows(r) {
    const x = (r.pl && r.pl.extra && r.pl.extra.stance) || null;
    if (x) return x;
    const rows = (r.options || []).map((o) => {
      const m = ROW.exec(o.label);
      if (m) return { kind: 'stance', label: m[1], now: m[2], meaning: m[3] };
      if (o.label.startsWith('This time only: ')) return { kind: 'once', now: o.label.slice(16) };
      return { kind: 'ask' };
    });
    return { rows, title: String(r.title || '').split('. Set your ')[0], family: r.family, changed: null };
  }
  S.screens.stance = (R, y, r) => {
    const x = stanceRows(r), fam = x.family || r.family, famName = fam ? CW.nm('families', fam) : 'standing order';
    const live = S.isLive(r);
    let sel = typeof r.answer === 'number' ? r.answer : 0;
    const root = h('article', { class: 'cw cw-doc cw-stance', 'data-screen': 'stance', 'aria-label': 'Standing order: ' + famName });
    const reask = x.reason && x.reason !== 'first';
    const draw = () => {
      const row = x.rows[sel] || {};
      const st = row.stakes || {};
      const pro = CW.voice(st.pro), con = CW.voice(st.con);
      const ch = x.changed && (x.changed.lines || []).length ? h('ul', { class: 'cw-p', style: 'margin:6px 0 0;padding-left:1.2em' }, x.changed.lines.map((l) => h('li', {},
        l.unseen ? 'Conditions your staff watches have changed (not something the period could measure)' : `${CW.sentence(l.name).replace(/\.$/, '')}: ${l.before || '–'} → ${l.now}`))) : null;
      S.fill(root, mast(R, y, r),
        h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Standing order · ${famName}`), h('span', { class: 'cw-stamp' }, reask ? 'RE-ASK' : 'FIRST ASK')),
        h('h1', { class: 'cw-h1' }, CW.title(CW.clean(x.title) || x.title || r.title)),
        h('p', { class: 'cw-p' }, `Set your ${famName} until the next inauguration. Your staff applies it to every decision of its kind and asks you again only if conditions change past a point you set.`),
        reask ? h('div', { class: 'changed cw-dbl' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Conditions have changed since you set this order'),
          ch || (x.changed && x.changed.note ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, CW.sentence(CW.clean(x.changed.note))) : null)) : null,
        h('div', { class: 's-card', 'data-stance-card': '' },
          h('section', { class: 'memo' }, radios('st-' + r.i, Object.assign(x.rows.map((w) => w.kind === 'stance'
            ? { label: w.label, small: `Now: ${w.now}. Over the term: ${period(w.meaning)}` }
            : w.kind === 'once' ? { label: 'This time only', small: `${w.now}; no standing order` }
            : { label: 'Ask me each time this term', small: 'no standing order: every decision of this kind comes to you' }), { legend: 'Your line' }), sel, (i) => { sel = i; draw(); })),
          h('aside', { class: 'side' }, pro.text || con.text ? h('div', { class: 'cw-box cw-advisor' }, h('span', { class: 'cw-btnm', 'aria-hidden': 'true' }, 'AD'),
            h('div', {}, h('p', { class: 'cw-label', style: 'margin:0;font-style:normal' }, `Advisors’ notes · ${row.now || row.label || ''}`),
              pro.text ? CW.note('For', pro) : null, con.text ? CW.note('Against', con) : null)) : null)),
        live ? foot('Answering sets the order until the next inauguration.', btn('Confirm', () => S.live.answer(sel))) : null);
      const card = root.querySelector('[data-stance-card]');   // v1.73 (PrimPlay 29 d, 37, 39 a): the game page's lines
      if (CW.stanceHook && card) { try { CW.stanceHook(r, x, sel, card.querySelector('.memo'), card.querySelector('.side')); } catch (e) { console.error(e); } }
    };
    draw();
    return root;
  };

  /* the convention's opening, live: play it, or leave it to the brokers */
  const convScreen = S.screens.convention;
  S.screens.convention = (R, y, r) => {
    const doc = convScreen(R, y, r);
    if (!S.isLive(r)) return doc;
    /* v1.74 (Labor_Run_Notes §5): the card reads the party's reform state: after reform the voters choose, so the way
       out is to let the primaries run without you, not to leave it to the brokers */
    const ref = !!(r.conv && r.conv.reformed);
    const box = h('div', { class: 'cw-box', style: 'margin:12px 0 0', 'data-reformed': String(ref) },
      h('p', { class: 'cw-label', style: 'margin:0' }, 'Your part in this convention'),
      h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, ref
        ? 'Play it: draft an outsider if you want one, pick your candidate, plan where to compete in the primaries and caucuses, and decide after each window whether to stay in. Or let the primaries run without you: the voters choose, state by state, and the delegates they win decide the nominee.'
        : 'Play it: draft an outsider if you want one, pick your candidate, and make your moves before and during the roll call. Or leave it to the party’s brokers and see who they choose.'),
      foot('', btn(ref ? 'Let the primaries run without you' : 'Leave it to the brokers', () => S.live.answer(null), true), btn('Play this convention', () => S.live.answer('play'))));
    /* v1.72 (PrimPlay 13): the choice sits directly under the headline, above the board, so it is in view on arrival */
    const h1 = doc.querySelector('h1');
    if (h1 && h1.parentNode === doc) doc.insertBefore(box, h1.nextSibling); else doc.insertBefore(box, doc.children[1] || null);
    return doc;
  };

  /* the convention's later steps (live): draft, edit a card, pick yours, the two moves */
  function openOf(R, r) {
    for (let k = r.i; k >= 0; k--) { const q = R.requests[k]; if (q.kind === 'convention' && q.conv) return q; }
    return null;
  }
  S.screens.convstep = (R, y, r) => {
    const pl = r.pl || {}, c = pl.ctx || {}, step = c.step, op = openOf(R, r), cv = op ? op.conv : null;
    const party = c.party || (cv && cv.party);
    const byFid = Object.fromEntries(((cv && cv.candidates) || []).map((x) => [String(x.fid), x]));
    for (let k = r.i; k >= 0 && R.requests[k] !== op; k--) {   // a drafted outsider is named on the pick's options
      const q = R.requests[k];
      if (q.kind === 'convention' && q.pl && q.pl.ctx && q.pl.ctx.step === 'pick') for (const o of q.pl.options || []) if (!byFid[String(o.key)]) byFid[String(o.key)] = { fid: o.key, name: o.label };
    }
    const root = h('article', { class: 'cw cw-doc', 'data-screen': 'convstep', 'aria-label': r.title });
    const live = S.isLive(r);
    const head = (t) => [mast(R, y, r), h('div', { class: 'cw-between', style: 'margin:0 0 6px' }, h('p', { class: 'cw-label', style: 'margin:0' }, `Convention · the ${CW.party(party)} party · ${y}`),
      h('span', { class: 'cw-stamp', 'aria-hidden': 'true' }, 'DECIDE')), h('h1', { class: 'cw-h1' }, t)];
    if (step === 'draft') {
      let w = 0, card = 'balanced';
      const wings = c.wings || [];
      const draw = () => S.fill(root, head('Draft an outsider of your own?'),
        h('p', { class: 'cw-p' }, 'A drafted figure enters the field with your backing. A Balanced card keeps its positions near its wing’s tradition; a Free card can stray further and is marked in the chronicle.'),
        radios('dw-' + r.i, Object.assign(wings.map((x) => ({ label: CW.nm('wings', x) })), { legend: 'Which tradition' }), w, (i) => { w = i; draw(); }),
        radios('dc-' + r.i, Object.assign([{ label: 'Balanced card', small: 'positions within a narrow range of the tradition' }, { label: 'Free card', small: 'a wider range, marked in the chronicle' }], { legend: 'The card' }),
          card === 'free' ? 1 : 0, (i) => { card = i ? 'free' : 'balanced'; draw(); }),
        live ? foot('', btn('No outsider', () => S.live.answer(null), true), btn('Draft this figure', () => S.live.answer({ wing: wings[w], card }))) : null);
      draw();
      return root;
    }
    if (step === 'edit') {
      const d = c.data || {}, lim = c.limit || .2, dims = c.dims || [];
      const out = { name: '', home: null, background: null, persona: 'neutral', shifts: [] };
      const shifts = {};
      const field = (lab, el) => h('label', { style: 'display:grid;gap:4px;margin:8px 0' }, h('span', { class: 'cw-label' }, lab), el);
      const inputStyle = 'min-height:44px;font:inherit;border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:4px 8px;max-width:100%';
      S.fill(root, head(`Edit ${d.name || 'the card'}`),
        field('Name (leave blank to keep it)', h('input', { type: 'text', placeholder: d.name || '', style: inputStyle, oninput: (e) => { out.name = e.target.value.trim(); } })),
        field('Home state', h('select', { style: inputStyle, onchange: (e) => { out.home = e.target.value || null; } }, h('option', { value: '' }, `${CW.nm('states', d.home) || d.home || ''} (as drafted)`),
          (c.homes || []).map((ab) => h('option', { value: ab }, CW.nm('states', ab) || ab)))),
        field('Background', h('select', { style: inputStyle, onchange: (e) => { out.background = e.target.value || null; } }, h('option', { value: '' }, `${d.background || ''} (as drafted)`),
          (c.backgrounds || []).map((b) => h('option', { value: b.key }, b.note ? `${b.key}: ${b.note}` : b.key)))),
        field('How the figure runs', h('select', { style: inputStyle, onchange: (e) => { out.persona = e.target.value; } },
          h('option', { value: 'neutral' }, 'Neither with nor against Washington'), h('option', { value: 'with' }, 'With the party establishment'), h('option', { value: 'against' }, 'Against Washington'))),
        h('fieldset', { class: 'cw-ledger' }, h('legend', { class: 'cw-label' }, `Positions (each up to ${Math.round(lim * 100)} points either way)`),
          dims.map((dm) => field(CW.nm('dims', dm) || dm, h('input', { type: 'range', min: -lim, max: lim, step: lim / 4, value: 0, 'aria-label': CW.nm('dims', dm) || dm,
            oninput: (e) => { shifts[dm] = +e.target.value; } })))),
        live ? foot('', btn('Keep the card as drafted', () => S.live.answer({ name: '', home: null, background: null, persona: 'neutral', shifts: [] }), true),
          btn('Done', () => S.live.answer(Object.assign({}, out, { shifts: Object.entries(shifts).filter(([, v]) => v).map(([k, v]) => [k, v]) })))) : null);
      return root;
    }
    if (step === 'pick') {
      const opts = pl.options || r.options || [];
      let sel = 0, edit = false;
      const cards = c.cards || {};
      const draw = () => {
        const fid = (opts[sel] || {}).key, f = byFid[String(fid)];
        S.fill(root, head('Which candidate is yours?'),
          h('div', { class: 's-card' },
            h('section', { class: 'memo' }, radios('pk-' + r.i, Object.assign(opts.map((o) => ({ label: o.label, small: cards[o.key] ? 'your drafted card' : (byFid[String(o.key)] || {}).office })), { legend: 'The field' }), sel, (i) => { sel = i; draw(); }),
              cards[fid] ? h('label', {}, h('input', { type: 'checkbox', checked: edit, onchange: (e) => { edit = e.target.checked; } }), ' Edit my candidate’s card first') : null),
            h('aside', { class: 'side' }, f && S.dossier ? S.dossier(f, { role: 'Candidate' }) : null)),
          live ? foot('Your two moves come next, before the roll call.', btn(`Back ${(opts[sel] || {}).label || ''}`, () => S.live.answer({ mine: fid, edit: !!(cards[fid] && edit) }))) : null);
      };
      draw();
      return root;
    }
    if (step === 'lever') {
      const proj = c.projection || {}, need = Math.floor((c.needed || 0)) + 1;
      const kinds = [['region', 'Work the delegations in a region', (c.regions || []).map((x) => [x, CW.nm('regions', x) || x])],
        ['concede', 'Concede on the platform', (c.concede || []).map((x) => [x.name, CW.sentence(CW.clean(x.name)).replace(/\.$/, '')])],
        ['vp', 'Offer a trailing rival the vice presidency', c.vp_open ? (c.rivals || []).map((x) => [x.fid, x.name]) : []],
        ['hold', 'Hold one favor back for after the first ballot', c.hold ? [['hold', 'to spend between the ballots']] : []]].filter((k) => k[2].length);
      let k = 0, t = 0;
      const rows = Object.entries(proj).sort((a, b) => b[1] - a[1]).map(([fid, v]) => h('li', {}, `${(byFid[fid] || {}).name || 'a drafted outsider'}${String(fid) === String(c.mine) ? ' (yours)' : ''}: ${Math.round(v)} · ${S.convBand(v, c.needed || 1, v === Math.max(...Object.values(proj)))}`));
      const draw = () => {
        const kk = kinds[k];
        S.fill(root, head(`Before the roll call: ${c.tokens} move${c.tokens === 1 ? '' : 's'} left`),
          h('div', { class: 'cw-box' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The first-ballot projection (${need} to nominate)`), h('ol', { class: 'cw-p', style: 'margin:4px 0 0' }, rows)),
          kinds.length ? [radios('lk-' + r.i, Object.assign(kinds.map((x) => ({ label: x[1] })), { legend: 'A move' }), k, (i) => { k = i; t = 0; draw(); }),
            h('label', { style: 'display:grid;gap:4px;margin:8px 0' }, h('span', { class: 'cw-label' }, 'Where'),
              h('select', { style: 'min-height:44px;font:inherit;border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:4px 8px;max-width:100%', onchange: (e) => { t = +e.target.value; } },
                kk[2].map(([, lab], i) => h('option', { value: i, selected: i === t }, lab))))] : h('p', { class: 'cw-note' }, 'No move is open.'),
          advBox(r),
          live ? foot(c.hold ? 'A favor held back can be spent between the ballots.' : 'No between-ballot moves: once the roll call starts, the delegates decide.', btn('Start the roll call', () => S.live.answer(null), true),
            kinds.length ? btn('Make this move', () => S.live.answer({ lever: kk[0], target: kk[2][t][0] })) : null) : null);
      };
      draw();
      return root;
    }
    const nm = (fid) => (byFid[String(fid)] || {}).name || ((c.rivals || []).concat(c.endorse || []).find((x) => String(x.fid) === String(fid)) || {}).name || 'a drafted outsider';
    const tallyBox = (lab, t) => h('div', { class: 'cw-box' }, h('p', { class: 'cw-label', style: 'margin:0' }, lab),
      h('ol', { class: 'cw-p', style: 'margin:4px 0 0' }, Object.entries(t || {}).sort((a, b) => b[1] - a[1]).map(([fid, v]) => h('li', {}, `${nm(fid)}${String(fid) === String(c.mine) ? ' (yours)' : ''}: ${Math.round(v)}`))));
    const need = Math.floor(c.needed || 0) + 1;
    const opts = pl.options || r.options || [];
    if (step === 'plan') {   /* C-1 to C-3: the season plan */
      const regs = c.regions || [], brk = c.brokers || [];
      let fo = 0, reg = (regs.find((x) => x.region === c.home) || regs[0] || {}).region, ask = '';
      const draw = () => {
        const key = (opts[fo] || {}).key;
        S.fill(root, head('Your plan for the primary season'),
          h('p', { class: 'cw-p' }, 'The primaries and caucuses choose the delegates now. Decide where your candidate spends the spring, and whether to ask one of the party’s old powers for an early endorsement.'),
          tallyBox(`The projection if the voting were today (${need} to nominate)`, c.projection),
          h('div', { class: 'cw-box', style: 'margin:10px 0 0' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Where your candidate leads, by region'),
            h('ul', { class: 'cw-p', style: 'margin:4px 0 0' }, regs.map((x) => h('li', {}, `${CW.nm('regions', x.region) || x.region}: ${x.votes} delegates; your candidate leads states with ${(x.leads || {})[c.mine] || (x.leads || {})[String(c.mine)] || 0}`))),
            c.caucus ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `The caucus states: ${c.caucus.votes} delegates; your candidate leads states with ${c.caucus.mine}.`) : null),
          radios('pf-' + r.i, Object.assign(opts.map((o) => ({ label: o.label })), { legend: 'Where to compete' }), fo, (i) => { fo = i; draw(); }),
          key === 'region' ? selectBox('Which region', regs.map((x) => [x.region, CW.nm('regions', x.region) || x.region]), reg, (v) => { reg = v; }) : null,
          selectBox('Ask for an early endorsement', [['', 'No one']].concat(brk.map((b) => [b.name, `${CW.sentence(b.label).replace(/\.$/, '')} (${b.votes} delegates)`])), ask, (v) => { ask = v; }),
          stakeNotes(c, (opts[fo] || {}).label), advBox(r),
          live ? foot('An endorsement asked can be refused: a broker backs your candidate only if he is close to its own favourite.', btn('Leave it to the staff', () => S.live.answer(null), true),
            btn('Confirm the plan', () => S.live.answer({ focus: key, region: key === 'region' ? reg : null, ask: ask || null }))) : null);
      };
      draw();
      return root;
    }
    if (step === 'stay') {   /* C-4: stay in, or drop out and endorse */
      const en = c.endorse || [];
      let k = 0, g = en.length ? en[0].fid : null;
      const draw = () => {
        const key = (opts[k] || {}).key;
        S.fill(root, head('Stay in the race?'),
          tallyBox(`Delegates won so far (${need} to nominate; ${Math.round(c.done || 0)} chosen)`, c.alloc),
          c.rule_out ? h('p', { class: 'cw-p' }, 'Your candidate is running behind: by the usual rules he would leave the race now.') : null,
          c.holdout ? h('p', { class: 'cw-p' }, 'His voters have no one close to go to, so if he stays to the convention the nominee will have to give him a plank.') : null,
          radios('sd-' + r.i, Object.assign(opts.map((o) => ({ label: o.label })), { legend: 'Your choice' }), k, (i) => { k = i; draw(); }),
          key === 'drop' ? selectBox('Endorse', en.map((x) => [x.fid, x.name]), g, (v) => { g = v; }) : null,
          stakeNotes(c, (opts[k] || {}).label), advBox(r),
          live ? foot('', btn('Confirm', () => S.live.answer(key === 'stay' ? { stay: true } : key === 'drop' && g !== null ? { drop: +g } : null))) : null);
      };
      draw();
      return root;
    }
    function floorAnswer(key, g, gr, price, vp) {
      if (key === 'rules') return { move: key };
      if (key === 'early_vp') return vp === null ? null : { move: key, fid: +vp };
      if (key !== 'bargain') return null;
      const pr = gr.vp_ok ? price : 'plank';
      return { move: key, rival: +g, price: pr };
    }
    if (step === 'floor') {   /* the convention's moves when no one has a majority */
      const rv = c.rivals || [], rm = c.running_mates || [];
      const avail = opts.filter((o) => o.key === 'bargain' ? rv.length : o.key === 'rules' ? c.rules_open : o.key === 'early_vp' ? rm.length : true);
      let k = 0, g = rv.length ? rv[0].fid : null, price = 'plank', vp = rm.length ? rm[0].fid : null;
      const draw = () => {
        const key = (avail[k] || {}).key, gr = rv.find((x) => String(x.fid) === String(g)) || {};
        S.fill(root, head('No one has a majority: your move on the floor'),
          tallyBox(`The first ballot, from the primaries (${need} to nominate)`, c.projection),
          h('p', { class: 'cw-note' }, `Superdelegates: ${c.superdelegates || 'none'} (party officials are not yet seated without a primary).`),
          radios('fl-' + r.i, Object.assign(avail.map((o) => ({ label: o.label })), { legend: 'One move' }), k, (i) => { k = i; draw(); }),
          key === 'bargain' ? [selectBox('With', rv.map((x) => [x.fid, `${x.name} (${Math.round(x.projected)})`]), g, (v) => { g = v; draw(); }),
            selectBox('For', [['plank', 'a plank in the platform']].concat(gr.vp_ok ? [['vp', 'the vice presidency']] : []), price, (v) => { price = v; })] : null,
          key === 'early_vp' ? selectBox('Your running mate', rm.map((x) => [x.fid, `${x.name} (${CW.nm('states', x.home) || x.home})`]), vp, (v) => { vp = v; }) : null,
          stakeNotes(c, (avail[k] || {}).label), advBox(r),
          live ? foot('', btn('Confirm', () => S.live.answer(floorAnswer(key, g, gr, price, vp)))) : null);
      };
      draw();
      return root;
    }
    if (step === 'creds') {   /* D.3: the credentials fight (Texas 1952) */
      S.fill(root, head('Challenge the Southern delegations’ credentials?'),
        h('p', { class: 'cw-p' }, 'In these Southern states the party’s money, not its voters, chose the delegates, and they are pledged to the front-runner. A challenge goes to the convention floor; if it wins, your candidate’s own slates are seated instead.'),
        h('div', { class: 'cw-box' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The contested delegations'),
          h('ul', { class: 'cw-p', style: 'margin:4px 0 0' }, (c.contested || []).map((x) => h('li', {}, `${CW.nm('states', x.ab) || x.ab}: ${x.votes} votes, for ${nm(x.leads)}`)))),
        tallyBox(`The first-ballot projection (${need} to nominate)`, c.projection),
        stakeNotes(c, 'Challenge their credentials'), advBox(r),
        S.isLive(r) ? foot('A lost challenge leaves the delegations where they were.', btn('Let them be seated', () => S.live.answer(null), true), btn('Challenge their credentials', () => S.live.answer({ fight: true }))) : null);
      return root;
    }
    if (step === 'threat') {   /* the third-party threat as leverage (counted at v1.71) */
      S.fill(root, head('A losing wing threatens to bolt'),
        h('p', { class: 'cw-p' }, `${CW.sentence(CW.nm('wings', c.wing) || c.wing).replace(/\.$/, '')} ${c.losses > 2 ? `has now lost ${c.losses} conventions running` : 'has lost two conventions running'}, and ${c.nominee_name || 'your nominee'} stands far from it on ${c.issue}. ${(c.losers || []).length ? `Its candidate${c.losers.length > 1 ? 's' : ''} (${c.losers.join(', ')}) and their backers` : 'Its backers'} talk of running a ticket of their own in November.`),
        h('p', { class: 'cw-p' }, `Pay their price and your nominee moves part of the way toward them on ${c.issue}, which makes a bolt less likely; let them go and they may run.`),
        stakeNotes(c, 'Pay the price: a plank in the platform'), advBox(r),
        live ? foot('', btn('Let them go', () => S.live.answer(null), true), btn('Pay the price', () => S.live.answer({ pay: true }))) : null);
      return root;
    }
    if (step === 'between') {   /* D.3: the favor held back, between ballots */
      const kinds = [['vp', opts[0] ? opts[0].label : 'Offer a trailing rival the vice presidency', (c.rivals || []).map((x) => [x.fid, `${x.name} (${Math.round(x.projected)})`])],
        ['concede', opts[1] ? opts[1].label : 'Concede on the platform', (c.concede || []).map((x) => [x.name, CW.sentence(CW.clean(x.name)).replace(/\.$/, '')])]].filter((x) => x[2].length);
      let k = 0, t = 0;
      const draw = () => {
        const kk = kinds[k];
        S.fill(root, head('Spend the favor you held back?'),
          tallyBox(`The last ballot (${need} to nominate)`, c.tally),
          kinds.length ? [radios('bb-' + r.i, Object.assign(kinds.map((x) => ({ label: CW.sentence(x[1]).replace(/\.$/, '') })), { legend: 'A move' }), k, (i) => { k = i; t = 0; draw(); }),
            selectBox('Where', kk[2].map(([v, lab], i) => [i, lab]), t, (v) => { t = +v; })] : h('p', { class: 'cw-note' }, 'No move is open now.'),
          kinds.length ? stakeNotes(c, kk[1]) : null, advBox(r),
          live ? foot('', btn('Keep it for a later ballot', () => S.live.answer(null), true),
            kinds.length ? btn('Spend it', () => S.live.answer({ lever: kk[0], target: kk[2][t][0] })) : null) : null);
      };
      draw();
      return root;
    }
    S.fill(root, head(CW.clean(r.title) || r.title));
    return root;
  };

  /* the running mate's shortlist (live): the adviser's line under the paper */
  const vpScreen = S.screens.vp;
  if (vpScreen) S.screens.vp = (R, y, r) => {
    const doc = vpScreen(R, y, r);
    const a = advBox(r);
    if (a && doc) doc.appendChild(a);
    return doc;
  };

  /* the running mate's vetting and replacement (live) */
  S.screens.vpstep = (R, y, r) => {
    const pl = r.pl || {}, opts = pl.options || r.options || [];
    const root = h('article', { class: 'cw cw-doc', 'data-screen': 'vpstep', 'aria-label': r.title });
    const step = (pl.ctx || {}).step, vet = step === 'vet', found = step === 'found';
    /* v1.72 (PrimPlay 28): the game page always vets; a found problem is a result paper with the choice: keep this
       running mate, or choose someone else (the shortlist opens on the next paper: you pick, not the next name) */
    S.fill(root, mast(R, y, r), h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Running mate'), found ? h('span', { class: 'cw-stamp' }, 'PROBLEM FOUND') : null),
      h('h1', { class: 'cw-h1' }, vet ? 'Vet your running mate first?' : found ? (CW.clean(r.title) || r.title) : 'Vetting found a problem. Choose someone else?'),
      S.isLive(r) ? foot('', opts.map((o, i) => btn(o.label, () => S.live.answer(o.key), i > 0))) : null,
      h('p', { class: 'cw-p' }, vet ? 'Vetting looks into the figure’s past before the convention names them; it can find something the public record does not show.'
        : 'Something in this figure’s past could come out during the campaign, and if it does the ticket pays for it. Keep this running mate, or choose someone else: the shortlist opens next and you pick.'));
    return root;
  };

  /* a name (live, with "name the nominees") */
  S.screens.nameplay = (R, y, r) => {
    const d = ((r.pl || {}).ctx || {}).default || r.default || '';
    let v = '';
    const root = h('article', { class: 'cw cw-doc', 'data-screen': 'nameplay', 'aria-label': r.title });
    S.fill(root, mast(R, y, r), h('p', { class: 'cw-label', style: 'margin:0' }, `Names · ${y}`),
      h('h1', { class: 'cw-h1' }, CW.clean(r.title) || r.title),
      h('label', { style: 'display:grid;gap:4px' }, h('span', { class: 'cw-note' }, `Leave it blank to keep the drawn name, ${d}.`),
        h('input', { type: 'text', placeholder: d, style: 'min-height:44px;font:inherit;border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:4px 8px;max-width:100%', oninput: (e) => { v = e.target.value.trim(); } })),
      S.isLive(r) ? foot('', btn('Keep the drawn name', () => S.live.answer(''), true), btn('Use this name', () => S.live.answer(v))) : null);
    return root;
  };

})();
