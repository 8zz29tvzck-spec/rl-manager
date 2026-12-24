// Be a pro: the other sport you grew up with. up: what it does to how good you start and can become. EVENTS: one story each, once a career.
export const OTHER = {
  touch: ['Touch football', 'Every summer night until the street lights came on.', { agi: 0.8, pass: 0.6, tack: -0.6 }],
  track: ['Sprinting', 'You have a box of ribbons somewhere, all from the 100 metres.', { pace: 1, acc: 0.7, hand: -0.7 }],
  swim: ['Swimming', 'Up at five, in the water by half past.', { stam: 1.2, natFit: 0.8, agi: -0.6 }],
  hoops: ['Basketball', 'You could touch the ring at fourteen.', { jump: 1.2, hand: 0.6, run: -0.7 }],
  wrestle: ['Wrestling', 'You know eleven ways to stop somebody from getting up.', { tack: 0.8, str: 0.8, pace: -0.6 }],
  cricket: ['Cricket', 'You fielded in the slips and never dropped one that mattered.', { hand: 1, comp: 0.7, stam: -0.6 }],
  soccer: ['Soccer', 'Both feet, any distance, over any fence.', { kickGen: 1.1, kickGoal: 0.8, str: -0.7 }],
  chess: ['Chess', 'Regional under-15s champion. You do not bring it up. Your parents do.', { dec: 1, vis: 0.8, str: -0.7 }],
};
export const OTHER_EVENTS = [
  { id: 'xs_touch', w: 5, once: 1, when: c => c.xs === 'touch', t: 'The old touch side', x: 'They are one short for the final on Wednesday, and the park is five minutes from training.', ch: [
    ['Play, in a hat', { p: 0.65, mor: 2, fans: 3, bad: { coach: -5, fit: -4, mor: 1 } }, 'You win by one. Nobody recognises you, except everybody.', 'It is on the internet before the final whistle. {k} has seen the hat.'],
    ['Go and be the loudest one watching', { mor: 1, fans: 2 }, 'They lose, and it is still the best night of the month.'],
    ['Say sorry, not this year', { coach: 1, mor: -0.5 }, 'They get a cousin to fill in. The cousin is better than you were.']] },
  { id: 'xs_track', w: 5, once: 1, when: c => c.xs === 'track', t: 'Name your distance', x: 'A charity wants you to race {mate} over 100 metres at half-time of a local game.', ch: [
    ['Race', { need: ['pace', 14], fans: 7, mates: 1, bad: { fans: 2, mates: 3, mor: -0.8 } }, 'You win by two metres and look back the whole way.', '{mate} wins, and has it printed on a mug.'],
    ['Race, with {mate} getting ten metres start', { fans: 5, mates: 4 }, 'It is a photo finish. You both say you won, for the rest of your lives.'],
    ['Hold the tape', { mates: 2 }, 'You are the best tape holder they have had.']] },
  { id: 'xs_swim', w: 5, once: 1, when: c => c.xs === 'swim', t: 'Five in the morning', x: 'Your old swimming coach has rung. "You are still using the shoulders I gave you. Come and say thank you."', ch: [
    ['Do a full session', { fit: 5, body: 3, mor: 0.5 }, 'You cannot lift your arms to wave goodbye.'],
    ['Teach the little ones to float', { fans: 4, mor: 1 }, 'One of them asks if you are famous. "At floating," says the coach.'],
    ['Sleep in', { fit: 2, mor: -0.3 }, 'You wake up at five anyway.']] },
  { id: 'xs_hoops', w: 5, once: 1, when: c => c.xs === 'hoops', t: 'One on one', x: 'There is a ring in the club car park. {star} has been saying things about your jump shot.', ch: [
    ['First to eleven', { need: ['jump', 13], mates: 5, mor: 1, bad: { mates: 3, mor: -0.5 } }, 'Eleven to four. You leave the ball on {star}\'s windscreen.', 'Nine to eleven. {star} walks around with a hand in the air until Friday.'],
    ['Start a Thursday game for everyone', { mates: 6, fit: -2 }, 'Props should not be allowed to dunk. The ring agrees.'],
    ['Say you are saving your knees', { body: 2, mates: -1 }, 'The whole shed makes chicken noises.']] },
  { id: 'xs_wrestle', w: 5, once: 1, when: c => c.xs === 'wrestle', t: 'A lesson on the mat', x: '{k} has heard about the wrestling and wants you to run a session for the forwards.', ch: [
    ['Take it seriously', { coach: 5, att: { tack: 0.1 } }, 'By the end, eight very large people are lying down and thinking.'],
    ['Pin the biggest one first', { need: ['str', 13], mates: 6, bad: { mates: 3, body: -4 } }, 'The room goes very quiet, and then very loud.', 'It goes well until it is not you on top.'],
    ['Say it was a long time ago', { coach: -2 }, 'They get someone in. It is your old rival, from when you were twelve.']] },
  { id: 'xs_cricket', w: 5, once: 1, when: c => c.xs === 'cricket', t: 'Backs against forwards', x: 'It is the end-of-month cricket game, on the outside field, with a bin for stumps. They have found out you can play.', ch: [
    ['Bat properly', { p: 0.55, mates: 5, mor: 1.5, bad: { mates: 4, mor: -0.5 } }, 'Forty-one not out. The bin has not been touched.', 'Out first ball, caught by a prop with a sandwich in the other hand.'],
    ['Umpire', { mates: 2, coach: 1 }, 'You give {k} out. It is the bravest thing you do all year.'],
    ['Bring the food', { mates: 4, cash: -120 }, 'Nobody can remember who won.']] },
  { id: 'xs_soccer', w: 5, once: 1, when: c => c.xs === 'soccer', t: 'Top corner', x: 'A soccer club down the road is raising money. One penalty, against their keeper, live on the radio.', ch: [
    ['Top corner', { need: ['kickGoal', 11], fans: 8, mor: 1, bad: { fans: 3, mor: -0.5 } }, 'The keeper does not move. The radio does not know how to describe it.', 'It clears the bar, the stand and a parked bus. They count it as two points.'],
    ['Straight down the middle', { p: 0.7, fans: 5, bad: { fans: 1 } }, 'The keeper dives out of the way, politely.', 'The keeper stays exactly where they are.'],
    ['Give the kick to a kid from the crowd', { fans: 7 }, 'In off the post. You have never celebrated anything so much.']] },
  { id: 'xs_chess', w: 5, once: 1, when: c => c.xs === 'chess', t: 'Your move', x: '{star} has found your photo in an old newspaper, with the trophy and the haircut. There is a chess board on your seat.', ch: [
    ['Take on the whole squad at once', { p: 0.75, mates: 6, fans: 3, bad: { mates: 5, mor: -0.5 } }, 'Seventeen boards, seventeen wins. A prop asks for a rematch, very quietly.', 'You beat sixteen of them. The other one will not stop talking.'],
    ['Teach {star}', { mates: 4, att: { dec: 0.08 } }, '{star} calls every piece a "forward". It is working, though.'],
    ['Say it is not you in the photo', { mates: 1, mor: -0.3 }, 'Your name is under the photo.']] },
];
