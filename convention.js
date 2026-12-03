/* s.4 (P-4a, v1.55): the convention, from P-1a's structured convention request and the recorder's convention record.
   Before reform, the roll-call board (Presentation_Plan §5.4, the canvas's Convention board): the field with each
   ballot's counts revealed one roll call at a time, the tally bar with the line to nominate, the "Yours" chip, and three
   boxes: before the roll call (the first-ballot projection by delegate count with a word band, Presentation decision 8;
   the two lever tokens and their targets), the candidate's dossier (strong-with and weak-with blocs, the UNVETTED
   stamp), and the delegations by controller on the map's convention lens.
   After reform, the primary season (Presentation decision 6): the early standing, the windows as a strip with each
   window's delegates, the momentum as a word and the dropouts, the running count, then the confirming ballot.
   No between-ballot actions (decision 8): the levers are spent before the roll call. On a recorded run they are shown,
   not played: the ballots are the run's own. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const WIN_NAME = ['The opening contests', 'The early primaries', 'The middle of the season', 'The late primaries'];

  /* the word band for a first-ballot count (Presentation decision 8): the UI's display cuts, reviewed at P-4b */
  S.convBand = (votes, needed, leader) => (leader && votes >= .85 * needed ? 'likely' : votes >= .45 * needed ? 'contested' : 'long shot');
  const listing = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  S.screens.convention = (R, y, r) => {
    const cv = r.conv, cands = cv.candidates, byFid = Object.fromEntries(cands.map((c) => [String(c.fid), c]));
    const need = Math.floor(cv.total / 2) + 1;
    const first = cv.first || {};
    const ranked = cands.slice().sort((a, b) => (first[b.fid] || 0) - (first[a.fid] || 0));
    const leader = ranked[0];
    const nomName = (byFid[cv.nominee] || {}).name;
    const season = cv.reformed && cv.season && cv.season.windows && cv.season.windows.length ? cv.season : null;
    const roll = cv.roll || [];
    const deals = (cv.events || []).filter((e) => e.kind === 'releases_delegates_exchange_vice').map((e) => e.data.rival);
    const pres = S.ctxOf(R, y, r).president || {};
    const st = { mine: null, show: 0, pick: (byFid[cv.nominee] ? cv.nominee : leader.fid), tokens: 2, spent: [] };
    /* v1.74 (Labor_Run_Notes §5): a reformed party with no season on record never falls back to the brokers' ballots */
    const rns = !!(cv.reformed && !season);
    const steps = season ? season.windows.length + 1 : rns ? 0 : roll.length;
    /* v1.70 (P-6a): a live game's convention before it meets (its opening request): the field, the dossiers and the
       delegations only; nothing to replay yet, and the moves are the next papers' */
    const pending = cv.nominee === null || cv.nominee === undefined;
    const root = h('article', { class: 'cw cw-doc', 'data-screen': 'convention', 'aria-label': `${CW.party(cv.party)} convention, ${y}` });

    /* each candidate in his wing's shade (the tally bar's faction shades; wings belong to conventions), the delegates
       still to vote dotted */
    const WSH = { 'D-Liberal': 'f-LibD', 'D-Center': 'f-MachD', 'D-South': 'f-SouthD', 'D-Left': 'f-LeftD', 'R-East': 'f-EastR', 'R-Taft': 'f-TaftR', 'R-Sunbelt': 'f-SunR' };
    const tally = (counts, title) => {
      const segs = Object.entries(counts).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])
        .map(([f, v]) => ({ label: (byFid[f] || {}).name || '?', value: Math.round(v), party: WSH[(byFid[f] || {}).wing] || cv.party }));
      const left = cv.total - segs.reduce((a, x) => a + x.value, 0);
      if (left > 1) segs.push({ label: 'Still to vote', value: left, party: 'O' });
      return CW.tally({ title, total: cv.total, line: { value: need, label: `${need} to nominate` }, segments: segs });
    };

    /* v1.61 (Review_Decisions 4): every candidate's name in the primary season opens his dossier, so any of them can be
       made yours */
    const nameBtn = (f, extra) => { const c = byFid[f]; if (!c) return h('span', {}, '?');
      return h('button', { type: 'button', class: 's-name', onclick: () => { st.pick = c.fid; draw(); }, 'aria-label': `${c.name}: open the dossier` },
        c.name, st.mine === c.fid ? h('span', { class: 'cw-chip solid', style: 'margin-left:6px' }, 'Yours') : null, extra || null); };

    function headline() {
      if (rns) return [`${nomName} won the primaries and caucuses`, 'The season’s window-by-window record did not reach this paper; the map shows what did.'];
      if (season) {
        if (st.show === 0) return ['Before the first contests', 'The press and the party’s insiders rank the field; the season decides it.'];
        if (st.show <= season.windows.length) {
          const w = season.windows[st.show - 1], al = w.alloc || {};
          const lead = Object.entries(al).sort((a, b) => b[1] - a[1])[0];
          const out = (w.out || []).map((f) => (byFid[f] || {}).name).filter(Boolean);
          return [`${WIN_NAME[w.n] || 'Window ' + (w.n + 1)}: ${(byFid[lead[0]] || {}).name} leads with ${Math.round(lead[1])} delegates`,
            out.length ? `${listing(out)} ${out.length > 1 ? 'drop' : 'drops'} out.` : 'No one drops out.'];
        }
        return [`${nomName} wins the primaries and the nomination`, cv.ballots > 1 ? `The season ended without a majority; the convention took ${cv.ballots} ballots.` :
          'The rivals concede before the convention; the states still to vote follow the presumptive nominee.'];
      }
      if (st.show === 0) return ['Before the roll call', 'The first-ballot projection: a good guide to ballot 1. Deals and withdrawals reshuffle the rest.'];
      const t = roll[st.show - 1], lead = Object.entries(t).sort((a, b) => b[1] - a[1])[0];
      if (st.show === roll.length) return [`${nomName} is nominated on ballot ${roll.length}`, roll.length === 1 ? 'A first-ballot majority.' : `After ${roll.length} roll calls.`];
      return [`No majority after ${st.show} roll call${st.show > 1 ? 's' : ''}`, `${(byFid[lead[0]] || {}).name} leads with ${Math.round(lead[1])}; ${need} are needed.`];
    }

    /* the roll-call board: candidates by ballot */
    function board() {
      const cols = roll.slice(0, st.show);
      const rows = ranked.map((c) => {
        const cells = cols.map((t, k) => {
          const v = t[String(c.fid)];
          if (v !== undefined) return h('td', { class: k === cols.length - 1 ? 'on' : '' }, String(Math.round(v)));
          const was = k > 0 && cols[k - 1][String(c.fid)] !== undefined;
          return h('td', {}, h('span', { class: 'out' }, was ? (deals.includes(c.name) ? 'withdrew' : 'dropped') : 'out'));
        });
        return h('tr', {}, h('td', {}, h('div', { class: 'who' }, h('span', { class: 'cw-btnm ' + CW.partyLetter(c.party), 'aria-hidden': 'true' }, CW.initials(c.name)),
          h('button', { type: 'button', onclick: () => { st.pick = c.fid; draw(); }, 'aria-label': `${c.name}: open the dossier` },
            h('b', {}, c.name, st.mine === c.fid ? h('span', { class: 'cw-chip solid', style: 'margin-left:6px' }, 'Yours') : null),
            h('small', {}, `${c.office} · ${CW.nm('wings', c.wing)}`)))), cells);
      });
      return h('div', { style: 'overflow-x:auto' }, h('table', { class: 's-roll' },
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Candidate'), cols.map((_, k) => h('th', { scope: 'col' }, `Ballot ${k + 1}`)))),
        h('tbody', {}, rows)));
    }

    /* the primary season: the windows as a strip */
    function strip() {
      const all = S.data.windows.map((w, n) => ({ n }));
      return h('ol', { class: 's-windows', 'aria-label': 'The primary season by window' }, all.map(({ n }) => {
        const w = season.windows.find((x) => x.n === n);
        const shown = w && season.windows.indexOf(w) < st.show;
        if (!w) return h('li', { class: 'skip' }, h('span', { class: 'wh' }, WIN_NAME[n]), h('span', { class: 'st' }, 'Not needed: the race was settled.'));
        if (!shown) return h('li', { class: 'next' }, h('span', { class: 'wh' }, WIN_NAME[n]), h('span', { class: 'st' }, `${w.states.length} state${w.states.length > 1 ? 's' : ''} still to vote`));
        const won = Object.entries(w.won || {}).sort((a, b) => b[1] - a[1]);
        const names = w.states.map((ab) => CW.nm('states', ab));
        return h('li', { class: season.windows.indexOf(w) === st.show - 1 ? 'on' : '' },
          h('span', { class: 'wh' }, WIN_NAME[n]),
          h('span', { class: 'st' }, `${names.slice(0, 4).join(', ')}${names.length > 4 ? ` and ${names.length - 4} more` : ''} · ${Math.round(w.delegates)} delegates`),
          h('ul', { class: 'won' }, won.map(([f, v]) => h('li', {}, h('span', {}, nameBtn(f), ' ',
            h('span', { class: 's-mom ' + (w.momentum[f] || '') }, w.momentum[f] || '')), h('b', {}, String(Math.round(v)))))),
          (w.out || []).length ? h('span', { class: 'st' }, 'Out after this window: ', w.out.map((f, k) => [k ? ', ' : '', nameBtn(f)])) : null);
      }));
    }

    const early = season ? (season.ip || []).map((f) => byFid[f]).filter(Boolean) : [];
    function beforeBox() {
      const proj = ranked.map((c) => [c, first[c.fid] || 0]);
      const regs = [...new Set(cv.dels.map(([ab]) => (S.data.tiles.find((t) => t.ab === ab) || {}).region).filter(Boolean))].map((k) => [k, CW.nm('regions', k)]);
      const brokers = cv.reformed ? [['bloc', 'the largest bloc in the party’s primary electorate']] :
        [...new Set(cv.dels.filter((d) => d[2] === 'actor').map((d) => d[3]))].map((k) => [k, CW.nm('fractions', k)]);
      const mine = st.mine !== null ? byFid[st.mine] : null;
      const rivals = mine ? cands.filter((c) => c.fid !== mine.fid && c.fid !== pres.fid && (first[c.fid] || 0) < (first[mine.fid] || 0)) : [];
      const lever = (label, opts, what) => {
        const sel = h('select', { 'aria-label': label }, opts.map(([k, n]) => h('option', { value: k }, n)));
        return h('div', { class: 's-lever' }, h('span', { class: 'cw-label' }, label), opts.length ? sel : h('span', { class: 'cw-note' }, mine ? 'No one trails your candidate.' : 'Mark a candidate as yours first.'),
          h('button', { type: 'button', class: 'cw-btn ghost', disabled: !st.tokens || !opts.length || !mine,
            onclick: () => { st.tokens--; st.spent.push(what(sel.options[sel.selectedIndex].text)); draw(); } }, 'Spend a lever'));
      };
      return h('div', { class: 'cw-box' },
        h('p', { class: 'cw-label', style: 'margin:0' }, cv.reformed ? 'Before the first contests' : 'Before the roll call'),
        h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, season ? `No delegates are won yet. The early standing: the press’s and the insiders’ ranking, which the first contests test. ${need} delegates nominate.` :
          `First-ballot projection, ${need} to nominate.` + (S.review ? ' In this recorded run no levers were spent, so it is ballot 1.' : '')),
        season ? h('ol', { class: 's-proj' }, early.map((c, k) => h('li', {}, h('span', {}, `${k + 1}. `, nameBtn(c.fid)), h('i', {}, k === 0 ? 'the front-runner' : 'in the field')))) :
          h('ol', { class: 's-proj' }, proj.map(([c, v], k) => h('li', {}, h('span', {}, c.name), h('span', {}, h('span', { class: 'v' }, String(Math.round(v))), ' · ',
            h('i', {}, S.convBand(v, need, k === 0)))))),
        h('div', { class: 'cw-dbl', style: 'margin-top:10px;padding-top:8px' },
          h('p', { class: 'cw-label', style: 'margin:0' }, 'Your two levers'),
          h('div', { class: 's-tokens', role: 'img', 'aria-label': `${st.tokens} of 2 levers left` }, [0, 1].map((k) => h('i', { class: k < st.tokens ? '' : 'spent' }))),
          lever('Work the delegations in a region', regs, (n) => `Worked the ${n} delegations.`),
          lever('Concede on the platform', brokers, (n) => `Conceded on the platform to ${n}.`),
          lever('Offer a trailing rival the vice presidency', rivals.map((c) => [c.fid, c.name]), (n) => `Offered ${n} the vice presidency (a rival may refuse).`),
          st.spent.length ? h('ul', { class: 's-spent' }, st.spent.map((x) => h('li', {}, x))) : null,
          h('p', { class: 'cw-note', style: 'margin:8px 0 0' }, 'Levers are spent before the balloting; nothing can be done between roll calls.' + (S.review ? ' On a recorded run they are shown, not played.' : ''))));
    }

    function dossierBox() {
      const c = byFid[st.pick] || leader, tp = (cv.tap || {})[String(c.fid)] || {};
      const bl = (xs) => (xs || []).map((b) => CW.nm('blocs', b)).join(', ') || null;
      const k = ranked.indexOf(c);
      return S.dossier(c, { role: 'Candidate', no: 14 + Math.max(0, k), unvetted: !tp.vetted,
        rows: [['Wing', CW.sentence(CW.nm('wings', c.wing)).replace(/\.$/, '')], ['Standing', season ? (early.indexOf(c) === 0 ? 'the early front-runner' : early.indexOf(c) > 0 ? `${CW.ordinal(early.indexOf(c) + 1)} in the early standing` : null) : S.convBand(first[c.fid] || 0, need, k === 0)],
          ['Strong with', bl(tp.strong)], ['Weak with', bl(tp.weak)]],
        foot: pending ? null : h('p', { style: 'margin:10px 0 0' }, st.mine === c.fid ? h('span', { class: 'cw-chip solid' }, 'Yours') :
          h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => { st.mine = c.fid; st.tokens = 2; st.spent = []; draw(); } }, `Make ${c.name} yours`)) });
    }

    /* v1.74 (Labor_Run_Notes §5): a reformed convention's board always shows the primaries map, never the controllers':
       empty before the first contests, filling window by window, finished on "Skip to the nominee"; each state in its
       winning candidate's colour (the nominee in his party's ink, the rest in ink tints by their place in the field), a
       legend of every candidate's name with his wing. The cause of the old fallback: the map was drawn from the season
       only once the player had stepped into it, and the board fell back to the brokers' map otherwise. */
    const RANK_CLS = ['3', 's3', 's2', 's1'];
    function candCls() {
      const order = Object.keys(first || {}).sort((a, b) => (first[b] || 0) - (first[a] || 0));
      const nom = cv.nominee !== null && cv.nominee !== undefined ? String(cv.nominee) : order[0];
      const rank = {};
      [nom].concat(order.filter((x) => x !== nom)).forEach((f, k) => { rank[f] = k; });
      return (c) => { const k = rank[String(c.fid)]; return k === 0 ? `t-${CW.partyLetter ? CW.partyLetter(cv.party) : cv.party}3` : `t-${RANK_CLS[Math.min(3, k === undefined ? 3 : k)]}`; };
    }
    function mapBox() {
      if (cv.reformed) {
        const ws = season ? season.windows.filter((w) => w.st) : [];
        const shown = ws.slice(0, Math.min(st.show, ws.length));
        const field = (cv.candidates || []).filter((c) => !season || (season.ip || []).length === 0 || (season.ip || []).map(String).includes(String(c.fid)) || ws.some((w) => Object.values(w.st).some((x) => String(x[0]) === String(c.fid))));
        const lz = CW.lens.primaries(shown, byFid, S.data.tiles, (c) => (WSH[c.wing] || '').replace('f-', ''), WIN_NAME, candCls(), field.length ? field : cv.candidates || []);
        const title = st.show >= steps && ws.length ? 'Who won each state’s primary' : st.show > 0 ? 'Who won each state’s primary so far' : 'The primaries: no state has voted yet';
        return h('div', { class: 'cw-box', style: 'grid-column:1/-1', 'data-primap': '' }, CW.tileMap(Object.assign({ tiles: S.data.tiles }, lz,
          { title, info: (R.years[String(y)] || {}).info })),
          !ws.length ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'The season’s state-by-state results come in when the convention ends.') : null);
      }
      const conv = { party: cv.party, year: cv.year, total: cv.total, needed: cv.needed, reformed: cv.reformed, dels: cv.dels.map(([ab, votes, ...controller]) => ({ ab, votes, controller, mv: (cv.mv || []).includes(ab) })) };
      const info = (R.years[String(y)] || {}).info;
      const lz = CW.lens.convention(conv, info, S.data.tiles);
      return h('div', { class: 'cw-box', style: 'grid-column:1/-1' }, CW.tileMap(Object.assign({ tiles: S.data.tiles }, lz, { title: 'Who controls each delegation' })));
    }

    function draw() {
      const [hl, sub] = pending ? ['The field and the delegations', cv.reformed ? 'The convention has not met yet: the season decides it.' : 'The convention has not met yet. Open a candidate’s dossier from the list.'] : headline();
      let counts = null, ctitle = '';
      if (season) {
        if (st.show > 0 && st.show <= season.windows.length) { counts = season.windows[st.show - 1].alloc; ctitle = `Delegates won so far, ${cv.total} in all`; }
        else if (st.show > season.windows.length) { counts = cv.ballots > 1 && roll.length ? roll[roll.length - 1] : first; ctitle = cv.ballots > 1 ? `Ballot ${cv.ballots}` : 'The confirming ballot'; }
      } else if (rns) { counts = first; ctitle = `Delegates won in the primaries · ${cv.total} in all`; }
      else if (st.show > 0) { counts = roll[st.show - 1]; ctitle = `Ballot ${st.show} · ${cv.total} delegates`; }
      else { counts = first; ctitle = `First-ballot projection · ${cv.total} delegates`; }
      const how = cv.reformed ? 'primaries and caucuses' : 'brokers and the unit rule';
      const seat = cv.incumbent ? 'the President running' : 'open seat';
      S.fill(root, S.mast(R, y, 'Situation', r),
        h('div', { class: 'cw-between', style: 'margin:0 0 6px' }, h('p', { class: 'cw-label', style: 'margin:0' }, `${CW.party(cv.party)} convention · ${seat} · ${how}`),
          h('span', { class: 'cw-stamp', 'aria-hidden': 'true' }, cv.reformed ? 'PRIMARIES' : 'ROLL CALL')),
        h('h1', { class: 'cw-h1', 'aria-live': 'polite' }, hl), h('p', { class: 'cw-p' }, sub),
        season ? [h('p', { class: 'cw-note', style: 'margin:0' }, h('span', { class: 'cw-label' }, 'The early standing '),
          (season.ip || []).filter((f) => byFid[f]).map((f, k) => [k ? '  ' : '', `${k + 1}. `, nameBtn(f)])), strip()]
          : rns ? h('p', { class: 'cw-note', style: 'margin:0' }, 'Chosen in primaries and caucuses: there was no brokers’ roll call.') : board(),
        counts && !pending ? tally(counts, ctitle) : null,
        cv.reformed && !S.review ? mapBox() : null,   /* v1.74 (Labor_Run_Notes §5): after reform the primaries map is always in view */
        pending ? null : h('div', { class: 'cw-row', style: 'margin:8px 0 0' },
          h('button', { type: 'button', class: 'cw-btn', disabled: st.show >= steps, onclick: () => { st.show++; draw(); } },
            season ? (st.show >= season.windows.length ? 'The confirming ballot' : 'Next window') : 'Next ballot'),
          h('button', { type: 'button', class: 'cw-btn ghost', disabled: st.show >= steps, onclick: () => { st.show = steps; draw(); } }, 'Skip to the nominee'),
          h('button', { type: 'button', class: 'cw-btn ghost', disabled: st.show === 0, onclick: () => { st.show = 0; draw(); } }, 'Start again'),
          h('span', { class: 'cw-note' }, season ? 'The season replays one window at a time.' : rns ? 'The season’s windows are not on record here.' : 'The roll call replays one ballot at a time.')),
        /* v1.73 (PrimPlay 18): on the game page the long parts of the board fold into a section the player opens */
        S.review ? h('div', { class: 's-boxes' }, pending ? null : beforeBox(), dossierBox(), mapBox())
          : [pending ? null : h('div', { class: 's-boxes' }, beforeBox()),
            h('details', { class: 's-fold', 'data-fold': 'board' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:10px 0' }, cv.reformed ? 'The candidate’s dossier' : 'The candidate’s dossier and the delegations'), h('div', { class: 's-boxes' }, dossierBox(), cv.reformed ? null : mapBox()))],
        (cv.events || []).filter((e) => e.kind === 'southern_delegates_walk_out').map((e) => h('p', { class: 'cw-note', style: 'margin:10px 0 0' }, CW.clean(e.text))));
    }
    root._steps = steps;
    root._go = (k) => { st.show = Math.max(0, Math.min(steps, k)); draw(); };
    draw();
    return root;
  };
})();
