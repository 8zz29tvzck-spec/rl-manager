// Be a pro: decisions that come from the weather and the light (weather.js). Same layout as data/promoments.js, with three more things in c:
// hot, wind: 1 with it behind you and -1 against it, sun: 'day' or 'dusk' when the game is not at night.
const HALF = ['HB', 'FE'], BACK = ['FB', 'WG', 'CE'], PACK = ['PR', 'SR', 'LK'], ALL = [...BACK, ...HALF, 'HK', ...PACK];
export const SKY_MOMENTS = [
  { id: 'sky_gale', who: [...HALF, 'FB', 'HK'], on: 'a', when: c => c.wind > 0, t: 'Last tackle, forty metres out, and there is a gale behind you.', ch: [
    ['Bomb, as high as you can', ['kickGen', 'vis'], 2.0, 'assist', 'nothing', 'It goes up, stops, thinks about it, and comes down somewhere else. {mate} is there.', 'It lands in the car park. Somebody\'s car alarm joins in.'],
    ['Let it roll into the corner', ['kickGen', 'dec'], 0.6, 'pressure', 'nothing', 'The wind walks it out a metre from their line.', 'The wind does not know when to stop.'],
    ['Run it. They all expect a kick', ['run', 'agi'], 2.2, 'break', 'turnover', 'The whole line has dropped back to look at the sky.', 'One of them had not dropped back.']] },
  { id: 'sky_into', who: [...HALF, 'FB'], on: 'a', when: c => c.wind < 0, t: 'You have to kick into the wind. The last one came back over your head.', ch: [
    ['Low and hard, under it', ['kickGen', 'comp'], 1.2, 'metres', 'nothing', 'It skids along like a flat stone. Fifty metres, and it never got above their knees.', 'It hits the first defender on the shin.'],
    ['Do not kick it at all', ['pass', 'dec'], 1.6, 'break', 'turnover', 'Nobody saw it coming, and that includes {mate}, who is now halfway up the field.', 'It was a brave idea.'],
    ['Straight up, and chase', ['kickGen', 'acc'], 2.4, 'break', 'nothing', 'It goes up in your half and comes down in your arms.', 'You call a mark on your own kick. That is not a thing.']] },
  { id: 'sky_float', who: ['FB', 'WG'], on: 'd', when: c => c.wind, t: 'A bomb goes up in the wind. It has changed its mind three times already.', ch: [
    ['Keep your feet moving', ['agi', 'ant'], 1.3, 'metres', 'concede', 'You do a small dance under it, and the dance ends in the right place.', 'You go left. It goes right.'],
    ['Let it bounce', ['dec', 'comp'], 1.4, 'nothing', 'concede', 'It bounces straight up, politely, into your hands.', 'It bounces like a frog.'],
    ['Punch it dead', ['jump', 'dec'], 0.6, 'pressure', 'concede', 'A drop-out. You will take that.', 'You punch the wind.']] },
  { id: 'sky_sun', who: ['FB', 'WG', ...HALF], on: 'd', when: c => c.sun, t: 'They have put up a high one, and it is coming straight out of the sun.', ch: [
    ['Hand up, one eye shut', ['hand', 'comp'], 0.8, 'metres', 'concede', 'You catch it by ear.', 'You catch the sun. The ball lands behind you.'],
    ['Turn side on and wait for the shadow', ['ant', 'vis'], 0.8, 'metres', 'concede', 'The shadow gets there first, and you are standing on it.', 'That was the shadow of a seagull.'],
    ['Shout for {mate}', ['team', 'lead'], 0.6, 'nothing', 'concede', '{mate} is wearing the only decent hat in the team, and takes it easily.', '{mate} was shouting for you.']] },
  { id: 'sky_shadow', who: [...BACK, ...HALF], on: 'a', when: c => c.sun === 'dusk', t: 'The sun is going down behind you. Their whole line is squinting.', ch: [
    ['Run straight out of it', ['acc', 'run'], 2.6, 'try', 'held', 'They heard you. They never saw you.', 'You forgot about your shadow, which got there well before you did.'],
    ['Put a kick up into it', ['kickGen', 'vis'], 2.2, 'assist', 'turnover', 'Their fullback has both hands up and both eyes shut. {mate} does not.', 'Their fullback has brought sunglasses.'],
    ['Wait for a better chance', ['dec', 'hand'], -0.8, 'metres', 'nothing', 'A good strong carry in a very nice light.', 'By the time you decide, it is dark.']] },
  { id: 'sky_drink', who: ALL, on: 'x', when: c => c.hot, t: 'It is so hot that the referee has stopped the game for water. You have forty seconds.', ch: [
    ['Drink, sit, say nothing', ['natFit', 'comp'], -0.6, 'rest', 'flat', 'Forty seconds of shade. You feel like a new person, or at least a cleaner one.', 'You drink it too fast, and get the hiccups.'],
    ['Go round and talk to everybody', ['lead', 'team'], 0.4, 'lift', 'flat', 'You look each of them in the eye. {mate} nods, and stands up first.', 'Nobody can hear you with a towel on their head.', [{ mates: 3, coach: 1 }, {}]],
    ['Pour it over {mate}', ['team', 'comp'], 0.2, 'lift', 'flat', '{mate} was about to ask. The whole team wants one.', 'It was the last bottle.', [{ mates: 4 }, { mates: -2 }]]] },
  { id: 'sky_gone', who: [...PACK, 'HK', 'CE'], on: 'a', when: c => c.hot && c.min >= 25, t: 'The prop in front of you has both hands on their knees, and has gone the colour of a beetroot.', ch: [
    ['Straight at them', ['run', 'str'], 1.8, 'break', 'held', 'They wave as you go past. It might have been a tackle.', 'They were resting. Now they have rested.'],
    ['Quick play-the-ball, and again', ['stam', 'acc'], 1.2, 'break', 'held', 'Three in a row, and nobody is back onside.', 'You had enough in you for two.'],
    ['Send {mate} at them', ['pass', 'vis'], 1.8, 'assist', 'error', '{mate} strolls through. Strolls!', 'Hot hands. It squirts out sideways.']] },
  { id: 'sky_flag', who: ALL, on: 'x', when: c => c.wind, t: 'The wind has blown a corner flag out of the ground, and it is heading for the dugout.', ch: [
    ['Chase it', ['acc', 'agi'], 0.6, 'lift', 'flat', 'You bring it down from behind. It is the loudest cheer of the day.', 'It gets away. {k} has to jump.', [{ fans: 5 }, { fans: 2, coach: -1 }]],
    ['Use the time to set the next play', ['vis', 'lead'], 0.6, 'lift', 'flat', 'Everybody else is watching a flag. Your team is ready.', 'Your team is watching the flag.', [{ coach: 2 }, {}]],
    ['Get your breath back', ['natFit', 'comp'], -0.6, 'rest', 'flat', 'You stand with your back to the wind, and lean on it.', 'You lean on it, and it stops.']] },
];
export const SKY_PRE = [
  { id: 'b_hot', when: c => c.hot, t: 'You can feel the heat through the wall. The trainer has filled a bath with ice, and there is only one bath.', ch: [
    ['Get in the bath', { legs: 6, mates: -1 }, 'Eleven people watch you do it, holding towels.'],
    ['Start slowly, finish hard', { legs: 4, a: -0.02, d: 0.02 }, 'It is a long way to four o\'clock.'],
    ['Run them into the ground early', { a: 0.06, legs: -6 }, 'It is just as hot for them. That is the plan. That is all of it.']] },
  { id: 'b_wind', when: c => c.wind, t: 'In the warm-up, somebody kicks a ball straight up. It comes down on the other side of the road.', ch: [
    ['Practise with it until they call you in', { a: 0.04, legs: -3 }, 'You have worked out what it does. It does what it likes.'],
    ['Keep it in the hands today', { a: 0.02, d: 0.02 }, 'If it never goes up, it can never come down somewhere else.'],
    ['Go and get the ball back', { fans: 3 }, 'You cross the road in your boots. A bus driver stops for you, and beeps.']] },
];
// Which first-person scene each one plays in (pov.js).
export const SKY_SCENES = { sky_gale: 'set', sky_into: 'set', sky_float: 'air', sky_sun: 'air', sky_shadow: 'edge', sky_drink: 'group', sky_gone: 'carry', sky_flag: 'crowd' };
