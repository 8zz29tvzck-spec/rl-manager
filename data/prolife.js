// Be a pro: parents, childhood and the choices a playing career throws up. Text and numbers only, no logic.

// ---------- parents ----------
// up: what the child's natural ceiling gains (attribute points, before CONFIG.pro.gene). body: cm and kg against the usual build.
// home: what they are like as a parent. It decides which family stories can happen.
export const PARENTS = {
  prop: ['Former first-grade prop', '212 games, three broken noses, no regrets.', { str: 4, tack: 2, run: 2, pace: -2, agi: -1 }, [4, 8], 'famous'],
  fullback: ['Former international fullback', 'People still stop them at the shops.', { pace: 2, hand: 2, ant: 3, run: 1, tack: -1 }, [1, 0], 'famous'],
  halfback: ['Bush football halfback', 'Ran the town side for fifteen seasons.', { pass: 3, kickGen: 3, vis: 2, str: -2 }, [-4, -5], 'coach'],
  sprinter: ['State sprinter', 'Still beats the neighbours in the street.', { pace: 4, acc: 3, stam: -2 }, [1, -2], 'pushy'],
  runner: ['Middle-distance runner', 'Up at five. Every day. No exceptions.', { stam: 4, natFit: 2, work: 2, str: -2 }, [0, -6], 'pushy'],
  netball: ['Netball international', 'Hands like glue and elbows like knives.', { hand: 3, jump: 3, ant: 2, kickGen: -1 }, [4, 0], 'famous'],
  basketball: ['Basketball centre', 'Had to duck under every door in the house.', { jump: 4, hand: 2, vis: 1, tack: -1, kickGen: -1 }, [8, 5], 'steady'],
  boxer: ['Amateur boxing champion', 'Quiet at home. Not in the ring.', { str: 2, comp: 3, tack: 2, agi: 1, pass: -2 }, [-1, 2], 'steady'],
  judo: ['Judo representative', 'Taught you to fall before you could walk.', { tack: 4, ptb: 2, str: 1, kickGoal: -2 }, [-2, 3], 'pushy'],
  gymnast: ['Gymnast', 'Balance, power and a very strict bedtime.', { agi: 4, acc: 2, str: 1, vis: -1 }, [-6, -6], 'pushy'],
  dancer: ['Professional dancer', 'You could step before you could run.', { agi: 3, acc: 2, ptb: 1, comp: 1, str: -2 }, [-1, -5], 'away'],
  cricket: ['First-grade cricketer', 'Fielded in the slips and never dropped one.', { hand: 4, comp: 2, ant: 1, run: -1 }, [1, 0], 'steady'],
  union: ['Rugby union fly-half', 'Changed codes in the end. Everyone does.', { kickGen: 3, kickGoal: 4, dec: 2, tack: -2 }, [0, -2], 'coach'],
  touch: ['Touch football magician', 'Never took a hit, because nobody got near them.', { offl: 3, pass: 2, agi: 2, tack: -2 }, [-1, -4], 'steady'],
  lifesaver: ['Surf lifesaver', 'Swam out when everyone else swam in.', { natFit: 3, stam: 2, team: 2, comp: 1, ptb: -1 }, [2, 2], 'steady'],
  shearer: ['Shearer', 'Two hundred sheep a day and a bad back.', { work: 3, stam: 3, str: 2, pace: -2 }, [-1, 4], 'away'],
  farmer: ['Cattle farmer', 'Fences, floods, and never a day off.', { str: 3, work: 3, natFit: 1, vis: -1 }, [2, 6], 'broke'],
  removalist: ['Removalist', 'Carried a piano up six floors for a bet.', { str: 4, run: 2, work: 1, agi: -2 }, [3, 9], 'broke'],
  trucker: ['Long-haul truck driver', 'Rang from every roadhouse in the country.', { comp: 3, work: 2, stam: 1, acc: -1 }, [1, 5], 'away'],
  army: ['Army officer', 'You made your bed with corners.', { lead: 4, work: 2, dec: 1, offl: -2 }, [2, 2], 'away'],
  nurse: ['Emergency nurse', 'Nothing you did ever shocked them.', { comp: 3, natFit: 2, team: 2, kickGen: -1 }, [0, 0], 'steady'],
  physio: ['Physiotherapist', 'Stretching was not optional.', { natFit: 3, injProne: -5, ptb: 1, lead: -1 }, [0, 0], 'steady'],
  teacher: ['Maths teacher', 'Saw the angles in everything.', { dec: 3, vis: 3, kickGoal: 1, str: -1 }, [0, -2], 'steady'],
  chess: ['Chess master', 'Always four moves ahead of you.', { vis: 3, ant: 3, dec: 2, pace: -2 }, [-1, -4], 'pushy'],
  referee: ['First-grade referee', 'Knew every rule and every trick.', { ptb: 3, ant: 2, dec: 2, offl: -1 }, [0, -1], 'coach'],
  publican: ['Publican', 'Knew everyone in town by name and by drink.', { lead: 2, team: 4, comp: 1, natFit: -2 }, [1, 5], 'broke'],
  coach: ['Junior football coach', 'Coached half the district, and then you.', { pass: 2, tack: 2, dec: 2, team: 1 }, [0, 0], 'coach'],
  musician: ['Touring musician', 'Loved a crowd. Taught you to love one too.', { comp: 3, vis: 2, offl: 2, work: -2 }, [0, -3], 'away'],
};
export const HOMES = {
  famous: ['A well-known name', 'You will always be compared with them.'], coach: ['Knows the game', 'Has a view on every match you play.'],
  pushy: ['Demanding', 'Pushes you hard, and expects plenty back.'], steady: ['Steady', 'Backs you whatever happens.'],
  away: ['Often away', 'Proud from a distance.'], broke: ['Money is tight', 'Went without so you could play.'],
};
// Family backgrounds: chance, and the nation they could play for besides Australia.
export const HERITAGE = [['AUS', 52], ['NZL', 13], ['SAM', 10], ['TON', 8], ['IND', 8], ['FIJ', 4], ['ENG', 4], ['PNG', 1]];
export const TOWNS = { NSW: ['Dubbo', 'Penrith', 'Wagga Wagga', 'Newcastle', 'Mount Druitt', 'Wollongong', 'Bathurst', 'Kempsey'], QLD: ['Rockhampton', 'Logan', 'Mackay', 'Toowoomba', 'Townsville', 'Ipswich', 'Cairns', 'Charleville'], NZ: ['Rotorua', 'Whangārei', 'Māngere', 'Tokoroa', 'Christchurch', 'Porirua', 'Huntly', 'Ōtara'], ENG: ['Wigan', 'Castleford', 'St Helens', 'Hull', 'Featherstone', 'Leeds', 'Warrington', 'Barrow'] };
// Where a career can start: [name, nation]. Only the first two can play State of Origin.
export const LANDS = { NSW: ['New South Wales', 'AUS'], QLD: ['Queensland', 'AUS'], NZ: ['New Zealand', 'NZL'], ENG: ['England', 'ENG'] };

