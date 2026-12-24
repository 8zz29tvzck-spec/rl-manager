// Be a pro: archetypes, abilities, people you can hire, and the moves you can make. Words and numbers only; the rules are in pro.js.

// What an ability can do (all optional):
// odds: [[skills], bonus] when a choice tests one of them. on: { a, d, late, x } bonus by kind of moment. kind: { try, assist, ... } bonus by what success brings.
// grow: training speed. wear: match wear on the body. fit: fitness a week. sel: rating points when the side is picked. inj: injury proneness.
// chain: when one choice leads to another. time: { first, last, final, away, wet, under, bench } bonus by kind of game. roll: a run of good choices counts more.
// bounce: bonus after a mistake. sig: signature plays a game. xp: experience.
// deal: wage offers. more: extra match moments. st: feelings a week. won: feelings after a win. cash: a week. marked: how much tacklers watch you after a try.

// Three archetypes for each position: [id, name, line, ceilings moved, signature { n, x, e }]
export const ARCH = {
  FB: [
    ['sweeper', 'The safety net', 'Always in the right place. Attackers see an empty field, and then they see you.', { ant: 1.2, tack: 1, jump: 0.8, acc: -0.8 }, { n: 'Last line', x: 'Better odds in every defending moment', e: { on: { d: 0.06 } } }],
    ['flyer', 'The counter-attacker', 'Every kick to you is a risk for them.', { pace: 1, agi: 1.2, acc: 0.8, tack: -1 }, { n: 'Open field', x: 'Better odds of scoring and breaking away', e: { kind: { try: 0.05, break: 0.05 } } }],
    ['extra', 'The extra playmaker', 'A second halfback who starts at the back.', { pass: 1.4, vis: 1.2, dec: 0.6, jump: -1 }, { n: 'Extra man', x: 'Better odds of setting up tries', e: { kind: { assist: 0.08 } } }]],
  WG: [
    ['finisher', 'The finisher', 'Give them half a metre and a corner flag.', { pace: 1.2, agi: 1, jump: 0.6, work: -0.8 }, { n: 'Corner flag', x: 'Better odds of scoring, and harder to mark after a try', e: { kind: { try: 0.05 }, marked: 0.6 } }],
    ['highball', 'The high-ball winger', 'Lives two metres above everyone else.', { jump: 1.8, hand: 1.2, comp: 0.6, agi: -0.8 }, { n: 'Air space', x: 'Much better odds with handling and jumping', e: { odds: [['jump', 'hand'], 0.07] } }],
    ['power', 'The power winger', 'An extra forward with a sprinter\'s start.', { str: 1.6, run: 1.2, work: 0.8, pace: -0.6 }, { n: 'Yardage', x: 'Better odds with strength and ball running', e: { odds: [['str', 'run'], 0.06] } }]],
  CE: [
    ['strike', 'The strike centre', 'One gap a game is enough.', { pace: 1, agi: 1.2, acc: 0.8, tack: -0.8 }, { n: 'One gap', x: 'Better odds of scoring and breaking away', e: { kind: { try: 0.05, break: 0.05 } } }],
    ['stopper', 'The shut-down centre', 'The best player on the other side has a quiet night.', { tack: 1.4, ant: 1.2, str: 0.6, offl: -0.8 }, { n: 'Shut the door', x: 'Better odds in every defending moment', e: { on: { d: 0.06 } } }],
    ['feeder', 'The winger\'s friend', 'Your winger tops the try-scoring list every year.', { pass: 1.2, offl: 1.2, vis: 0.8, pace: -0.6 }, { n: 'Second hands', x: 'Better odds of setting up tries', e: { kind: { assist: 0.08 } } }]],
  FE: [
    ['runner', 'The running half', 'The pass is a threat because the run is.', { agi: 1.2, acc: 1, run: 1, kickGen: -0.8 }, { n: 'First step', x: 'Better odds with agility and acceleration', e: { odds: [['agi', 'acc'], 0.06] } }],
    ['artist', 'The artist', 'Sees things a second before they are there.', { vis: 1.6, pass: 1.2, offl: 0.6, tack: -1 }, { n: 'Third eye', x: 'Better odds of setting up tries', e: { kind: { assist: 0.08 } } }],
    ['bruiser', 'The defensive five-eighth', 'They run at you once.', { tack: 1.6, str: 1.2, work: 0.8, vis: -0.8 }, { n: 'Not that way', x: 'Better odds in every defending moment', e: { on: { d: 0.06 } } }]],
  HB: [
    ['general', 'The general', 'Points, talks, and is usually right.', { dec: 1.2, lead: 1.4, vis: 0.6, pace: -1 }, { n: 'Game manager', x: 'Better odds late in tight games, and the team picks up faster', e: { on: { late: 0.08, x: 0.06 }, won: { mates: 0.6 } } }],
    ['boot', 'The kicker', 'Wins games from forty metres away.', { kickGen: 1.6, kickGoal: 1.8, comp: 0.6, run: -1 }, { n: 'Sweet spot', x: 'Much better odds on every kick', e: { odds: [['kickGen', 'kickGoal'], 0.08] } }],
    ['livewire', 'The livewire', 'Small, quick, and extremely annoying.', { agi: 1.4, acc: 1.2, ant: 0.6, lead: -0.8 }, { n: 'Busy', x: 'One more key moment in every game', e: { more: 1 } }]],
  HK: [
    ['darter', 'The darting hooker', 'The markers never get to rest.', { acc: 1.4, agi: 1.2, ptb: 0.6, tack: -0.6 }, { n: 'Out of dummy half', x: 'Better odds with agility and acceleration', e: { odds: [['agi', 'acc'], 0.06] } }],
    ['engine', 'The eighty-minute hooker', 'Fifty tackles, no complaints.', { stam: 1.4, work: 1.2, tack: 1, vis: -0.6 }, { n: 'Full tank', x: 'A third less wear on the body, and fitter every week', e: { wear: 0.67, fit: 2 } }],
    ['server', 'The distributor', 'Flat, fast, and always on the chest.', { pass: 1.6, dec: 1, vis: 0.8, acc: -0.6 }, { n: 'On the chest', x: 'Better odds with passing and vision', e: { odds: [['pass', 'vis'], 0.06] } }]],
  PR: [
    ['wrecker', 'The wrecking ball', 'Somebody in the front row closes their eyes.', { str: 1.4, run: 1.4, stam: -0.8 }, { n: 'Momentum', x: 'Better odds with strength and ball running', e: { odds: [['str', 'run'], 0.06] } }],
    ['workhorse', 'The workhorse', 'Does the first hour that nobody remembers and everybody needs.', { stam: 1.4, work: 1.2, tack: 0.6, offl: -0.8 }, { n: 'Full tank', x: 'A third less wear on the body, and fitter every week', e: { wear: 0.67, fit: 2 } }],
    ['hands', 'The ball-playing prop', 'A halfback trapped inside a fridge.', { pass: 1.8, offl: 1.4, dec: 0.6, tack: -0.8 }, { n: 'Soft hands', x: 'Better odds with passing, handling and offloads', e: { odds: [['pass', 'offl', 'hand'], 0.07] } }]],
  SR: [
    ['edge', 'The edge runner', 'One line, run perfectly, all night.', { run: 1.2, acc: 1.2, agi: 0.6, ptb: -0.8 }, { n: 'Hole runner', x: 'Better odds of scoring and breaking away', e: { kind: { try: 0.05, break: 0.05 } } }],
    ['enforcer', 'The enforcer', 'They check where you are before they pass.', { tack: 1.4, str: 1.2, comp: -0.8 }, { n: 'Reputation', x: 'Much better odds of forcing the ball loose', e: { kind: { steal: 0.09 } } }],
    ['offloader', 'The second-phase man', 'The tackle is not finished until you say so.', { offl: 1.8, hand: 1, str: 0.6, work: -0.6 }, { n: 'Free arm', x: 'Better odds with passing, handling and offloads', e: { odds: [['pass', 'offl', 'hand'], 0.07] } }]],
  LK: [
    ['link', 'The link man', 'The third half.', { pass: 1.6, vis: 1.2, dec: 0.6, str: -0.6 }, { n: 'Third half', x: 'Better odds of setting up tries', e: { kind: { assist: 0.08 } } }],
    ['tackler', 'The tackling machine', 'Fifty a game, and one of them hurts.', { tack: 1.4, work: 1.2, stam: 0.8, pass: -0.8 }, { n: 'Again', x: 'Better odds in every defending moment', e: { on: { d: 0.06 } } }],
    ['skipper', 'The natural leader', 'People stand up straighter when you walk in.', { lead: 1.8, team: 1.2, comp: 0.8, acc: -0.6 }, { n: 'Follow me', x: 'Coach and teammates warm to you every week', e: { st: { coach: 0.4, mates: 0.6 }, on: { x: 0.06 } } }]],
};

