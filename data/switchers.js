// Athletes from other sports who want to try rugby league. Used by switch.js.
// up: what they bring (skill: level); pos: where they would play; job: their event or role; hi: one line about them.
export const SPORTS = {
  sevens: { n: 'Rugby sevens', pos: ['WG', 'CE', 'FB'], up: { pace: 16, acc: 15, stam: 15, agi: 15, tack: 9, hand: 11 }, hi: ['Has played on the world circuit, and says the field looks crowded with 13 a side.', 'Keeps trying to compete for the ball after the tackle. Keeps getting penalised for it.'] },
  touch: { n: 'Touch football', pos: ['FE', 'HB', 'FB'], up: { agi: 17, acc: 15, pass: 12, hand: 13, vis: 11 }, hi: ['Has captained a national touch side, and has never been tackled. That is about to change.', 'Sees a gap before it opens. Stops when touched, out of habit.'] },
  netball: { n: 'Netball', pos: ['WG', 'CE', 'SR'], up: { jump: 17, hand: 14, ant: 14, agi: 14 }, hi: ['Goal defence. Takes every high ball, and will not take a step with it.', 'Has the best hands at the trial and stands exactly three feet from everyone.'] },
  track: { n: 'Athletics', pos: ['WG', 'FB'], up: { pace: 19, acc: 17, jump: 13 }, hi: ['A 200 metres runner. Very hard to catch, and hard to pass to.', 'Asked which lane was theirs.'] },
  judo: { n: 'Judo', pos: ['PR', 'LK', 'HK'], up: { str: 16, tack: 13, comp: 14, agi: 13, natFit: 14 }, hi: ['Put four of your front row on their backs in the first ten minutes, and bowed to each of them.', 'Nobody has got past yet. Nobody wants another turn, either.'] },
  rowing: { n: 'Rowing', pos: ['PR', 'SR'], up: { stam: 19, str: 15, work: 17, natFit: 15 }, hi: ['Finished the fitness test, then asked when it started.', 'Used to getting up at half past four. Has offered to pick people up.'] },
  lifting: { n: 'Weightlifting', pos: ['PR', 'SR'], up: { str: 19, acc: 14, run: 12, comp: 13 }, hi: ['Moved the scrum machine. Nobody else was pushing.', 'Broke the gym record during the warm-up, and said sorry.'] },
  hoops: { n: 'Basketball', pos: ['CE', 'SR', 'WG'], up: { jump: 18, hand: 14, agi: 14, offl: 12 }, hi: ['Offloads with one hand, without looking. Sometimes there is somebody there.', 'Is too tall for the bus.'] },
  rules: { n: 'Australian rules', pos: ['FB', 'WG', 'HB'], up: { kickGen: 16, stam: 16, jump: 15, hand: 12 }, hi: ['Can kick it sixty metres on either foot. Would quite like to do that every time.', 'Takes the best high ball you have seen, on somebody\'s shoulders.'] },
};
// What the youth coach makes of them after one session. The first is the quickest learner.
export const GUESS = ['Told once, and it is done. This one will learn quickly.', 'Asks good questions. Should pick it up.', 'It will take time, and a lot of patience.'];
// News as they learn: {p} the player, {s} the sport.
export const NEWS = [
  ['{p} passed the ball forwards only twice at training this week.', '{p} has learned to play the ball, and the whole squad clapped.', '{p} has stopped saying "sorry" after tackles.'],
  ['{p} made twenty tackles in a practice match, and remembered every one of them.', '{p} was seen explaining the six-tackle rule to somebody else.', '{p} asked for the video of the last game. Nobody told them to.'],
  ['You would not know {p} came from {s}. The coaches have stopped bringing it up.', '{p} called a play today. It was a good one.', 'A reporter asked {p} about {s}. "I play rugby league," was the answer.'],
];