// ---------- growing up ----------
// Each: [age, title, text, [[choice, what it gives, effects]]]. Two versions of each age, one is dealt per career.
export const YOUTH = [
  [[8, 'First season', 'Under-8s, bare feet and a jersey down to your knees. Where do you spend the season?', [
    ['With the ball in my hands', 'Handling, offloading', { cap: { hand: 1, offl: 1 }, att: { hand: 1 } }],
    ['Tackling anyone who moves', 'Tackling, work rate', { cap: { tack: 1, work: 1 }, att: { tack: 1 } }],
    ['Out wide, waiting for a chance to run', 'Pace, acceleration', { cap: { pace: 1, acc: 1 }, att: { pace: 1 } }]]],
  [8, 'The backyard', 'Every afternoon there is a game in the backyard until someone cries or it gets dark.', [
    ['I take on the older kids', 'Strength, composure', { cap: { str: 1, comp: 1 }, att: { str: 1 } }],
    ['I kick over the clothes line for hours', 'Both kinds of kicking', { cap: { kickGen: 1, kickGoal: 1 }, att: { kickGen: 1 } }],
    ['I make up the rules and pick the teams', 'Leadership, vision', { cap: { lead: 1, vis: 1 }, att: { lead: 1 } }]]]],
  [[12, 'Another sport', 'The school wants you for a second sport in summer.', [
    ['Athletics', 'Pace and stamina', { cap: { pace: 1, stam: 1 }, att: { stam: 1 } }],
    ['Wrestling', 'Tackling and strength', { cap: { tack: 1, str: 1 }, att: { tack: 1 } }],
    ['None. I just want to watch football tapes', 'Decisions and anticipation', { cap: { dec: 1, ant: 1 }, att: { ant: 1 } }]]],
  [12, 'Growth spurt', 'You grow a hand taller in a year and fall over your own feet for most of it.', [
    ['Eat everything and lift with my uncle', 'Strength, ball running', { cap: { str: 1.2, run: 0.8 }, body: [1, 4] }],
    ['Skip rope until it feels right again', 'Agility, acceleration', { cap: { agi: 1.2, acc: 0.8 }, att: { agi: 1 } }],
    ['Learn to play smarter for a while', 'Vision, passing', { cap: { vis: 1, pass: 1 }, att: { vis: 1 } }]]]],
  [[15, 'The rep trial', 'Your best mate misses out on the rep side. You are picked.', [
    ['Go, and train every night', 'Work rate, and scouts notice. Costs friends', { cap: { work: 1 }, att: { work: 2 }, st: { coach: 6, mates: -6 } }],
    ['Go, and take my mate to every session', 'Teamwork, and a friend for life', { cap: { team: 1.5 }, st: { mates: 8 }, flag: 'bestmate' }],
    ['Stay with my mates one more year', 'Composure and a happy home', { cap: { comp: 1 }, st: { mates: 6, fam: 6 } }]]],
  [15, 'The scholarship', 'A big sports school a long way from home offers you a place.', [
    ['Take it', 'Better coaching, away from the family', { cap: { pass: 0.7, tack: 0.7, dec: 0.7 }, st: { fam: -10, coach: 6 } }],
    ['Stay home and work part-time', 'Strength, and the family is grateful', { cap: { str: 0.8, natFit: 0.8 }, st: { fam: 10 }, cash: 4000 }],
    ['Ask them to take my sister too', 'It works. Everyone moves', { cap: { lead: 1, team: 0.6 }, st: { fam: 6 } }]]]],
  [[17, 'Final year', 'Clubs are ringing. Exams are in six weeks.', [
    ['Football first', 'A head start on the field', { att: { str: 1, stam: 1, tack: 1 }, st: { fam: -4 }, flag: 'noschool' }],
    ['Finish school properly', 'Decisions, and something for later', { cap: { dec: 1 }, st: { fam: 6 }, flag: 'school' }],
    ['Do both and barely sleep', 'A bit of each, and a tired body', { att: { tack: 1 }, cap: { work: 0.6 }, st: { body: -6 }, flag: 'school' }]]],
  [17, 'The under-18 final', 'Thirty seconds left, scores level, and the ball comes to you.', [
    ['Take the shot', 'Composure and kicking', { cap: { comp: 1, kickGen: 1 }, st: { fans: 5 } }],
    ['Take on the line', 'Ball running and offloading', { cap: { run: 1, offl: 1 }, st: { fans: 4 } }],
    ['Find the open teammate', 'Passing and teamwork', { cap: { pass: 1, team: 1 }, st: { mates: 6 } }]]]],
];

