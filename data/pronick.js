// Be a pro: nicknames (nick.js). if: does your play earn it? c is a view of the season and career, s the game just played (engine numbers).
// w: how likely it is next to the others (4 if left out). fit: did you live up to it in this game? n the name, y why, h a headline for the days you do. {n} is your surname.
const per = (c, k) => c[k] / Math.max(1, c.g);
export const NAMES = {
  post: { n: 'The Postman', y: 'You deliver most weeks, whatever the weather.', if: c => c.t >= 9 && c.g >= 8 && per(c, 't') >= 0.6, fit: s => s.tries > 0, h: 'The Postman delivers again' },
  three: { n: 'Hat Stand', y: 'Three tries in one game. You will be needing somewhere to keep the hats.', if: (c, s) => s.tries >= 3, fit: s => s.tries >= 2, h: 'Another one for the Hat Stand' },
  ghost: { n: 'The Ghost', y: 'Nobody ever sees you until you are on the other side of them.', if: (c, s) => s.lb >= 3, fit: s => s.lb >= 2, h: 'The Ghost walks through another wall' },
  metro: { n: 'The Metronome', y: 'Same steps, same kick, same two points.', if: (c, s) => s.goals >= 6, fit: s => s.goals >= 4, h: 'Tick, tock, two points: the Metronome does it again' },
  robe: { n: 'The Wardrobe', y: 'You need three people to move you, and one of them always gets hurt.', if: (c, s) => c.fwd && s.metres >= 170, fit: s => s.metres >= 130, h: 'Three called to move the Wardrobe' },
  velcro: { n: 'Velcro', y: 'Whatever runs at you tends to stay there.', if: (c, s) => s.tk >= 45, fit: s => s.tk >= 35, h: 'They ran at Velcro, and stuck' },
  exp: { n: 'The Express', y: 'You do not stop at the small stations.', if: (c, s) => !c.fwd && s.metres >= 210, fit: s => s.metres >= 160, h: 'The Express runs on time' },
  butter: { n: 'Butter', y: 'You had one bad afternoon with the ball. It was on television.', if: (c, s) => s.err >= 4, fit: s => s.err === 0 && s.secs > 3000, h: 'Butter holds on to everything' },
  case: { n: 'The Defendant', y: 'You have been spending some time in the bin, thinking.', if: (c, s) => !!s.binned, fit: s => s.pen === 0 && s.secs > 3000, h: 'The Defendant: a clean record, for one day' },
  young: { w: 1, n: 'The Apprentice', y: 'You look about twelve, and you do the hard jobs without being asked.', if: c => c.age <= 19 && c.all >= 10, fit: s => s.rating >= 7.5, h: 'The Apprentice shows them how it is done' },
  clock: { n: 'The Old Clock', y: 'You are always there, a bit loud, and still right most of the time.', if: c => c.all >= 180, fit: s => s.rating >= 7.3, h: 'The Old Clock is still going' },
  boss: { w: 1, n: 'The Principal', y: 'When you raise an eyebrow, the forwards sit down.', if: c => c.cap && c.all >= 60, fit: (s, m) => m.won, h: 'The Principal sends another side home early' },
  sequel: { n: 'The Sequel', y: 'You have a famous surname at home, and they say that this one might be better.', if: c => c.heir && c.all >= 15, fit: s => s.rating >= 7.5, h: 'The Sequel gets good reviews' },
  secret: { n: 'The Secret', y: 'Coaches ask about you. Nobody else seems to have noticed yet.', if: c => c.coach >= 75 && c.fans <= 48 && c.all >= 30, fit: s => s.rating >= 7.5, h: 'The Secret is getting out' },
  page: { w: 1, n: 'Front Page', y: 'You could buy a loaf of bread, and there would be a photo of it.', if: c => c.fans >= 88, fit: s => s.rating >= 8, h: 'Front Page makes the back page' },
  late: { n: 'Last Minute', y: 'You kicked one when it mattered. People have stopped leaving early.', if: (c, s, m) => (s.fg > 0 || s.fg2 > 0) && m.won, fit: s => s.fg > 0 || s.fg2 > 0, h: 'Do not leave early: Last Minute strikes again' },
};
const on = c => !!c.nk;
// w: 0 is only sent by nick.js. {nk} is the name, {why} the reason.
export const NICK_EVENTS = [
  { id: 'nk_offer', w: 0, t: 'They are calling you something', x: '{why} A commentator has started to call you "{nk}", and it is catching on.', ch: [
    ['Wear it', { fans: 4, do: ['nick', 'on'] }, 'There is a banner with it on by the weekend. The spelling is nearly right.'],
    ['Let the squad decide', { mates: 4, do: ['nick', 'on'] }, 'They vote. It takes four seconds, and you were not asked to leave the room.'],
    ['Ask them, nicely, to stop', { p: 0.5, coach: 1, do: ['nick', 'off'], bad: { mates: 3, do: ['nick', 'on'] } }, 'They stop. It is almost a shame.', 'Never ask. It is on your locker, your boots and your birthday cake.']] },
  { id: 'nk_shirt', w: 7, once: 1, when: c => on(c) && c.fans >= 55, t: 'A shirt with your name on it', x: 'There is a stall outside the ground, selling shirts that say "{nk}". The drawing on them looks like a potato.', ch: [
    ['Buy the lot', { cash: -900, mates: 6 }, 'The whole squad arrives in them. {k} is wearing two.'],
    ['Go into business with the stall', { p: 0.6, cash: 4000, fans: 2, bad: { cash: -1500, fans: 2 } }, 'You redraw the potato. It is still a potato, but it sells.', 'There are six hundred left, all in extra small.'],
    ['Leave them to it', { fans: 4 }, 'Somebody has to make a living. You sign a few, on the potato.']] },
  { id: 'nk_dog', w: 6, once: 1, when: on, t: 'A dog called {nk}', x: 'A family has written to you. Their new puppy is called "{nk}". It has eaten your photo, but they are sure that it means well.', ch: [
    ['Go and meet it', { fans: 5, fam: 2, fit: -1 }, 'It is asleep on your boots inside a minute. You drive home in socks.'],
    ['Send a signed ball', { fans: 3 }, 'You get a photo back. It used to be a ball.'],
    ['Write back, to the dog', { fans: 2, mor: 1 }, 'You give it some advice about getting off the line quickly.']] },
  { id: 'nk_song', w: 6, once: 1, when: c => on(c) && c.away, t: 'Their version', x: 'The away crowd has its own song about "{nk}". It is rude, it rhymes, and annoyingly it is very catchy.', ch: [
    ['Conduct them', { fans: 6, mates: 3, coach: -2 }, 'Eight thousand people boo you, in time.'],
    ['Do not look up', { coach: 3 }, 'You hum it in the shower for a month.'],
    ['Learn the words', { mates: 5, mor: 0.5 }, 'You sing it on the bus, and add a verse about {star}.']] },
];