// Abilities you buy with points and equip in slots: [id, name, group, cost, what it does, need { skill: rating } or null, effect]
export const ABIL = [
  ['clutch', 'Ice in the veins', 'Attack', 2, 'Much better odds when the game is on the line', { comp: 12 }, { on: { late: 0.12 } }],
  ['sniff', 'Try sniffer', 'Attack', 3, 'Better odds on every choice that scores a try', { ant: 12 }, { kind: { try: 0.05 } }],
  ['silk', 'Silk', 'Attack', 2, 'Better odds on every choice that sets up a try', { pass: 12 }, { kind: { assist: 0.06 } }],
  ['step', 'The big step', 'Attack', 2, 'Better odds with agility', { agi: 12 }, { odds: [['agi'], 0.06] }],
  ['burner', 'Afterburner', 'Attack', 2, 'Better odds with pace and acceleration', { pace: 12 }, { odds: [['pace', 'acc'], 0.05] }],
  ['fend', 'The fend', 'Attack', 2, 'Better odds with strength and ball running', { str: 12 }, { odds: [['str', 'run'], 0.05] }],
  ['radar', 'Radar boot', 'Attack', 2, 'Better odds on every kick', { kickGen: 12 }, { odds: [['kickGen', 'kickGoal'], 0.06] }],
  ['offloads', 'Third arm', 'Attack', 2, 'Better odds with offloads and handling', { offl: 11 }, { odds: [['offl', 'hand'], 0.06] }],
  ['ghost', 'Ghost', 'Attack', 2, 'Tacklers forget you. Scoring once no longer makes the next try much harder', { agi: 13 }, { marked: 0.25 }],
  ['wall', 'Brick wall', 'Defence', 2, 'Better odds in every defending moment', { tack: 12 }, { on: { d: 0.05 } }],
  ['thief', 'Pickpocket', 'Defence', 2, 'Better odds of winning the ball back', { ant: 12 }, { kind: { steal: 0.08 } }],
  ['reader', 'Film study', 'Defence', 2, 'Better odds with anticipation and decisions', { dec: 12 }, { odds: [['ant', 'dec'], 0.04] }],
  ['involved', 'Always involved', 'Mind', 3, 'One more key moment in every game', { work: 13 }, { more: 1 }],
  ['voice', 'The voice', 'Mind', 2, 'Better odds with leadership, and wins bring teammates closer', { lead: 12 }, { odds: [['lead', 'team'], 0.08], won: { mates: 0.8 } }],
  ['calm', 'Thick skin', 'Mind', 1, 'Better odds in sledging, scuffles and everything off the ball', null, { on: { x: 0.07 } }],
  ['student', 'Student of the game', 'Mind', 3, 'Improve 15% faster', null, { grow: 1.15 }],
  ['early', 'First one there', 'Mind', 2, 'The coach warms to you every week, and leans your way when picking the side', null, { st: { coach: 0.5 }, sel: 0.25 }],
  ['iron', 'Iron body', 'Body', 2, 'A quarter less wear on the body, and fewer injuries', { natFit: 11 }, { wear: 0.75, inj: -2 }],
  ['tank', 'Second wind', 'Body', 2, 'Fitter every week. Tired legs hurt your odds less', { stam: 12 }, { fit: 3, tired: 0.4 }],
  ['favourite', 'Crowd favourite', 'Profile', 1, 'Fans warm to you every week', null, { st: { fans: 0.7 } }],
  ['bargain', 'Hard bargainer', 'Profile', 2, 'Offers are 8% higher, and asking for more works more often', null, { deal: 1.08, push: 0.12 }],
  ['glue', 'Glue', 'Profile', 1, 'Teammates and family stay close with less effort', null, { st: { mates: 0.4, fam: 0.35 } }],
  ['shoulder', 'Big shot', 'Defence', 2, 'Better odds with tackling and strength', { str: 12 }, { odds: [['tack', 'str'], 0.05] }],
  ['air', 'Air control', 'Attack', 2, 'Better odds with jumping and handling', { jump: 12 }, { odds: [['jump', 'hand'], 0.05] }],
  ['metre', 'Metre eater', 'Attack', 1, 'Better odds on every choice that wins metres', { run: 11 }, { kind: { break: 0.05, metres: 0.08 } }],
  ['second', 'Second effort', 'Match flow', 3, 'Better odds when one choice leads straight to another', { stam: 12 }, { chain: 0.08 }],
  ['roll', 'On a roll', 'Match flow', 2, 'A run of good choices lifts your odds twice as much', { comp: 11 }, { roll: 1 }],
  ['bounce', 'Short memory', 'Match flow', 1, 'A mistake makes your next choice better, not worse', null, { bounce: 0.08 }],
  ['opener', 'Fast starter', 'Match flow', 2, 'Better odds in the first half-hour', { acc: 11 }, { time: { first: 0.07 } }],
  ['closer', 'Strong finish', 'Match flow', 2, 'Better odds in the last twenty minutes', { natFit: 12 }, { time: { last: 0.07 } }],
  ['stage', 'Big stage', 'Match flow', 1, 'Better odds in finals', { comp: 12 }, { time: { final: 0.1 } }],
  ['road', 'Road warrior', 'Match flow', 1, 'Better odds away from home', null, { time: { away: 0.05 } }],
  ['wet', 'Mud lover', 'Match flow', 1, 'Better odds in the wet', { hand: 11 }, { time: { wet: 0.09 } }],
  ['giant', 'Giant killer', 'Match flow', 2, 'Better odds against a stronger side', { comp: 11 }, { time: { under: 0.06 } }],
  ['showman', 'Showman', 'Match flow', 4, 'One signature play a game: 20% better odds on a choice you pick', { comp: 13 }, { sig: 1 }],
  ['quick', 'Quick learner', 'Mind', 2, 'Earn 15% more experience', null, { xp: 1.15 }],
  ['brand', 'Household name', 'Profile', 2, 'Your name earns $1,500 a week', null, { cash: 1500 }],
  ['sub', 'Super sub', 'Match flow', 1, 'Better odds when you start on the bench', null, { time: { bench: 0.09 } }],
];