// ---------- match moments ----------
// who: positions it suits. on: 'a' with the ball, 'd' defending, 'late' close games near the end.
// Choices: [label, attributes tested, difficulty in rating points, what success does, what failure does, words for each]
const HALF = ['HB', 'FE'], BACK = ['FB', 'WG', 'CE'], PACK = ['PR', 'SR', 'LK'];
export const MOMENTS = [
  { id: 'overlap', who: [...HALF, 'LK', 'FB'], on: 'a', t: 'You have the ball twenty metres out. Three attackers, two defenders.', ch: [
    ['Hit the winger with a long pass', ['pass', 'vis'], 2.2, 'assist', 'error', 'Flat, hard and right on the chest. The winger walks in.', 'It floats. The winger never had a chance to hold it.'],
    ['Dummy and go myself', ['acc', 'agi', 'comp'], 2.8, 'try', 'held', 'They all buy it. You go between them and score.', 'Nobody buys it. You are wrapped up.'],
    ['Draw one and give it short', ['pass', 'dec'], 0.2, 'break', 'held', 'The simple play. Thirty metres and a quick ruck.', 'The defence slides and closes it down.']] },
  { id: 'lasttackle', who: [...HALF, 'HK', 'FB'], on: 'a', t: 'Last tackle, fifteen out. The defence is flat and waiting for your kick.', ch: [
    ['Grubber behind the line', ['kickGen', 'vis'], 2.6, 'assist', 'nothing', 'It sits up perfectly and your centre dives on it.', 'Too heavy. It runs dead.'],
    ['High ball to the corner', ['kickGen', 'comp'], 2.2, 'assist', 'nothing', 'Your winger goes up highest and comes down over the line.', 'The fullback takes it without a jump.'],
    ['Run it', ['acc', 'dec', 'agi'], 3.2, 'try', 'turnover', 'Nobody expected it, least of all them. Try.', 'Caught in possession. They get the ball where you stood.']] },
  { id: 'forty', who: HALF, on: 'a', t: 'Fourth tackle on your own thirty-five. Their winger has crept up.', ch: [
    ['Go for the 40/20', ['kickGen', 'comp'], 3.2, 'break', 'turnover', 'It bounces once and rolls out. The crowd is on its feet.', 'Straight to the fullback, who brings it back with interest.'],
    ['Kick long and chase', ['kickGen', 'stam'], -0.5, 'metres', 'nothing', 'Turned them around. They start on their own ten.', 'A decent kick, well fielded.'],
    ['Shift it early', ['pass', 'vis'], 1.4, 'break', 'error', 'They are caught short out wide. Forty metres.', 'The pass goes behind the centre.']] },
  { id: 'cutout', who: ['HK'], on: 'a', t: 'A quick play-the-ball near their line, and the markers are not set.', ch: [
    ['Dart from dummy half', ['acc', 'agi', 'str'], 2.7, 'try', 'held', 'Low, quick, and over before they turned around.', 'The marker gets a hand to your ankle.'],
    ['Fire it to the big man', ['pass', 'dec'], 2.0, 'assist', 'held', 'Your prop hits it at pace and nobody stops that.', 'Good pass. Better tackle.'],
    ['Slow it and set the halves', ['dec', 'pass'], -0.6, 'metres', 'nothing', 'Everyone gets their breath. Another good carry follows.', 'The chance passes.']] },
  { id: 'hitup', who: [...PACK, 'CE'], on: 'a', t: 'Coming off your own line. Their biggest forward is waiting for you.', ch: [
    ['Run straight over them', ['str', 'run'], 1.6, 'break', 'held', 'Flattened. Your whole bench is up.', 'He was ready for you. That one hurt.'],
    ['Late footwork at the line', ['agi', 'run'], 1.2, 'metres', 'held', 'You land on your front with an arm free. Quick ball.', 'They read it and dump you.'],
    ['Look for the offload', ['offl', 'str'], 2.0, 'break', 'error', 'The ball comes out of the back door and the fullback is away.', 'It hits the ground. Their ball.']] },
  { id: 'edgeline', who: ['SR', 'CE', 'LK'], on: 'a', t: 'Your half is digging into the line and you are running off the hip.', ch: [
    ['Hit the hole at full speed', ['run', 'acc'], 2.6, 'try', 'held', 'Perfect line, perfect pass. Under the posts.', 'The door shuts just in time.'],
    ['Catch and pass out the back', ['hand', 'pass'], 2.0, 'assist', 'error', 'You hold two and put the winger over.', 'The ball is a fraction high and goes down.'],
    ['Carry hard and win the ruck', ['str', 'ptb'], -0.4, 'metres', 'nothing', 'You find the ground and play it fast.', 'Three of them hold you up.']] },
  { id: 'closerange', who: PACK, on: 'a', t: 'Five metres out, posts in front of you, and everyone knows you are getting it.', ch: [
    ['Put the head down', ['str', 'run', 'work'], 3.0, 'try', 'held', 'Four defenders and the line. You beat all of them.', 'Held up over the line.'],
    ['Tip it on', ['pass', 'dec', 'hand'], 2.2, 'assist', 'error', 'A tiny pass at the last second. Try to the man beside you.', 'He was not ready for it.'],
    ['Take the tackle and keep the ball', ['hand', 'team'], -1.0, 'metres', 'nothing', 'Safe hands. The pressure stays on.', 'No ground made.']] },
  { id: 'oneonone', who: BACK, on: 'a', t: 'One defender to beat, forty metres of grass behind them.', ch: [
    ['Back my speed on the outside', ['pace', 'acc'], 4, 'try', 'held', 'Gone. Nobody lays a hand on you.', 'Pushed into touch by the cover.'],
    ['Step back inside', ['agi', 'acc'], 3.8, 'try', 'held', 'They are still looking for you out wide.', 'You step into the cover defence.'],
    ['Draw them and look for support', ['pass', 'dec'], 2.4, 'assist', 'held', 'You wait, wait, and pass. Your support runs away to score.', 'The support is a stride too slow.']] },
  { id: 'bomb', who: ['FB', 'WG'], on: 'd', t: 'A towering bomb, wind swirling, two chasers coming. It is yours.', ch: [
    ['Leap and take it', ['jump', 'hand', 'comp'], 0.6, 'metres', 'concede', 'Taken above everyone. The crowd breathes out.', 'You lose it in the lights. They score.'],
    ['Let it bounce and hope', ['ant', 'dec'], 1.8, 'nothing', 'concede', 'It bounces your way.', 'It bounces theirs.'],
    ['Bat it dead', ['jump', 'dec'], -0.4, 'nothing', 'pressure', 'Safe. Not pretty.', 'You get a hand to it but they win the restart.']] },
  { id: 'cover', who: [...BACK, ...HALF], on: 'd', t: 'They have broken through and you are the last one back.', ch: [
    ['Go low and early', ['tack', 'comp'], 0.8, 'save', 'concede', 'Round the ankles. A try saved.', 'They step you and go the rest of the way.'],
    ['Shepherd them to the sideline', ['ant', 'pace'], 0.6, 'save', 'concede', 'You give them the outside and then take it away.', 'They had more speed than you thought.'],
    ['Go for the ball', ['tack', 'str'], 2.4, 'steal', 'concede', 'You rip it clean and come away with it.', 'They fend you off and score.']] },
  { id: 'goalline', who: [...PACK, 'HK', 'CE'], on: 'd', t: 'Goal-line defence. Their prop is winding up from ten metres out.', ch: [
    ['Meet them front on', ['tack', 'str'], 0.7, 'save', 'concede', 'You drive them back three metres.', 'They carry you over the line with them.'],
    ['Shoot out of the line', ['ant', 'acc', 'tack'], 1.8, 'steal', 'concede', 'You get there with the pass. The ball spills.', 'You miss, and there is a hole where you stood.'],
    ['Hold, and call the line across', ['lead', 'dec'], 0.4, 'save', 'concede', 'Everyone moves up together. Nowhere to go.', 'Someone does not hear you.']] },
  { id: 'ruck', who: [...PACK, 'HK'], on: 'd', t: 'They are rolling downfield and you are first in on the tackle.', ch: [
    ['Wrestle and slow it down', ['tack', 'str'], 0.2, 'nothing', 'penalty', 'Six seconds. Just long enough.', 'The whistle goes. Holding down.'],
    ['Try to strip the ball', ['str', 'ant'], 2.6, 'steal', 'penalty', 'One on one, and it comes free.', 'Two in the tackle. Penalty against you.'],
    ['Make it and get back onside', ['stam', 'work'], -1.2, 'nothing', 'pressure', 'Solid. Next one.', 'They play it before you are set.']] },
  { id: 'read', who: [...HALF, 'CE', 'WG', 'SR'], on: 'd', t: 'They spread it early and you are caught between two attackers.', ch: [
    ['Jam in on the ball', ['ant', 'tack'], 1.5, 'steal', 'concede', 'You arrive with the pass and knock it loose.', 'The pass beats you and so does the winger.'],
    ['Slide and trust the inside', ['dec', 'team', 'pace'], 0.4, 'save', 'concede', 'The cover gets there. Good trust.', 'Nobody was inside you.'],
    ['Go for the intercept', ['ant', 'hand', 'pace'], 4.0, 'try', 'concede', 'You pick it off and run eighty metres. Try!', 'You touch it, and that is all. They score.']] },
  { id: 'corner', who: ['WG', 'FB'], on: 'a', t: 'The ball comes to you two metres from the corner flag, with a defender coming across.', ch: [
    ['Dive for the corner', ['agi', 'comp', 'jump'], 3.6, 'try', 'held', 'Airborne, one hand, ball down, legs in the air. Try!', 'A boot brushes the sideline.'],
    ['Cut back inside', ['agi', 'str'], 3.4, 'try', 'held', 'They all went for the corner. You go under the posts.', 'You run into three of them.'],
    ['Flick it back inside', ['offl', 'vis'], 2.8, 'assist', 'error', 'Blind, over the head, and straight to your centre. Try!', 'It goes to nobody.']] },
  { id: 'comeout', who: ['WG', 'FB', 'CE'], on: 'a', t: 'First tackle off your own try line. Someone has to bring it out.', ch: [
    ['Run hard at the ruck', ['str', 'run'], 0, 'metres', 'held', 'Twelve metres, and the forwards say thank you.', 'They were waiting for you.'],
    ['Scoot from dummy half', ['acc', 'ant'], 1.6, 'break', 'held', 'The markers are asleep. You are past halfway.', 'The marker was awake after all.'],
    ['Swing it wide from our own line', ['pass', 'comp'], 3.2, 'break', 'error', 'Madness, until it works. Sixty metres.', 'Madness. They have it on your line.']] },
  { id: 'kickback', who: ['FB', 'WG'], on: 'a', t: 'A long kick rolls to you, and the chasers are spread thin.', ch: [
    ['Take them on', ['pace', 'agi'], 2.4, 'break', 'held', 'Past one, past two, and into open field.', 'The chase was better than it looked.'],
    ['Kick it straight back', ['kickGen', 'dec'], 0.4, 'metres', 'nothing', 'It lands behind everyone. You win the exchange.', 'A fair swap.'],
    ['Pass to the other side', ['pass', 'vis'], 2.6, 'break', 'error', 'The far wing is empty. Fifty metres.', 'It bounces, and they pounce.']] },
  { id: 'wraparound', who: ['HB', 'FE', 'LK', 'FB'], on: 'a', t: 'You pass, run around, and get it back with the defence turning to follow you.', ch: [
    ['Straighten and hit the gap', ['acc', 'run'], 2.9, 'try', 'held', 'It opens for half a second. That is enough.', 'It closes for half a second. That is enough.'],
    ['Go again to the fullback', ['pass', 'vis'], 2.3, 'assist', 'error', 'The extra pass, the extra man, the try.', 'One pass too many.'],
    ['Turn it back to the forwards', ['dec', 'pass'], -0.4, 'metres', 'nothing', 'They have to turn again, and they are tired.', 'The play fizzles.']] },
  { id: 'chipchase', who: ['HB', 'FE', 'CE', 'FB'], on: 'a', t: 'The line is rushing up at you. There is nobody behind it.', ch: [
    ['Chip over and chase', ['kickGen', 'acc'], 3.8, 'try', 'turnover', 'Over the top, one bounce, into your arms. Try!', 'It bounces the wrong way.'],
    ['Throw it over the rush', ['pass', 'comp'], 2.3, 'break', 'error', 'Two men beaten by one pass.', 'A hand gets to it.'],
    ['Take the hit and hold on', ['hand', 'str'], -1.2, 'held', 'error', 'That will bruise. You kept the ball.', 'The ball pops out.']] },
  { id: 'backrun', who: ['PR', 'SR', 'LK', 'HK'], on: 'a', t: 'Your side has made three errors in a row. Everyone looks flat, and it is your carry.', ch: [
    ['Demand it off the kick-off', ['work', 'run'], 1.2, 'metres', 'held', 'You bend the line, and the whole bench is shouting.', 'They swallow you up.'],
    ['Bounce outside the first tackler', ['agi', 'acc'], 2.4, 'break', 'held', 'A big body moving sideways. Nobody expects that.', 'They expected that.'],
    ['Slip a short ball to the back-rower', ['pass', 'hand'], 2.0, 'break', 'error', 'He goes straight through the hole you made.', 'He had already stopped running.']] },
  { id: 'kickpressure', who: ['PR', 'SR', 'LK', 'HK', 'HB', 'FE'], on: 'd', t: 'Fifth tackle. Their half drops back to kick.', ch: [
    ['Charge at the kicker', ['acc', 'work'], 1.6, 'steal', 'pressure', 'You get a hand to it, and the ball is yours.', 'The kick is away and you are out of the line.'],
    ['Hit them late, just legally', ['tack', 'dec'], 1.2, 'nothing', 'penalty', 'They will look for you next time.', 'Too late. The whistle goes.'],
    ['Drop back and help', ['stam', 'ant'], -0.8, 'metres', 'pressure', 'You are there for the first carry back.', 'You are a step short of the bounce.']] },
  { id: 'fieldgoal', who: [...HALF, 'FB', 'HK'], on: 'late', t: 'The clock is nearly gone and the scores are tight. You are thirty metres out, in front.', ch: [
    ['Take the field goal', ['kickGen', 'comp'], 1.8, 'fieldgoal', 'nothing', 'Ugly, wobbling, and over.', 'Charged down.'],
    ['Go for the try', ['vis', 'pass', 'comp'], 3.0, 'assist', 'error', 'Everyone rushes the kicker and you send it wide. Try!', 'The ball goes down with the line open.'],
    ['Play for a penalty', ['ptb', 'dec'], 2.2, 'pengoal', 'nothing', 'They are offside. Two points, right in front.', 'The referee waves play on.']] },
  { id: 'longshot', who: [...HALF, 'FB'], on: 'late', when: c => c.m >= -2 && c.m <= 0, t: 'Last tackle of a tight finish, and you are forty-two metres out. From here a field goal is worth two.', ch: [
    ['Have a crack from there', ['kickGen', 'comp'], 3.4, 'twopoint', 'nothing', 'It just keeps going, and it drops over the bar. Two points!', 'It never had the legs.'],
    ['Put it up for the wingers', ['kickGen', 'vis'], 2.6, 'assist', 'nothing', 'Up it goes, and your winger comes down with it over the line!', 'Their fullback takes it cleanly.'],
    ['Kick for the corner and tackle', ['kickGen', 'dec'], 1.0, 'pressure', 'nothing', 'It rolls dead a metre out. They have to come all the way back.', 'It runs over the dead-ball line.']] },
  { id: 'lateplay', who: [...PACK, 'CE', 'WG', 'HK'], on: 'late', t: 'Two minutes left. Your legs are gone, and they need one more run from someone.', ch: [
    ['Put my hand up for the carry', ['work', 'run', 'stam'], 1.8, 'break', 'held', 'You find thirty metres from nowhere.', 'You make the line and not much more.'],
    ['Chase the kick as if it were the first', ['pace', 'work', 'jump'], 3.0, 'try', 'nothing', 'Everyone else stopped. You did not. Try!', 'It beats you to the dead-ball line.'],
    ['Rally everyone for one last set', ['lead', 'comp'], 1.0, 'metres', 'nothing', 'Heads come up. The set goes the length of the field.', 'Nobody has any breath left to listen.']] },
];

