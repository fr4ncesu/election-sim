/* v1.73 (PrimPlay_Decisions 17, 20, 22, 24 (2), 29, 37, 39 a, 40, 45, 46, 52; claude/v173_Build_Brief.md Steps 2–4): the
   news and what decisions do, on the game page. New milestone papers (ui/bridge/play.py sends them; each is one renderer
   in CW.Milestones.PAPERS): the year's newspaper (`paper`), a set piece (`setpiece`, and the war, succession and result
   papers when they carry one), the midterm's returns (`midterm`), Congress's bill against the President (`veto`), a
   fraction's tier (`tier`), a third ticket's why (`third`). And the cards' hook (CW.cardHook, CW.stanceHook): why this
   is in front of you, the President's leaning and your record, what each option does, the sides near their next step.
   Words in the period's view; numbers only where the period published them (votes, seats, the economy's figures). */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S, M = CW.Milestones;
  const PLAY = () => window.CWPlay || {};
  const clean = (t) => CW.clean(t) || String(t || '');
  const sent = (t) => CW.sentence(clean(t));
  const pct = (x) => (x === null || x === undefined ? '–' : `${Math.round(100 * x)}%`);
  const lc = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
  const up = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const art = (kind, label, ...kids) => h('article', { class: 'cw cw-doc ' + (kind === 'paper' ? 'p-paper' : 'p-sp'), 'data-screen': 'milestone', 'data-milestone': kind, 'aria-label': label }, ...kids);
  const headOf = (R, y, label, title, stamp) => [S.mast(R, y, 'Situation'),
    h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `${label} · ${y}`), h('span', { class: 'cw-stamp' }, stamp || 'RESULT')),
    h('h1', { class: 'cw-h1' }, title)];
  const viewOf = (R, y) => S.view(R, (R.years[String(y)] || {}).vi);
  M.LABEL = Object.assign(M.LABEL || {}, {});
  const LAB = { paper: 'The morning paper', setpiece: 'A turning point', midterm: 'The midterm returns', veto: 'Congress against the President',
    tier: 'A shift in power', third: 'A third ticket' };
  const baseLabel = M.label;
  M.label = (m) => (m.setpiece && m.kind !== 'paper' ? LAB.setpiece : LAB[m.kind] || baseLabel(m));

  /* a word for the President's side: good or bad news (the period's press, never a number) */
  const BAD = /\b(fails?|falls?|collaps|defeat|lost|lose|scandal|crushed|blame|fiasco|stalls|recession|slump|strike|riots?|walk out|bolts|deadlock|veto holds|overrid)/i;
  const GOOD = /\b(passed|passes|holds|ratif|wins?|succeed|survives|signed|recover|broken|agree|settle)/i;
  const tone = (t) => (BAD.test(t) ? 'bad news' : GOOD.test(t) ? 'good news' : null);

  /* ------------------------------------------------------------------------------------------ 22: the Senate half-circle */
  S.senateHemi = (R, y, o) => {
    const c = o && o.e !== undefined ? S.chambersAt(R, o.e) : S.chambers(R, y);
    if (!c) return null;
    const n = c.senate.D + c.senate.R + c.senate.T;
    const x = (R.years[String(y)] || {}).x73 || {};
    const clo = x.cloture || 2 / 3;
    const tips = {};
    const ss = (R.senate || {})[String(c.e)] || {};
    for (const [ab, seats] of Object.entries(ss)) for (const s of seats) (tips[s[0]] = tips[s[0]] || []).push(ab);
    const lines = [{ key: 'majority', frac: 0.5, label: `majority ${Math.floor(n / 2) + 1}`, bold: true },
      { key: 'cloture', frac: clo, label: `cloture ${Math.ceil(clo * n - 1e-9)}`, dash: true },
      { key: 'twothirds', frac: 2 / 3, label: `two-thirds ${Math.ceil(2 * n / 3 - 1e-9)}`, dash: true }];
    const same = Math.ceil(clo * n - 1e-9) === Math.ceil(2 * n / 3 - 1e-9);
    if (same) { lines.splice(1, 2, { key: 'twothirds', frac: 2 / 3, label: `two-thirds and cloture ${Math.ceil(2 * n / 3 - 1e-9)}`, dash: true }); }
    const cw = clo > .62 ? 'about two-thirds of the Senate' : 'three-fifths of the Senate';
    const fig = CW.hemicycle({ title: (o && o.title) || `The Senate · ${n} seats`, seats: c.sf, lines, tips,
      note: `The Vice President breaks a tie. Ending a filibuster (cloture) takes ${cw} (${Math.ceil(clo * n - 1e-9)} votes); a treaty and overriding a veto take two-thirds.` });
    fig.dataset.senate = String(n);
    return fig;
  };
  S.houseHemi = (R, y, title, e) => {
    const c = e !== undefined ? S.chambersAt(R, e) : S.chambers(R, y);
    if (!c) return null;
    const fig = CW.hemicycle({ title: title || 'The House · 435 seats', seats: S.oldLine(R, c.e, c.hf), line: { value: 218, label: '218 for a majority' } });
    return fig;
  };

  /* ------------------------------------------------------------------------------------------ 45: the set pieces */
  /* (3) why it matters, as precedent conditioned on the run, and (5) what to expect next, each line naming the engine
     code that reads the event (`reader`, file:function; checked by probes/v1.73/sp_readers.py). Rule 8: "a law like
     this one", never "the 1964 act". Rule 10's web check of the precedents: the build report §5. */
  const SP = {
    civil: { why: 'In the record, a federal civil-rights law of this reach was the turning point of the civil-rights era: it ended legal segregation in public places and jobs, and it split the Democrats’ Southern wing from the national party for a generation.',
      next: [['The freedom movement’s marches lose some of their urgency once the law is on the books.', 'coldwar/engine.py:Sim.tick'],
        ['A voting-rights law becomes possible: the President’s list can now carry it.', 'coldwar/engine.py:Sim._agenda'],
        ['The white South’s attachment to the national party comes under strain.', 'coldwar/voters.py:cue'],
        ['Southern resistance through the states’ own laws loses ground.', 'coldwar/movements.py:mr_holds']],
      wins: 'Black citizens, the freedom movement, the party’s liberals', loses: 'the Southern elite and the South’s committee chairmen' },
    civil_fail: { why: 'In the record, civil-rights bills died for two decades in committee and on the Senate floor before one passed: each defeat was a lesson in where the votes were missing.',
      next: [['The freedom movement keeps marching: its pressure stays high while the law is missing.', 'coldwar/engine.py:Sim.tick'],
        ['The bill can come back when the President’s bills next go to Congress, if it is still on his list.', 'coldwar/engine.py:Sim._agenda']],
      wins: 'the Southern elite and the South’s committee chairmen', loses: 'Black citizens, the freedom movement, the President’s capital spent' },
    voting: { why: 'In the record, a federal voting-rights law brought Black Southerners onto the rolls within a few years and remade Southern politics: the white South drifted to the Republicans as Black voters joined the Democrats.',
      next: [['Black Southerners can vote: their bloc enters the electorate.', 'coldwar/voters.py:turnout'],
        ['The law must be renewed, and Congress can strengthen or weaken it.', 'coldwar/law.py:vra_year'],
        ['The movement’s mobilization eases further.', 'coldwar/engine.py:Sim.tick']],
      wins: 'Black Southerners, the freedom movement', loses: 'the Southern elite' },
    taft: { why: 'In the record, labor never won the repeal of the 1947 Taft-Hartley Act: the right-to-work clause it protected let the open shop spread across the South and the West.',
      next: [['Organizing the South becomes easier for the unions.', 'coldwar/instb.py:th_changed'],
        ['Union membership has room to grow again.', 'coldwar/engine.py:Sim._labor_weights']],
      wins: 'the Labor center, union families', loses: 'business, the Southern elite' },
    taft_fail: { why: 'In the record, the repeal of Taft-Hartley’s right-to-work clause died in the Senate in 1965–66 to a filibuster, though the House had passed it.',
      next: [['The open shop holds where the states have chosen it.', 'coldwar/instb.py:th_changed'],
        ['The bill can come back when the President’s bills next go to Congress, if he still backs it.', 'coldwar/engine.py:Sim._agenda']],
      wins: 'business, the Southern elite', loses: 'the Labor center' },
    law: { why: 'In the record, the period’s landmark laws were rare: a few a decade, each the work of a broad majority and years of pressure.',
      next: [['The law enters the record that the parties and the voters read in the next campaign.', 'coldwar/engine.py:Sim._enact']] },
    law_fail: { why: 'In the record, most landmark bills failed several times before they passed.',
      next: [['The bill can come back when the President’s bills next go to Congress, if it is still on his list.', 'coldwar/engine.py:Sim._agenda']] },
    war_start: { why: 'In the record, sending ground troops turned a crisis into America’s war: casualties came home, the draft rose, and support at home fell as the losses mounted.',
      next: [['The war’s losses wear down support at home year by year.', 'coldwar/world.py:resolve'],
        ['Defense spending rises, and the President’s approval follows the war.', 'coldwar/world.py:crisis'],
        ['A great power may enter if American forces near its border.', 'coldwar/world.py:crisis']] },
    war_entry: { why: 'In the record, China’s entry into the Korean War in late 1950 turned a near victory into a long stalemate along a line near where the war began.',
      next: [['The front stalls, and the war’s cost and losses climb.', 'coldwar/world.py:resolve'],
        ['A wider war, even the nuclear threat, comes onto the desk.', 'coldwar/standing.py:nuclear_pick']] },
    war_end: { why: 'In the record, how a war ended shaped the next decade: a stalemate settled, a defeat brought “who lost it” charges and limits on the next war.',
      next: [['The war’s losses and its ending weigh on the next election.', 'coldwar/voters.py:cue'],
        ['Defense spending comes down from its wartime height.', 'coldwar/world.py:crisis']] },
    succession: { why: 'In the record, a President who came to office by succession governed under his predecessor’s mandate, and often won his own term on it.',
      next: [['The new President brings his own positions to the desk’s choices.', 'coldwar/decide.py:chooser'],
        ['His party may still name someone else at the next convention.', 'coldwar/people.py:succeed']] },
    standoff: { why: 'In the record, the superpowers’ standoffs (Berlin twice, Cuba) were the moments the Cold War came closest to war.',
      next: [['Tension between the superpowers moves, and with it the risk of the next crisis.', 'coldwar/world.py:summit']] },
    soviet_bomb: { why: 'In the record, the Soviet atomic test of 1949 ended the American monopoly years before Washington expected, and fed the red scare at home.',
      next: [['The red scare at home gains fuel.', 'coldwar/movements.py:scare_year'],
        ['The Soviet arsenal grows, and with it the cost of any nuclear threat.', 'coldwar/world.py:nuclear_war_check']] },
    sputnik: { why: 'In the record, the Soviet satellite of 1957 shook American confidence and brought a crash program in science and missiles.',
      next: [['The charge of a missile gap becomes the out-party’s weapon.', 'coldwar/world.py:crisis']] },
    demagogue: { why: 'In the record, a senator who made the hunt for subversives his own ruled the headlines for four years before the Senate censured him in 1954.',
      next: [['The President’s approval bleeds while the demagogue is active.', 'coldwar/movements.py:_demagogue'],
        ['His overreach can bring a censure vote to the desk.', 'coldwar/movements.py:_censure']] },
    censure: { why: 'In the record, the Senate’s censure of 1954 ended the demagogue’s power within months, and the scare faded with him.',
      next: [['The red scare falls and stays down for years.', 'coldwar/movements.py:scare_year']] },
    court: { why: 'In the record, the Supreme Court’s school ruling of 1954 struck down legal segregation and set off the South’s massive resistance.',
      next: [['Southern legislatures answer with resistance laws.', 'coldwar/movements.py:mr_holds'],
        ['The freedom movement gains its legal footing.', 'coldwar/engine.py:Sim.tick']] },
    resistance: { why: 'In the record, the South’s massive resistance closed schools and stalled desegregation for a decade, until federal law and courts broke it.',
      next: [['Desegregation stalls until federal power or a new law breaks the resistance.', 'coldwar/movements.py:mr_holds']] },
    south_leaves: { why: 'In the record, white Southern voters began leaving the Democrats when a Democratic President put federal power behind civil rights; the South turned Republican over the next three decades.',
      next: [['The white South’s attachment to the Democrats weakens election by election.', 'coldwar/voters.py:cue']] },
    party_civil: { why: 'In the record, the parties traded places on civil rights in the 1960s; here the President’s push moves the party image the other way.',
      next: [['Black voters’ and the white South’s loyalties follow the parties’ new places.', 'coldwar/voters.py:cue']] },
    order_crisis: { why: 'In the record, the crisis of the 1970s broke the postwar settlement: inflation, falling profits and strikes, until a new order was fought out.',
      next: [['A new settlement is fought over: whoever wins it rules for a generation.', 'coldwar/orders.py:install'],
        ['Business and labor each mobilize for the fight.', 'coldwar/response.py:install_ending']] },
    order_new: { why: 'In the record, a new order (the New Deal of the 1930s, the market order of the 1980s) set the terms both parties fought within for decades.',
      next: [['Both parties now run within the new settlement, or against it at their cost.', 'coldwar/orders.py:install']] },
    reform: { why: 'In the record, the Democrats’ reform after 1968 moved the choice of nominees from the brokers to primaries and caucuses, and outsiders began to win.',
      next: [['From now on the party’s nominee is chosen in primaries and caucuses.', 'coldwar/people.py:succeed']] },
    oil: { why: 'In the record, the oil shocks of 1973 and 1979 quadrupled prices and brought inflation and recession together.',
      next: [['Prices and the slump weigh on the President’s party.', 'coldwar/world.py:oil']] },
    debt: { why: 'In the record, the debt crisis of 1982 threatened the largest banks and set off a decade of rescues.',
      next: [['The banks’ losses and the rescue weigh on the economy.', 'coldwar/fin.py:debt_year']] },
    scandal: { why: 'In the record, the abuse-of-power scandal of 1972–74 brought down a President and led Congress to rein in the agencies.',
      next: [['Trust in government falls, and the President’s party pays.', 'coldwar/voters.py:cue']] },
    nuclear: { why: 'No President in the record used nuclear weapons after 1945; the taboo held through every crisis.',
      next: [['General war with the Soviet Union becomes possible, and its risk is rolled at once.', 'coldwar/world.py:nuclear_war_check']] },
    tier_veto: { why: 'In the record, the groups that held a veto over the settlement were the ones no President could govern against.',
      next: [['Its weight now counts in full whenever the order is contested.', 'coldwar/contest.py:forces']] },
    third: { why: 'In the record, third tickets (1948’s two, 1968’s, 1980’s and 1992’s) drew from one major party’s base and could swing the result.',
      next: [['The third ticket draws votes from the blocs that back its cause.', 'coldwar/voters.py:cue']] },
    china: { why: 'In the record, the Communist victory in China in 1949 set off a “who lost China” fight in Washington.',
      next: [['China’s line toward Moscow and Washington becomes a question on the desk.', 'coldwar/uscn.py:recognize']] },
  };
  const SPK = {   // the set piece's text by event kind (one a line: rule 16's scanner reads each line's literals)
    southern_delegates_walk_out: 'third',
    labor_left_bolts_runs: 'third',
    enters_race: 'third',
    superpower_standoff_president_chooses: 'standoff',
    soviet_first_test: 'soviet_bomb',
    rival_satellite_shocks_country: 'sputnik',
    demagogue_rises: 'demagogue',
    senate_censures_demagogue: 'censure',
    court_strikes_down_school: 'court',
    massive_resistance_holds: 'resistance',
    white_southern_voters_begin: 'south_leaves',
    republicans_become_party_civil: 'party_civil',
    order_crisis: 'order_crisis',
    order_installed: 'order_new',
    reform_their_nominating_rules: 'reform',
    oil_producers_nationalize_cut: 'oil',
    debt_crisis: 'debt',
    abuse_power_scandal_president: 'scandal',
    revelations_about_intelligence_agencies: 'scandal',
    united_states_uses_nuclear: 'nuclear',
    escalation_cannot_be_stopped: 'nuclear',
    organized_business_now_holds: 'tier_veto',
    sun_belt_capital_grown: 'tier_veto',
    southern_elite_loses_veto: 'tier_veto',
    labor_veto_by_density: 'tier_veto',
    union_density_falling_labor: 'tier_veto',
    national_security_apparatus_grown: 'tier_veto',
    cn_founded: 'china',
    cn_split: 'china',
    ground_troops: 'war_start',
    american_forces_near_border: 'war_entry',
    war_ends: 'war_end',
    succession: 'succession',
    note: 'succession',
  };
  CW.SP = SP;   // the checks read the readers
  const spKey = (e) => {
    const d = e.data || {}, nm = String(d.name || '');
    if (e.kind === 'bill_passed' || e.kind === 'bill_failed') {
      const f = e.kind === 'bill_failed' ? '_fail' : '';
      if (/Civil Rights Act/.test(nm)) return 'civil' + f;
      if (/Voting Rights/.test(nm)) return e.kind === 'bill_failed' ? 'law_fail' : 'voting';
      if (/Taft-Hartley/.test(nm)) return 'taft' + f;
      return 'law' + f;
    }
    return SPK[e.kind] || null;
  };

  /* (2) the fight, for a law: committee, the House, the Senate (cloture where it applies), stepped like the night */
  const VOTE = /House (\d+)%|Senate (\d+)%|needed (\d+)%/g;
  function parseNote(note) {
    const n = String(note || ''), out = { committee: /committee/.test(n) ? 'died' : 'passed' };
    let m;
    const h1 = /House (\d+)%/.exec(n) || /failed in the House \((\d+)%\)/.exec(n);
    const s1 = /Senate (\d+)%/.exec(n) || /in the Senate \((\d+)%/.exec(n);
    const nd = /needed (\d+)%/.exec(n);
    if (h1) out.house = +h1[1] / 100;
    if (s1) out.senate = +s1[1] / 100;
    if (nd) out.need = +nd[1] / 100;
    out.filibuster = /filibuster/.test(n);
    out.houseFail = /failed in the House/.test(n);
    void m; void VOTE;
    return out;
  }
  function tallyVote(title, yes, n, need, needLabel) {
    const y = Math.round(yes * n);
    return CW.tally({ title, total: n, segments: [{ label: 'Yes', value: y, party: 'D' }, { label: 'No', value: n - y, party: 'O' }],
      line: { value: Math.ceil(need * n - 1e-9), label: needLabel } });
  }
  function lawFight(R, y, e) {
    const d = e.data || {}, v = parseNote(d.note), passed = e.kind === 'bill_passed';
    const c = S.chambers(R, y), sn = c ? c.senate.D + c.senate.R + c.senate.T : 96;
    const steps = [];
    steps.push(h('div', { class: 'step', 'data-step': 'committee' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'In committee'),
      h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, v.committee === 'died' ? 'The committee’s chairmen bottled it up: it never reached the floor.' : 'It cleared committee and went to the floor.')));
    if (v.committee !== 'died' && v.house !== undefined) {
      steps.push(h('div', { class: 'step', 'data-step': 'house' }, tallyVote('The House floor', v.house, 435, .5, '218 to pass'),
        h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, v.houseFail ? 'The House voted it down.' : 'The House passed it.')));
    }
    if (v.senate !== undefined) {
      const need = v.need || .5;
      steps.push(h('div', { class: 'step', 'data-step': 'senate' }, tallyVote(need > .5 ? 'The Senate: the vote to end the filibuster (cloture)' : 'The Senate floor', v.senate, sn, need, need > .5 ? `${Math.ceil(need * sn - 1e-9)} for cloture` : 'a majority to pass'),
        h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, passed ? (need > .5 ? 'The filibuster was broken.' : 'The Senate passed it.') : v.filibuster ? 'The filibuster held: the bill died on the Senate floor.' : 'The Senate fell short.')));
    }
    const ag = (R.requests.find((q) => q.kind === 'agenda' && q.year === y && q.agenda) || {}).agenda;
    const b = ag ? ag.eligible.find((x) => x.name === d.name || String(d.name || '').startsWith(x.name)) : null;
    const w = b && b.whip ? (b.whip.push || b.whip.free) : null;
    if (w && w.house && w.house.words) {
      steps.push(h('div', { class: 'step', 'data-step': 'groups' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'How each group stood, by the whips’ count before the vote'),
        h('ul', { class: 'cw-p', style: 'margin:2px 0 0;padding-left:1.1em;font-size:14px' }, Object.entries(w.house.words).map(([f, wd]) => h('li', {}, `${CW.nm('factions', f)}: ${wd}`)))));
    }
    let k = 1;
    const box = h('div', { class: 'p-fight', 'data-fight': '' });
    const btns = h('p', { class: 'cw-row', style: 'margin:6px 0 0' });
    const draw = () => {
      steps.forEach((s, i) => s.classList.toggle('wait', i >= k));
      S.fill(btns, k < steps.length ? [h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => { k++; draw(); } }, 'Next step'),
        h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => { k = steps.length; draw(); } }, 'Show it all')] : null);
    };
    S.fill(box, steps, btns);
    draw();
    return { box, b, where: !passed ? (v.committee === 'died' ? 'in committee, where the chairmen bottled it up' : v.houseFail ? 'on the House floor' : v.filibuster ? 'in the Senate, to a filibuster' : 'in the Senate') : null };
  }
  /* (2) for any other event: the steps that led here (the run's own chronicle in the same field, the years before) */
  function stepsBefore(R, e) {
    const cat = ((R.ev || []).find((x) => x[1] === e.kind) || [])[2];
    const prior = (R.ev || []).filter((x) => x[0] <= e.year && x[0] >= e.year - 4 && x[2] === cat && x[4] !== e.text && x[3] >= 2).slice(-4);
    return prior.length ? h('ul', { class: 'cw-p', style: 'margin:2px 0 0;padding-left:1.1em' }, prior.map((x) => h('li', {}, `${x[0]}: ${sent(x[4])}`))) : h('p', { class: 'cw-note' }, 'It came without warning in the chronicle.');
  }
  /* (4) the sides that moved a step this year (the reading's rungs against last year's) */
  function sidesMoved(R, y) {
    const a = ((R.years[String(y)] || {}).x73 || {}).fr || {}, b = ((R.years[String(y - 1)] || {}).x73 || {}).fr || {};
    return Object.entries(a).filter(([f, v]) => b[f] && b[f].rung !== v.rung).map(([, v]) => `${v.side} now ${v.does}.`);
  }

  function setpiece(R, m, e, extra) {
    const y = e.year || m.year, key = spKey(e) || 'law', T = SP[key] || SP.law;
    const isLaw = e.kind === 'bill_passed' || e.kind === 'bill_failed';
    const failed = e.kind === 'bill_failed';
    const title = isLaw ? `${(e.data || {}).name || 'The bill'} ${failed ? 'is defeated' : 'becomes law'}` : sent(e.text).replace(/\.$/, '');
    const fight = isLaw ? lawFight(R, y, e) : null;
    const st = fight && fight.b ? { gains: fight.b.gains, loses: fight.b.loses } : {};
    const wins = isLaw ? (failed ? st.loses : st.gains) : null, loses = isLaw ? (failed ? st.gains : st.loses) : null;
    const moved = sidesMoved(R, y);
    const ans = m.answered && m.answered.answer ? `Your answer: ${clean(m.answered.answer)}.` : null;
    return art('setpiece', 'A turning point',
      ...headOf(R, y, LAB.setpiece, title, failed ? 'DEFEATED' : 'TURNING POINT'),
      h('p', { class: 'cw-p cw-lead', 'data-part': 'lead' }, sent(e.text)), ans ? h('p', { class: 'cw-label' }, ans) : null,
      extra || null,
      h('h3', {}, isLaw ? 'The fight' : 'How it came to this'), h('div', { 'data-part': 'fight' }, fight ? fight.box : stepsBefore(R, e)),
      h('h3', {}, 'Why it matters'), h('p', { class: 'cw-p', 'data-part': 'why' }, T.why),
      h('h3', {}, 'Who wins and who loses'), h('div', { 'data-part': 'sides' },
        h('p', { class: 'cw-p', style: 'margin:0' }, h('b', {}, 'Wins: '), (wins && wins.length ? CW.sentence((Array.isArray(wins) ? wins : [wins]).map(plainGroup).join(', ')) : T.wins ? sent(T.wins) : 'No side clearly.')),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0' }, h('b', {}, 'Loses: '), (loses && loses.length ? CW.sentence((Array.isArray(loses) ? loses : [loses]).map(plainGroup).join(', ')) : T.loses ? sent(T.loses) : 'No side clearly.')),
        moved.length ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, moved.join(' ')) : null),
      failed ? [h('h3', {}, 'Who killed it, and what now'), h('p', { class: 'cw-p', 'data-part': 'defeat' },
        `It died ${fight ? fight.where : 'in Congress'}. Its backers will press again; the President’s capital spent on it is gone for this year.`)] : null,
      h('h3', {}, 'What to expect next'), h('ul', { class: 'cw-p', 'data-part': 'next', style: 'padding-left:1.1em' }, T.next.map(([t, rd]) => h('li', { 'data-reader': rd }, t))));
  }
  CW.setpiece = setpiece;

  /* ------------------------------------------------------------------------------------------ 17: the newspaper */
  function strip(R, y) {
    const v = viewOf(R, y - 1), p = viewOf(R, y - 2);
    if (!v) return null;
    const arrow = (a, b, up, dn) => (b === undefined || b === null || a === null || a === undefined ? '' : a > b + .05 ? ` ${up}` : a < b - .05 ? ` ${dn}` : ' steady');
    const cell = (k, w) => h('div', {}, h('b', {}, k), w);
    const pv = p || {};
    const ex = v.exact || {}, pex = pv.exact || {};
    return h('div', { class: 'p-strip', 'data-part': 'numbers', role: 'group', 'aria-label': 'The numbers' },
      cell('Approval', `${v.estimate.approval.value} ±${v.estimate.approval.band}${arrow(v.estimate.approval.value, pv.estimate && pv.estimate.approval.value, '↑', '↓')}`),
      cell('Unemployment', `${(+ex.unemployment).toFixed(1)}%${arrow(ex.unemployment, pex.unemployment, '↑', '↓')}`),
      cell('Inflation', `${(+ex.inflation).toFixed(1)}%${arrow(ex.inflation, pex.inflation, '↑', '↓')}`),
      cell('Growth', `${(+ex.growth).toFixed(1)}%${arrow(ex.growth, pex.growth, '↑', '↓')}`),
      cell('Tension', v.words.tension + (pv.words && pv.words.tension !== v.words.tension ? ` (was ${pv.words.tension})` : '')),
      cell('The order', v.words.order), cell('Capital’s mood', v.words.capital));
  }
  const SKIP = new Set(['note', 'tripwire', 'standing_applied']);
  M.PAPERS.paper = (R, m) => {
    const y = m.year;
    (PLAY().papers = PLAY().papers || {})[y] = m;
    const evs = (m.events || []).filter((e) => !SKIP.has(e.kind) && e.text).sort((a, b) => (b.impact || 0) - (a.impact || 0));
    const yoursIdx = new Set((m.yours || []).map((e) => e.text));
    const top = evs[0], front = evs.slice(1, 4), rest = evs.slice(4).filter((e) => !yoursIdx.has(e.text));
    const big = rest.filter((e) => (e.impact || 0) >= 4), small = rest.filter((e) => (e.impact || 0) < 4);
    const tells = (PLAY().req && PLAY().req.tells) || [];
    return art('paper', 'The morning paper',
      S.mast(R, y, 'Situation'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The morning paper · New Year, ${y}`), h('span', { class: 'cw-stamp' }, 'EXTRA')),
      top ? h('h1', { class: 'cw-h1 p-banner', 'data-part': 'banner' }, sent(top.text).replace(/\.$/, '')) : h('h1', { class: 'cw-h1 p-banner' }, `A quiet year ends; ${y} begins`),
      front.length ? h('div', { class: 'p-cols', 'data-part': 'front' }, front.map((e) => h('div', { class: 'p-clip' }, h('p', { class: 'cw-p', style: 'margin:0' }, sent(e.text))))) : null,
      h('h2', { class: 'cw-h2', style: 'margin-top:14px' }, 'What came of your decisions'),
      h('div', { 'data-part': 'yours' }, (m.yours || []).length ? m.yours.map((e) => {
        const t = tone(e.text), by = e.by || {};
        return h('div', { class: 'p-clip', 'data-yours': '' }, h('p', { class: 'cw-p', style: 'margin:0' }, sent(e.text), t ? h('span', { class: t === 'good news' ? 'good' : 'bad' }, t) : null),
          h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, by.desk ? 'Your staff decided it under your standing order.' : `It follows from your answer in ${by.year}: ${clean(by.answer)}.`));
      }) : h('p', { class: 'cw-note' }, 'Nothing you decided came to a head since the last paper.'),
      (m.lines || []).map((l) => h('p', { class: 'cw-p p-clip', 'data-linechange': '' }, `The President changes his ${l.family}: from “${l.was}” to “${l.stance}”${l.adapting ? ', after conditions changed' : ', with nothing new to point to'}.`))),
      strip(R, y),
      (m.rungs || []).length ? h('div', { 'data-part': 'stand' }, h('h2', { class: 'cw-h2' }, 'Where they stand'),
        m.rungs.map((r) => h('p', { class: 'cw-p p-clip' }, `${r.side} ${r.does} (it ${CW.word('rungs', r.was)} a year ago).`))) : null,
      (m.moods || []).length ? h('p', { class: 'cw-note', 'data-part': 'moods' }, m.moods.map((x) => `${x.side}: ${x.word}.`).join(' ')) : null,
      big.length ? [h('h2', { class: 'cw-h2' }, 'The other news'), h('div', { 'data-part': 'other' }, big.map((e) => h('p', { class: 'cw-p', style: 'margin:4px 0' }, sent(e.text))))] : null,
      small.length ? h('details', { 'data-part': 'more' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:8px 0' }, `More news (${small.length})`), small.map((e) => h('p', { class: 'cw-p', style: 'margin:4px 0' }, sent(e.text)))) : null,
      tells.length ? h('details', { 'data-part': 'desk' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:8px 0' }, 'From the desk'), tells.map((t) => h('p', { class: 'cw-p', style: 'margin:4px 0' }, clean(t)))) : null,
      (m.top || []).length ? h('p', { class: 'cw-note', 'data-part': 'mind' }, `On the country’s mind: ${m.top.join(', ')}.`) : null,
      h('h2', { class: 'cw-h2' }, 'On the docket'), h('ul', { class: 'cw-p', 'data-part': 'docket', style: 'padding-left:1.1em' }, (m.docket || []).length ? m.docket.map((t) => h('li', {}, t)) : h('li', {}, 'Nothing scheduled that the desk knows of.')));
  };

  /* ------------------------------------------------------------------------------------------ 45: the set piece papers */
  M.PAPERS.setpiece = (R, m) => setpiece(R, m, m.event || {});
  const plain = M.PAPERS;
  for (const k of ['war_start', 'war_end', 'war_entry', 'succession']) {
    const base = plain[k];
    plain[k] = (R, m) => {
      const doc = base(R, m);
      if (!m.setpiece) return doc;
      const e = Object.assign({}, m.event || {}, { kind: k === 'succession' ? 'succession' : (m.event || {}).kind });
      const keep = Array.from(doc.querySelectorAll('ul, p.cw-p')).map((x) => x.cloneNode(true));
      return setpiece(R, m, e, h('div', { class: 'cw-box' }, keep));
    };
  }
  const resultBase = plain.result;
  plain.result = (R, m) => {
    const doc = resultBase(R, m);
    if (!m.setpiece) return doc;
    const e = (m.events || []).find((x) => (x.kind === 'bill_passed' && (x.impact || 0) >= 6) || (x.kind === 'bill_failed' && (x.impact || 0) >= 4)) || (m.events || [])[0];
    const extra = h('details', { class: 'cw-box' }, h('summary', { class: 'cw-label', style: 'cursor:pointer' }, 'The whole result'), Array.from(doc.children).slice(3));
    return setpiece(R, m, e, extra);
  };

  /* ------------------------------------------------------------------------------------------ 20, 52: the midterm */
  const MIDLOSS = 'In the period, the President’s party lost about two dozen House seats at a typical midterm.';
  function grade(ch) {
    return ch > 0 ? 'a rare gain' : ch > -12 ? 'a light loss' : ch > -35 ? 'a typical loss' : ch > -50 ? 'a bad loss' : 'a historic loss';
  }
  M.PAPERS.midterm = (R, m) => {
    const e = m.event || {}, y = e.year || m.year;
    const now = S.chambersAt(R, y), before = S.chambersAt(R, y - 2);
    const party = ((S.ctx(R, y).president) || {}).party;
    const v = viewOf(R, y), x = (R.years[String(y)] || {}).x73 || {};
    let hch = null, sch = null, kids = [];
    if (now && before && party) {
      hch = now.house[party] - before.house[party];
      sch = now.senate[party] - before.senate[party];
      const fchg = Object.keys(Object.assign({}, now.hf, before.hf)).map((f) => [f, (now.hf[f] || 0) - (before.hf[f] || 0)]).filter(([, d]) => d);
      const word = (d) => (d > 0 ? '+' + d : String(d));
      const holds = (c) => (c.D > c.R ? 'the Democrats' : 'the Republicans');
      const lead = (p) => { const fs = Object.entries(now.hf).filter(([f]) => partyOf(f) === p).sort((a, b) => b[1] - a[1]); return fs.length ? CW.nm('factions', fs[0][0]) : null; };
      const drivers = [];
      if (v) {
        if (v.exact.unemployment > 5.5) drivers.push(`jobs: unemployment stood near ${v.exact.unemployment.toFixed(1)}%`);
        if (v.exact.inflation > 4.5) drivers.push(`prices: inflation ran near ${v.exact.inflation.toFixed(1)}%`);
        if (v.exact.growth < 1) drivers.push(`a slump: growth of ${v.exact.growth.toFixed(1)}%`);
        if (v.estimate.approval.value < 45) drivers.push(`the President’s standing: approval near ${v.estimate.approval.value}`);
      }
      const war = ((R.years[String(y)] || {}).rd || {}).war;
      if (war) drivers.push(`the war in ${CW.nm('theaters', war.key) || war.name}`);
      if ((x.top || []).length) drivers.push(`the issues: ${x.top.slice(0, 2).join(' and ')} ran highest`);
      const g = grade(hch);
      kids = [
        h('p', { class: 'cw-p cw-lead', 'data-part': 'headline' }, `The President’s party ${hch >= 0 ? 'gains' : 'loses'} ${Math.abs(hch)} House seat${Math.abs(hch) === 1 ? '' : 's'} and ${sch >= 0 ? 'gains' : 'loses'} ${Math.abs(sch)} in the Senate. ${up(holds(now.house))} hold the House; ${holds(now.senate)} hold the Senate.`),
        h('h3', {}, 'Before and after'),
        h('div', { class: 's-boxes', 'data-part': 'seats' }, S.houseHemi(R, y, `The House before · elected ${y - 2}`, y - 2), S.houseHemi(R, y, `The House after · elected ${y}`, y)),
        h('div', { class: 's-boxes', 'data-part': 'senate' }, S.senateHemi(R, y, { title: 'The Senate before', e: y - 2 }), S.senateHemi(R, y, { title: 'The Senate after', e: y })),
        h('p', { class: 'cw-p', 'data-part': 'changes' }, 'Change by group in the House: ' + (fchg.length ? fchg.map(([f, d]) => `${CW.nm('factions', f)} ${word(d)}`).join(', ') : 'none') + '.'),
        h('h3', {}, 'The mood'), v ? h('p', { class: 'cw-p', 'data-part': 'mood' }, `Approval going in: ${v.estimate.approval.value} ±${v.estimate.approval.band}. Unemployment ${v.exact.unemployment.toFixed(1)}%, inflation ${v.exact.inflation.toFixed(1)}%, growth ${v.exact.growth.toFixed(1)}%. ${MIDLOSS}`) : null,
        h('h3', {}, 'Where it moved'), lazy('The House by state, on the map', () => (S.chamberMap ? S.chamberMap(R, y) : null), { 'data-part': 'map' }),
        h('h3', {}, 'What it means'), h('p', { class: 'cw-p', 'data-part': 'means' }, `For his agenda the President now has ${S.majorityWordAt(R, y, party) || 'an uncertain Congress'}.` +
          (lead('D') ? ` The largest Democratic group is now the ${lead('D')}` : '') + (lead('R') ? `; the largest Republican group the ${lead('R')}.` : '.')),
        h('h3', {}, 'The commentary'), h('div', { class: 'cw-box', 'data-part': 'commentary' },
          h('p', { class: 'cw-p', style: 'margin:0' }, `By the period’s yardstick this was ${g} for the President’s party.`),
          drivers.length ? h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-why': '' }, `The papers blamed it on ${drivers.join('; ')}.`) : null,
          fchg.length ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, 'Inside the parties: ' + fchg.sort((a, b) => b[1] - a[1]).map(([f, d]) => `the ${CW.nm('factions', f)} ${d > 0 ? 'gained' : 'lost'} ${Math.abs(d)}`).join(', ') + '. That shifts who carries the President’s bills, and who leads at the next nominating fight.') : null)];
    } else {
      kids = [h('p', { class: 'cw-p' }, sent(e.text))];
    }
    return art('midterm', 'The midterm returns', ...headOf(R, y, LAB.midterm, hch === null ? 'The midterm returns' : `Midterms: ${grade(hch)} for the President’s party`), ...kids);
  };
  const partyOf = (f) => (/R$/.test(f) ? 'R' : /D$/.test(f) ? 'D' : 'T');
  /* a section drawn only when the player opens it (the midterm's map: the paper stays quick to draw) */
  function lazy(label, make, attrs) {
    const d = h('details', Object.assign({ class: 's-fold' }, attrs || {}), h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:8px 0' }, label));
    d.addEventListener('toggle', () => { if (d.open && d.children.length < 2) { const x = make(); if (x) d.appendChild(x); } });
    return d;
  }

  /* ------------------------------------------------------------------------------------------ 24 (2): the veto */
  const billName = (k) => S.billName(k);
  CW.billName = billName;
  M.PAPERS.veto = (R, m) => {
    const b = m.bill || {}, y = b.year || m.year, pa = b.passage || {}, ov = b.override;
    const out = b.outcome;
    const c = S.chambers(R, y), sn = c ? c.senate.D + c.senate.R + c.senate.T : 96;
    const head = out === 'signed' ? 'is signed into law' : out === 'vetoed' ? 'is vetoed, and the veto holds' : out === 'overridden' ? 'becomes law over the President’s veto' : 'fails in Congress';
    const kids = [
      h('p', { class: 'cw-p cw-lead' }, out === 'failed' ? `It never reached the President: ${clean(pa.note)}.` : `Congress passed it${pa.house !== null && pa.house !== undefined ? `: the House ${pct(pa.house)}, the Senate ${pct(pa.senate)}` : ''}.`),
      pa.senate !== null && pa.senate !== undefined && pa.house !== null && pa.house !== undefined ? h('div', { 'data-part': 'passage' }, tallyVote('The House, passage', pa.house, 435, .5, '218 to pass'), tallyVote('The Senate, passage', pa.senate, sn, Math.max(.5, pa.thresh || .5), 'needed')) : null];
    if (ov) {
      kids.push(h('h3', {}, 'The vote to override the veto'),
        h('p', { class: 'cw-p' }, 'To make a bill law over a veto, two-thirds of both houses must vote for it again.'),
        h('div', { 'data-part': 'override' }, ov.house !== null && ov.house !== undefined ? tallyVote('The House, to override', ov.house, 435, 2 / 3, `${Math.ceil(435 * 2 / 3)} (two-thirds)`) : null,
          tallyVote('The Senate, to override', ov.senate || 0, sn, 2 / 3, `${Math.ceil(sn * 2 / 3 - 1e-9)} (two-thirds)`)),
        S.senateHemi(R, y, { title: 'The Senate and its two-thirds line' }));
    }
    kids.push(h('p', { class: 'cw-note' }, out === 'signed' ? 'The President’s signature makes it law.' : out === 'overridden' ? 'The veto was overridden: the bill is law anyway, and the President lost the fight.' : out === 'vetoed' ? 'The veto held: the bill is dead unless Congress tries again.' : 'Congress did not pass it.'));
    if (m.setpiece) {
      return setpiece(R, m, { year: y, kind: 'note', text: `${billName(b.key)} ${head}.`, data: {} }, h('div', {}, kids));
    }
    return art('veto', LAB.veto, ...headOf(R, y, LAB.veto, `${billName(b.key)} ${head}`), ...kids);
  };

  /* ------------------------------------------------------------------------------------------ 40 d, 46 c: a tier, 29 b: a third ticket */
  M.PAPERS.tier = (R, m) => {
    const r = m.rule || {}, y = m.year;
    const t = `${CW.nm('fractions', m.fraction)} ${m.now === 'Veto' ? 'now holds a veto' : m.was === 'Veto' ? 'loses its veto' : `now ${CW.nm('tiers', m.now)}`}`;
    const kids = [h('p', { class: 'cw-p cw-lead' }, `${CW.nm('fractions', m.fraction)}: from “${CW.nm('tiers', m.was)}” to “${CW.nm('tiers', m.now)}”.`),
      r.rule ? h('p', { class: 'cw-p', 'data-part': 'rule' }, r.rule) : null, r.reads ? h('p', { class: 'cw-p' }, r.reads) : null];
    if (m.setpiece) return setpiece(R, m, { year: y, kind: 'organized_business_now_holds', text: t + '.', data: {} }, h('div', {}, kids));
    return art('tier', LAB.tier, ...headOf(R, y, LAB.tier, t), ...kids);
  };
  M.PAPERS.third = (R, m) => {
    const e = m.event || {}, d = e.data || {};
    const why = e.kind === 'southern_delegates_walk_out' ? 'The South’s delegates walked out over the convention’s civil-rights plank.'
      : e.kind === 'labor_left_bolts_runs' ? 'The labor left bolted over the Cold War and the nominee’s line on it.'
        : sent(e.text);
    const kids = [h('p', { class: 'cw-p', 'data-part': 'why' }, h('b', {}, 'Why it formed: '), why),
      d.party ? h('p', { class: 'cw-p' }, `It runs as the ${clean(d.party)} ticket.`) : null,
      h('p', { class: 'cw-note' }, 'A third ticket draws from the blocs that back its cause, most from one major party’s base.')];
    if (m.setpiece) return setpiece(R, m, Object.assign({}, e, { kind: 'enters_race' }), h('div', {}, kids));
    return art('third', LAB.third, ...headOf(R, m.year, LAB.third, sent(e.text).replace(/\.$/, '')), h('p', { class: 'cw-p cw-lead' }, sent(e.text)), ...kids);
  };

  /* ------------------------------------------------------------------------------------------ the cards (29 d, 37, 39 a, 40 c) */
  const list = (x) => (Array.isArray(x) ? x : x ? [x] : []).filter(Boolean);
  /* a stakes record's group in plain words: an issue's code as its name, the party currents as the parties' sides */
  const ISS = () => (CW.names().issues || {});
  const plainGroup = (t) => clean(t).replace(/\b(ECON|SECURITY|WAR|CIVIL|ORDER|NEWDEAL|TRUST|FARM)\b/g, (m) => ISS()[m] || m)
    .replace(/\bthe ([DR]) current\b/g, (m, p) => (p === 'D' ? 'the Democratic side' : 'the Republican side')).replace(/\s*\((Church)\)/g, '')
    .replace(/\b([DR]-(?:South|Liberal|Center|Left|East|Taft|Sunbelt))\b/g, (m) => `the ${CW.nm('wings', m)}s`);
  function whyBox(ex) {
    const w = ex && ex.why;
    if (!w) return null;
    return h('div', { class: 'p-why', 'data-why': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Why this is in front of you'),
      (w.lines || []).map((t) => h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, sent(t))),
      (w.happened || []).length ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, h('b', {}, 'What happened: '), w.happened.map(sent).join(' ')) : null,
      w.horizon ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `What each choice sets in motion plays out ${w.horizon}.${w.precedent ? ' Precedent: ' + w.precedent + '.' : ''}`) : null,
      w.part ? h('p', { class: 'cw-note', style: 'margin:4px 0 0', 'data-part': 'yourpart' }, h('b', {}, 'Your part: '), w.part) : null);
  }
  function leanLine(ex, labels) {
    const l = ex && ex.lean;
    if (!l) return null;
    let txt;
    if (l.kind === 'ladder') txt = l.close ? `No strong lean: his instincts sit between two steps (${l.reason}).` : `The President leans: ${labels[l.top] || 'step ' + l.top} (${l.reason}).`;
    else txt = l.close ? 'No strong lean: either fits his record.' : `The President leans: ${labels[l.top] || ''}. Why: ${l.reason}.`;
    return h('p', { class: 'p-lean', 'data-lean': '' }, h('b', {}, txt.split(':')[0] + ':'), txt.slice(txt.indexOf(':') + 1));
  }
  function recordLine(ex, chosenKey) {
    const r = ex && ex.record;
    if (!r) return null;
    const fam = CW.nm('families', r.family) || r.family;
    const changes = chosenKey && chosenKey !== r.stance;
    return h('div', { class: 'p-lean', 'data-record': '' }, h('p', { style: 'margin:0' }, h('b', {}, 'Your record: '), `in ${r.year} you set the ${fam} at “${r.label}”.`),
      changes ? h('p', { class: 'p-warn' }, r.tripped ? 'This changes your line. Conditions have changed, so it reads as adapting.' : 'This changes your line with nothing new to point to.') : null);
  }
  function doesBox(options, sel, fmt) {
    return h('div', { class: 'cw-box', 'data-does': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'What each option does'),
      h('dl', { class: 'p-does' }, options.map((o, i) => {
        const st = o.stakes || {};
        const g = list(st.gains).map(plainGroup), l = list(st.loses).map(plainGroup), mv = CW.moves(st.moves || {});
        return [h('dt', { style: i === sel ? 'text-decoration:underline' : null }, fmt ? fmt(o, i) : o.label),
          h('dd', {}, g.length ? `Gains: ${g.join(', ')}. ` : '', l.length ? `Loses: ${l.join(', ')}. ` : '', mv.length ? `Moves: ${mv.join(', ')}.` : '', !g.length && !l.length && !mv.length ? 'Its stakes are in the advisers’ notes.' : '')];
      })));
  }
  const FR = () => (CW.names().fr_sides || {});
  function warnings(card, ex, sel) {
    const near = (ex && ex.near) || {};
    const out = [];
    for (const [f, v] of Object.entries(near)) {
      const side = FR()[f];
      if (!side || !/restless|breaking/.test(v.band)) continue;
      const hit = Object.entries(card.actors || {}).some(([a, x]) => side.actors.includes(a) && x.cells && x.cells[sel] && /objects|acts against/.test(x.cells[sel].mark));
      if (hit) out.push(h('p', { class: 'p-warn', 'data-warn': f }, `${v.side}: ${v.band}. This cuts against it; next, it ${v.next_does || 'acts'}.`));
    }
    return out;
  }
  /* 29 a: a running mate's reactions strip on his shortlist row */
  CW.vpStrip = (r, x) => {
    const rx = (((r.pl || {}).extra || {}).reactions || {})[String(x.fid)];
    if (!rx) return null;
    const bits = [];
    if (rx.helps.length) bits.push(`helps with ${rx.helps.join(', ')}`);
    if (rx.costs.length) bits.push(`costs with ${rx.costs.join(', ')}`);
    if (rx.welcome.length) bits.push(`welcomed by ${rx.welcome.map((a) => CW.nm('fractions', a)).join(', ')}`);
    if (rx.object.length) bits.push(`resented by ${rx.object.map((a) => CW.nm('fractions', a)).join(', ')}`);
    if (rx.walk) bits.push('the South’s delegates may walk out over him');
    if (rx.age) bits.push(rx.age);
    return h('small', { class: 'p-react', 'data-react': String(x.fid) }, `${rx.wing}; ` + (bits.length ? bits.join('; ') : 'no group much moved either way'));
  };
  CW.cardHook = (card, sel, memo, side) => {
    const ex = (card.pl && card.pl.extra) || null;
    const labels = card.options.map((o) => o.label);
    const h1 = memo.querySelector('h1');
    const w = whyBox(ex);
    if (w && h1) h1.after(w);
    const fs = memo.querySelector('fieldset');
    const ln = leanLine(ex, labels);
    if (ln && fs) fs.before(ln);
    side.prepend(doesBox(card.options, sel));
    for (const x of warnings(card, ex, sel)) side.prepend(x);
  };
  CW.stanceHook = (r, x, sel, memo, side) => {
    const ex = (r.pl && r.pl.extra) || null;
    const h1 = memo.closest('article') && memo.closest('article').querySelector('h1');
    const w = whyBox(ex);
    if (w && h1 && !memo.closest('article').querySelector('[data-why]')) h1.after(w);
    const rows = x.rows.map((row) => ({ label: row.kind === 'stance' ? row.label : row.kind === 'once' ? 'This time only' : 'Ask me each time', stakes: row.stakes || {}, key: row.key }));
    const ln = leanLine(ex, (r.options || []).map((o) => o.label));
    if (ln) memo.prepend(ln);
    const rc = recordLine(ex, (x.rows[sel] || {}).key);
    if (rc) memo.prepend(rc);
    side.prepend(doesBox(rows, sel));
  };
})();

/* v1.73 (PrimPlay 29 c, 36 a, 52): the convention's commentary on the game page: what each move did (the projections
   before and after it, from the convention's own steps), the result board's "what your moves did", who chose the
   running mate and why, and the primary season's commentary window by window (who won, by how much, which regions
   carried him, the momentum, who is fading, what the next window's states favor) and the primary electorate's mind. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const REG = () => (CW.names().regions || {});
  const regionOf = (ab) => ((S.data.tiles || []).find((t) => t.ab === ab) || {}).region;
  const nameOf = (cv, fid) => ((cv.candidates || []).find((c) => String(c.fid) === String(fid)) || {}).name || 'a candidate';
  const leverSteps = (R, y, party) => R.requests.filter((q) => q.kind === 'convention' && q.year === y && q.pl && q.pl.ctx && q.pl.ctx.step === 'lever' && (q.pl.ctx.party === party));
  function moved(a, b, mine, need, after) {
    const x = (a.projection || {})[mine] || 0, z = (b || {})[mine] || 0;
    const d = Math.round(z - x);
    return `${after}: your candidate ${d >= 0 ? 'gained' : 'lost'} ${Math.abs(d)} delegate${Math.abs(d) === 1 ? '' : 's'} on the projection (${Math.round(x)} → ${Math.round(z)}; ${z >= need ? 'now past the' : Math.round(need - z) + ' short of the'} ${Math.round(need)} needed).`;
  }
  /* 29 c: on a lever paper, what the last move did */
  const step0 = S.screens.convstep;
  S.screens.convstep = (R, y, r) => {
    const doc = step0(R, y, r);
    const c = (r.pl || {}).ctx || {};
    if (c.step !== 'lever' || !doc) return doc;
    const ls = leverSteps(R, y, c.party), k = ls.indexOf(r);
    if (k > 0) {
      const line = h('p', { class: 'cw-p p-clip', 'data-after': '' }, moved(ls[k - 1].pl.ctx, c.projection, c.mine, c.needed, 'What your last move did'));
      const h1 = doc.querySelector('h1');
      if (h1) h1.after(line);
    }
    return doc;
  };
  /* 52: the season's commentary, window by window */
  function seasonNotes(cv) {
    const ws = (cv.season || {}).windows || [];
    return ws.map((w, i) => {
      const won = w.won || {}, tot = Object.values(won).reduce((a, b) => a + b, 0) || 1;
      const order = Object.keys(won).sort((a, b) => won[b] - won[a]);
      const top = order[0];
      if (!top || !won[top]) return null;
      const regs = {};
      for (const [ab, x] of Object.entries(w.st || {})) if (String(x[0]) === String(top)) { const g = regionOf(ab); regs[g] = (regs[g] || 0) + 1; }
      const carried = Object.entries(regs).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([g]) => REG()[g] || g);
      const fading = Object.entries(w.momentum || {}).filter(([f, m]) => m === 'fading').map(([f]) => nameOf(cv, f));
      const out = (w.out || []).map((f) => nameOf(cv, f));
      const next = ws[i + 1];
      const nregs = next ? Array.from(new Set((next.states || []).map(regionOf))).map((g) => REG()[g] || g) : [];
      return h('li', { 'data-window': String(i) }, `Window ${i + 1} (${(w.states || []).length} state${(w.states || []).length === 1 ? '' : 's'}): `,
        h('b', {}, nameOf(cv, top)), ` took ${Math.round(100 * won[top] / tot)}% of the delegates won`, carried.length ? `, carried by the ${carried.join(' and the ')}` : '',
        `; momentum: ${(w.momentum || {})[top] || 'steady'}.`, fading.length ? ` Fading: ${fading.join(', ')}.` : '', out.length ? ` Out of the race: ${out.join(', ')}.` : '',
        nregs.length ? ` Next: ${nregs.slice(0, 3).join(', ')}.` : '');
    }).filter(Boolean);
  }
  const PRIM = { D: ['LAB', 'CATH', 'BLKN', 'BLKS', 'JEW', 'PROF', 'LAT'], R: ['PROT', 'FARM', 'PROF', 'WS', 'EXL'] };
  function electorate(R, y, party) {
    const minds = ((R.years[String(y)] || {}).x73 || {}).minds || {};
    const tally = {};
    for (const b of PRIM[party] || []) for (const [i, w] of Object.entries((minds[b] || {}).weights || {})) tally[i] = (tally[i] || 0) + (w || 0);
    const iss = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => (CW.names().issues || {})[k] || k);
    return iss.length ? `${CW.party(party)} primary voters this year: ${iss.join(' first, then ')}.` : null;
  }
  /* 36 a: who chose the running mate, and why; and what the pick set off */
  function vpWhy(R, y, cv) {
    const ev = (R.ev || []).filter((e) => e[0] === y);
    const nom = cv.nominee && nameOf(cv, cv.nominee);
    const rm = (R.ev || []).find((e) => e[0] === y && e[1] === 'running_mate' && (!nom || e[4].includes(nom)));
    const deal = ev.find((e) => e[1] === 'releases_delegates_exchange_vice');
    const south = ev.find((e) => e[1] === 'bring_south_back_democrats');
    const walk = ev.find((e) => e[1] === 'southern_delegates_walk_out');
    const mine = R.requests.some((q) => q.kind === 'vp' && q.year === y && q.vp && q.vp.party === cv.party && q.answer !== null && q.answer !== undefined);
    const why = deal ? 'a rival released his delegates in exchange for the vice presidency: ' + CW.clean(deal[4])
      : south ? 'to bring the South back, the party softened its civil-rights plank and chose a running mate from the South: ' + CW.clean(south[4])
        : mine ? 'you chose him from the shortlist' : 'the nominee chose him to balance the ticket: another region, another wing, and standing in Washington';
    return h('div', { class: 'cw-box', 'data-vpwhy': '', style: 'margin:10px 0 0' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The running mate'),
      rm ? h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, CW.clean(rm[4])) : null,
      h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, h('b', {}, 'Why: '), why + '.'),
      h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, walk ? 'What it set off: ' + CW.clean(walk[4]) : 'No delegation walked out.'));
  }
  const conv0 = S.screens.convention;
  S.screens.convention = (R, y, r) => {
    const doc = conv0(R, y, r);
    const cv = r && r.conv;
    if (!doc || !cv || R.id !== 'live') return doc;
    if (!cv.nominee) {   // the followed party's result, shown before its running mate is chosen: the nominee's line, the pick next
      const ne = (R.ev || []).find((e) => e[0] === y && e[1] === 'convention_nominee' && e[4].startsWith(cv.party + ' convention'));
      if (!ne || S.isLive(r)) return doc;
      doc.appendChild(h('div', { class: 'cw-box', 'data-conv-notes': '', style: 'margin:10px 0 0' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The commentary'),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-why': '' }, CW.clean(ne[4]))));
      doc.appendChild(h('div', { class: 'cw-box', 'data-vpwhy': '', style: 'margin:10px 0 0' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The running mate'),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0' }, 'The running mate is chosen next.')));
      return doc;
    }
    const kids = [];
    const ls = leverSteps(R, y, cv.party);
    if (ls.length) {
      const lines = ls.map((q, k) => moved(q.pl.ctx, k + 1 < ls.length ? ls[k + 1].pl.ctx.projection : cv.first, q.pl.ctx.mine, q.pl.ctx.needed, `Move ${k + 1}`));
      kids.push(h('div', { class: 'cw-box', 'data-moves': '', style: 'margin:10px 0 0' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'What your moves did'),
        h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em;font-size:14px' }, lines.map((t) => h('li', {}, t)))));
    }
    if (cv.reformed && cv.season) {
      const el = electorate(R, y, cv.party);
      kids.push(h('div', { class: 'cw-box', 'data-season-notes': '', style: 'margin:10px 0 0' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The commentary: the season, window by window'),
        el ? h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-electorate': '' }, el) : null,
        h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em;font-size:14px' }, seasonNotes(cv)),
        h('p', { class: 'cw-p', style: 'margin:6px 0 0', 'data-why': '' }, h('b', {}, 'Why the winner won: '),
          `${nameOf(cv, cv.nominee)} led the delegates won${seasonNotes(cv).length ? ' and held the momentum as the field narrowed' : ''}.`)));
    } else {
      const f = cv.first || {}, tot = Object.values(f).reduce((a, b) => a + b, 0) || 1;
      const top = Object.keys(f).sort((a, b) => f[b] - f[a]);
      if (top.length) kids.push(h('div', { class: 'cw-box', 'data-conv-notes': '', style: 'margin:10px 0 0' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The commentary'),
        h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-why': '' }, `${nameOf(cv, top[0])} opened with ${Math.round(100 * f[top[0]] / tot)}% of the first ballot`,
          top[1] ? `, ${nameOf(cv, top[1])} ${Math.round(100 * f[top[1]] / tot)}%` : '', `. ${(cv.ballots || 1) > 1 ? `It took ${cv.ballots} ballots: no one held a majority until the brokers moved.` : 'The brokers’ delegations settled it on the first ballot.'}`)));
    }
    kids.push(vpWhy(R, y, cv));
    const tray = doc.querySelector('.s-fold') || null;
    for (const k of kids) { if (tray) tray.before(k); else doc.appendChild(k); }
    return doc;
  };

  /* 52: the night's commentary: why the winner won, from the engine's own drivers (the economy, the issues, the blocs
     that moved, the regions) */
  const night0 = S.screens.night;
  S.screens.night = (R, y) => {
    const doc = night0(R, y);
    const n = R.nights[String(y)];
    if (!n || !doc) return doc;
    const r = n.result, w = r.winner, wn = String(r[w] || '').replace(/\s*\(.*$/, '');
    const prev = R.nights[String(y - 4)];
    const v = S.view(R, (R.years[String(y)] || {}).vi), pv = prev ? S.view(R, (R.years[String(y - 4)] || {}).vi) : null;
    const lines = [];
    if (r.pop && prev && prev.result.pop) {
      const d = (r.pop[w] || 0) - (prev.result.pop[w] || 0);
      lines.push(`The ${CW.party(w)} share of the popular vote ${d >= 0 ? 'rose' : 'fell'} ${Math.abs(d).toFixed(1)} points from ${y - 4}.`);
    }
    if (v) lines.push(`The economy on election day: unemployment ${v.exact.unemployment.toFixed(1)}%, inflation ${v.exact.inflation.toFixed(1)}%, growth ${v.exact.growth.toFixed(1)}%; the President’s approval ${v.estimate.approval.value}.`);
    const iss = (n.issues || {})[w] || [];
    if (iss.length) lines.push(`The issues that ran for the winners: ${iss.map((i) => (CW.names().issues || {})[i] || i).join(' and ')}.`);
    if (v && pv && v.estimate.blocs && pv.estimate.blocs) {
      const mv = Object.keys(v.estimate.blocs).filter((b) => pv.estimate.blocs[b]).map((b) => [b, v.estimate.blocs[b].value - pv.estimate.blocs[b].value]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2);
      if (mv.length && Math.abs(mv[0][1]) >= 2) lines.push('The blocs that moved most: ' + mv.map(([b, d]) => `${CW.nm('blocs', b)} ${d > 0 ? 'toward the Democrats' : 'toward the Republicans'} by about ${Math.round(Math.abs(d))} points`).join('; ') + '.');
    }
    if (prev && r.states && prev.result.states) {
      const fl = {};
      for (const [ab, x] of Object.entries(r.states)) { const a = Array.isArray(x) ? x[0] : x, b = prev.result.states[ab]; const bb = Array.isArray(b) ? b[0] : b; if (a && bb && a !== bb && a === w) { const g = regionOf(ab); fl[g] = (fl[g] || 0) + 1; } }
      const fr = Object.entries(fl).sort((a, b) => b[1] - a[1]);
      if (fr.length) lines.push(`States that changed hands for the winner: ${fr.map(([g, k]) => `${k} in the ${REG()[g] || g}`).join(', ')}.`);
    }
    const box = h('div', { class: 'cw cw-doc', 'data-night-notes': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The commentary · ${y}`),
      h('h2', { class: 'cw-h2', style: 'margin:4px 0 0' }, `Why ${wn} won`), h('ul', { class: 'cw-p', 'data-why': '', style: 'padding-left:1.1em' }, lines.map((t) => h('li', {}, t))));
    doc.appendChild(box);
    return doc;
  };
})();

