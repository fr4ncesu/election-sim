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
  /* v1.74 (PrimPlay 55 n): every line here speaks from the game's date, in the period's voice: what Washington and the
     country said and feared at the time, never what came after. The record's precedent for each kind (`record`) moved
     out of play: it is shown only after the run, in the historian's ledger on the game's last page. The readers stay
     listed for the check (probes/v1.73/sp_readers.py), not on screen as such. */
  const SP = {
    civil: { why: 'Supporters call it the end of legal segregation in public places and on the job. Southern senators call it the death of their way of life, and some are already talking of leaving the party.',
      next: [['The freedom movement’s leaders say the marches can ease now the law is on the books.', 'coldwar/engine.py:Sim.tick'],
        ['A voting-rights bill is the movement’s next demand, and the President could take it up.', 'coldwar/engine.py:Sim._agenda'],
        ['White Southern voters are angry, and party leaders fear they will not stay loyal.', 'coldwar/voters.py:cue'],
        ['The Southern legislatures’ resistance laws are on weaker ground.', 'coldwar/movements.py:mr_holds']],
      wins: 'Black citizens, the freedom movement, the party’s liberals', loses: 'the Southern elite and the South’s committee chairmen',
      record: 'In the record, a federal civil-rights law of this reach ended legal segregation in public places and jobs, and split the Democrats’ Southern wing from the national party for a generation.' },
    civil_fail: { why: 'Its backers say the votes were there and a handful of men blocked them. The South’s senators call it a victory for the Constitution as they read it.',
      next: [['The freedom movement promises more marches until a law passes.', 'coldwar/engine.py:Sim.tick'],
        ['The bill can come back when the President’s bills next go to Congress, if it is still on his list.', 'coldwar/engine.py:Sim._agenda']],
      wins: 'the Southern elite and the South’s committee chairmen', loses: 'Black citizens, the freedom movement, the President’s capital spent',
      record: 'In the record, civil-rights bills died for two decades in committee and on the Senate floor before one passed.' },
    voting: { why: 'Its backers say Black Southerners will at last be able to vote. Southern politicians warn that every county courthouse in the region will change hands.',
      next: [['Black Southerners can register and vote: a new electorate is coming.', 'coldwar/voters.py:turnout'],
        ['The law must be renewed, and Congress can strengthen or weaken it.', 'coldwar/law.py:vra_year'],
        ['The movement’s leaders say they can turn from the streets to the ballot box.', 'coldwar/engine.py:Sim.tick']],
      wins: 'Black Southerners, the freedom movement', loses: 'the Southern elite',
      record: 'In the record, a federal voting-rights law brought Black Southerners onto the rolls within a few years and remade Southern politics.' },
    taft: { why: 'The unions call it the end of the open shop and a chance to organize the South. Business calls it a gift to union bosses.',
      next: [['The unions say they will organize the South now.', 'coldwar/instb.py:th_changed'],
        ['Labor’s leaders expect membership to grow again.', 'coldwar/engine.py:Sim._labor_weights']],
      wins: 'the Labor center, union families', loses: 'business, the Southern elite',
      record: 'In the record, labor never won the repeal of the 1947 act’s right-to-work clause.' },
    taft_fail: { why: 'The unions call it a betrayal by senators they helped elect. Business calls it a defense of the worker’s right not to join.',
      next: [['The open shop holds where the states have chosen it.', 'coldwar/instb.py:th_changed'],
        ['The bill can come back when the President’s bills next go to Congress, if he still backs it.', 'coldwar/engine.py:Sim._agenda']],
      wins: 'business, the Southern elite', loses: 'the Labor center',
      record: 'In the record, the repeal of the right-to-work clause passed the House and died in the Senate to a filibuster.' },
    law: { why: 'Its backers call it the most important law of this Congress; its critics say Washington has reached too far.',
      next: [['Both parties will run on it, for or against, in the next campaign.', 'coldwar/engine.py:Sim._enact']],
      record: 'In the record, the period’s landmark laws were rare: a few a decade, each the work of a broad majority and years of pressure.' },
    law_fail: { why: 'Its backers say they will be back; its enemies say Congress has spoken.',
      next: [['The bill can come back when the President’s bills next go to Congress, if it is still on his list.', 'coldwar/engine.py:Sim._agenda']],
      record: 'In the record, most landmark bills failed several times before they passed.' },
    war_start: { why: 'The President says the line must be held here or it will not be held anywhere. Families ask how long, and how many.',
      next: [['Every casualty list will be read at home; support lasts as long as the country believes the war can be won.', 'coldwar/world.py:resolve'],
        ['Defense spending rises, and the President’s standing now rides on the war.', 'coldwar/world.py:crisis'],
        ['The generals warn that a push toward a great power’s border could bring it in.', 'coldwar/world.py:crisis']],
      record: 'In the record, sending ground troops turned a crisis into America’s war: casualties came home and support fell as the losses mounted.' },
    war_entry: { why: 'A war that looked nearly won is a new war now. The generals ask for more troops; some ask to strike across the border.',
      next: [['The front will stall, and the cost and the losses climb.', 'coldwar/world.py:resolve'],
        ['A wider war, even the nuclear threat, is being argued over in Washington.', 'coldwar/standing.py:nuclear_pick']],
      record: 'In the record, a great power’s entry into the Korean War turned a near victory into a long stalemate.' },
    war_end: { why: 'Some call it peace with honor, others a peace bought too dear. Everyone asks what the war was for.',
      next: [['The war and its ending will weigh on the next election.', 'coldwar/voters.py:cue'],
        ['Defense spending will come down from its wartime height.', 'coldwar/world.py:crisis']],
      record: 'In the record, how a war ended shaped the next decade: a stalemate settled, a defeat brought “who lost it” charges.' },
    succession: { why: 'The country is in shock. The new President promises to carry on, and every faction in Washington is already measuring him.',
      next: [['The new President brings his own convictions to the decisions on the desk.', 'coldwar/decide.py:chooser'],
        ['His party may still name someone else at the next convention.', 'coldwar/people.py:succeed']],
      record: 'In the record, a President who came to office by succession governed under his predecessor’s mandate, and often won a term of his own.' },
    standoff: { why: 'For days the world waits on two men. The President’s advisers split between showing strength and leaving the other side a way out.',
      next: [['Tension between the powers moves, and with it the risk of the next crisis.', 'coldwar/world.py:summit']],
      record: 'In the record, the superpowers’ standoffs over Berlin and Cuba were the moments the Cold War came closest to war.' },
    soviet_bomb: { why: 'Washington’s monopoly is over, years before officials said it would be. The Pentagon asks how long until Moscow can reach American cities; Congress asks who let the secret out.',
      next: [['The hunt for spies at home will grow louder.', 'coldwar/movements.py:scare_year'],
        ['Moscow will build more bombs, and every threat Washington makes now carries a greater risk.', 'coldwar/world.py:nuclear_war_check']],
      record: 'In the record, the Soviet atomic test of 1949 ended the American monopoly years before Washington expected, and fed the red scare.' },
    sputnik: { why: 'A Soviet moon circles the earth, and Americans ask how Moscow got there first. Senators speak of a missile gap.',
      next: [['The out-party has its charge: the administration let Moscow get ahead.', 'coldwar/world.py:crisis']],
      record: 'In the record, the Soviet satellite of 1957 shook American confidence and brought a crash program in science and missiles.' },
    demagogue: { why: 'A senator with a list of names has the country’s attention. His friends call him a patriot; his enemies, a bully who smears the innocent. Few in Washington dare cross him.',
      next: [['The President’s standing suffers while the senator holds the headlines.', 'coldwar/movements.py:_demagogue'],
        ['If he overreaches, the Senate may move to censure him.', 'coldwar/movements.py:_censure']],
      record: 'In the record, a senator who made the hunt for subversives his own ruled the headlines for four years before the Senate censured him in 1954.' },
    censure: { why: 'The Senate has rebuked one of its own. His defenders cry betrayal; most of the country seems relieved.',
      next: [['The scare loses its loudest voice, and Washington breathes easier.', 'coldwar/movements.py:scare_year']],
      record: 'In the record, the Senate’s censure of 1954 ended the demagogue’s power within months, and the scare faded with him.' },
    court: { why: 'The Court says separate schools are not equal. Black parents call it a second emancipation; Southern governors vow to resist.',
      next: [['Southern legislatures are drafting laws to stop it.', 'coldwar/movements.py:mr_holds'],
        ['The freedom movement has the law on its side now.', 'coldwar/engine.py:Sim.tick']],
      record: 'In the record, the Supreme Court’s school ruling of 1954 struck down legal segregation and set off the South’s massive resistance.' },
    resistance: { why: 'Southern legislatures close schools rather than open them to Black children. The ruling stands on paper; in the South it stands still.',
      next: [['Desegregation waits until federal power or a new law breaks the resistance.', 'coldwar/movements.py:mr_holds']],
      record: 'In the record, the South’s massive resistance closed schools and stalled desegregation for a decade.' },
    south_leaves: { why: 'Southern politicians say the national party has turned its back on them. Some talk openly of a new home among the Republicans.',
      next: [['The white South’s loyalty to the Democrats is weakening, election by election.', 'coldwar/voters.py:cue']],
      record: 'In the record, white Southern voters began leaving the Democrats when a Democratic President put federal power behind civil rights.' },
    party_civil: { why: 'The President’s party has taken up civil rights; the other party’s Southern wing is closing ranks.',
      next: [['Black voters and the white South are rethinking which party is theirs.', 'coldwar/voters.py:cue']],
      record: 'In the record, the parties traded places on civil rights in the 1960s; in this run the move went the other way.' },
    order_crisis: { why: 'Profits are down, prices are up and the old bargain between business and labor no longer holds. Each side blames the other; the economists cannot agree on a cure.',
      next: [['A fight over a new settlement is coming, and whoever wins it will set the rules for years.', 'coldwar/orders.py:install'],
        ['Business and labor are both organizing for it.', 'coldwar/response.py:install_ending']],
      record: 'In the record, the crisis of the 1970s broke the postwar settlement until a new order was fought out.' },
    order_new: { why: 'A new settlement is in place. Its winners call it a fresh start; its losers say the country has been handed to the other side.',
      next: [['Both parties will now have to run within the new rules, or against them.', 'coldwar/orders.py:install']],
      record: 'In the record, a new order (the New Deal of the 1930s, the market order of the 1980s) set the terms both parties fought within for decades.' },
    reform: { why: 'The party’s reformers have won: primary voters, not the bosses, will choose the nominee. The old hands warn of chaos and of nominees who cannot win.',
      next: [['From now on the party’s nominee is chosen in primaries and caucuses.', 'coldwar/people.py:succeed']],
      record: 'In the record, the Democrats’ reform after 1968 moved the choice of nominees from the brokers to primaries and caucuses.' },
    oil: { why: 'The oil states have taken their fields and cut supply. Lines form at the pumps; prices jump; the President is asked what he will do.',
      next: [['Prices and a slump are coming, and the President’s party will be blamed.', 'coldwar/world.py:oil']],
      record: 'In the record, the oil shocks of 1973 and 1979 quadrupled prices and brought inflation and recession together.' },
    debt: { why: 'A borrower country cannot pay, and the largest banks hold its debts. Wall Street asks Washington for a rescue.',
      next: [['The banks’ losses and the rescue will weigh on the economy.', 'coldwar/fin.py:debt_year']],
      record: 'In the record, the debt crisis of 1982 threatened the largest banks and set off a decade of rescues.' },
    scandal: { why: 'The papers are full of it, and Congress is asking what the President knew and when.',
      next: [['Trust in government is falling, and the President’s party will pay.', 'coldwar/voters.py:cue']],
      record: 'In the record, the abuse-of-power scandal of 1972–74 brought down a President and led Congress to rein in the agencies.' },
    nuclear: { why: 'The taboo kept since the war against Japan is broken. Allies recoil; the world waits to see what Moscow does.',
      next: [['General war with the Soviet Union may come now.', 'coldwar/world.py:nuclear_war_check']],
      record: 'No President in the record used nuclear weapons after 1945; the taboo held through every crisis.' },
    tier_veto: { why: 'In Washington, everyone now knows whose consent the big decisions need.',
      next: [['Its weight now counts in full whenever the settlement is contested.', 'coldwar/contest.py:forces']],
      record: 'In the record, the groups that held a veto over the settlement were the ones no President could govern against.' },
    third: { wins: 'the ticket’s cause, now on the ballot', loses: 'the major party whose voters it draws away',
      why: 'A third ticket is in the race. The major parties’ strategists are counting which of them it will hurt more.',
      next: [['The third ticket will draw votes from the voters who share its cause.', 'coldwar/voters.py:cue']],
      record: 'In the record, third tickets (two in 1948, one each in 1968, 1980 and 1992) drew from one major party’s base and could swing the result.' },
    china: { why: 'China has a Communist government. In Washington the question is already “who lost China?”',
      next: [['China’s line toward Moscow and Washington will come to the President’s desk.', 'coldwar/uscn.py:recognize']],
      record: 'In the record, the Communist victory in China in 1949 set off a “who lost China” fight in Washington.' },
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
    new_administration_attempts_resolution: 'program',   // v1.76 (Labor_Run_Notes §9): the program and its verdict
    attempt_fails_restore_profits: 'verdict',
    attempt_on_president: 'attempt',   // v1.78 (M2)
    two_term_amendment_ratified: 'am22',   // v1.78 (PrimPlay 50)
  };
  /* v1.78 (the identity build, part 1): the failed attempt and the two-term amendment */
  SP.attempt = { why: 'For a few minutes the country did not know whether it still had a President. Congress passes a resolution of thanks; the Secret Service doubles his guard.',
    next: [['The country may rally to him for a while: the next polls will tell.', 'coldwar/identity.py:attempt']],
    wins: 'the President, for the moment', loses: 'no organized interest',
    record: 'In the record, attempts on Presidents (1950, twice in 1975, 1981) rallied the country once and not the other times.' };
  SP.am22 = { why: 'No man may now be elected President more than twice. Its backers call it a guard against one-man rule; its opponents call it a punishment aimed at a dead President’s party.',
    next: [['From now on a man elected twice cannot run again, and one who served more than two years of another’s term can be elected only once.', 'coldwar/identity.py:term_ok']],
    wins: 'the conservatives who sent it to the states', loses: 'the New Deal’s loyalists',
    record: 'In the record, the Twenty-second Amendment was ratified in 1951.' };
  /* v1.76 (Labor_Run_Notes §9): the new administration's program at the inauguration, and the verdict on it */
  SP.program = { why: 'The order’s crisis is the question of the day: profits are down, prices are up, and the old bargain no longer holds. Whoever’s program wins will set the terms for a generation.',
    next: [['The verdict comes in about two years: whether profits recover under the program.', 'coldwar/orders.py:test'],
      ['If it works, a new order is founded on its terms, and the opposition will have to run within it.', 'coldwar/orders.py:install'],
      ['If it fails, the crisis drags on and the next administration tries again.', 'coldwar/orders.py:attempt']],
    wins: 'the program’s backers, if it works', loses: 'its opponents, if it works' };
  SP.verdict = { why: 'The program’s backers promised a recovery; the figures say it has not come. Its enemies say they warned of it.',
    next: [['The crisis drags on: the next administration will attempt a resolution of its own.', 'coldwar/orders.py:attempt'],
      ['A failed program is a setback for the side that backed it, and a win for the side that fought it.', 'coldwar/response.py:reckoning']],
    wins: 'the program’s opponents', loses: 'the program’s backers' };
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
  function stepsBefore(R, e, quiet) {
    const cat = ((R.ev || []).find((x) => x[1] === e.kind) || [])[2];
    const prior = (R.ev || []).filter((x) => x[0] <= e.year && x[0] >= e.year - 4 && x[2] === cat && x[4] !== e.text && x[3] >= 2).slice(-4);
    return prior.length ? h('ul', { class: 'cw-p', style: 'margin:2px 0 0;padding-left:1.1em', 'data-chronicle': '' }, prior.map((x) => h('li', {}, `${x[0]}: ${sent(x[4])}`))) : quiet ? null : h('p', { class: 'cw-note', 'data-fallback': '' }, 'It came without warning in the chronicle.');
  }
  /* v1.74 (PrimPlay 55 f): "how it came to this" draws first on the trigger's own conditions in words (the bridge's
     news.fight; a third ticket's cause; a tier's rule; the oath's circumstances), then on the run's chronicle; "without
     warning" only when neither has anything */
  function trigger(R, m, e) {
    const lines = (m.fight || []).concat(m.kind === 'third' ? [] : (m.why || {}).lines || []).concat(m.rule && m.rule.rule ? [m.rule.rule] : [])
      .concat(m.trig || []);
    const before = stepsBefore(R, e, true);
    if (!lines.length && !before) return h('p', { class: 'cw-note', 'data-fallback': '' }, 'It came without warning in the chronicle.');
    return h('div', {}, lines.length ? h('ul', { class: 'cw-p', style: 'margin:2px 0 0;padding-left:1.1em', 'data-trigger': '' }, lines.map((t) => h('li', {}, sent(t)))) : null, before);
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
    /* v1.74 (55 w): the banner is the story's first clause, the lead adds the rest; where there is no rest, the lead is
       the first line of what the country is saying, so no sentence prints twice */
    const fullT = sent(e.text).replace(/\.$/, ''), cut = fullT.split(/[;:]\s/)[0];
    const title = isLaw ? `${(e.data || {}).name || 'The bill'} ${failed ? 'is defeated' : 'becomes law'}` : cut;
    const why1 = String(T.why || '').split(/(?<=\.)\s/);
    const leadOwn = isLaw || cut.length < fullT.length - 3;
    const leadText = leadOwn ? sent(e.text) : `${y}. ${why1[0] || ''}`;
    const whyText = leadOwn ? T.why : why1.slice(1).join(' ') || T.why;
    const fight = isLaw ? lawFight(R, y, e) : null;
    const st = fight && fight.b ? { gains: fight.b.gains, loses: fight.b.loses } : {};
    const sd7 = m.sides77 || e.sides77 || null;   // v1.77 (R8): the engine's sides where the kind has no record of its own
    const T7 = Object.assign({}, T);
    if (!isLaw && sd7 && sd7.wins && (!T.wins || m.sides77 || /tier/.test(key))) { T7.wins = sd7.wins.map(plainGroup).join(', '); T7.loses = sd7.loses.map(plainGroup).join(', '); }
    const noneWhy = sd7 && sd7.none ? `No side clearly: ${sd7.none}.` : 'No side clearly.';
    const lw = isLaw && !(st.gains || st.loses) && sd7 && sd7.wins ? sd7 : null;   // v1.77 (R8): a law with no record of its own
    const wins = isLaw ? (lw ? lw.wins : failed ? st.loses : st.gains) : null, loses = isLaw ? (lw ? lw.loses : failed ? st.gains : st.loses) : null;
    const moved = sidesMoved(R, y);
    const ans = m.answered && m.answered.answer ? `Your answer: ${clean(m.answered.answer)}.` : null;
    return art('setpiece', 'A turning point',
      ...headOf(R, y, LAB.setpiece, title, failed ? 'DEFEATED' : 'TURNING POINT'),
      h('p', { class: 'cw-p cw-lead', 'data-part': 'lead' }, leadText), ans ? h('p', { class: 'cw-label' }, ans) : null,
      extra || null,
      h('h3', {}, isLaw ? 'The fight' : 'How it came to this'), h('div', { 'data-part': 'fight' }, fight ? fight.box : trigger(R, m, e)),
      h('h3', {}, 'Why it matters'), h('p', { class: 'cw-p', 'data-part': 'why' }, whyText),
      h('h3', {}, 'Who wins and who loses'), h('div', { 'data-part': 'sides' },
        h('p', { class: 'cw-p', style: 'margin:0', 'data-wins': '' }, h('b', {}, 'Wins: '), (wins && wins.length ? CW.sentence((Array.isArray(wins) ? wins : [wins]).map(plainGroup).join(', ')) : T7.wins ? sent(T7.wins) : noneWhy)),
        h('p', { class: 'cw-p', style: 'margin:2px 0 0', 'data-loses': '' }, h('b', {}, 'Loses: '), (loses && loses.length ? CW.sentence((Array.isArray(loses) ? loses : [loses]).map(plainGroup).join(', ')) : T7.loses ? sent(T7.loses) : noneWhy)),
        sd7 && (sd7.changes || []).length ? h('p', { class: 'cw-p', style: 'margin:4px 0 0', 'data-changes': '' }, h('b', {}, 'What changes: '), CW.sentence(sd7.changes.join('; '))) : null,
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
      /* v1.74 (PrimPlay 55 b): the economy in full phrases, the rail's words */
      cell('Prices', `up ${(+ex.inflation).toFixed(1)}% a year${arrow(ex.inflation, pex.inflation, '↑', '↓')}`),
      cell('Jobs', `${(+ex.unemployment).toFixed(1)}% out of work${arrow(ex.unemployment, pex.unemployment, '↑', '↓')}`),
      cell('Growth', `growth ${(+ex.growth).toFixed(1)}%${arrow(ex.growth, pex.growth, '↑', '↓')}`),
      cell('Tension', v.words.tension + (pv.words && pv.words.tension !== v.words.tension ? ` (was ${pv.words.tension})` : '')),
      cell('The order', v.words.order), cell('Capital’s mood', v.words.capital));
  }
  const SKIP = new Set(['note', 'tripwire', 'standing_applied', 'program_applied']);   // v1.92: the program's own resolutions too
  M.PAPERS.paper = (R, m) => {
    const y = m.year;
    (PLAY().papers = PLAY().papers || {})[y] = m;
    /* v1.74 (PrimPlay 55 cc): a covert action never prints while it is secret: its public form (the theater's outcome
       without the covert clause) prints instead, or nothing, and the action goes to the eyes-only briefing below; every
       theater story says where the theater now stands. (p): a story that records your own answer leads the page. */
    const cov = new Map((m.covert || []).map((c) => [c.text, c]));
    const pubText = (e) => (cov.has(e.text) ? cov.get(e.text).pub : e.text);
    const thStat = m.theaters || {};
    const withStatus = (t) => { const k = Object.keys(thStat).find((n) => String(t).includes(n)); return k && thStat[k] && !/prevails|holds|wins|falls|ends/i.test(t) ? `${String(t).replace(/\.$/, '')}. Where it stands now: ${thStat[k]}.` : t; };
    const evs = (m.events || []).filter((e) => !SKIP.has(e.kind) && e.text && pubText(e)).map((e) => Object.assign({}, e, { text: withStatus(pubText(e)) }))
      .sort((a, b) => (b.lead ? 1 : 0) - (a.lead ? 1 : 0) || (b.impact || 0) - (a.impact || 0));
    const yoursIdx = new Set((m.yours || []).map((e) => pubText(e)));
    const top = evs[0], notYours = evs.slice(1).filter((e) => !yoursIdx.has(e.text)), front = notYours.slice(0, 3), rest = notYours.slice(3);   // v1.74 (55 w): a story prints once
    const big = rest.filter((e) => (e.impact || 0) >= 4), small = rest.filter((e) => (e.impact || 0) < 4);
    /* the desk's dispatches belong to the latest paper only (a paper printed for a year already run carries none), and
       they are the staff's, not the press's: v1.74 (55 aa, cc) */
    const latest = !PLAY().req || (m.year >= (PLAY().req.year || 0));
    const tells = latest ? ((PLAY().req && PLAY().req.tells) || []) : [];
    return art('paper', 'The morning paper',
      S.mast(R, y, 'Situation'),
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, `The morning paper · New Year, ${y}`), h('span', { class: 'cw-stamp' }, 'EXTRA')),
      top ? h('h1', { class: 'cw-h1 p-banner', 'data-part': 'banner', 'data-story': '' }, sent(top.text).replace(/\.$/, '')) : h('h1', { class: 'cw-h1 p-banner' }, `A quiet year ends; ${y} begins`),
      front.length ? h('div', { class: 'p-cols', 'data-part': 'front' }, front.map((e) => h('div', { class: 'p-clip' }, h('p', { class: 'cw-p', style: 'margin:0', 'data-story': '' }, sent(e.text))))) : null,
      h('h2', { class: 'cw-h2', style: 'margin-top:14px' }, 'What came of your decisions'),
      h('div', { 'data-part': 'yours' }, (m.yours || []).filter((e) => pubText(e)).length ? m.yours.filter((e) => pubText(e)).map((e) => {
        /* v1.74 (55 o, the single paper's interim): the story carries a "Follows your …" tag, and good or bad news for the
           President is marked on the story itself: a ▲ or ▼ by it and the outline's tint, so it reads without colour;
           (t): "you" only for your own answers, "your staff" for the desk under your standing order */
        const t = tone(pubText(e)), by = e.by || {};
        const tag = by.desk ? 'Follows your standing order: your staff decided it' : `Follows your ${by.year} answer: ${clean(by.answer)}`;
        return h('div', { class: 'p-clip p-tag ' + (t === 'good news' ? 'p-good' : t === 'bad news' ? 'p-bad' : ''), 'data-yours': '', 'data-tone': t || '' },
          h('p', { class: 'p-tagline', style: 'margin:0' }, t ? h('span', { class: 'p-mark', 'aria-label': t }, t === 'good news' ? '▲' : '▼') : null, ' ', tag),
          h('p', { class: 'cw-p', style: 'margin:2px 0 0', 'data-story': '' }, sent(withStatus(pubText(e))), t ? h('span', { class: t === 'good news' ? 'good' : 'bad' }, t === 'good news' ? 'good news for the President' : 'bad news for the President') : null));
      }) : h('p', { class: 'cw-note' }, 'Nothing you decided came to a head since the last paper.'),
      (m.line_changes || []).filter((l) => l && l.family && l.was && l.stance).map((l) => h('p', { class: 'cw-p p-clip', 'data-linechange': '' }, `The President changes his ${l.family}: from “${l.was}” to “${l.stance}”${l.adapting ? ', after conditions changed' : ', with nothing new to point to'}.`))),
      strip(R, y),
      (m.rungs || []).length ? h('div', { 'data-part': 'stand' }, h('h2', { class: 'cw-h2' }, 'Where they stand'),
        m.rungs.map((r) => h('p', { class: 'cw-p p-clip' }, `${r.side} ${r.does} (it ${CW.word('rungs', r.was)} a year ago).`))) : null,
      (m.moods || []).length ? h('p', { class: 'cw-note', 'data-part': 'moods' }, m.moods.map((x) => `${x.side}: ${x.word}.`).join(' ')) : null,
      big.length ? [h('h2', { class: 'cw-h2' }, 'The other news'), h('div', { 'data-part': 'other' }, big.map((e) => h('p', { class: 'cw-p', style: 'margin:4px 0', 'data-story': '' }, sent(e.text))))] : null,
      small.length ? h('details', { 'data-part': 'more' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:8px 0' }, `More news (${small.length})`), small.map((e) => h('p', { class: 'cw-p', style: 'margin:4px 0', 'data-story': '' }, sent(e.text)))) : null,
      tells.length ? h('details', { 'data-part': 'desk' }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:8px 0' }, 'From the desk'), tells.map((t) => h('p', { class: 'cw-p', style: 'margin:4px 0' }, clean(t)))) : null,
      (m.top || []).length ? h('p', { class: 'cw-note', 'data-part': 'mind' }, `On the country’s mind: ${m.top.join(', ')}.`) : null,
      (m.lines_moscow || []).length ? h('div', { 'data-part': 'powers' }, h('h2', { class: 'cw-h2' }, 'World affairs'), m.lines_moscow.map((l) => h('div', { class: 'p-clip', 'data-powerline': l.power },
        h('p', { class: 'cw-p', style: 'margin:0' }, h('b', {}, `${l.power} changes course: `), `the new line is ${l.line}, where it was ${l.was}.`,
          l.verdict ? ` The new leadership’s verdict on the old: ${l.verdict}.` : '', l.abroad ? ` Abroad: ${l.abroad}.` : ''),
        h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, /coexistence|thaw|new thinking|reform/.test(l.line) ? 'Washington’s doves call it a chance to talk; the hawks call it a trick to buy time.'
          : 'The hawks say it proves what they warned of; the doves fear an arms race without end.')))) : null,
      h('h2', { class: 'cw-h2' }, 'On the docket'), h('ul', { class: 'cw-p', 'data-part': 'docket', style: 'padding-left:1.1em' }, (m.docket || []).length ? m.docket.map((t) => h('li', {}, t)) : h('li', {}, 'Nothing scheduled that the desk knows of.')),
      (m.covert || []).length ? h('div', { class: 'cw-box p-eyes', 'data-part': 'briefing', role: 'note' },
        h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Eyes only · for the President · not for the papers'), h('span', { class: 'cw-stamp' }, 'CLASSIFIED')),
        h('p', { class: 'cw-data', style: 'margin:4px 0' }, 'From the Director: the operations of the past year, as the agency reports them.'),
        m.covert.map((c) => h('p', { class: 'cw-data', 'data-covert': '', style: 'margin:2px 0' }, sent(c.text))),
        h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, 'None of this is public. It reaches the papers only if it leaks or Congress digs it out.')) : null);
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
  const MIDLOSS = 'A President’s party usually loses about two dozen House seats at the midterm.';   // v1.74 (55 n): the period's own yardstick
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
        /* v1.76 (Fix4 §7 item 1): the four half-circles are drawn when opened, so the paper itself stays under 50 ms */
        lazy('The House, before and after (half-circles)', () => h('div', { class: 's-boxes' }, S.houseHemi(R, y, `The House before · elected ${y - 2}`, y - 2), S.houseHemi(R, y, `The House after · elected ${y}`, y)), { 'data-part': 'seats' }),
        lazy('The Senate, before and after (half-circles)', () => h('div', { class: 's-boxes' }, S.senateHemi(R, y, { title: 'The Senate before', e: y - 2 }), S.senateHemi(R, y, { title: 'The Senate after', e: y })), { 'data-part': 'senate' }),
        h('p', { class: 'cw-p', 'data-part': 'changes' }, 'Change by group in the House: ' + (fchg.length ? fchg.map(([f, d]) => `${CW.nm('factions', f)} ${word(d)}`).join(', ') : 'none') + '.'),
        h('h3', {}, 'The mood'), v ? h('p', { class: 'cw-p', 'data-part': 'mood' }, `Approval going in: ${v.estimate.approval.value} ±${v.estimate.approval.band}. The economy: ${CW.econPhrase ? CW.econPhrase(v.exact) : ''}. ${MIDLOSS}`) : null,
        h('h3', {}, 'Where it moved'), lazy('The House by state, on the map', () => (S.chamberMap ? S.chamberMap(R, y) : null), { 'data-part': 'map' }),
        h('h3', {}, 'What it means'), h('p', { class: 'cw-p', 'data-part': 'means' }, `For his agenda the President now has ${S.majorityWordAt(R, y, party) || 'an uncertain Congress'}.` +
          (lead('D') ? ` The largest Democratic group is now the ${lead('D')}` : '') + (lead('R') ? `; the largest Republican group the ${lead('R')}.` : '.')),
        h('h3', {}, 'The commentary'), h('div', { class: 'cw-box', 'data-part': 'commentary' },
          h('p', { class: 'cw-p', style: 'margin:0' }, `By the usual yardstick this was ${g} for the President’s party.`),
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
    d.addEventListener('toggle', () => {
      if (d.open && d.children.length < 2) {
        const x = make();
        if (!x) return;
        /* v1.76: a lazily drawn section keeps the stop's rule that no sentence prints twice (55 w): a note already on the
           paper, or one the section repeats (the two half-circles' shared notes), prints once */
        const art = d.closest('article') || document;
        const seen = new Set(Array.from(art.querySelectorAll('p')).map((p) => p.textContent.replace(/\s+/g, ' ').trim()));
        for (const p of Array.from(x.querySelectorAll('p'))) { const t = p.textContent.replace(/\s+/g, ' ').trim(); if (t.length >= 30 && seen.has(t)) p.remove(); else seen.add(t); }
        d.appendChild(x);
      }
    });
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
      m.trig = ['Congress passed the bill against the President’s wishes.', 'He vetoed it, and both houses voted again on whether to make it law anyway.'];
      return setpiece(R, m, { year: y, kind: 'note', text: `${billName(b.key)} ${head}.`, data: {} }, h('div', {}, kids));
    }
    return art('veto', LAB.veto, ...headOf(R, y, LAB.veto, `${billName(b.key)} ${head}`), ...kids);
  };

  /* ------------------------------------------------------------------------------------------ 40 d, 46 c: a tier, 29 b: a third ticket */
  M.PAPERS.tier = (R, m) => {
    const r = m.rule || {}, y = m.year;
    const t = `${CW.nm('fractions', m.fraction)} ${m.now === 'Veto' ? 'now holds a veto' : m.was === 'Veto' ? 'loses its veto' : `now ${CW.nm('tiers', m.now)}`}`;
    const c7 = m.cause77 || null, sd7 = m.sides77 || null;   // v1.77 (R24 a, R25 a, R8): the cause, and the sides across from it
    const kids = [h('p', { class: 'cw-p cw-lead' }, c7 && c7.line ? c7.line : `${CW.nm('fractions', m.fraction)}: from “${CW.nm('tiers', m.was)}” to “${CW.nm('tiers', m.now)}”.`),
      c7 && c7.line ? h('p', { class: 'cw-note', 'data-tier-cause': c7.kind }, `${CW.nm('fractions', m.fraction)}: from “${CW.nm('tiers', m.was)}” to “${CW.nm('tiers', m.now)}”.`) : null,
      r.rule ? h('p', { class: 'cw-p', 'data-part': 'rule' }, r.rule) : null, r.reads ? h('p', { class: 'cw-p' }, r.reads) : null];
    if (m.setpiece) return setpiece(R, m, { year: y, kind: 'organized_business_now_holds', text: t + '.', data: {} }, h('div', {}, kids));
    if (sd7 && sd7.wins) kids.push(h('div', { 'data-part': 'sides' }, h('p', { class: 'cw-p', style: 'margin:0', 'data-wins': '' }, h('b', {}, 'Wins: '), CW.sentence(sd7.wins.map(plainGroup).join(', '))),
      h('p', { class: 'cw-p', style: 'margin:2px 0 0', 'data-loses': '' }, h('b', {}, 'Loses: '), CW.sentence(sd7.loses.map(plainGroup).join(', ')))));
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
      w.horizon ? h('p', { class: 'cw-note', style: 'margin:4px 0 0' }, `What each choice sets in motion plays out ${w.horizon}.`) : null,   // v1.74 (55 n): the precedent waits for the run's end
      w.part ? h('p', { class: 'cw-note', style: 'margin:4px 0 0', 'data-part': 'yourpart' }, h('b', {}, 'Your part: '), w.part) : null);
  }
  /* v1.74 (PrimPlay 55 v): when the President's top options sit within the margin, the card names them, each with its
     reason, and marks the rest "unlike him"; only when every option is within it does it read "No lean" */
  /* v1.77 (Review_v176 R13, Labor_Run_Notes §23 a): never "no lean". A close call names the options and why each fits
     him; when his positions don't decide, the next signal there is (his own record, his party's centre, his wing's
     backers), said as such; the war line's stance card by the ladder's rule, and positions pulling both ways said in words */
  function leanLine(ex, labels) {
    const l = ex && ex.lean;
    if (!l) return null;
    const nm = (i) => clean(String(labels[i] || (l.kind === 'ladder' ? 'step ' + i : 'option ' + (i + 1))).split(': now,')[0]);
    if (l.close && (l.near || []).length) {
      const names = l.near.map((x) => nm(x.i));
      const head = l.signal ? h('p', { style: 'margin:0' }, h('b', {}, sent(l.signal)), l.decider === 'both' ? ` On this one he could go either way between ${names.join(names.length > 2 ? ', ' : ' and ')}.` : '')
        : h('p', { style: 'margin:0' }, h('b', {}, 'He could go either way between '), names.join(names.length > 2 ? ', ' : ' and ') + '.');
      return h('div', { class: 'p-lean', 'data-lean': l.decider || 'close' }, head,
        h('ul', { style: 'margin:2px 0 0;padding-left:1.1em' }, l.near.map((x) => h('li', { 'data-near': String(x.i) }, `${nm(x.i)}: ${x.reason}.`))),
        (l.tip || []).length ? h('p', { class: 'cw-note', style: 'margin:2px 0 0', 'data-tip': '' }, `What would tip it: ${l.tip.join('; ')}.`) : null,
        l.pick !== undefined && l.pick !== null && l.decider !== 'both' ? h('p', { class: 'cw-note', style: 'margin:2px 0 0', 'data-lean-pick': String(l.pick) }, `So he leans to ${nm(l.pick)}.`) : null);
    }
    const why = l.reason || 'it fits his positions';
    return h('p', { class: 'p-lean', 'data-lean': l.decider || '' }, h('b', {}, 'The President leans: '), `${nm(l.top)}${l.kind === 'ladder' ? '' : '.'} ${l.kind === 'ladder' ? `(${why}).` : `Why: ${why}.`}`);
  }
  /* v1.77 (Review_v176 R19): "His record" reads only the sitting President's own lines; a line set by a predecessor that
     is still in force is labelled inherited, and never counts as his for "changes his line" */
  function recordLine(ex, chosenKey) {
    const r = ex && ex.record;
    if (!r) return null;
    const fam = CW.nm('families', r.family) || r.famname || r.family;
    const own = r.stance !== undefined && r.stance !== null;
    const changes = own && chosenKey && chosenKey !== r.stance;
    const earlier = (r.mine || []).filter((m) => !(own && m[0] === r.year && m[1] === r.label));
    return h('div', { class: 'p-lean', 'data-record': own ? 'own' : 'inherited' },
      own ? h('p', { style: 'margin:0' }, h('b', {}, 'His record: '), `in ${r.year} he set the ${fam} at “${r.label}”.`) : null,
      earlier.length ? h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, `${own ? 'Earlier' : 'His record'} in his presidency: ${earlier.map((m) => `${m[0]}, “${m[1]}”`).join('; ')}.`) : null,
      r.inherited ? h('p', { class: own ? 'cw-note' : '', style: 'margin:2px 0 0', 'data-inherited': String(r.inherited.year || '') }, h('b', {}, 'Inherited: '),
        `the line set ${r.inherited.by ? `by President ${r.inherited.by} ` : ''}in ${r.inherited.year}, “${r.inherited.label}”, is still in force.`) : null,
      changes ? h('p', { class: 'p-warn' }, r.tripped ? 'This changes his line. Conditions have changed, so it reads as adapting.' : 'This changes his line with nothing new to point to.') : null);
  }
  /* v1.74 (PrimPlay 55 q, s): "What each option does" keeps only what moves in the world (→) and, for a two-step
     choice, what comes next; who gains and who loses is the "who" view's alone */
  /* v1.77 (Review_v176 R21): each option's line names what it moves (the bridge's words from its stakes record and its
     callback; a later effect says so), never the old filler; an option that moves nothing beyond who gains and loses
     has no line, and with none the box is left out */
  function doesBox(options, sel, fmt, mv) {
    const rows = options.map((o, i) => {
      const st = o.stakes || {};
      const ws = mv && mv[i] ? mv[i].map(([t, later]) => (later && !/\b(year|term|later|next|over|while|until|from|if|once)\b/i.test(t) ? 'in time: ' + t : t))
        : CW.moves(st.moves || {}).concat(CW.clientBand ? CW.clientBand(st.moves || {}) : []);
      const nx = /^What comes next/.test(String(st.does || '')) ? st.does : null;
      return { o, i, ws, nx };
    });
    if (!rows.some((r) => r.ws.length || r.nx)) return null;
    return h('div', { class: 'cw-box', 'data-does': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'What each option does'),
      h('dl', { class: 'p-does' }, rows.filter((r) => r.ws.length || r.nx).map(({ o, i, ws, nx }) => [h('dt', { style: i === sel ? 'text-decoration:underline' : null }, fmt ? fmt(o, i) : o.label),
        h('dd', { 'data-moves': String(ws.length) }, ws.length ? h('span', { class: 'p-moves' }, ws.map((x) => h('span', { class: 'p-mv' }, '→ ' + x))) : null,
          nx ? h('span', { class: 'p-next', 'data-next': '' }, ' ' + CW.sentence(nx)) : null)])));
  }
  /* v1.74 (PrimPlay 55 q): one "who" view. Rows: the organized interests (the stance matrix's fractions) and every voter
     group or movement an option's stakes name; columns: the options; each cell ▲ (gains, favours it), ▼ (loses, opposes
     it) or blank; each row with the group's present stance and how close it is to its next step. The marks carry the
     meaning without colour; the tints only echo them. */
  const norm = (t) => String(t || '').toLowerCase().replace(/^the /, '').replace(/[’']s\b/g, '').trim();
  /* v1.76 (Labor_Run_Notes §18): the "who" view simplified. Rows grouped by side under small headings (Capital · Labor ·
     The state · The South's old order · Movements · Voters), so the side is said once; one status mark per row (a V
     badge for a group holding a veto, ⚠ when it is near breaking point), its tier, rung and margin one tap away in the
     row's own card; only the rows an option moves (▲ or ▼ on at least one), most affected first, at most six, the rest
     with the extra groups and the "if you sign" lines under one "Show all (N)"; ▲▲/▼▼ where the stakes record and the
     group's own mark agree; the arrows brighter. The same on standing-order cards. */
  const SIDE_HEAD = { CAP: 'Capital', LAB: 'Labor', SEC: 'The state', SOU: 'The South’s old order', MOV: 'Movements', VOT: 'Voters' };
  const SIDE_ORDER = ['CAP', 'LAB', 'SEC', 'SOU', 'MOV', 'VOT'];
  function whoView(options, sel, actors, year, titleCol, extraFold) {
    const R = S.data.runs.live || {}, x = ((R.years || {})[String(year)] || {}).x73 || {};
    const sideOf = (fr) => { const fs = FR(); return Object.keys(fs).find((k) => fs[k].actors.includes(fr)); };
    const rows = [];
    const fracs = Object.entries(actors || {}).filter(([, a]) => a.tier && a.tier !== 'Excluded');
    const named = (i, key) => list(((options[i] || {}).stakes || {})[key]).map(plainGroup);
    for (const [name, a] of fracs) {
      const n0 = norm(CW.nm('fractions', name));
      const cells = options.map((o, i) => {
        const mk = ((a.cells || [])[i] || {}).mark;
        const g = named(i, 'gains').some((t) => norm(t).includes(n0)), l = named(i, 'loses').some((t) => norm(t).includes(n0));
        const up = g || mk === 'preferred', dn = l || mk === 'objects' || mk === 'acts against you';
        return up && !dn ? (g && mk === 'preferred' ? 'up2' : 'up') : dn && !up ? ((l && /objects|acts against/.test(mk || '')) || mk === 'acts against you' ? 'dn2' : 'dn') : '';
      });
      const sd = sideOf(name), f = sd ? (x.fr || {})[sd] : null;
      const tr = ((x.tiers || {})[name] || {});
      rows.push({ side: sd || 'CAP', name: CW.nm('fractions', name), cells, veto: a.tier === 'Veto', near: !!(f && /breaking/.test(f.band || '')),
        detail: [`${CW.nm('fractions', name)} ${CW.nm('tiers', a.tier)}.`, tr.rule || null, f ? `${f.side} now ${CW.word('rungs', f.rung)}${f.band ? ` (${f.band})` : ''}.` : null].filter(Boolean) });
    }
    const seen = new Set(rows.map((r) => norm(r.name)));
    const others = [];
    options.forEach((o, i) => { for (const k of ['gains', 'loses']) for (const t of named(i, k)) { const n = norm(t); if (n && !seen.has(n) && ![...seen].some((s0) => n.includes(s0)) && !others.includes(t)) { others.push(t); seen.add(n); } } });
    const blocs = CW.names().blocs || {};
    for (const t of others.slice(0, 8)) {
      const cells = options.map((o, i) => (named(i, 'gains').includes(t) ? 'up' : named(i, 'loses').includes(t) ? 'dn' : ''));
      const b = Object.keys(blocs).find((k) => norm(t).includes(norm(typeof blocs[k] === 'string' ? blocs[k] : blocs[k].name)));
      const md = b ? ((x.minds || {})[b] || {}).mood : null;
      rows.push({ side: b ? 'VOT' : 'MOV', name: CW.sentence(t).replace(/\.$/, ''), cells, extra: true, detail: md && md.length ? [`Its mood: ${md.join('; ')}.`] : [] });
    }
    if (!rows.length) return null;
    const weight = (r) => r.cells.reduce((a, c) => a + (c ? (c.endsWith('2') ? 2 : 1) : 0), 0) + (r.cells[sel] ? 1 : 0);
    const moved = rows.filter((r) => r.cells.some(Boolean)).sort((a, b) => weight(b) - weight(a));
    const shown = moved.filter((r) => !r.extra).slice(0, 6);
    if (shown.length < 6) shown.push(...moved.filter((r) => r.extra).slice(0, 6 - shown.length));
    const rest = rows.filter((r) => !shown.includes(r));
    const n = options.length;
    const grid = (list0, label) => {
      const g = h('div', { class: 'cw-matrix p-who', style: { gridTemplateColumns: `minmax(0,1fr) repeat(${n}, 26px)` }, role: 'table', 'aria-label': label },
        h('span', { class: 'hd first cw-label', role: 'columnheader' }, titleCol || 'Option'),
        options.map((o, i) => h('span', { class: 'hd' + (i === sel ? ' on' : ''), role: 'columnheader', title: o.label }, String(i + 1))));
      for (const sd of SIDE_ORDER) {
        const rs = list0.filter((r) => r.side === sd);
        if (!rs.length) continue;
        g.appendChild(h('span', { class: 'p-whohd cw-label', role: 'rowheader', style: { gridColumn: `1 / span ${n + 1}` }, 'data-who-side': sd }, SIDE_HEAD[sd]));
        for (const r of rs) {
          const card = r.detail && r.detail.length ? h('details', { class: 'p-whocard' }, h('summary', { 'data-who-name': '' }, r.name,
            r.veto ? h('span', { class: 'p-vbadge', title: 'holds a veto', 'aria-label': 'holds a veto' }, 'V') : null,
            r.near ? h('span', { class: 'p-nearmark', title: 'near breaking point', 'aria-label': 'near breaking point' }, '⚠') : null),
            r.detail.map((t) => h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, t)))
            : h('p', { 'data-who-name': '' }, r.name);
          g.appendChild(h('div', { class: 'nm' + (r.near ? ' p-nearrow' : ''), role: 'rowheader', 'data-who-row': '' }, card));
          r.cells.forEach((c, i) => g.appendChild(h('span', { class: 'c' + (i === sel ? ' on' : '') + (c ? ' p-' + c.replace('2', '') : '') + (c.endsWith('2') ? ' p-strong' : ''), role: 'cell',
            'aria-label': c.startsWith('up') ? (c === 'up2' ? 'gains much' : 'gains') : c.startsWith('dn') ? (c === 'dn2' ? 'loses much' : 'loses') : 'not much moved' },
            c === 'up' ? '▲' : c === 'up2' ? '▲▲' : c === 'dn' ? '▼' : c === 'dn2' ? '▼▼' : '')));
        }
      }
      return g;
    };
    const box = h('div', { class: 'cw-box', 'data-who': '' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Who gains, who loses'),
      h('p', { class: 'cw-note', style: 'margin:4px 0 8px' }, '▲ gains or favours it; ▼ loses or opposes it (doubled: by a lot). V: holds a veto. ⚠: near breaking point. Tap a name for where it stands.'),
      shown.length ? grid(shown, 'Who gains and who loses, by option') : h('p', { class: 'cw-note', 'data-who-none': '' }, 'No organized group is much moved either way.'),
      options.map((o, i) => h('p', { class: 'cw-note', style: 'margin:2px 0 0', 'data-col': String(i + 1) }, `${i + 1}: ${o.label}`)));
    const fold = (rest.length || (extraFold || []).length) ? h('details', { class: 's-fold', 'data-who-all': String(rest.length) }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, `Show all (${rest.length + shown.length})`),
      rest.length ? grid(rest, 'The other groups') : null, extraFold && extraFold.length ? h('div', {}, h('p', { class: 'cw-label', style: 'margin:6px 0 2px' }, 'Why each stands where it does'), extraFold) : null) : null;
    if (fold) box.appendChild(fold);
    return box;
  }
  /* v1.77 (Review_v176 R23, Labor_Run_Notes §21): the rows from the engine's own groups, computed for every option (the
     bridge's fix6.who): the four organized interests and two or three voter groups an option moves most, by their plain
     names, grouped by side; the stakes record's own groups as notes in the row's tap card; on a war line, the theater's
     rent holder and the antiwar side with their reasons. An option nothing moves says so. */
  function whoView77(w, options, sel, year, titleCol, extraFold) {
    if (!w) return null;
    const R = S.data.runs.live || {}, x = ((R.years || {})[String(year)] || {}).x73 || {};
    const fs = FR(), sideOf = (nm) => Object.keys(fs).find((k) => fs[k].actors.includes(nm));
    const n = options.length;
    const deco = (r) => {
      const nm = r.key.startsWith('fr:') ? r.key.slice(3) : null, sd = nm ? sideOf(nm) : null, f = sd ? (x.fr || {})[sd] : null;
      const tr = nm ? ((x.tiers || {})[nm] || {}) : {};
      const near = !!(f && /breaking/.test(f.band || ''));
      const detail = [r.why ? CW.sentence(`${CW.nm('fractions', r.name) || r.name} ${r.why}`) : null,
        nm && tr.tier ? `${CW.nm('fractions', nm)} ${CW.nm('tiers', tr.tier)}.` : null,
        tr.rule || null, f ? `${f.side} now ${CW.word('rungs', f.rung)}${f.band ? ` (${f.band})` : ''}.` : null,
        (r.notes || []).length ? `Among them: ${r.notes.map(plainGroup).join('; ')}.` : null].filter((t) => t && t.length > 2);
      return Object.assign({}, r, { near, detail, name: r.key.startsWith('fr:') ? CW.nm('fractions', r.name) || r.name : r.name });
    };
    const shown = (w.rows || []).map(deco), rest = (w.rest || []).map(deco);
    const SIDE77 = { CAP: 'Capital', LAB: 'Labor', SEC: 'The state', SOU: 'The South’s old order', MOV: 'Movements', VOT: 'Voters' };
    const grid = (list0, label) => {
      const g = h('div', { class: 'cw-matrix p-who', style: { gridTemplateColumns: `minmax(0,1fr) repeat(${n}, 26px)` }, role: 'table', 'aria-label': label },
        h('span', { class: 'hd first cw-label', role: 'columnheader' }, titleCol || 'Option'),
        options.map((o, i) => h('span', { class: 'hd' + (i === sel ? ' on' : ''), role: 'columnheader', title: o.label }, String(i + 1))));
      for (const sd of ['CAP', 'LAB', 'SEC', 'SOU', 'MOV', 'VOT']) {
        const rs = list0.filter((r) => r.side === sd);
        if (!rs.length) continue;
        g.appendChild(h('span', { class: 'p-whohd cw-label', role: 'rowheader', style: { gridColumn: `1 / span ${n + 1}` }, 'data-who-side': sd }, SIDE77[sd]));
        for (const r of rs) {
          const card = r.detail.length ? h('details', { class: 'p-whocard' }, h('summary', { 'data-who-name': '' }, r.name,
            r.veto ? h('span', { class: 'p-vbadge', title: 'holds a veto', 'aria-label': 'holds a veto' }, 'V') : null,
            r.near ? h('span', { class: 'p-nearmark', title: 'near breaking point', 'aria-label': 'near breaking point' }, '⚠') : null),
            r.detail.map((t) => h('p', { class: 'cw-note', style: 'margin:2px 0 0' }, t)))
            : h('p', { 'data-who-name': '' }, r.name);
          g.appendChild(h('div', { class: 'nm' + (r.near ? ' p-nearrow' : ''), role: 'rowheader', 'data-who-row': r.key }, card));
          r.cells.forEach((c, i) => g.appendChild(h('span', { class: 'c' + (i === sel ? ' on' : '') + (c ? ' p-' + c.replace('2', '') : '') + (c.endsWith('2') ? ' p-strong' : ''), role: 'cell',
            'aria-label': c.startsWith('up') ? (c === 'up2' ? 'gains much' : 'gains') : c.startsWith('dn') ? (c === 'dn2' ? 'loses much' : 'loses') : 'not much moved' },
            c === 'up' ? '▲' : c === 'up2' ? '▲▲' : c === 'dn' ? '▼' : c === 'dn2' ? '▼▼' : '')));
        }
      }
      return g;
    };
    const box = h('div', { class: 'cw-box', 'data-who': '77' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Who gains, who loses'),
      h('p', { class: 'cw-note', style: 'margin:4px 0 8px' }, '▲ gains or favours it; ▼ loses or opposes it (doubled: by a lot). V: holds a veto. ⚠: near breaking point. Tap a name for why.'),
      shown.length ? grid(shown, 'Who gains and who loses, by option') : null,
      options.map((o, i) => h('p', { class: 'cw-note', style: 'margin:2px 0 0', 'data-col': String(i + 1) }, `${i + 1}: ${o.label}`,
        (w.none || []).includes(i) ? h('span', { 'data-who-none': String(i) }, (w.one || []).includes(i) ? ' (it moves only one side: the others are not much moved by this choice)' : ' (no organized interest or voting group is moved by this choice)') : null)));
    const homeless = (w.homeless || []).filter((x) => x[0]);
    if (rest.length || homeless.length || (extraFold || []).length) {
      box.appendChild(h('details', { class: 's-fold', 'data-who-all': String(rest.length) }, h('summary', { class: 'cw-label', style: 'cursor:pointer;padding:6px 0' }, `Show all (${rest.length + shown.length})`),
        rest.length ? grid(rest, 'The other groups') : null,
        homeless.length ? h('p', { class: 'cw-note', style: 'margin:6px 0 0', 'data-who-other': '' }, 'Also named: ' + homeless.map(([t, i, sg]) => `${plainGroup(t)} (${sg > 0 ? '▲' : '▼'} ${i + 1})`).join('; ') + '.') : null,
        extraFold && extraFold.length ? h('div', {}, h('p', { class: 'cw-label', style: 'margin:6px 0 2px' }, 'Why each stands where it does'), extraFold) : null));
    }
    return box;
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
    /* v1.74 (55 q): the "who" view replaces the kit's fraction matrix (its "if you sign" lines folded beneath it) */
    const kitBox = Array.from(side.querySelectorAll('.cw-box')).find((b) => b.querySelector('.cw-matrix'));
    const ifs = kitBox ? Array.from(kitBox.querySelectorAll('.cw-ifsign')) : [];   // v1.76 (§18): folded under the same "Show all"
    const x7 = (ex && ex.x77) || {};
    const who = x7.who ? whoView77(x7.who, card.options, sel, card.year, null, ifs) : whoView(card.options, sel, card.actors, card.year, null, ifs);
    if (who && kitBox) kitBox.replaceWith(who);
    else if (who) side.appendChild(who);
    const db = doesBox(card.options, sel, null, x7.moves);
    if (db) side.prepend(db);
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
    /* v1.74 (55 s): the standing-order card's "who" view, from each line's own stakes record; its "does" keeps the moves */
    const x7 = (ex && ex.x77) || {};
    const who = x7.who ? whoView77(x7.who, rows, sel, r.year, 'Line') : whoView(rows, sel, null, r.year, 'Line');
    if (who) side.prepend(who);
    const db = doesBox(rows, sel, null, x7.moves);
    if (db) side.prepend(db);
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
    /* v1.74 (PrimPlay 55 y): each convention reads its own party's records. The cause of the repeat: the deal, the
       concession to the South and the walkout were the year's first such events, whichever party's they were. */
    const names = (cv.candidates || []).map((c) => c.name);
    const ours = (e) => names.some((n) => n && e[4].includes(n));
    const rm = (R.ev || []).find((e) => e[0] === y && e[1] === 'running_mate' && nom && e[4].includes(nom));
    const deal = ev.find((e) => e[1] === 'releases_delegates_exchange_vice' && ours(e));
    const south = cv.party === 'D' ? ev.find((e) => e[1] === 'bring_south_back_democrats') : null;
    const walk = cv.party === 'D' ? ev.find((e) => e[1] === 'southern_delegates_walk_out') : null;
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
    if (v) lines.push(`The economy on election day: ${CW.econPhrase ? CW.econPhrase(v.exact) : ''}; the President’s approval ${v.estimate.approval.value}.`);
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