// Two abilities you own can be combined into one, which takes a single slot: [id, name, first, second, what it adds on top of both, effect].
// Every combination also gives you a signature play each game (up to the limit in CONFIG.pro.sig).
export const COMBOS = [
  ['golden', 'Golden boot', 'radar', 'clutch', 'Kicks to win the game rarely miss', { kind: { fieldgoal: 0.08, twopoint: 0.08, pengoal: 0.08 } }],
  ['untouch', 'Untouchable', 'step', 'burner', 'Better odds of breaking away', { kind: { break: 0.05 } }],
  ['freight', 'Freight train', 'fend', 'metre', 'Better odds of breaking away', { kind: { break: 0.05 } }],
  ['unstop', 'Never tackled', 'offloads', 'second', 'Follow-up choices get better still', { chain: 0.04 }],
  ['puppet', 'Puppet master', 'silk', 'reader', 'Better odds of setting up tries', { kind: { assist: 0.03 } }],
  ['shadow', 'Invisible', 'sniff', 'ghost', 'Better odds of scoring', { kind: { try: 0.02 } }],
  ['curtain', 'Iron curtain', 'wall', 'thief', 'Better odds in every defending moment', { on: { d: 0.03 } }],
  ['bell', 'The bell ringer', 'shoulder', 'giant', 'Fans love a big hit', { st: { fans: 0.5 } }],
  ['machine', 'Machine', 'iron', 'tank', 'Even less wear on the body', { wear: 0.85 }],
  ['born', 'Born leader', 'voice', 'calm', 'Coach and teammates warm to you every week', { st: { coach: 0.4, mates: 0.4 } }],
  ['model', 'Model pro', 'student', 'early', 'Improve another 5% faster', { grow: 1.05 }],
  ['ice', 'Unshakeable', 'roll', 'bounce', 'Better odds off the ball', { on: { x: 0.05 } }],
  ['eighty', 'The full eighty', 'opener', 'closer', 'Fitter every week', { fit: 2 }],
  ['anywhere', 'Any time, anywhere', 'road', 'wet', 'Better odds when you start on the bench too', { time: { bench: 0.05 } }],
  ['september', 'September legend', 'stage', 'showman', 'Better odds late in tight games', { on: { late: 0.04 } }],
  ['super', 'Superstar', 'favourite', 'brand', 'Another $1,500 a week', { cash: 1500 }],
  ['mayor', 'The mayor', 'bargain', 'glue', 'Fans warm to you every week', { st: { fans: 0.4 } }],
  ['prof', 'The professor', 'quick', 'involved', 'Better odds with vision and decisions', { odds: [['vis', 'dec'], 0.02] }],
  ['spider', 'Air traffic control', 'air', 'sub', 'Better odds of winning the ball back', { kind: { steal: 0.04 } }],
];

