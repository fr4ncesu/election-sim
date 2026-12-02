/* s.8 (P-4b, v1.60): the review sheet for Frances. The choices still open for her review round in one place, each with
   what it is now and a button to where it shows on these screens (the published runs). Not a period document: review
   furniture, like the drawer. */
(function () {
  'use strict';
  const CW = window.CW, h = CW.h, S = CW.S;
  const GALLERY = 'https://claude.ai/artifact/J6Vz5WUdRFoKNJSo2NmmU3';

  /* where(): the first place in the published runs a choice shows, as a state for S.go */
  const runs = () => S.runIds();
  const firstReq = (pred) => { for (const id of runs()) { const r = S.run(id).requests.find(pred); if (r) return { run: id, y: r.year, s: S.screenFor(r), i: r.i }; } return null; };
  const firstYear = (s, pred) => { for (const id of runs()) { const y = S.years(id).find((x) => pred(S.run(id), x)); if (y) return { run: id, y, s, i: null }; } return null; };

  const PLACES = {
    convPre: () => firstReq((r) => r.kind === 'convention' && r.conv && !r.conv.reformed),
    convPost: () => firstReq((r) => r.kind === 'convention' && r.conv && r.conv.reformed && r.conv.season),
    agenda: () => { const p = firstReq((r) => r.kind === 'agenda' && r.agenda); return p && Object.assign(p, { s: 'congress', i: null }); },
    decision: () => firstReq((r) => S.screenFor(r) === 'decision' && r.actors && Object.keys(r.actors).length),
    reask: () => firstReq((r) => !!r.reask),
    desk: () => ({ run: runs()[0], y: 1953, s: 'desk', i: null }),
    night: () => ({ run: runs()[0], y: 1948, s: 'night', i: null }),
    congress: () => ({ run: runs()[0], y: 1963, s: 'congress', i: null }),
    oldline: () => firstYear('congress', (R, y) => { const c = (R.years[String(y)] || {}).cong || {}; return S.rown(R, c.elected) && S.oldLine(R, c.elected, {}).OldR; }),
    coalition: () => ({ run: runs()[0], y: 1962, s: 'coalition', i: null }),
    world: () => ({ run: runs()[0], y: 1962, s: 'world', i: null }),
    memoryEnd: () => { const id = runs()[0], ys = S.years(id); return { run: id, y: ys[ys.length - 1], s: 'memory', i: null }; },
    memory: () => ({ run: runs()[0], y: 1966, s: 'memory', i: null }),
    term: () => firstYear('term', (R, y) => (R.terms || []).some((t) => t[6] === y && t[5] < y)),
    campaign: () => ({ run: runs()[0], y: 1960, s: 'campaign', i: null }),
    ladder: () => firstReq((r) => r.fork === 'crisis_ladder'),
    chinaLadder: () => firstReq((r) => r.fork === 'china_ladder'),
    worldPal: () => firstYear('world', (R, y) => (((((R.years[String(y)] || {}).rd || {}).world || {}).il || {}).pal)),
  };

  const GROUPS = [
    ['P-4a’s display cuts (the UI’s own words over engine figures)', [
      ['The convention’s word band', 'The projection’s leader at 85% or more of the votes needed reads “likely”, at 45% or more “contested”, else “long shot”.', 'convPre'],
      ['The momentum words', 'After reform, a candidate’s delegate share against his standing share: gaining or fading beyond five points, else holding.', 'convPost'],
      ['The gates’ outlook', 'A whip count whose band clears the line reads “likely to clear”, one wholly short “likely to fall short”, else “too close to call”; a committee gate in reach “contested”.', 'agenda'],
      ['The whips’ words', 'Each faction’s lean on a bill: solid no under .15, leans no to .4, split to .6, leans yes to .85, solid yes above.', 'agenda'],
      ['“Past its line”', 'A bill’s eligibility reason names the President’s positions without numbers (“past its line”); published figures keep theirs.', 'agenda']]],
    ['The four departures from the canvas (Frances’s call on the look)', [
      ['Republican seats outlined in ink', 'On the hemicycle, so the ochre seats read in greyscale (the canvas filled them plain).', 'congress'],
      ['The convention tally in the wings’ shades', 'The roll-call board colours each candidate by his wing’s shade (the canvas used two inks).', 'convPre'],
      ['The recorded answer under each paper', 'Recorded runs only: play hides it.', 'decision'],
      ['The drawer above the desk', 'Run, year, width and this sheet: review furniture, like the gallery’s switch.', 'desk']]],
    ['P-3’s cuts on the map', [
      ['Margin bands', 'Safe 15 points and more, likely 5 to 15, lean under 5 (the estimate layer’s own cuts).', 'night'],
      ['Close under 2 points', 'A dashed stamp-red border, held out of the count until the late count.', 'night'],
      ['Turnout tints', 'Four tints at 45, 55 and 60% (the six runs’ states span 24–64%). The turnout lens is on the kit gallery, section 9.', null]]],
    ['The words build: new for this review', [
      ['The foreign leaders’ names', 'Invented, by region (Review decision 1); no surname echoes a real leader of the period. One per pool: East Asia, China “Fang Wenhua”; East Asia, Korea “Han Sung-ho”; Southeast Asia, Vietnam “Giang Van Thanh”; Southeast Asia, Indonesia “Bambang Wiranata”; South Asia “Ghulam Popal”; the Middle East “Karim Azizi”; Africa “André Mbala”; Latin America “Rodrigo Quintana”; Europe “Giorgos Stavrou” (no European theater names a leader yet). East Asia and Southeast Asia each hold two traditions’ lists, so a Korean leader never carries a Chinese name.', 'ladder'],
      ['The crisis briefing', 'One line on every crisis ladder: who the side is, who backs it, why it reaches the desk, from the crisis’s own record (its kind, form, patron, the colonial power, the asset at stake).', 'ladder'],
      ['The advisor notes, rewritten', 'One sentence each, “Do X: because Y”, by a voice named by role in the records. A sample by family. War (the crisis ladder, aid and advisers): “Send aid and advisers: because they stiffen the client and raise its odds without American soldiers.” China (the opening): “Open to Peking: because we gain by being closer to each of them than they are to each other.” Labor (the strike wave): “Settle on labor’s terms: because the wage bargain is the order’s own promise.” Civil (the voting act’s renewal): “Strengthen it with a results test: because dilution, not only denial, is the new barrier.” Monetary (a run on the dollar): “Close the gold window and float: because the dollar is our currency and the allies’ problem.” Congress’s bills (fair employment): “Pass a permanent fair-employment commission: because the right to a job is the first civil right.”', 'decision'],
      ['The ladders’ notes by band', 'Stay out; aid and advisers; covert action and air strikes; ground troops; the nuclear threat: one pair a band, on the theater crisis, China’s civil war and the PLA’s assault.', 'chinaLadder'],
      ['The advisor’s voice on the card', 'The records name each voice by role (“A State Department planner”, “The Joint Chiefs”); the card still speaks in one advisor’s voice, so no wing or faction is named inside a decision card (the vocabulary rule). Show the voice instead?', 'decision'],
      ['The gauges as numbers', 'Approval as its estimate with its band (“54 ±3”); unemployment, inflation and growth as the published figures. The old words stay as the note’s subtitle (approval weak under 40, soft to 50, steady to 60, strong above; growth in recession under 0, slowing to 2, growing to 4.5, booming above). The band’s steps: unemployment at 3, 4.5, 6 and 8%; inflation at 1, 3, 5 and 8%.', 'desk'],
      ['The primaries map', 'After reform the convention’s map fills window by window: each state in its winner’s shade with his initials; a split delegation hatched, its split in the state’s line. Every candidate’s name in the season opens his dossier, so any of them can be made yours.', 'convPost'],
      ['Political time across the term', 'A President’s label changes in the year the order breaks, recovers or is replaced, and both labels show with their years. New words: “repudiative” (an opponent of a failing order who founds none of his own: Skowronek’s reconstructive opportunity missed); a President under whom the other side’s order installs is marked “presided over the installation of the other side’s order”. “Reconstructive” only when his own side’s order installs under him. Revealed at the run’s end on Memory and on the term report alike.', 'memoryEnd'],
      ['Women’s first names', 'Parallel lists of 25, the index drawn as before. A woman’s name only where conditions allow (the women’s movement organized, the party’s nominations reformed, a liberal or left Democratic wing), and there one name in five (the old list’s 5 of 25, chosen by the drawn indices). In 40 runs of each route a woman heads the Democratic ticket in 3 historical and 7 labor elections of 480. Taken literally, the gate would name every such figure a woman.', 'convPost'],
      ['The Palestinians on the Israel dossier', 'The Palestinian term of each peace outcome: a separate peace “autonomy talks”; a comprehensive settlement with the tie under .4 “a Palestinian entity under the conference, the PLO at the table”, with the tie at .4 or more “self-government in association with Jordan”; land held after a neighbor war with no settlement “occupation and uprising”.', 'worldPal'],
      ['The heat bar', 'Back on each open theater: five cells and a word for the year’s odds of a crisis there (quiet under 4%, simmering to 8%, tense to 15%, hot to 25%, boiling above).', 'world']]],
    ['P-2’s advisor note', [
      ['The advisor note in one voice', 'The selected option’s advice, spoken by one advisor, not by the interests (see the voice question above).', 'decision']]],
    ['P-1c’s words', [
      ['The new engine words on the re-ask strip', 'The import stage, the trade occasions, the House, the doctrine, the Strait and Asia, the war’s course.', 'reask'],
      ['The gauge’s short order words', '“holds”, “not yet secure”, “breaking” for the order’s three engine words.', 'desk']]],
    ['Political time (P-1b item 3)', [
      ['Political time for bargained orders', 'An order installed by bargain is affiliated with the installer’s party. On screen at the run’s end (Memory and the term reports).', 'memoryEnd']]],
    ['The old-line Republicans (Insurgency_Mirror_Probe option 3)', [
      ['The label', 'In a year the Republicans lead on civil rights, the South’s Republican House members show as old-line Republicans, hatched ochre on paper, on the hemicycle, the House tallies and the House lens. Display only: in the engine they stay Taft or Sun Belt Republicans. The label lives in data.NAMES (moved there in the words build).', 'oldline']]],
    ['P-4b’s own choices (new at this step)', [
      ['A fraction’s stance', 'Its standing rung on the response ladder, cut to the canvas’s three words: loyalty → loyal; voice and the institutional rung → voicing; exit, disruption, coercion → disrupting. Fractions outside the four ladder camps show no stance.', 'coalition'],
      ['Weight as a bar and a word', 'The canvas printed “Weight 21% · counts for 13%”; the period’s view makes weight an insiders’ judgment, so the page shows the two-layer bar and words (next to none, small, modest, sizable, large).', 'coalition'],
      ['Theaters: hot or quiet', 'A theater shows hot while in crisis, its state in words, its heat bar (new in the words build), the client’s hold High or Low, and your furthest step there.', 'world'],
      ['What followed a decision', 'The next two years’ headlines in the decision’s own field (its standing family’s), up to five.', 'memory'],
      ['Debates where gated', 'Shown in 1960 and from 1976, with the period’s habit as the default (front-runner refuses); not counted in the engine yet (Campaign_Spec L-4).', 'campaign'],
      ['The powers’ words', 'Governments, treaties and recognitions in words from data.NAMES (moved there in the words build); no model number.', 'world']]],
  ];

  S.screens.review = () => {
    const root = h('article', { class: 'cw cw-doc', 'data-screen': 'review', 'aria-label': 'Review sheet' },
      h('div', { class: 'cw-between' }, h('p', { class: 'cw-label', style: 'margin:0' }, 'Review sheet · P-4a, P-4b and the words build'), h('span', { class: 'cw-chip' }, 'For Frances')),
      h('h1', { class: 'cw-h1' }, 'The choices to review, in one place'),
      h('p', { class: 'cw-note', style: 'margin:0 0 6px' }, 'Each line says what the screens do now; the button opens a place it shows, on the published runs.'),
      GROUPS.map(([title, items]) => h('section', { class: 's-sec' }, h('h2', { class: 'cw-h2' }, title),
        h('ul', { class: 's-review' }, items.map(([name, now, where]) => {
          const st = where ? PLACES[where]() : null;
          return h('li', {}, h('b', {}, name), h('p', { class: 'cw-note', style: 'margin:2px 0 4px' }, now),
            st ? h('button', { type: 'button', class: 'cw-btn ghost', onclick: () => S.go(st) }, `See it: ${S.runLabel(st.run)}, ${st.y}`)
              : h('a', { href: GALLERY, class: 'cw-btn ghost', target: '_blank', rel: 'noopener' }, 'See it on the kit gallery'));
        })))));
    return root;
  };
})();
