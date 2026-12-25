// CONFIG: every balance number in the game lives here. Tune freely.
export const CONFIG = {
  academy: { most: 2, up: 0.35, risk: 0.09, shift: 0.1, every: 3 }, // juniors who train with the first team: how many, how much faster they grow, chance each development step that it is too much; how far a focus moves skills each step; rounds between under-19s games

  version: 1,
  attrMin: 1, attrMax: 20,

  // Attribute keys, grouped. Labels are what the UI shows.
  groups: {
    Technical: { pass: 'Passing', hand: 'Handling', kickGen: 'Kicking (general)', kickGoal: 'Goal kicking', tack: 'Tackling', run: 'Ball running', offl: 'Offloading', ptb: 'Play-the-ball' },
    Mental: { dec: 'Decisions', vis: 'Vision', ant: 'Anticipation', comp: 'Composure', lead: 'Leadership', work: 'Work rate', team: 'Teamwork' },
    Physical: { pace: 'Pace', acc: 'Acceleration', str: 'Strength', stam: 'Stamina', agi: 'Agility', jump: 'Jumping', natFit: 'Natural fitness', injProne: 'Injury proneness' },
  },

  positions: {
    FB: 'Fullback', WG: 'Wing', CE: 'Centre', FE: 'Five-eighth', HB: 'Halfback',
    HK: 'Hooker', PR: 'Prop', SR: 'Second row', LK: 'Lock',
  },

  // Per position: S = strength (+), W = weakness (-). Others neutral.
  // Drives both generation (offset from ability) and overall rating (weights).
  posProfile: {
    FB: { S: ['pace', 'acc', 'agi', 'hand', 'ant', 'vis', 'jump', 'run'], W: ['str', 'kickGoal', 'ptb'] },
    WG: { S: ['pace', 'acc', 'jump', 'run', 'hand', 'agi'], W: ['pass', 'kickGen', 'kickGoal', 'vis', 'lead'] },
    CE: { S: ['run', 'str', 'tack', 'hand', 'pace', 'offl'], W: ['kickGen', 'kickGoal', 'vis'] },
    FE: { S: ['pass', 'vis', 'dec', 'agi', 'run', 'kickGen', 'acc'], W: ['str', 'stam'] },
    HB: { S: ['pass', 'kickGen', 'vis', 'dec', 'comp', 'lead', 'kickGoal'], W: ['str', 'tack', 'jump'] },
    HK: { S: ['pass', 'tack', 'work', 'dec', 'acc', 'stam', 'ptb'], W: ['jump', 'kickGoal', 'pace'] },
    PR: { S: ['str', 'tack', 'run', 'work', 'ptb', 'stam'], W: ['pace', 'acc', 'agi', 'kickGen', 'kickGoal', 'jump', 'vis'] },
    SR: { S: ['tack', 'run', 'str', 'work', 'stam', 'offl'], W: ['kickGen', 'kickGoal', 'pass'] },
    LK: { S: ['tack', 'work', 'str', 'stam', 'pass', 'dec', 'team'], W: ['pace', 'kickGoal', 'jump'] },
  },
  profileOffset: { S: 2.5, W: -5, N: -0.5 },
  profileWeight: { S: 3, W: 0.4, N: 1 },
  genNoise: 1.7, // std dev of attribute noise around the profile

  // Tags in roster lines nudge attributes.
  tags: {
    GK: { kickGoal: 6 }, KICK: { kickGen: 3, kickGoal: 1 }, PACE: { pace: 3, acc: 2 },
    BIG: { str: 3, run: 2, pace: -1 }, OFFL: { offl: 4 }, LEAD: { lead: 4, comp: 2 },
    TACK: { tack: 3, work: 1 }, ENG: { work: 3, stam: 3 }, AIR: { jump: 4 }, STEP: { agi: 3, acc: 2 },
    INJ: { injProne: 6 }, DUR: { injProne: -4, natFit: 3 },
  },

  // Height cm / weight kg means by position. Sd: 5cm / 6kg.
  body: {
    M: { FB: [183, 90], WG: [184, 93], CE: [186, 98], FE: [180, 88], HB: [178, 84], HK: [176, 90], PR: [189, 111], SR: [190, 104], LK: [187, 103] },
    F: { FB: [167, 68], WG: [167, 70], CE: [170, 76], FE: [165, 67], HB: [163, 64], HK: [162, 70], PR: [172, 92], SR: [172, 82], LK: [170, 82] },
  },

  // Development
  dev: {
    inFrac: 0.14, offFrac: 0.6, tickEvery: 6, gameAge: 23, games: { none: 0.9, reserve: 1.02, lower: 1.16, first: 1.3 }, // growth share per in-season tick (every 6 rounds) and in the off-season (the boost); the total stays near one year's growth
    // yearly growth towards PA, as a share of the gap, by age
    growth: [[17, 0.35], [19, 0.32], [21, 0.28], [23, 0.22], [25, 0.15], [27, 0.08], [29, 0.02]],
    peakEnd: 29,
    declinePhys: [[30, 0.6], [31, 0.9], [32, 1.2], [33, 1.6], [35, 2.2]], // physical attr points lost per year
    declineMent: 0.15, // mental attrs keep rising slightly or hold
    noise: 0.35, // random swing in yearly growth
    paBust: 0.06, // chance per year (under 22) that hidden potential drops
    paBoom: 0.04, // chance per year (under 22) that it rises
  },
  // Learning a new position (positions.js)
  retrain: {
    slots: 5, known: 4, // players learning at once; most positions one player can hold
    weeks: { near: 11, same: 18, far: 28 }, longest: 40, pre: 2, game: 1, // pre-season weeks count double; a start there is worth an extra week
    age: [[0, 0.8], [22, 1], [28, 1.2], [31, 1.4]], sizeFree: 8, sizeSlow: 0.03, // kilos away from the usual build before it slows things down
    gain: 0.5, gainAge: [[0, 1.2], [24, 1], [28, 0.75], [31, 0.5]], luck: 0.45, // rating points of know-how from a whole course; luck = how far a player can beat or miss the estimate
    held: 0.065, // match strength per point of know-how: about what a rating point is worth
    keen: 0.4, sour: -0.4, // morale when asked
    oop: 0.014, // match sharpness lost per point of out-of-position penalty
  },
  // Hints (guide.js): weeks before the first, weeks between them, and how many can be passed over before the gap doubles
  // salary cap plans: share of a player's worth asked as a fee, wage shares you may keep paying, smallest pay cut worth a deal,
  // extra weight on thin positions and leaders, cost of each extra move, moves compared, longest plan
  capfix: { fee: 0.35, eat: [0, 0.25, 0.5], minCut: 10000, thin: 1.5, leader: 1.3, fuss: 40000, pool: 45, max: 8 },
  guide: { first: 1, gap: 3, patience: 3 },
  // Be a pro (pro.js)
  pro: {
    ceil: { S: 17, N: 13.8, W: 9.5 }, gap: { S: 6.4, N: 5, W: 3 }, gene: 0.75, luck: 0.6, // natural ceilings before parents, how far below them an 18-year-old starts
    grow: [[17, 0.36], [20, 0.32], [23, 0.24], [26, 0.14], [29, 0.07], [31, 0.03]], focus: 2.4, rest: 0.7, // share of the gap closed in a year, for what you focus on and for the rest
    base: { a: 0.5, d: 0.74, late: 0.42, x: 0.6 }, slope: 0.055, // chance of a match moment for a player level with the opposition, and what each point is worth
    follow: { break: 0.55, steal: 0.5, error: 0.5, penalty: 0.5, concede: 0.45, try: 0.5 }, steps: 4, // how often a result leads to another decision, and the longest run of them
    hot: { up: 0.02, down: 0.015, max: 3 }, lift: 0.24, sig: { add: 0.2, max: 2 }, spend: { unit: 25000, fund: 0.06, jump: 0.012, house: 0.04, scale: { F: 0.3, SL: 0.45, CH: 0.2, QC: 0.4 } }, combo: 2, // odds for each good or bad choice in a row; the most your abilities can add to one choice; signature plays; what money buys: a savings step, yearly growth of savings and houses, how much savings jump about, prices by competition; points to combine two abilities
    preEvent: 0.75, // chance of a pre-season story each week
    press: { gap: 3, odds: 0.5, big: 0.8, rest: 14 }, // interviews: games between ordinary questions, chance of one, chance when something happened, questions before one comes back
    chat: { odds: 0.45, rest: 4, apt: 4 }, // the players' group chat: chance a week, seasons before a thread comes back, how much likelier one that fits the week is
    show: { games: 15, gap: 3, rest: 6, first: 1500, size: 8000, ads: 0.06, learn: 0.12, marks: [10000, 50000, 100000], style: { soft: { p: 1, fans: 1, risk: 0, grow: 0.12, lose: 0 }, fun: { p: 0.62, fans: 3, risk: 1.5, grow: 0.35, lose: 0.08 }, hot: { p: 0.45, fans: 5, risk: 3, grow: 0.6, lose: 0.15 } } }, // your podcast: first-grade games before you can start, weeks between episodes, episodes before a guest returns, first listeners, where growth slows, money for each listener, the most that practice adds; style: chance it works, fans won, fans lost, change in listeners
    sib: { from: 12, age: 21, ring: 0.12, ca: [9, 10], pa: [[11, 13], [13, 15], [15, 18]], wage: { M: 130000, F: 40000 } }, // a younger brother or sister: first-grade games and age before they turn up, the chance each week, ability and three sizes of promise
    rival: { game: 20, season: 60, least: 8, drop: 1.5 }, // experience for beating your rival on the day and over a season; games both need for the season to count (half in the NRLW); how far behind you a rival can fall before you get a new one
    goal: { per: { FB: ['t', 0.45], WG: ['t', 0.7], CE: ['t', 0.45], FE: ['t', 0.3], HB: ['t', 0.25], PR: ['m', 100], HK: ['tk', 23], SR: ['tk', 24], LK: ['tk', 24] }, votes: { HB: 0.45, FE: 0.36, FB: 0.33, WG: 0.4, CE: 0.33, PR: 0.16, HK: 0.19, SR: 0.28, LK: 0.24 }, xp: [40, 80, 150], miss: [6, 3, 1] }, // season goals: what is counted for each position and its usual rate per game
    drill: { closer: 0.055, faster: 0.93, closer2: 0.9, each: 0.005, most: 0.05, fit: -2 }, // training drills: how much chance each kick in a row loses, how much quicker each ball or defender gets, how much of the gap is left each time; what one in a row teaches, the most a week can, and what it costs in fitness
    rite: { up: 0.01, max: 0.05, doubt: 3 }, // a match-day habit (rite.js): what each win in a row adds to every choice, the most it adds, and the losses in a row before somebody says something
    kick: { gap: [0.05, 0.24], secs: 2.4, comp: 0.08, tight: 0.85, wind: 0.3, fly: 1100 }, // kicking for goal yourself: half the gap between the posts at no chance, and what a certain kick adds; seconds for a full sweep, what each point of composure adds, and how much quicker it is with the game on the line; strongest wind; milliseconds in the air
    reserves: { lead: 4, gap: 2.2, spread: 2 }, // reserve sides made up on the day: State premiership weeks before the NRLW, how far below the club's best 17 the local players are, and how much they vary
    marked: 0.1, tryKnee: 0.36, watch: { par: { FB: 0.6, WG: 0.8, CE: 0.55, FE: 0.42, HB: 0.36, HK: 0.24, PR: 0.16, SR: 0.34, LK: 0.2 }, early: 5, k: 0.4, max: 0.4 }, trust: 0.025, wear: 0.9, save: 0.35, event: 0.42, // selection points per point of coach trust; body lost a game; share of the wage kept; chance of a choice each week
    // watch: the more tries you score, the closer defences watch you. par = usual tries a game, early = games before it bites, k and max = what it takes off the odds of a try
  },
  // Wind and heat (weather.js), when it is not wet. heat: chance in the hot months, by where the ground is (png: all year). kick: metres on a long kick, goal: chance of a goal, with the wind or against it.
  // err: handling errors in a wind. hotFwd, hotBack: how much faster forwards and backs tire in the heat. day, dusk: share of other dry games drawn in daylight or at sunset.
  weather: { heat: { QLD: 0.35, WA: 0.3, NSW: 0.2, ACT: 0.15, VIC: 0.15, NZ: 0.05, UK: 0.08, FRA: 0.3, std: 0.2 }, png: 0.4, wind: { UK: 0.14, NZ: 0.18, WA: 0.18, std: 0.09 }, kick: 9, goal: 0.06, err: 1.08, hotFwd: 1.18, hotBack: 1.1, day: 0.3, dusk: 0.2 },
  // Medal votes (awards.js): the count is sealed after this share of the season and opened in this many envelopes; ban = most games suspended before a player is ruled out.
  awards: { sealed: 0.5, envelopes: 4, ban: 1, coach: { above: 12, wins: 14, first: 1.5 } },
  // Record book (records.js). near = how close a record must be to get a mention, great = games for a send-off, or fewer games with at least this rating, keep = past players remembered.
  records: { near: { T: 4, P: 25 }, great: [40, 18, 14], keep: 80 },
  // Mentoring groups (mentors.js)
  mentor: {
    groups: 3, size: 3, mentorAge: 25, menteeAge: 22,
    bond: 2.6, close: 40, split: -0.6, lost: -0.8, // bond per week at a perfect match; morale when a close pair is broken up
    drift: 0.016, max: 5, // share of the character gap closed a week; most a trait can move over a career
    teach: 0.3, skills: 2, gap: 1.5, growth: 0.1, // lessons a week (each worth 0.1), skills taught at once, how much better the mentor must be, extra growth
  },
  retire: { minAge: 31, base: 0.05, perYear: 0.1, lowCaBonus: 0.1, starBonus: -0.15, hardAge: 38 },

  // Regens (junior pathway intake per club per season)
  regens: {
    perClub: { M: 4, F: 3, SL: 3, CH: 2, QC: 2 }, age: [16, 18], ca: [4, 9],
    // PA distribution: [cumulative chance, min, max]
    pa: [[0.6, 7, 11], [0.88, 11, 14], [0.975, 14, 16], [0.997, 16, 18], [1, 18, 20]],
    maxJuniors: { M: 6, F: 4, SL: 6, CH: 4, QC: 4 },
  },

  // Keys: M = NRL, F = NRLW, SL = Super League, CH = Championship, QC = Queensland Cup clubs without an NRL parent.
  squad: { M: { top: 30, dev: 6 }, F: { top: 24, dev: 0 }, SL: { top: 30, dev: 0 }, CH: { top: 26, dev: 0 }, QC: { top: 26, dev: 0 } },
  // Display currency. Everything is stored in A$; UK clubs see pounds.
  currency: { M: ['$', 1], F: ['$', 1], QC: ['$', 1], SL: ['£', 0.49], CH: ['£', 0.49] },

  // Money, A$. Caps and wages are Claude's estimates for 2027, not official figures.
  finance: {
    M: { cap: 15200000, minWage: 150000, starWage: 1650000, devWage: 90000, capFill: [0.93, 0.99] },
    F: { cap: 1650000, minWage: 40000, starWage: 200000, devWage: 20000, capFill: [0.9, 0.98] },
    SL: { cap: 4300000, minWage: 60000, starWage: 620000, devWage: 30000, capFill: [0.88, 0.99] }, // about £2.1m
    CH: { cap: 1400000, minWage: 15000, starWage: 140000, devWage: 8000, capFill: [0.6, 0.95] },
    QC: { cap: 600000, minWage: 8000, starWage: 50000, devWage: 5000, capFill: [0.6, 0.95] },
    stepUp: { from: 9.8, to: 12, max: 0.8 }, // Championship players of Super League quality: the ratings over which their price climbs, and the share of a Super League wage it reaches
    drop: { fill: 0.97, leave: 11, chance: 0.5 }, // relegation: wages are cut to this share of the new cap, and players this good have an even chance of a way out
    premiumPos: { HB: 1.15, FB: 1.1, FE: 1.08, HK: 1.05 },
    // asking-price modifiers
    ageAsk: [[0, 0.8], [23, 1], [30, 0.9], [33, 0.75]],
    moraleAsk: 0.02, // +2% per morale point below 12
    haggle: { years: 0.04, game: 0.06, sore: 0.03, cold: 5, base: 0.62, steep: 6 }, // contract talks: what a length they like and a promised game are worth, extra asked after each walk-out, matches they stay away, chance a final offer just under the limit works, and how fast that falls
    acceptSlack: 0.04, // accepts offers within 4% of the ask when happy
  },


  // Season shape. Round counts are estimates; the real draw has byes and Origin rounds (stage e1).
  // 2027 shape: NRL 27 rounds with 3 byes a club (54 byes, mostly around Origin); NRLW 11 rounds, played
  // alongside NRL rounds 17-27. Finals: NRL top 8 over four weeks, NRLW top 6 over three (sharing grand final day).
  season: {
    // Every competition ends on the same week (round 29 of the shared calendar) so finals line up.
    preWeeks: 4, rounds: { NRL: 27, NRLW: 11, SL: 29, CH: 18, NSWC: 26, QCUP: 23 }, offset: { NRL: 2, NRLW: 18, SL: 0, CH: 11, NSWC: 3, QCUP: 6 },
    byes: { NRL: { 9: 2, 10: 2, 12: 8, 13: 4, 14: 4, 15: 6, 16: 4, 17: 2, 18: 8, 19: 4, 20: 4, 21: 2, 22: 2, 23: 2 } },
    // By number of clubs, where it differs. With 19 there is always a bye: the same 27 rounds and three byes a club, 57 in all.
    // The NRL has not announced its 2028 format, so this carries 2027 on.
    byesFor: { NRL: { 19: { ...Object.fromEntries(Array.from({ length: 27 }, (_, i) => [i + 1, 1])), 12: 9, 13: 3, 14: 3, 15: 7, 16: 3, 18: 9, 19: 3 } } },
    finals: { NRL: 8, NRLW: 6, SL: 7, CH: 8, NSWC: 5, QCUP: 8 }, byePoints: { NRL: 2, NRLW: 2, SL: 0, CH: 0, NSWC: 0, QCUP: 0 },
    squeeze: { SL: 0.35 }, // pulls club strengths towards the league average at the start (0 = as rated)
    lift: { PAR: 0.9 }, // rating points added to every player of a club at the start (club-level data correction)
    deadline: { NRL: 17, NRLW: 6, SL: 27, CH: 16 }, // last round of the competition for mid-season signings and trades (NRL 30 June, UK late August)
    weeks: 37, // weeks the club's year is spread over for running costs
  },

  // The Challenge Cup and the World Club Challenge (cup.js). rounds: the weeks of the shared calendar for the fourth round to the final,
  // all after the Championship has started, which in the game is later than in life.
  // Entry follows the 2027 format: the lower Super League clubs in the fourth round, the top eight in the fifth, no French clubs.
  cup: {
    rounds: [12, 14, 16, 19, 22], names: ['fourth round', 'fifth round', 'quarter-final', 'semi-final', 'final'], final: 'Wembley Stadium, London',
    neutral: [['Headingley Stadium', 'LDS'], ['Halliwell Jones Stadium', 'WAR'], ['BrewDog Stadium', 'STH'], ['MKM Stadium', 'HFC'], ['Brick Community Stadium', 'WIG'], ['Leigh Sports Village', 'LEI']], // semi-final grounds, and whose they are
    prize: [10000, 20000, 40000, 60000, 150000], out: { final: 60000 }, board: [1, 1, 2, 3, 10], fans: [0.5, 0.5, 1, 2, 7], xp: [0, 0, 5, 10, 40], // for winning each round
    wcc: { round: 3, prize: 150000, board: 5, fans: 6, xp: 25, first: { season: 2027, SL: 'WAK', NRL: 'SYD', ground: 'AMT Headingley, Leeds' } }, // 2026 champions; the game was announced for 19 February 2027
  },

  // Match engine. Every number that shapes a match lives here.
  // The coach's box in a watched match (bench.js): shouts, called plays and decisions.
  bench: {
    shouts: 3, plays: 4, mins: 8, again: [1, 0.6, 0.35], // per half, minutes a shout lasts, and what a repeat is worth
    rival: 0.06, rivalGap: 240, // chance a rival coach shouts, checked every 4 minutes of play
    lift: 0.035, // Demand more: 0.035 = 3.5% better while it lasts
    feed: { share: 0.24, edge: 0.6, wise: 4, after: -3.5 }, // chance they get the ball, rating points for the first few carries, and after the defence works it out
    fx: { // good grows with how well the shout suits the moment, cost never changes. m and mD are metres a carry, the rest multiply
      settle: { good: { err: 0.6 }, cost: { m: -0.45, lb: 0.82 } },
      fast: { good: { m: 1.1, sixA: 1.8, fatO: 1.35, lb: 1.15 }, cost: { err: 1.14, fat: 1.25 } },
      arm: { good: { off: 1.8, lb: 1.75, m: 0.6 }, cost: { err: 1.22 } },
      speed: { good: { mD: -1.2, force: 1.4 }, cost: { lbE: 1.2, pen: 1.15, fat: 1.18 } },
      hold: { good: { near: 0.65, lbE: 0.78 }, cost: { mD: 0.6 } },
      lift: { good: {}, cost: { fat: 1.1 } },
      feed: { good: {}, cost: {} },
    },
    // decisions: most in one match, and the least time between ordinary ones
    ask: { max: 9, gap: 150 },
    // A knock to one of your three best: how often a match has one, when, and how long before it gives way. p and on: the chance that it does. less: how much worse they play (0.05 = 5%).
    knock: { on: 0.45, when: [900, 3600], more: [240, 1080], p: 0.16, tired: 0.004, age: 0.012, prone: 0.012, range: [0.08, 0.5], less: 0.05, wary: 0.28 },
    chal: { on: 0.3, big: 0.5, p: [0.15, 0.35, 0.6], w: [0.3, 0.42, 0.28] }, // how often a call against you is worth asking about, and how often your captain is right by how sure they are (average 0.36)
    tap: { n: 3, lb: 2.2, err: 1.4, m: 3 }, // a quick tap: tackles before the defence is set
    // Short drop-outs: the best NRL sides won back about a third in 2023 (nrl.com, 2 Dec 2023). Short kick-offs are an estimate.
    drop: { p: 0.33, win: 15, lose: 82 }, ko: { p: 0.25, win: 48, lose: 50 },
  },

  match: {
    help: [2.6, 1, 0.5, 0.8, 0.5, 0.6], takeOn: [0.15, 0.27], // who joins a tackle on the edge (HELP in engine.js); how often a half runs it instead of passing, and close to the line
    half: 2400, full: 4800, goldenPoint: 600, interchanges: 8, binSecs: 600,
    // Bench rules: players named, how many of them may come on, interchanges, and extra ones in golden point.
    // 2026 NRL and 2027 Super League: six named, four used, eight interchanges. NRLW: four and ten. The rest keep four and eight.
    bench: { M: { named: 6, use: 4, ic: 8 }, SL: { named: 6, use: 4, ic: 8, gp: 2 }, F: { named: 4, use: 4, ic: 10 }, std: { named: 4, use: 4, ic: 8 } }, holdOne: 2700,
    homeBoost: 0.018, // home side plays about 2% above itself
    dayForm: 0.04, // spread of each team's on-the-day form (lower: strength shows more in results)
    repSwing: 0.7, // Origin and Tests: multiplies dayForm. Real series are close: at 3 the average margin was 26 points, now it is about 14
    wetChance: 0.18,
    // seconds of clock per event
    secs: { run: [6, 9], kick: 9, try: 75, conv: 40, pen: 30, goal: 45, error: 35, bin: 60, injury: 70, kickoff: 12, dropout: 25, video: 50 },
    // run plays
    base: { hitup: 9.4, edge: 9.2, dummy: 6.8 }, sd: 2.6, diffM: 0.38,
    lb: { hitup: 0.011, edge: 0.04, dummy: 0.022, scale: 0.13 },
    lbExtra: [10, 45],
    tryClose: 0.054, // per play inside the 10 m, before modifiers
    error: 0.04, wetError: 1.45,
    offload: 0.08, offloadErr: 0.05,
    penFor: 0.03, sixAgain: 0.02, penAgainst: 0.009,
    binOnPen: 0.03, binRedZone: 0.08, sendOff: 0.002, binSuspend: 0.2, fight: { bin: 0.4, off: 0.25 }, // binSuspend: rivals' bans after a sin bin. fight: your chance of beating a charge
    injury: 0.0024, hiaShare: 0.3,
    // kicks
    kickDist: 44, attackKickFrom: 72, attackKick: { try: 0.055, dropout: 0.14, error: 0.05, inGoal: 0.25 },
    forty20: 0.025, fgReach: 58, fgTwo: 40, fgLong: 50, // field goals: where they start to think about one, how far out it is worth two, and the longest anyone tries
    conv: { centre: 0.94, mid: 0.76, wide: 0.5 }, goalAdj: 0.025,
    challenge: { use: 0.3, win: 0.35 },
    videoNo: 0.06,
    share: { slot: { HK: 0.4 }, done: 0.27, above: 0.12, par: 0.75, lead: 0.7, max: 0.8, pro: 0.4 }, // how often a try goes to a team-mate instead: by position, per try already scored today, per point of pace above the other backs, and for a season try rate past par. pro: Be a pro, where your match moments already bring you tries
    // fatigue, % per minute on field
    drain: { fwd: 0.95, back: 0.42, involve: 0.35 }, recover: 1.3,
    // set plays (use = chance per eligible tackle) and marking a danger man, in rating points
    play: { use: 0.24, m: 2.8, lb: 0.74, pe: 1.7 }, mark: { on: 0.8, gap: 1.3, off: 0.36, kick: 1.2, feed: 0.5, worth: [2.5, 4] }, // on + gap x how far the marked player stands above the rest
    // how one side's setting meets the other's: 1 helps the side with the ball, -1 hurts it. A steady line or a balanced attack has no strong match-up.
    clash: { // the second match-up won or lost by the same side with the ball counts half
      attack: ['defence', { expansive: { rush: 1, drift: -1 }, structured: { drift: 1, rush: -1 } }, { m: 0.45, lb: 0.16, err: 0.08 }],
      tempo: ['ruck', { fast: { clean: 1, wrestle: -1 }, patient: { wrestle: 1, clean: -1 } }, { m: 0.3, lb: 0.05, err: 0.04 }],
    },
    // tactic effects (multipliers unless noted)
    tac: {
      attack: { structured: { err: 0.82, lb: 0.8, off: 0.7, m: -0.25 }, expansive: { err: 1.25, lb: 1.3, off: 1.5, m: 0.25, edge: 1.4 } },
      tempo: { patient: { fat: 0.92, m: -0.45, err: 0.91 }, fast: { fat: 1.12, m: 0.6, err: 1.1, lb: 1.06 } },
      kicking: { territory: { dist: 6, att: 0.95, f20: 1.8, from: 2 }, attacking: { att: 0.92, dist: -5, from: -6 } },
      defence: { drift: { lbE: 0.74, m: 0.25, force: 0.95, pen: 0.95 }, rush: { lbE: 1.45, m: -0.6, force: 1.1, pen: 1.15, fat: 1.06 } },
      ruck: { clean: { pen: 0.6, six: 0.6, m: 0.9 }, wrestle: { pen: 1.3, six: 1.4, m: -0.7 } },
      bench: { early: 80, standard: 73, late: 66 },
    },
    // after the match
    after: { win: 1.2, loss: -0.8, draw: 0.2, fitBase: 58, fitPerCond: 0.38, formKeep: 0.65 },
  },

  // Transfers. Players in the last year of a deal can agree terms with another club for next season.
  // Representative football (stage f). Origin games are midweek after the global round listed.
  rep: {
    origin: {
      M: { comp: 'NRL', rounds: [14, 17, 20], when: ['Wed 26 May', 'Wed 16 June', 'Wed 7 July'], venues: ['Suncorp Stadium, Brisbane', 'Eden Park, Auckland', 'Accor Stadium, Sydney'], home: ['QLD', 'NSW', 'NSW'], neutral: [false, true, false] },
      F: { comp: 'NRLW', rounds: [10, 12, 14], when: ['Thu 29 April', 'Wed 12 May', 'Thu 27 May'], venues: ['Penrith Stadium', 'Queensland Country Bank Stadium, Townsville', 'McDonald Jones Stadium, Newcastle'], home: ['NSW', 'QLD', 'NSW'] },
    },
    // chance an Australian player not in recent Origin squads is a Queenslander, by club
    qldLean: { BRI: 0.75, DOL: 0.75, GLD: 0.7, NQL: 0.8, MEL: 0.45, NZW: 0.45, PTH: 0.4, CHF: 0.5, CAN: 0.3, default: 0.25 },
    // after the grand finals; odd and even years alternate (the 2030 World Cup is not modelled)
    intl: {
      odd: [{ name: 'England v New Zealand series', desc: 'The Kiwis tour England for three Tests.', g: 'M', a: 'ENG', b: 'NZL', tests: 3 }, { name: 'Pacific Championships', desc: 'Australia, Tonga, Samoa and Papua New Guinea: semi-finals, then a final.', g: 'M', teams: ['AUS', 'TON', 'SAM', 'PNG'] }, { name: 'Women\'s Pacific Championships', desc: 'The Jillaroos play the Kiwi Ferns twice.', g: 'F', a: 'AUS', b: 'NZL', tests: 2 }],
      even: [{ name: 'England v Australia series', desc: 'The Kangaroos tour England for three Tests.', g: 'M', a: 'ENG', b: 'AUS', tests: 3 }, { name: 'Pacific Championships', desc: 'New Zealand, Tonga, Samoa and Fiji: semi-finals, then a final.', g: 'M', teams: ['NZL', 'TON', 'SAM', 'FIJ'] }, { name: 'Women\'s Pacific Championships', desc: 'The Jillaroos play the Kiwi Ferns twice.', g: 'F', a: 'AUS', b: 'NZL', tests: 2 }],
    },
    teams: {
      QLD: ['Queensland', 'Maroons', ['#7a1f3d', '#f2c230']], NSW: ['New South Wales', 'Blues', ['#5ba4e5', '#0b2a5b']],
      AUS: ['Australia', 'Kangaroos', ['#00843d', '#ffcd00'], 'Jillaroos'], NZL: ['New Zealand', 'Kiwis', ['#111111', '#ffffff'], 'Kiwi Ferns'],
      ENG: ['England', 'England', ['#ffffff', '#c8102e']], TON: ['Tonga', 'Tonga', ['#c10000', '#ffffff']], SAM: ['Samoa', 'Toa Samoa', ['#002b7f', '#ffffff']],
      PNG: ['Papua New Guinea', 'Kumuls', ['#ce1126', '#fcd116']], FIJ: ['Fiji', 'Bati', ['#68bfe5', '#ffffff']],
    },
  },
  // Coaching a state or a country (repjob.js). need = the standing the job calls for, set against jobs.js reputation();
  // chance = base + (yours - need) / per. week = the pre-season week states choose in, round = the week of the season countries do.
  rankings: { from: 3, squad: 5, fade: 0.88, cap: 36, doubt: 8, runs: 400 }, // power rankings: rounds before the first one, how many games the squad on paper is worth, how much each older week counts, the biggest margin that counts, how far out a rating can be (points), seasons played out for the finals odds
  challenge: { kidAge: 22, years: { bottom: 5, now: 1, kids: 4, closed: 4, climb: 5, dynasty: 6 } }, // seasons allowed for each challenge career
  repjob: {
    base: 0.35, per: 40, max: 0.75, week: 2, round: 25, patience: 2, list: 16, longShot: 1, // rating points better across the field
    need: { M: { AUS: 74, QLD: 62, NSW: 62, NZL: 62, ENG: 56, SAM: 52, TON: 52 }, F: { AUS: 66, QLD: 54, NSW: 54, NZL: 52 } },
    accept: -4, win: { xp: 14, fans: 1.5 }, lose: { xp: 5, fans: -0.5 }, series: { xp: 50, board: 7, fans: 5 }, lost: { board: -2 }, // board and fan points at the club
  },
  // Scenarios (scenario.js): how many matches to try before taking the nearest start, and how many days of daily ones to remember
  draft: { rounds: 17, look: 90, noise: 0.35, gap: 1.1, full: 2.5, young: 24, youth: 0.16, old: 29, age: 0.22, need: { FB: 1, WG: 2, CE: 2, FE: 1, HB: 1, PR: 2, HK: 1, SR: 2, LK: 1 } }, // player draft before a career: picks you make, how many players a club looks at, how much rivals misjudge, push for an empty position and away from a full one, what youth and age are worth
  scenario: { tries: 80, days: 60 },
  // Loans (loans.js): weeks before a recall in England, most players away at once, fewest seniors you must keep, clubs shown
  loan: { weeks: 4, most: 4, keep: 24, offers: 5 },
  market: {
    rivalChance: 0.05, // weekly chance a rival opens the bidding for a good player of yours who is off contract (scaled by rating)
    crossShare: 0.25, // share of other clubs' moves that cross between leagues
    rivalMinCa: 11,
    taxFree: { CHF: 0.96 }, // PNG has promised its club's players tax-free pay, so they settle for a little less. At 0.9 the club ends up on top every year
    newClub: { minCa: 10.5, fill: 12, share: 0.72, stand: 0.35 }, // a club yet to play: weakest player it signs, free agents it takes on arrival, share of its cap the first signings may use, how players rate its chances (0-1)
    raceStars: 9, raceMax: 14, // races opened on opening day per league, and the most that run at once
    tradeIn: 0.07, tradeInDeadline: 0.4, blockIn: 0.45, // weekly chance of a trade offer: normal weeks, the last two before the deadline, and for a player you have listed
    aiTrade: 0.1, aiTradeDeadline: 0.85, // weekly chance two other clubs in your league trade
    aiShare: 0.06, // share of other clubs' off-contract players who settle their future each week
    aiResign: 0.72, // chance a club keeps a player it wants
    moveAsk: 0.08, // extra a player asks to switch clubs
    repPull: 0.012, // asking price drops this much per point of club reputation above theirs
    pool: 60, minSeniors: { M: 26, F: 22, SL: 24, CH: 22 }, // your list is topped up with fillers below this in the off-season
  },

  // Club money, A$ a season. All estimates for 2027.
  money: {
    M: { start: [1500000, 6000000], grant: 16500000, sponsor: [5000000, 14000000], merch: [1200000, 5000000], crowd: [9000, 26000], ticket: 32, staff: 6500000, run: 0.55, unit: 1000000, reserve: 12000000, debt: 3000000, fees: 1000000, prize: { premiers: 1000000, runnerUp: 500000, minor: 1000000, finals: 150000 } },
    SL: { start: [400000, 3000000], grant: 3600000, sponsor: [2000000, 6500000], merch: [400000, 1800000], crowd: [4000, 16000], ticket: 42, staff: [5500000, 13000000], unit: 400000, reserve: 5000000, debt: 1000000, fees: 1500000, prize: { premiers: 300000, runnerUp: 150000, minor: 200000, finals: 50000 } },
    CH: { start: [300000, 1200000], grant: 800000, sponsor: [400000, 1600000], merch: [40000, 300000], crowd: [600, 3500], ticket: 34, staff: [500000, 1000000], unit: 60000, reserve: 900000, debt: 150000, fees: 200000, prize: { premiers: 60000, runnerUp: 30000, minor: 20000, finals: 10000 } },
    QC: { start: [50000, 400000], grant: 250000, sponsor: [150000, 500000], merch: [20000, 120000], crowd: [800, 4000], ticket: 15, staff: [150000, 350000], unit: 25000, reserve: 350000, debt: 60000, fees: 60000, prize: { premiers: 50000, runnerUp: 20000, minor: 10000, finals: 5000 } },
    F: { start: [150000, 500000], grant: 2100000, sponsor: [200000, 700000], merch: [40000, 180000], crowd: [1500, 6500], ticket: 15, staff: 750000, unit: 60000, reserve: 900000, debt: 150000, fees: 100000, prize: { premiers: 200000, runnerUp: 100000, minor: 50000, finals: 20000 } },
  },

  // Championship clubs train part-time unless they pay not to: [part-time, half and half, full-time]. day: covering somebody's day at work.
  partTime: { few: 8, cost: [0, 70000, 190000], fit: [0, 2, 3], grow: [0, 0.12, 0.2], day: 4100, rest: 5 },

  // Athletes from other sports at NRLW clubs. raw: roughly how good their football is; pa: how good they can get, quick to slow learners;
  // learn: added to their worst skills (at of them, up to top) at each of their first lessons.
  switchers: { field: 3, start: 8, raw: 8, pa: [[13, 16], [12, 14], [11, 13]], lessons: 9, top: 13, at: 7, learn: [0.9, 0.7, 0.5] },

  // What the money is for. Costs are in units, set by competition above; the stadium is priced as a share of a year's gate.
  // In the money blocks: run = share of sponsor, merchandise and gate income that goes back into running the club,
  // reserve = what the owners leave in the bank, debt = when they step in, fees = most you can pay in transfer fees a year.
  // A word with one player at half-time (sheds.js): players to choose from, luck, the lift for the second half, and their mood afterwards.
  sheds: { most: 3, luck: 0.8, lift: { good: 0.07, ok: 0.03, bad: -0.03 }, mood: { good: 0.3, ok: 0.1, bad: -0.3 } },

  // Club grading in Super League and the Championship (grading.js): points for each fan above 55, each stand level, debt, a full bank; jobs a season.
  grading: { fans: 0.02, stand: 0.25, debt: -0.6, rich: 0.3, jobs: 2, offers: 4, price: 1, small: 1.6, drift: 0.5, up: 0.8, down: 0.7 },

  works: {
    list: {
      train: { n: 'Training centre', cost: [5, 8, 12], weeks: 30 },
      acad: { n: 'Academy', cost: [4, 6, 9], weeks: 34 },
      stand: { n: 'Stadium upgrade', cost: [0.5, 0.6, 0.7], weeks: 44 },
    },
    levels: 3, deposit: 0.35, upkeep: 0.25, homeGames: { M: 12, F: 6, SL: 14, CH: 13, QC: 10 },
    effect: { fit: 0.8, inj: 0.08, young: 0.06, junior: 0.12, finds: 3, crowd: 0.1, site: 0.92 },
    share: 0.65, squeeze: 0.08, // owners' cut of anything above the reserve; cap reduction in a rescue
  },

  // The board. Confidence runs 0-100.
  board: { start: 62, win: 1.6, loss: -1.8, upset: 1.2, ladderPull: 0.35, debt: -0.8, sackMid: 12, sackEnd: 25, afterRound: 8, review: 6,
    squadWeight: 0.6, maxEase: 2, again: 6, newcomer: 0.75, // target: squad rank against last finish, most places it can ease in a year; extra cost of a second miss in a row; the best place asked of a promoted club, as a share of the ladder
    wear: [1, 0.6, 0.3, 0] }, // how much a press line counts each time you repeat it

  // Short-term targets you choose from: safe, solid, bold. up/down is board confidence, xp is yours.
  // band is the range of chances each tier is drawn from; model is points per rating point of squad strength, fitted to 2,600 simulated games.
  targets: { up: [2, 3, 5], down: [3, 2, 1], xp: [12, 25, 60], band: [[0.68, 0.9], [0.4, 0.62], [0.12, 0.32]],
    model: { slope: 13, home: 3, sd: 20, points: 22.5, spread: 12, half: 13 } },

  // Your own growth. level: experience for the first level, and how much more each one takes after it. credit: most a career from before this gets.
  coach: { level: [60, 30], credit: 240,
    xp: { win: 10, draw: 6, loss: 3, upset: 8, final: 20, title: 100, minor: 30, made: 25, goal: 40, coy: 60 },
    skill: { quick: 0.2, film: 0.15, speech: 0.2, fresh: 1.5, utility: 0.25, heal: 0.08, youth: 0.08, late: 0.08, calm: 0.2, loyal: 0.03, trust: 0.25, draw: 0.03, board: 0.15, fans: 0.25, gate: 0.06, sponsor: 0.04, eye: 0.2, goal: 0.25 } },

  // Scouting. Knowledge of a player runs 0-100; ranges narrow as it rises.
  scouting: {
    maxScouts: 4, budget: { M: 520000, F: 140000, SL: 260000, CH: 70000 }, startScouts: 2, poolSize: 6,
    wage: { M: [70000, 190000], F: [20000, 55000], SL: [40000, 110000], CH: [10000, 30000] }, // by skill
    // knowledge everyone has without scouting
    base: { star: 45, top30: 25, cup: 8, dev: 8, junior: 0, FA: 5 },
    perWeek: { player: 38, club: 14, wide: 10 }, // knowledge gained per week by assignment type
    seen: { player: 1, club: 6, wide: 9 }, // players looked at per week (scaled by skill)
    watch: 6, // extra knowledge a week on watched and shortlisted players
    width: 7, // attribute range width at zero knowledge (before judging skill)
    trialSlots: 3, trialPool: 10,
  },

  // Club life (stage g): weekly training, tactical familiarity, preparation for the next opponent.
  // fit = fitness points added before a game, inj = multiplier on training injuries, mod = match sharpness (1 = 1% on every attribute), fam = familiarity gained per game.
  life: {
    focus: {
      balanced: ['Balanced', 'A bit of everything. No bonus and no cost.', { fit: 0, inj: 1, mod: 0, fam: 0.08 }],
      attack: ['Attack', 'Plays and set moves. Fewer handling errors, a few more line breaks, and a new system beds in faster.', { fit: -1, inj: 1, mod: 0, fam: 0.14 }],
      defence: ['Defence', 'Line speed and tackling. Fewer edge line breaks against, more forced errors, and a new system beds in faster.', { fit: -1, inj: 1, mod: 0, fam: 0.14 }],
      kicking: ['Kicking', 'Kick chase and bombs. Longer kicks and more 40/20 chances, and a new system beds in faster.', { fit: -1, inj: 1, mod: 0, fam: 0.12 }],
      fitness: ['Fitness', 'Conditioning work. Players start the game fresher.', { fit: 5, inj: 1, mod: 0, fam: 0.06 }],
      recovery: ['Recovery', 'Pool, massage and light touch. Sore bodies heal and fewer training injuries, but the team is flatter.', { fit: 8, inj: 0.5, mod: -0.005, fam: 0.04 }],
      opponent: ['Next opponent', 'Rehearse how they play. Sharper on the day, and more so with a scout report on them.', { fit: 0, inj: 1, mod: 0.007, fam: 0.08 }],
    },
    intensity: {
      light: ['Light', 'Fresher legs and fewer injuries, but less edge.', { fit: 3, inj: 0.6, mod: -0.004 }],
      normal: ['Normal', 'The usual week.', { fit: 0, inj: 1, mod: 0 }],
      hard: ['Hard', 'Sharper on the day, but tired legs and nearly double the training injuries.', { fit: -4, inj: 1.8, mod: 0.006 }],
    },
    famStart: 0.6, famPenalty: 0.035, modCap: 0.03, habit: { games: 4, chance: 0.4 }, reportBonus: 0.007,
    talk: { fire: 0.022, calm: 0.015, praise: 0.012 },
  },

  // What differs between careers (universe.js). ca/pa/club: spread, in rating points, of each player's ability, of young
  // players' hidden potential, and of whole squads at kick-off. season: spread of each rival's hidden season form (0.01 = 1%).
  universe: {
    modes: {
      real: { label: 'True to life', text: 'Ratings as listed. Potential and what happens next are not.', ca: 0, pa: 1, club: 0, season: 0.009 },
      open: { label: 'Unpredictable', text: 'Everyone drifts a little. Some good sides stall and some outsiders click.', ca: 0.35, pa: 1.6, club: 0.3, season: 0.019 },
      wild: { label: 'Anything goes', text: 'Real names, shuffled form. Nobody knows who is good this year.', ca: 0.8, pa: 2.4, club: 0.65, season: 0.025 },
    },
    breakout: { up: 0.035, down: 0.06, size: [0.6, 1.5] }, // yearly chance a player returns much better (27 and under) or worse (29 and over)
    storyChance: 0.3, matchGap: 3, maxStories: 2, // weekly chance a new storyline starts, and how many can run at once. matchGap: games between stories that start from a result
  },

  // Local juniors your scouts bring you. star and good are chances (starPer: per point of youth staff ability above 10), the rest are honest triers.
  // Teenage promise is fickle, so finds lose or gain potential more often than other juniors.
  finds: { star: 0.09, starPer: 0.008, good: 0.31, tiers: [{ ca: [10, 12], pa: [17, 19] }, { ca: [9, 11], pa: [14, 16] }, { ca: [8, 10], pa: [10, 13] }], cost: 40000, trialCost: 8000, snatch: 0.25, bust: 0.18, boom: 0.08 },

  // Picking the team: rating points lost per 1% of fitness missing. rival = how AI coaches weigh it, fresh = your "Pick freshest".
  rotate: { rival: 0.04, fresh: 0.06 },

  // Condition
  morale: { base: 12, drift: 0.25 },
  fitnessRecover: 9, // % per week, scaled by natural fitness
  injuries: [ // [name, minWeeks, maxWeeks, weight]
    ['Hamstring strain', 2, 5, 25], ['Ankle sprain', 1, 4, 20], ['Calf strain', 1, 3, 13], ['Concussion', 1, 2, 12],
    ['Knee (MCL)', 4, 8, 10], ['Shoulder', 3, 8, 10], ['Broken arm', 6, 10, 5], ['Pectoral tear', 10, 16, 2], ['ACL rupture', 30, 40, 3],
  ],
  preseasonInjury: 0.05, // chance per player at game start
  trainingInjury: 0.004, // per player per week, scaled by injury proneness
};

export const ATTRS = Object.values(CONFIG.groups).flatMap(g => Object.keys(g));
export const LABEL = Object.assign({}, ...Object.values(CONFIG.groups));