// People you can hire: [id, name, weekly cost, what they do, effect]
export const STAFF = [
  ['agent', 'A proper agent', 400, 'Offers 6% higher, and more clubs listen when you want out', { deal: 1.06, push: 0.1, out: 12 }],
  ['trainer', 'Skills trainer', 900, 'Improve 12% faster', { grow: 1.12 }],
  ['physio', 'Private physio', 800, 'A fifth less wear on the body, and fewer injuries', { wear: 0.8, inj: -1 }],
  ['mind', 'Mental skills coach', 700, 'Better odds late in games and off the ball', { on: { late: 0.05, x: 0.05 } }],
  ['media', 'Media manager', 600, 'Fans warm to you every week. Sponsors pay a little', { st: { fans: 0.6 }, cash: 250 }],
  ['chef', 'Chef', 500, 'Fitter every week', { fit: 2, st: { body: 0.2 } }],
];

// Moves you can make, one a week. Each is an event whose choices run `do` rules in pro.js. off(c) gives a reason when it is not possible.
// cool: weeks before you can do it again. c is the career context, with extra facts: starts, reserve, cap, left (contract years after this one),
// open (clubs can still sign players), rel (a release is being pushed), wks (injury weeks), under (paid below your worth), post, pre.
const none = ['Leave it for now', { none: 1 }, 'You keep it to yourself.'];
export const MOVES = [
  // your club
  { id: 'mv_release', g: 'Your club', cool: 1, n: 'Push for a release', d: 'Try to get out of your contract', off: c => (c.loan ? 'You are on loan' : c.next ? 'You have already agreed your next deal' : c.post ? 'Wait for the pre-season' : ''),
    t: 'Wanting out', x: 'You have made up your mind about {c}. How hard do you want to push?', ch: [
      ['Ask {k} in private', { coach: -3, do: ['release', 18], h: 'Coach. A small push' }, 'You close the office door behind you.'],
      ['Have my agent shop me around', { coach: -3, p: 0.6, do: ['release', 28], bad: { coach: -7, fans: -6, mates: -3, do: ['release', 32] }, h: 'A risk. A fair push. It may leak' }, 'Phones start ringing at other clubs.', 'It is in the paper before lunch.'],
      ['Tell the press', { coach: -12, fans: -10, mates: -5, do: ['release', 36], h: 'Coach, fans, teammates. A big push' }, '"I want to leave." Four words, and every phone in the building rings.'],
      ['Refuse to train', { coach: -22, fans: -15, mates: -10, miss: 1, cash: -5000, do: ['release', 48], h: 'Coach, fans, teammates, money, games. The biggest push' }, 'You stay home. The fine arrives by courier.'],
      none] },
  { id: 'mv_sorry', g: 'Your club', cool: 6, n: 'Withdraw the release request', d: 'Mend fences', off: c => (c.rel ? '' : null), t: 'Staying after all', x: 'You have thought about it, and you want to stay at {c}.', ch: [
    ['Apologise to the squad', { do: ['calm'], coach: 6, mates: 6, fans: 4, h: 'Coach, teammates, fans. Ends the push' }, 'It is an uncomfortable two minutes. Then somebody claps.'],
    ['Quietly drop it', { do: ['calm'], coach: 2, h: 'Coach. Ends the push' }, 'Nobody mentions it again. Not to your face.'], none] },
  { id: 'mv_loan', g: 'Your club', cool: 5, n: 'Ask to go on loan', d: 'Play first grade somewhere else for the rest of the season', off: c => (c.loan ? 'You are already on loan' : c.starts ? 'You are in the side' : !c.season ? 'Only during the season' : !c.open ? 'The signing deadline has passed' : ''), t: 'Game time', x: 'You are not playing first grade here. Somewhere, someone needs you now.', ch: [
    ['Say I will come back better', { coach: 2, do: ['loan', 0.75], h: 'Coach. Likely to be allowed' }, '{k} makes a few calls.'],
    ['Say that I need to play', { coach: -2, do: ['loan', 0.95], h: 'Coach. Very likely to be allowed' }, '"Fine," says {k}. "Go and play."'], none] },
  { id: 'mv_deal', g: 'Your club', cool: 10, n: 'Ask for a new deal', d: 'More money or more years, before your contract runs out', off: c => (c.loan ? 'You are on loan' : c.next ? 'You have already agreed your next deal' : c.g < 5 ? 'Play five first-grade games first' : ''), t: 'A new deal', x: 'You are on {wage}. You think you are worth about {worth}.', ch: [
    ['Ask for what I am worth', { do: ['deal', 'money'], h: 'Needs the coach and your form behind you. Money' }, 'Your agent puts one number on the table.'],
    ['Take less, for more years', { do: ['deal', 'years'], h: 'Easier to get. Two more years' }, 'You offer them certainty.'],
    ['Threaten to leave', { coach: -6, fans: -3, do: ['deal', 'threat'], h: 'Coach, fans. More money if it works' }, 'You let them know who else has been calling.'], none] },
  { id: 'mv_spot', g: 'Your club', cool: 4, n: 'Talk to the coach about your spot', d: 'Find out what it takes, or demand a chance', off: c => (c.post ? 'The season is over' : ''), t: 'The coach\'s office', x: '{k} looks up. "What is on your mind?"', ch: [
    ['Ask what I have to fix', { coach: 4, att: { dec: 0.15, tack: 0.15 } }, 'You leave with a list, and a bit more belief.'],
    ['Ask for one start to prove it', { p: 0.4, do: ['chance'], coach: 1, bad: { coach: -4 }, h: 'A risk. Coach. A start if it works' }, '"One game," says {k}. "Do not waste it."', '"When you have earned it."'],
    ['Say I should be playing', { need: ['lead', 13], do: ['chance'], coach: 3, bad: { coach: -8, mor: -1 }, h: 'Needs leadership. Coach. A start if it works' }, '{k} likes the fire. You start this week.', '{k} does not like the fire.'], none] },
  { id: 'mv_pos', g: 'Your club', cool: 3, n: 'Learn another position', d: 'Ten weeks of work, and the side can be picked with you there', off: c => (c.learn ? 'You are already learning one' : c.npos >= 3 ? 'You already play three' : ''), build: 'positions', t: 'A second trade', x: 'More positions mean more ways into the side. {k} will find time for one.' },
  { id: 'mv_main', g: 'Your club', cool: 8, n: 'Change your main position', d: 'Swap to another position you have learned', off: c => (c.npos > 1 ? '' : 'Learn another position first'), build: 'main', t: 'A new number', x: 'You can ask {k} to see you as something else from now on.' },
  { id: 'mv_captain', g: 'Your club', cool: 20, n: 'Ask for the captaincy', d: 'Put your own name forward', off: c => (c.cap ? 'You are the captain' : c.g < 30 ? 'Play thirty first-grade games first' : c.loan ? 'You are on loan' : ''), t: 'The armband', x: 'The captaincy is up for discussion, and nobody has said your name yet.', ch: [
    ['Say my own name', { need: ['lead', 14], flag: 'captain', coach: 3, fans: 3, cap: { lead: 0.8 }, log: 'Named captain of {c}.', bad: { flag: null, coach: -3, mates: -4 } }, 'There is a silence, and then a nod. It is yours.', 'There is a silence.'],
    ['Ask {star} to back me', { need: ['team', 14], flag: 'captain', mates: 5, cap: { lead: 0.6 }, log: 'Named captain of {c}.', bad: { flag: null, mates: -2 } }, '{star} stands up before you do.', '{star} had been hoping for it.'], none] },
  // your team
  { id: 'mv_dinner', g: 'Your team', cool: 6, n: 'Take everyone to dinner', d: 'Thirty footballers, one bill', off: c => (c.cash < 4000 ? 'You need $4,000' : ''), t: 'Table for thirty', x: 'Where are you taking them?', ch: [
    ['The good steakhouse', { cash: -9000, mates: 9, fit: -2 }, 'The bill is as long as your arm.'],
    ['A barbecue at my place', { cash: -1500, mates: 6, fam: 2 }, 'Somebody is in the pool by eight, fully dressed.'],
    ['Karaoke', { cash: -3000, p: 0.7, mates: 11, bad: { mates: 5, coach: -4 } }, '{star} can really sing.', '{star} cannot sing. There is video.'], none] },
  { id: 'mv_meeting', g: 'Your team', cool: 8, n: 'Call a players\' meeting', d: 'No coaches, no phones', off: c => (c.g < 15 ? 'Play fifteen first-grade games first' : ''), t: 'Doors closed', x: 'Everyone is in the room, and everyone is looking at you.', ch: [
    ['Set new standards', { need: ['lead', 13], coach: 5, mates: 5, form: 0.4, bad: { mates: -5 } }, 'Everyone signs the whiteboard.', '"Who made you boss?" says somebody at the back.'],
    ['Let everyone have a say', { need: ['team', 12], mates: 8, bad: { mates: -2 } }, 'Things get said that needed saying.', 'It goes around in circles for an hour.'],
    ['Go to the coach with a list', { p: 0.5, mates: 9, coach: 2, bad: { mates: 6, coach: -10 } }, '{k} agrees to nearly all of it.', '{k} tears it in half.'], none] },
  { id: 'mv_star', g: 'Your team', cool: 6, n: 'Learn from the best player at the club', d: 'Follow them around for a week', off: () => '', t: 'Shadowing {star}', x: '{star} says you can tag along, as long as you keep up.', ch: [
    ['Copy how they train', { fit: -5, mates: 2, cap: { work: 0.3, natFit: 0.2 }, att: { stam: 0.3 } }, 'You find out what tired means.'],
    ['Copy how they think', { mates: 2, cap: { ant: 0.3, dec: 0.3 } }, 'They have a notebook. They let you read two pages.'],
    ['Ask about life off the field', { mates: 5, mor: 1 }, 'You talk for three hours, and football comes up once.'], none] },
  { id: 'mv_prank', g: 'Your team', cool: 8, n: 'Pull a prank', d: 'It will be hilarious. Probably', off: () => '', t: 'A terrible idea', x: 'You have a key to the equipment room and an hour to spare.', ch: [
    ['Fill {star}\'s car with footballs', { p: 0.7, mates: 8, bad: { mates: -3 } }, 'Two hundred and twelve. They counted.', 'One goes through the windscreen.'],
    ['Swap the coach\'s video for a cartoon', { p: 0.55, mates: 10, coach: 1, bad: { mates: 6, coach: -7 } }, '{k} watches ten minutes, and calls it "better than Saturday".', '{k} watches four seconds.'],
    ['Leave it to {mate}', { mates: 2 }, '{mate} glues the wrong locker shut. It is the coach\'s.'], none] },
  // you
  { id: 'mv_session', g: 'Yourself', cool: 4, n: 'Book a private session', d: 'Pay an expert for one skill', off: c => (c.cash < 3000 ? 'You need $3,000' : ''), build: 'session', t: 'One on one', x: 'Two hours, one expert, one thing to get better at.' },
  { id: 'mv_rest', g: 'Yourself', cool: 6, n: 'Ask for a week off', d: 'Your body will thank you', off: c => (c.post || c.pre ? 'Only during the season' : c.wks ? 'You are already resting' : ''), t: 'A week off', x: 'You are not injured. You are just worn out.', ch: [
    ['Tell the truth', { miss: 1, body: 12, fit: 10, coach: -1 }, '{k} respects it. Mostly.'],
    ['Say it is a tight hamstring', { miss: 1, body: 12, fit: 10, p: 0.7, bad: { miss: 1, body: 10, coach: -7 } }, 'Nobody asks.', 'The scan is very clean.'], none] },
  { id: 'mv_hurt', g: 'Yourself', cool: 4, n: 'Play through the injury', d: 'Come back before you should', off: c => (c.wks === 0 ? null : c.wks > 3 ? 'It is too serious to play on' : ''), t: 'Strapped up', x: 'The doctor says {wks} more. You say you can run.', ch: [
    ['Play', { do: ['fit'], body: -14, coach: 5, mates: 4, fans: 3, h: 'Coach, teammates, fans, body. You are available now' }, 'You are more tape than person.'],
    ['Have the injection first', { do: ['fit'], body: -20, p: 0.8, coach: 5, form: 0.4, bad: { inj: ['Setback', 5], body: -20 }, h: 'A risk. Body, coach. You are available now' }, 'You feel nothing at all.', 'You feel it go.'], none] },
  { id: 'mv_family', g: 'Yourself', cool: 5, n: 'Spend a weekend at home', d: 'Everyone, one table', off: () => '', t: 'Home', x: 'There is a spare bed with your old posters above it.', ch: [
    ['Go home and switch off', { fam: 9, mor: 1, fit: 2, coach: -1 }, 'You sleep until ten.'],
    ['Bring them all to a game', { fam: 8, cash: -4000, mor: 1 }, '{mum} has made a sign. It is very large.'],
    ['Take {dad} fishing', { fam: 7, att: { comp: 0.15 } }, 'No fish. A good talk.'], none] },
  { id: 'mv_switch', g: 'Yourself', cool: 40, n: 'Choose who you play for', d: 'Play Test football for your family\'s country', off: c => (!c.heritage ? null : c.nat !== 'AUS' ? 'You have already chosen' : c.g < 3 ? 'Play three first-grade games first' : ''), t: 'Two flags', x: 'Through your family, you could play for {heritage}. You could still play State of Origin, but not Tests for Australia.', ch: [
    ['Ring the {heritage} coach', { nat: 1, fam: 10, fans: 4, mor: 2, log: 'Chose to play for {heritage}.' }, 'The answer is yes before you finish the question.'], none] },
  // your name
  { id: 'mv_media', g: 'Your name', cool: 3, n: 'Give an interview', d: 'You choose the headline', off: () => '', t: 'On the record', x: 'The microphone is on. What do you want to say?', ch: [
    ['Praise the club', { coach: 4, fans: 2, mates: 2 }, 'It is not exciting. {k} sends you a thumbs up.'],
    ['Call out next week\'s opponents', { fans: 8, p: 0.6, form: 0.4, bad: { fans: 4, coach: -4, form: -0.4 } }, 'It sells four thousand extra tickets.', 'They pin it up in their dressing room.'],
    ['Criticise the referees', { fans: 6, cash: -10000, mates: 3 }, 'The fine is $10,000. The fans offer to pay it.'],
    ['Say I should be in the rep side', { fans: 4, p: 0.5, mor: 1, bad: { mates: -3, coach: -2 } }, 'The selectors say they will have a look.', 'It sounds better in your head.'], none] },
  { id: 'mv_brand', g: 'Your name', cool: 60, n: 'Start a business', d: 'Put your name on something', off: c => (c.cash < 60000 ? 'You need $60,000' : c.fans < 40 ? 'Not enough people know you yet' : ''), t: 'Your name on the door', x: 'You have some savings and three ideas.', ch: [
    ['A clothing label', { cash: -60000, fans: 6, later: ['mv_brandback', 26] }, 'The first hoodie has your number on the sleeve.'],
    ['A gym in my home town', { cash: -60000, fam: 6, fans: 3, later: ['mv_brandback', 34] }, 'The whole street comes to the opening.'],
    ['A coffee van', { cash: -25000, mates: 3, later: ['mv_brandback', 20] }, '{mate} drinks most of the stock.'], none] },
  { id: 'mv_found', g: 'Your name', cool: 999, n: 'Start a foundation', d: 'Do some lasting good', off: c => (c.cash < 100000 ? 'You need $100,000' : ''), t: 'Something that lasts', x: 'You can put your money behind one thing.', ch: [
    ['Boots and fees for kids who cannot pay', { cash: -100000, fans: 14, fam: 8, mor: 2, log: 'Started a foundation for young players.' }, 'Four hundred kids play this winter who would not have.'],
    ['A mental health line for players', { cash: -100000, mates: 14, fans: 7, mor: 2, log: 'Started a mental health line for players.' }, 'It rings on the first night.'], none] },
];
// Chained and automatic ones.
export const MOVE_EVENTS = [
  { id: 'mv_brandback', w: 0, t: 'The first accounts', x: 'Your business has been open for a while. The accountant slides the page across the table.', ch: [
    ['Sell my share', { p: 0.6, cash: 85000, bad: { cash: 30000 } }, 'Somebody wanted it more than you did.', 'You get some of it back.'],
    ['Keep it and grow', { p: 0.5, cash: 140000, fans: 4, bad: { cash: -15000, mor: -0.5 } }, 'There is a second one by Christmas.', 'It needs more money, and then it closes.']] },
  { id: 'goal', w: 0, t: 'A goal for the season', x: '{k} asks every player the same question on the first day back. "What are you going to give me this year?" Whatever you say goes on the wall.', build: 'goals', ch: [] },
  { id: 'summer', w: 0, t: 'The off-season', x: 'Eight weeks with no alarm. What do you do with them?', ch: [
    ['Train through it', { cap: { work: 0.3 }, att: { stam: 0.5, str: 0.4 }, body: -8, fam: -4 }, 'You are the fittest person at the first session, and the most tired.'],
    ['Rest properly', { body: 18, mor: 2, fam: 4 }, 'By week five you miss it.'],
    ['A skills camp overseas', { cash: -12000, att: { pass: 0.4, hand: 0.4, agi: 0.4 }, cap: { vis: 0.3 } }, 'Two weeks in another code. You bring home a new trick.'],
    ['Travel with the family', { cash: -15000, fam: 14, mor: 2, body: 6 }, 'Nobody recognises you for a month.'],
    ['Tour, sign and sell', { cash: 35000, fans: 8, body: 2, fam: -5 }, 'You shake nine thousand hands.']] },
];