/* v1.73 (PrimPlay 52): the campaign's weeks, each with its line: the published poll's movement from Labor Day to the eve
   and the issues the campaigns rode (the engine's own weekly polls and the night's issues) */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const camp0 = S.screens.campaign;
  if (!camp0) return;
  S.screens.campaign = (R, y) => {
    const doc = camp0(R, y);
    const n = R.nights[String(y)];
    const p = n && n.poll;
    if (!doc || !p || !p.weekly || R.id !== 'live') return doc;
    const lines = p.weekly.map((x, k) => {
      const d = k ? x - p.weekly[k - 1] : null;
      const mv = d === null ? 'the first published poll' : Math.abs(d) < .5 ? 'steady' : d > 0 ? `the Democrats up ${d.toFixed(1)}` : `the Republicans up ${(-d).toFixed(1)}`;
      return h('li', { 'data-week': String(k + 1) }, `Week ${k + 1}: Democrats ${x.toFixed(0)}% of the two-party vote (±${p.band}); ${mv}.`);
    });
    const iss = n.issues || {};
    const issue = (p2) => (iss[p2] || []).map((i) => (CW.names().issues || {})[i] || i).join(' and ');
    doc.appendChild(h('div', { class: 'cw-box', 'data-campaign-notes': '', style: 'margin-top:12px' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'The commentary, week by week'),
      h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-why': '' }, `The Democrats ran on ${issue('D') || 'their record'}; the Republicans on ${issue('R') || 'theirs'}.`),
      h('ul', { class: 'cw-p', style: 'margin:4px 0 0;padding-left:1.1em;font-size:14px' }, lines)));
    return doc;
  };
})();