// ---------- a career full of choices ----------
// when: a test on the career (c). w: how likely against the others. once: never again; otherwise it can return after `gap` seasons.
// Choices: [label, effects, what happens]. Effects with p can go wrong: then bad applies and the fourth item is the text.
// {c} club, {k} coach, {mum} {dad} parents' first names, {mate} a teammate, {star} the club's best player, {rival} another club.
const young = c => c.age <= 22, prime = c => c.age >= 22 && c.age <= 29, old = c => c.age >= 30, reg = c => c.sg >= 5, home = k => c => c.dadHome === k || c.mumHome === k;
export const EVENTS = [
  // coach and club
  { id: 'extras', w: 2, gap: 2, t: 'After training', x: 'The session is over and everyone is heading for the showers. {k} is still packing up the cones.', ch: [
    ['Ask for twenty more minutes', { coach: 4, fit: -4, att: { pass: 0.2, tack: 0.2 } }, '{k} says nothing, but starts laying the cones out again.'],
    ['Drag a few teammates back out', { coach: 2, mates: 3, fit: -3, need: ['lead', 11], bad: { mates: -3 } }, 'Five of them come. By next week it is ten.', 'They laugh and keep walking.'],
    ['Look after the body', { fit: 6, body: 2 }, 'Ice bath, big dinner, early night.']] },
  { id: 'dropped', w: 9, gap: 1, when: c => c.role === 'reserve' && c.sg >= 3, t: 'Out of the side', x: '{k} calls you in. You are not in the team this week.', ch: [
    ['Ask what I need to fix', { coach: 5, att: { dec: 0.2 } }, 'You get a list. It is long, and it is fair.'],
    ['Tell them they are wrong', { p: 0.35, coach: 3, mor: 1, bad: { coach: -7 } }, '{k} smiles. "Good. Show me on Saturday."', '{k} points at the door.'],
    ['Say nothing and ring my agent', { coach: -4, flag: 'wantout' }, 'By Friday a journalist is asking questions.']] },
  { id: 'shift', w: 3, gap: 4, when: c => c.sg >= 2, t: 'A different jersey', x: 'Injuries have hit. {k} wants you to fill in somewhere you have never played.', ch: [
    ['Anything for the team', { coach: 6, mates: 3, form: -0.6, cap: { ant: 0.3 } }, 'You are lost for twenty minutes and useful for sixty.'],
    ['Only if I get my spot back', { coach: -1, mor: 0.5 }, '{k} agrees, without much warmth.'],
    ['Refuse. I have worked for this position', { coach: -8, mates: -3 }, 'Someone else puts a hand up.']] },
  { id: 'tactics', w: 2, gap: 3, when: reg, t: 'The game plan', x: 'You think the plan for this week is wrong. The video session is about to finish.', ch: [
    ['Speak up in front of everyone', { need: ['vis', 13], coach: 5, mates: 3, bad: { coach: -4 } }, 'The room goes quiet. Then {k} changes the plan.', 'The room goes quiet, and it stays quiet.'],
    ['Raise it privately', { coach: 3, att: { vis: 0.2 } }, '{k} hears you out and keeps half of it.'],
    ['Keep it to myself', { mor: -0.4 }, 'You play it as drawn up.']] },
  { id: 'newcoach', w: 0, t: 'A new coach', x: 'There is a new coach at {c}. {k} has never seen you play. Everyone starts again.', ch: [
    ['Knock on the door on day one', { coach: 6 }, 'A handshake and a long talk. It is a start.'],
    ['Let my football do the talking', { coach: 1, mor: 0.5 }, 'It had better be loud.'],
    ['Stand up for the old coach in the press', { coach: -6, fans: 4, mates: 3 }, 'The fans love it. The new coach has read it too.']] },
  { id: 'captain', w: 7, once: 1, when: c => c.sg >= 40 && c.age >= 24 && c.st.mates >= 55 && c.st.coach >= 60, t: 'The armband', x: '{k} shuts the office door. "I want you to captain this side."', ch: [
    ['Accept', { flag: 'captain', coach: 5, fans: 6, cap: { lead: 1.5 }, att: { lead: 1 }, log: 'Named captain of {c}.' }, 'You ring home before you tell anyone else.'],
    ['Accept, if {star} is my deputy', { flag: 'captain', mates: 8, cap: { lead: 1 }, att: { lead: 0.6 }, log: 'Named captain of {c}.' }, '{star} shakes your hand and means it.'],
    ['Say it should be someone else', { mates: 5, coach: -3 }, 'You sleep well. You wonder about it for years.']] },
  { id: 'captaincrisis', w: 4, gap: 3, when: c => c.f.captain && c.lost >= 3, t: 'Captain\'s call', x: 'Three losses in a row and the senior players want a meeting without the coach.', ch: [
    ['Run it, and tell {k} first', { coach: 4, mates: 3, need: ['lead', 13], bad: { mates: -4 } }, 'It lasts two hours. Everyone leaves lighter.', 'It turns into shouting.'],
    ['Run it and keep it quiet', { mates: 6, p: 0.6, bad: { coach: -9, mates: 2 } }, 'What is said in the room stays there.', 'Somebody talks. {k} hears by lunchtime.'],
    ['Cancel it and book extra training', { coach: 5, mates: -5 }, 'They turn up. They are not happy.']] },
  // mates
  { id: 'nightout', w: 3, gap: 2, when: c => c.age < 31, t: 'One quiet drink', x: '{mate} wants to celebrate. It is a five-day turnaround.', ch: [
    ['One drink and home', { mates: 2 }, 'You are in bed by eleven. Nobody believes it.'],
    ['Stay out', { mates: 5, fit: -9, p: 0.7, bad: { mates: 3, fit: -12, coach: -8, fans: -6 } }, 'A great night, and nobody saw a thing.', 'Someone filmed it. {k} has already watched it twice.'],
    ['Stay home', { mates: -2, fit: 4 }, 'You hear all about it on Monday.']] },
  { id: 'gambling', w: 2, gap: 6, t: 'A loan', x: '{mate} asks to borrow $5,000 and will not look at you.', ch: [
    ['Lend it, and ask why', { cash: -5000, mates: 6, later: ['gambling2', 8] }, 'It comes out slowly. It is the gambling again.'],
    ['Say no', { mates: -3 }, 'They nod and change the subject.'],
    ['Go with them to the club\'s welfare officer', { mates: 8, need: ['team', 11], bad: { mates: -4 }, later: ['gambling3', 10] }, 'You wait outside for an hour, and then two.', 'They walk out halfway there.']] },
  { id: 'gambling2', w: 0, t: 'The envelope', x: '{mate} puts an envelope on your seat. Everything they owed you, and a note.', ch: [
    ['Keep it and give them a hug', { cash: 5000, mates: 5 }, 'You do not read the note until you get home.'],
    ['Give it back', { mates: 9 }, 'You are not sure which of you is crying.']] },
  { id: 'gambling3', w: 0, t: 'Six months clean', x: '{mate} asks you to stand beside them while they tell the squad.', ch: [
    ['Stand beside them', { mates: 10, cap: { lead: 0.5 } }, 'You could hear a pin drop. Then the whole room is on its feet.'],
    ['Let them have the moment', { mates: 5 }, 'They find you afterwards anyway.']] },
  { id: 'rookie', w: 3, gap: 3, when: c => c.age >= 26, t: 'The new kid', x: 'An eighteen-year-old in your position keeps asking you questions. Good ones.', ch: [
    ['Teach them everything', { mates: 5, coach: 4, cap: { lead: 0.4 }, flag: 'mentor' }, 'They watch your feet. They write things down.'],
    ['Be polite and keep my secrets', { }, 'They work it out from the video.'],
    ['Make it hard for them', { mates: -5, coach: -3, form: 0.4 }, 'Training gets very competitive.']] },
  { id: 'fight', w: 2, gap: 3, t: 'Training ground', x: '{star} hits you late at training. It was not an accident.', ch: [
    ['Get up and hit back', { p: 0.55, mates: 4, coach: -2, bad: { inj: ['Hand', 3], coach: -4 } }, 'Punches, then laughter. You are mates by the end of the week.', 'You broke a bone in your hand on somebody\'s head.'],
    ['Get up and get back in line', { coach: 3, cap: { comp: 0.3 } }, 'The next time you carry the ball, you run straight at them.'],
    ['Have a word afterwards', { mates: 3, need: ['comp', 11], bad: { mates: -3 } }, 'It was about something else entirely. You sort it out.', 'It goes about as well as you would expect.']] },
  { id: 'dressing', w: 2, gap: 4, when: c => c.sg >= 30, t: 'Two camps', x: 'Half the squad wants {k} gone. They want to know where you stand.', ch: [
    ['With the coach', { coach: 10, mates: -7 }, 'Your locker is suddenly in a quiet part of the room.'],
    ['With the players', { mates: 8, p: 0.5, bad: { coach: -14 } }, 'It blows over. They remember who stood where.', '{k} survives. And knows.'],
    ['With whoever wants to win on Saturday', { need: ['lead', 13], mates: 4, coach: 4, bad: { mates: -3, coach: -2 } }, 'It is a good line, and it works.', 'It is a good line. Nobody claps.']] },
  { id: 'bestmate', w: 5, once: 1, when: c => c.f.bestmate && c.age >= 21, t: 'Your best mate', x: 'The friend you took to every rep session is playing park football and has a trial at {c}. Can you put in a word?', ch: [
    ['Put my name on it', { p: 0.5, mates: 6, fam: 5, bad: { coach: -3, fam: 3 } }, 'They earn a contract. You room together.', 'They do not make it. They thank you for asking.'],
    ['Run every session with them first', { fit: -6, fam: 6, mates: 3 }, 'They are fitter than they have ever been. It is close, but they do not make it.'],
    ['Say it is not my place', { fam: -5 }, 'You do not hear from them for a while.']] },
  // family
  { id: 'dadstands', w: 3, gap: 4, when: home('coach'), t: 'A voice from the stands', x: '{coachp} has sent you a page of notes on the last game. Again.', ch: [
    ['Read every word', { fam: 4, att: { ant: 0.3, dec: 0.2 } }, 'Annoyingly, most of it is right.'],
    ['Ask them just to be my parent', { p: 0.6, fam: 5, bad: { fam: -6 } }, 'They go quiet. "I would like that," they say.', 'It is a long, cold month.'],
    ['Put it in the drawer with the others', { fam: -3 }, 'There are a lot of pages in that drawer.']] },
  { id: 'name', w: 4, gap: 5, when: c => home('famous')(c) && c.age <= 25, t: 'The family name', x: 'The headline compares you with {famousp}. It is not kind to you.', ch: [
    ['Use it', { mor: -0.5, cap: { comp: 0.4, work: 0.4 } }, 'You cut it out and stick it inside your locker.'],
    ['Say publicly I am my own player', { fans: 5, fam: -3 }, 'It leads every sports bulletin.'],
    ['Go home for dinner', { fam: 6, mor: 1 }, '"They wrote the same thing about me," {famousp} says.']] },
  { id: 'pushy', w: 3, gap: 4, when: home('pushy'), t: 'Five in the morning', x: '{pushyp} is at your door with running shoes. You are a professional now. That has not changed anything.', ch: [
    ['Go for the run', { fam: 4, fit: -4, att: { stam: 0.3, pace: 0.2 } }, 'You lose. You always lose.'],
    ['Say it is a rest day', { fam: -4, fit: 4 }, 'They go without you. You hear about it for a week.'],
    ['Invite them to watch training instead', { fam: 5, coach: -1 }, 'They have opinions about the warm-up.']] },
  { id: 'broke', w: 5, once: 1, when: c => home('broke')(c) && c.cash >= 60000, t: 'The mortgage', x: 'A letter from the bank is on the kitchen table at home. They were not going to tell you.', ch: [
    ['Pay it off', { cash: -60000, fam: 18, mor: 2, log: 'Paid off the family home.' }, 'Nobody says anything for a long time. Then the kettle goes on.'],
    ['Help with the repayments', { cash: -15000, fam: 8 }, '"Only until things pick up." They always say that.'],
    ['Pretend I did not see it', { fam: -8, mor: -1 }, 'You think about it on the drive home, and at training.']] },
  { id: 'away', w: 4, gap: 5, when: home('away'), t: 'An empty seat', x: '{awayp} was going to be at your next game. The phone rings: another job, another week away.', ch: [
    ['Tell them it matters', { p: 0.6, fam: 7, mor: 1, bad: { fam: -3, mor: -1 } }, 'They drive through the night. Row twelve.', '"I know," they say. The seat stays empty.'],
    ['Say it is fine', { mor: -0.6 }, 'It is not fine.'],
    ['Fly them in myself', { cash: -1500, fam: 6, mor: 1 }, 'They complain about the cost, and cheer louder than anyone.']] },
  { id: 'steady', w: 3, gap: 5, when: home('steady'), t: 'Sunday lunch', x: 'The whole family is at the table and nobody mentions football.', ch: [
    ['Stay all afternoon', { fam: 6, mor: 1, fit: 3 }, 'You had forgotten how loud it gets.'],
    ['Eat and run, there is recovery to do', { fam: -2, body: 2 }, 'They pack you a plate.'],
    ['Bring the teammates who have no family here', { fam: 4, mates: 5 }, '{mate} is still talking about the potatoes.']] },
  { id: 'illness', w: 2, once: 1, when: c => c.age >= 24, t: 'The phone call', x: '{mum} is in hospital. The doctors say it is serious, and that it is treatable. There is a game on Saturday.', ch: [
    ['Go home until it is sorted out', { fam: 15, miss: 2, coach: 1, later: ['recovery', 10] }, 'You sleep in a hospital chair for nine nights.'],
    ['Play, then drive straight there', { fam: 6, fit: -10, fans: 4, later: ['recovery', 10] }, 'You are there by midnight, still in your tracksuit.'],
    ['Play on. Ring every day', { fam: -10, later: ['recovery', 10] }, '{mum} says it is all right. {dad} does not.']] },
  { id: 'recovery', w: 0, t: 'Back in the stands', x: '{mum} is well enough to come to a game. A small figure in a very big scarf.', ch: [
    ['Take the jersey up to her', { fam: 8, fans: 5, mor: 2 }, 'The photo is on every front page.'],
    ['Wave, and play the game of my life', { form: 1, fam: 4, mor: 1 }, 'You can hear her over twenty thousand people.']] },
  { id: 'partner', w: 4, once: 1, when: c => c.age >= 21 && !c.f.partner, t: 'Someone new', x: 'You meet someone at a friend\'s wedding who has never watched a game of rugby league. You talk until they put the chairs away.', ch: [
    ['Ask for a second date', { flag: 'partner', mor: 2, fam: 4 }, 'Their first question at your first game is why nobody passes it forward.'],
    ['Football comes first right now', { coach: 2, mor: -1 }, 'You think about that dance floor sometimes.']] },
  { id: 'wedding', w: 5, once: 1, when: c => c.f.partner && c.age >= 24, t: 'A question', x: 'You have been carrying the ring in your boot bag for three weeks.', ch: [
    ['Ask, in the off-season, on a beach', { flag: 'married', fam: 10, mor: 2, cash: -25000, log: 'Got married.' }, 'Yes. {mate} gives a speech that has to be cut short.'],
    ['Ask on the field after a win', { flag: 'married', fam: 6, fans: 8, mor: 2, cash: -25000, log: 'Got married, after proposing on the field.' }, 'Yes, on the big screen, with everyone watching.'],
    ['Keep carrying it', { fam: -4 }, 'The bag gets heavier.']] },
  { id: 'baby', w: 5, once: 1, when: c => c.f.married && c.age >= 25, t: 'Any day now', x: 'The baby is due on the weekend of a big game, interstate.', ch: [
    ['Stay home', { flag: 'child', fam: 15, miss: 1, coach: 1, mor: 3, log: 'Became a parent.' }, 'Three in the morning, and the world is suddenly very small.'],
    ['Travel, with a car waiting', { p: 0.5, flag: 'child', fam: 6, coach: 5, mor: 2, log: 'Became a parent.', bad: { flag: 'child', fam: -12, coach: 5, log: 'Became a parent, from a hotel room.' } }, 'You land with an hour to spare.', 'You meet your child on a phone screen.']] },
  { id: 'tired', w: 3, gap: 4, when: c => c.f.child, t: 'No sleep', x: 'The baby has been up four times. You have a captain\'s run at eight.', ch: [
    ['Do my share of the nights', { fam: 6, fit: -7 }, 'You fall asleep in the video session. Everyone lets you.'],
    ['Move to the spare room before games', { fam: -5, fit: 4 }, 'You play well. It is quiet at breakfast.'],
    ['Pay for some help', { cash: -8000, fam: 2, fit: 2 }, 'Worth every cent.']] },
  // money and fame
  { id: 'sponsor', w: 3, gap: 2, when: c => c.st.fans >= 45, t: 'A sponsor calls', x: 'A betting company, a boot maker and the local bakery all want your face.', ch: [
    ['The betting company', { cash: 60000, fans: -6, fam: -3 }, 'It pays very well. Your aunt has stopped replying to you.'],
    ['The boot maker', { cash: 25000, fans: 2 }, 'They fit perfectly. They are also bright pink.'],
    ['The bakery', { cash: 3000, fans: 7, mates: 3 }, 'Free pies for the whole squad. You are a hero.']] },
  { id: 'social', w: 3, gap: 3, t: 'Two in the morning', x: 'Someone online has been at you all week, and tonight they start on your family.', ch: [
    ['Reply', { p: 0.35, fans: 6, bad: { fans: -7, coach: -4 } }, 'It is so funny that they apologise.', 'You deleted it. Four thousand people did not.'],
    ['Delete the app', { mor: 1, fans: -1, cap: { comp: 0.2 } }, 'The silence is wonderful.'],
    ['Speak publicly about abuse', { fans: 6, need: ['comp', 12], bad: { mor: -1.5, fans: 2 } }, 'Forty players from other clubs share it.', 'It makes it worse for a while.']] },
  { id: 'car', w: 3, once: 1, when: c => c.age <= 24 && c.cash >= 50000, t: 'First real money', x: 'There is more in your account than you have ever seen.', ch: [
    ['Buy the car', { cash: -48000, mor: 2, fans: 2, mates: 2 }, 'It is loud, it is orange, and you love it.'],
    ['Put down a deposit on a house', { cash: -45000, flag: 'house', fam: 4 }, 'It has one chair in it. It is yours.'],
    ['Leave it alone', { cap: { dec: 0.2 } }, 'You check it every morning. Still there.']] },
  { id: 'invest', w: 2, gap: 5, when: c => c.cash >= 120000, t: 'A sure thing', x: '{mate} is opening a pub and wants you in for $80,000.', ch: [
    ['Go in', { cash: -80000, mates: 4, later: ['investback', 30] }, 'You choose the carpet. It is a mistake.'],
    ['Say no kindly', { mates: -1 }, 'There is no harm done.'],
    ['Pay for proper advice first', { cash: -3000, cap: { dec: 0.3 } }, 'The accountant laughs for quite a long time.']] },
  { id: 'investback', w: 0, t: 'The pub', x: 'The first year\'s figures are in from the pub.', ch: [
    ['Open the envelope', { p: 0.45, cash: 170000, mor: 1, bad: { cash: 15000, mor: -1 } }, 'Packed every weekend. Your share has doubled.', 'It has closed. You get a small cheque and forty bar stools.']] },
  { id: 'charity', w: 2, gap: 3, when: reg, t: 'Ward seven', x: 'The children\'s hospital asks whether you could visit. No cameras.', ch: [
    ['Go, and keep going back', { fans: 4, fam: 3, mor: 1.5, fit: -2, flag: 'charity' }, 'One of them beats you at every video game ever made.'],
    ['Send signed jerseys', { fans: 2 }, 'They arrive in a big box.'],
    ['Turn up with a film crew', { fans: 6, mates: -3 }, 'It gets a million views. {mate} raises an eyebrow.']] },
  { id: 'documentary', w: 2, once: 1, when: c => c.st.fans >= 70, t: 'Cameras', x: 'A streaming service wants to follow you for a whole season.', ch: [
    ['Let them in', { cash: 150000, fans: 12, mates: -6, coach: -4 }, 'They film you eating cereal for an hour.'],
    ['Only if the team agrees', { p: 0.5, cash: 90000, fans: 8, mates: 3, bad: { mates: 3 } }, 'They vote yes, as long as they get final say on their hair.', 'They vote no. They like that you asked.'],
    ['No thanks', { coach: 3, mates: 2 }, 'They film somebody else. It is a disaster for them.']] },
  { id: 'journo', w: 3, gap: 2, when: reg, t: 'Off the record', x: 'A reporter you quite like asks what is really going on inside {c}.', ch: [
    ['Give them something harmless', { fans: 3 }, 'They print it as if it were a secret.'],
    ['Tell the truth', { p: 0.4, fans: 6, bad: { coach: -9, mates: -5 } }, 'They never name you.', '"A senior source" is a very short list.'],
    ['Say no comment', { coach: 2 }, 'That is the headline.']] },
  { id: 'post', w: 2, gap: 4, when: c => c.st.fans >= 55, t: 'A statement', x: 'There is a cause you believe in, and wearing the armband for it will split the fans.', ch: [
    ['Wear it', { fans: -3, mates: 5, mor: 1, flag: 'voice' }, 'The letters come in for months. Most of them say thank you.'],
    ['Donate quietly', { cash: -5000, mor: 0.5 }, 'Nobody knows. You do.'],
    ['Stay out of it', { }, 'You watch someone else do it.']] },
  // body
  { id: 'niggle', w: 4, gap: 1, when: c => c.st.body < 78, t: 'A niggle', x: 'Your hamstring is tight. The physio is giving you that look.', ch: [
    ['Tell them everything', { miss: 1, body: 7 }, 'One week off now, instead of six later.'],
    ['Strap it and play', { p: 0.65, coach: 4, body: -4, bad: { inj: ['Hamstring', 5], body: -6 } }, 'It holds. You do not breathe until full-time.', 'It goes in the warm-up. You hear it before you feel it.'],
    ['Pay for a specialist', { cash: -4000, body: 5 }, 'Needles. So many needles.']] },
  { id: 'needle', w: 3, gap: 3, when: c => c.st.body < 60 && c.sg >= 10, t: 'The injection', x: 'The doctor can numb your knee for the big game. The doctor also says not to.', ch: [
    ['Take it', { form: 0.6, coach: 5, mates: 4, body: -10 }, 'You feel nothing until Sunday, and then you feel everything.'],
    ['Do not take it, and play', { form: -0.6, coach: 3, body: -4 }, 'You limp through sixty minutes.'],
    ['Sit it out', { miss: 1, body: 8, coach: -2 }, 'It is the hardest seat in the ground.']] },
  { id: 'concussion', w: 3, gap: 3, when: c => c.sg >= 8, t: 'Seeing stars', x: 'You took a knock to the head and nobody saw it. The room is still moving.', ch: [
    ['Tell the doctor', { miss: 2, body: 5, fam: 3 }, 'You sit in a dark room for a week. It was the right call.'],
    ['Say nothing', { p: 0.6, body: -8, bad: { inj: ['Concussion', 5], body: -12, fam: -4 } }, 'It passes. You were lucky.', 'You cannot remember the second half of the next game.'],
    ['Ask {mate} what to do', { mates: 3, miss: 1, body: 2 }, '{mate} walks you straight to the doctor.']] },
  { id: 'surgery', w: 4, gap: 5, when: c => c.st.body < 50, t: 'Under the knife', x: 'The scans are not good. Surgery will fix it, and it will cost you a chunk of the season.', ch: [
    ['Have the operation', { inj: ['Knee surgery', 10], body: 30 }, 'You wake up asking what the score was.'],
    ['Manage it', { body: -6, fit: -5 }, 'Tape, ice and tablets. You know how this ends.'],
    ['Get a second opinion overseas', { cash: -40000, body: 18, miss: 3 }, 'A new treatment, and it seems to help.']] },
  { id: 'diet', w: 2, gap: 3, t: 'The nutritionist', x: 'The club\'s new nutritionist has looked at your fridge and would like a word.', ch: [
    ['Follow the plan exactly', { body: 6, att: { natFit: 0.3 }, mor: -0.5 }, 'You dream about cheese.'],
    ['Follow it on weekdays', { body: 3 }, 'A fair compromise.'],
    ['Ignore it', { mor: 0.5, body: -3 }, 'The fridge stays as it is.']] },
  { id: 'supplement', w: 2, once: 1, when: c => c.age <= 28, t: 'A little bottle', x: 'Someone at your gym says everyone is taking it, and it does not show up in tests.', ch: [
    ['Walk away', { cap: { comp: 0.3 } }, 'You change gyms the next day.'],
    ['Report it', { coach: 4, mates: -2, cap: { lead: 0.3 } }, 'The gym closes a month later.'],
    ['Try it', { p: 0.4, att: { str: 0.8, stam: 0.5 }, body: -6, bad: { sus: 30, coach: -20, fans: -25, fam: -12, mates: -8, log: 'Suspended for a banned substance.' } }, 'You feel stronger. You also check every envelope that arrives.', 'It shows up in tests.']] },
  { id: 'mind', w: 3, gap: 4, when: c => c.mor < 9 || c.form < 8.5, t: 'Not yourself', x: 'You sit in the car outside training and cannot make yourself get out.', ch: [
    ['Ring the club psychologist', { mor: 4, cap: { comp: 0.5 }, miss: 1 }, 'You talk for an hour. You book another one.'],
    ['Tell {mate}', { mor: 2, mates: 5 }, '"I had that last year," {mate} says. You had no idea.'],
    ['Get out of the car', { mor: -1, coach: 1 }, 'You get through the day. That is all you do.']] },
  // bigger questions
  { id: 'heritage', w: 6, once: 1, when: c => c.heritage && c.nat === c.home && c.sg >= 6, t: 'Two flags', x: 'The {heritage} coach rings. Through your family, you could play for them. {flags}', ch: [
    ['Play for {heritage}', { nat: 1, fam: 12, fans: 4, mor: 2, log: 'Chose to play for {heritage}.' }, 'Your grandmother watches the anthem with her hand over her mouth.'],
    ['Wait for {nation}', { fam: -3, coach: 1 }, 'It is a hard phone call. They understand.']] },
  { id: 'camp', w: 0, t: 'Origin camp', x: 'You have been picked. Ten days in camp with players you usually try to knock over.', ch: [
    ['Room with my biggest rival', { form: 0.5, mates: 2, fans: 3 }, 'They snore. They are also very good company.'],
    ['Learn from the old hands', { att: { dec: 0.4, comp: 0.3 } }, 'You say nothing and listen for ten days.'],
    ['Train the house down', { fit: -6, form: 0.8 }, 'People stop to watch. So do the selectors.']] },
  { id: 'unionoffer', w: 3, once: 1, when: c => c.rt >= 14 && c.age >= 22 && c.age <= 29, t: 'The other code', x: 'Rugby union wants you. The number on the page has more digits than your phone.', ch: [
    ['Use it to get a better deal', { p: 0.6, cash: 60000, coach: -2, flag: 'leverage', bad: { fans: -9, coach: -4 } }, '{c} find some loyalty money.', '{c} tell you to enjoy the lineouts. The fans are furious.'],
    ['Turn it down in public', { fans: 10, mates: 3 }, 'You have never been so popular.'],
    ['Say nothing at all', { fans: -2 }, 'It leaks anyway.']] },
  { id: 'study', w: 3, once: 1, when: c => c.age >= 20 && c.age <= 29, t: 'Life after football', x: 'The players\' union will pay for you to study two nights a week.', ch: [
    ['Coaching certificate', { flag: 'coaching', cap: { vis: 0.4, dec: 0.4 }, fit: -2 }, 'You start seeing the game from above.'],
    ['A trade', { flag: 'trade', fam: 3 }, 'You build a table. It almost stands up.'],
    ['Media training', { flag: 'media', fans: 4, cap: { comp: 0.3 } }, 'You learn to talk for a minute and say nothing.'],
    ['Not now', { fit: 2 }, 'There is plenty of time. Everyone says that.']] },
  { id: 'union', w: 2, gap: 6, when: c => c.sg >= 60, t: 'The players\' union', x: 'The union wants a delegate at {c}. It means arguing with people who pay you.', ch: [
    ['Put my hand up', { mates: 8, coach: -3, cap: { lead: 0.4 } }, 'Your phone never stops ringing again.'],
    ['Suggest {mate}', { mates: 1 }, '{mate} will never forgive you.']] },
  { id: 'bet', w: 2, once: 1, t: 'A stranger with an offer', x: 'A man you have never met buys you a coffee and asks whether you could give away one penalty in the first ten minutes. Just one.', ch: [
    ['Leave and report it', { coach: 5, cap: { comp: 0.4 }, log: 'Reported an approach from a match fixer.' }, 'You spend a day with investigators. They already knew his name.'],
    ['Leave and say nothing', { mor: -1 }, 'You keep seeing him in crowds.'],
    ['Take it', { cash: 40000, p: 0.35, mor: -3, bad: { cash: 0, sus: 34, coach: -30, fans: -35, fam: -20, mates: -20, log: 'Banned for spot-fixing.' } }, 'Nobody finds out. You are sick in the car park.', 'They find out.']] },
  { id: 'streetkid', w: 2, gap: 5, when: reg, t: 'Outside the gates', x: 'The same kid is outside training every day, in boots two sizes too big.', ch: [
    ['Buy them new boots', { cash: -200, fans: 4, mor: 1, flag: 'bootskid' }, 'They will not take them off. Not even for bed, their mother says.'],
    ['Kick a ball with them for ten minutes', { fans: 3, mor: 1 }, 'They have a better left foot than you.'],
    ['Sign the shirt and go', { fans: 1 }, 'They say thank you four times.']] },
  { id: 'bootskid', w: 6, once: 1, when: c => c.f.bootskid && c.age >= 28, t: 'New signing', x: 'A new junior walks into the {c} dressing room and stops in front of your locker. "You bought me my boots."', ch: [
    ['Give them the locker next to mine', { mates: 6, mor: 3, coach: 2, log: 'The kid outside the gates made it.' }, 'You check their feet. The right size, this time.']] },
  { id: 'wantout', w: 8, once: 1, when: c => c.f.wantout, t: 'The rumour', x: 'The whole town thinks you want to leave {c}.', ch: [
    ['Say I am staying', { fans: 6, coach: 5, unflag: 'wantout' }, 'You mean it. Mostly.'],
    ['Say I want to play', { fans: -4, coach: -4, flag: 'market' }, 'Your agent\'s phone does not stop.']] },
  // later years
  { id: 'slower', w: 5, gap: 2, when: old, t: 'Half a yard', x: 'The young ones are getting there first. You are getting there smarter, for now.', ch: [
    ['Change how I train', { body: 6, att: { dec: 0.3, ant: 0.3 }, cap: { ant: 0.4, dec: 0.4 } }, 'Less weight, more video, more sleep.'],
    ['Train twice as hard', { fit: -8, body: -6, att: { pace: 0.3, stam: 0.4 } }, 'It works. For now, it works.'],
    ['Accept it', { mor: 1 }, 'There is a sort of peace in it.']] },
  { id: 'speech', w: 4, gap: 2, when: c => c.age >= 29 && c.sg >= 80, t: 'Say something', x: 'It is a must-win game, and {k} looks at you. "They have heard enough from me."', ch: [
    ['Talk about what it costs', { mates: 6, form: 0.4, need: ['lead', 13], bad: { mates: 1 } }, 'Nobody moves for a moment after you finish.', 'You lose your place halfway. They clap anyway.'],
    ['Tell a joke', { mates: 5, p: 0.7, bad: { coach: -3 } }, 'The whole room loosens up.', 'Silence. Terrible silence.'],
    ['Just point at the jersey', { mates: 4, coach: 2 }, 'It is enough.']] },
  { id: 'farewell', w: 0, t: 'One more year?', x: 'You are {age}. Your body has opinions about next season, and so do the people at home.', ch: [
    ['Play on', { mor: 1, fam: -3 }, 'You set the alarm for five.'],
    ['Announce that this is the last one', { flag: 'last', fans: 10, mor: 2, log: 'Announced a final season.' }, 'Every ground you visit stands up for you.']] },
];
// Press-style questions after a big game: [question, [[answer, effects]]]
export const AFTER = {
  star: ['You were the best player out there. What do you say?', [['Thank the forwards', { mates: 4 }, 'They want it in writing.'], ['Say there is more to come', { fans: 4, mor: 0.5 }, 'It goes on the front of the match program.'], ['Credit the coach', { coach: 3 }, '{k} says it was all you. You are both being polite.']]],
  bad: ['It was a night to forget. The cameras are waiting.', [['Own it', { coach: 3, fans: 2 }, 'It is over in a minute, and nobody has anything to add.'], ['Blame the conditions', { fans: -3, mor: 0.5 }, 'The other side played in the same conditions. Someone points that out.'], ['Walk straight past them', { fans: -4 }, 'They film your back all the way to the bus.']]],
};
