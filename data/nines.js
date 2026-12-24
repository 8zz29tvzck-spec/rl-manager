// The Nines: what can happen once in every game (twice in the last two). Words and odds only; the rules are in nines.js.
// Each choice: n the button, a the skill it rests on, w who does it (a: your quickest back, b: your biggest forward, k: your best kicker), p the chance at a skill of 12,
// us and them: points for you if it comes off, and for them if it does not. y and no: what happened.
export const COACH = [
  { t: 'A penalty in front', x: 'Nine a side, and the grass is all space. {o} are still arguing with the referee.', c: [
    { n: 'Tap it and run', a: 'acc', w: 'a', p: 0.45, us: 6, y: '{a} is gone before the argument ends.', no: '{a} runs into the only person who was ready.' },
    { n: 'Take the two', a: 'kickGoal', w: 'k', p: 0.82, us: 2, y: '{k} drops it over. In nines you drop-kick everything.', no: '{k} hits the upright, and a seagull.' }] },
  { t: 'The big one is loose', x: '{b} has the ball in open space, and looks as surprised as everybody else.', c: [
    { n: 'Shout "Go!"', a: 'pace', w: 'b', p: 0.55, us: 6, y: '{b} scores from sixty metres and lies down for a long time.', no: '{b} is caught by a winger, a prop, and then a touch judge.' },
    { n: 'Shout "Pass!"', a: 'pass', w: 'b', p: 0.5, us: 6, y: 'A lovely ball. {a} strolls in and points at {b}.', no: 'It goes to a spectator, who catches it well.' }] },
  { t: 'The bonus zone', x: 'A try in the painted box under the posts is worth five. {o} have left a gap beside it, and a crowd in it.', c: [
    { n: 'Go for the box', a: 'str', w: 'b', p: 0.4, us: 7, y: '{b} carries three of them into the box, and one of the posts complains.', no: 'Held up over the paint.' },
    { n: 'Take the easy side', a: 'agi', w: 'a', p: 0.56, us: 4, y: '{a} steps once and is over in the corner. Four will do.', no: 'The gap was a trap, and {a} was the cheese.' }] },
  { t: 'They have kicked', x: 'The ball stops a metre from your line. {a} is standing over it, with three of theirs coming.', c: [
    { n: 'Pick it up and go', a: 'agi', w: 'a', p: 0.5, us: 6, them: 4, y: 'Ninety-nine metres. The replay needs a second screen.', no: '{a} slips. {o} say thank you.' },
    { n: 'Let it go dead', a: 'dec', w: 'a', p: 0.88, us: 0, them: 4, y: 'It rolls out. {a} breathes again.', no: 'It stops on the line, and then somebody falls on it.' }] },
  { t: 'Everyone is tired', x: 'Two minutes left. Hands on hips on both sides.', c: [
    { n: 'Play it fast', a: 'stam', w: 'a', p: 0.48, us: 6, them: 4, y: '{o} watch {a} go past like a bus they have missed.', no: 'You are more tired than they are. {o} go the length.' },
    { n: 'Hold on to it', a: 'hand', w: 'b', p: 0.85, us: 0, them: 4, y: 'Six tackles, no mistakes, and some jeering.', no: '{b} drops the first one.' }] },
  { t: 'A trick play', x: 'You practised it on Thursday. It worked once, and nobody was defending.', c: [
    { n: 'Call it', a: 'vis', w: 'k', p: 0.42, us: 6, them: 4, y: '{k} passes it between their own legs, and {a} scores. It is already on every phone in the ground.', no: '{k} throws it to one of theirs, who also cannot believe it.' },
    { n: 'Not today', a: 'team', w: 'b', p: 0.35, us: 4, y: 'Nothing clever. {b} finds a way over from close in.', no: 'Six plain tackles and a kick. The crowd does a wave.' }] },
  { t: 'Somebody has to sit down', x: 'A cooling-off spell for {o}. That is eight against nine, for two minutes.', c: [
    { n: 'Spread it wide', a: 'pass', w: 'k', p: 0.6, us: 6, y: '{k} finds {a} with nobody near. It is almost rude.', no: 'One pass too many, over the sideline.' },
    { n: 'Kick for the corner', a: 'kickGen', w: 'k', p: 0.5, us: 6, y: 'The bounce sits up, and {a} takes it on the chest.', no: 'The bounce goes the other way, as it often does.' }] },
  { t: 'One against one', x: '{o} have got outside you. {a} is the last one back.', c: [
    { n: 'Go for the ball', a: 'ant', w: 'a', p: 0.42, us: 6, them: 4, y: '{a} takes the pass out of the air and does not stop.', no: '{a} catches a handful of nothing.' },
    { n: 'Push them to the line', a: 'tack', w: 'a', p: 0.66, us: 0, them: 4, y: '{a} takes the runner and a corner post into touch.', no: 'The runner has a second step, and {a} has seen only one.' }] },
];
export const PRO = [
  { t: 'You, and forty metres of grass', x: 'Nine a side. You have the ball and one defender, who is already on their heels.', c: [
    { n: 'Go round', a: 'pace', p: 0.5, us: 6, y: 'You put the foot down, and nobody lays a hand on you.', no: 'They had more in the tank than you thought.' },
    { n: 'Step', a: 'agi', p: 0.5, us: 6, y: 'Left, right, gone. The defender sits down to think about it.', no: 'You step twice, and into them both times.' }] },
  { t: 'The bonus zone', x: 'Five points for a try in the painted box. There are three of them standing in it.', c: [
    { n: 'Through them', a: 'str', p: 0.38, us: 7, y: 'You come out from under a pile with paint on your chin.', no: 'You can touch the paint, but not with the ball.' },
    { n: 'Pass to the one outside', a: 'pass', p: 0.6, us: 4, y: 'It is not five, but four is four. You get a hug for it.', no: 'Behind them. Everyone looks at you.' }] },
  { t: 'The microphone', x: 'You are wearing a microphone for television. {o} have a scrum near your line, and the commentators want a chat.', c: [
    { n: 'Chat, and read the play', a: 'ant', p: 0.4, us: 6, them: 4, y: '"Hang on," you say, and pick off the pass. You are still talking when you score.', no: '"Hang on," you say, too late.' },
    { n: '"Not now"', a: 'tack', p: 0.68, us: 0, them: 4, y: 'You make the tackle. They play the noise of it four times.', no: 'You miss anyway, and swear on breakfast television.' }] },
  { t: 'Drop-kick', x: 'Every goal is a drop-kick in this game, and the usual kicker has cramp. The ball is in your hands.', c: [
    { n: 'Have a go', a: 'kickGoal', p: 0.55, us: 2, y: 'Ugly, low, and over. You take a bow.', no: 'It bounces under the bar. You take a bow anyway.' },
    { n: 'Tap and run', a: 'acc', p: 0.36, us: 6, y: 'They were lining up for a kick. You were not.', no: 'So were your team-mates. You are on your own.' }] },
  { t: 'Nothing left', x: 'The third sprint in a row. Your lungs would like a word.', c: [
    { n: 'One more', a: 'stam', p: 0.48, us: 6, them: 4, y: 'You are the only person still running. That turns out to be enough.', no: 'Your legs stop. {o} do not.' },
    { n: 'Point, and shout', a: 'lead', p: 0.72, us: 0, them: 4, y: 'You move everyone across by pointing. It holds.', no: 'You point left. They go right.' }] },
  { t: 'Behind the back', x: 'There is a pass on. It is the silly one.', c: [
    { n: 'Throw the silly one', a: 'offl', p: 0.44, us: 6, them: 4, y: 'It lands on a chest. Forty thousand views before the conversion.', no: 'It lands on a chest. The wrong chest.' },
    { n: 'Throw the sensible one', a: 'dec', p: 0.45, us: 4, y: 'Two hands, two metres, one try.', no: 'Sensible, and covered.' }] },
];
