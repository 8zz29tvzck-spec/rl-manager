// The Championship is mostly part-time, and players have work in the morning. Used by parttime.js.
// Names in braces: {p} the player, {s} the surname, {he} {him} {his} and {He} {His}, {job}, {mate} a teammate, {cost} what it costs.
export const JOBS = ['electrician', 'plumber', 'roofer', 'teacher', 'teaching assistant', 'postal worker', 'gym instructor', 'joiner', 'warehouse worker', 'nurse', 'delivery driver', 'student', 'landscape gardener', 'scaffolder', 'barber', 'chef', 'youth worker', 'mechanic'];
// what: which jobs it suits (none = any). Each choice: [label, effect, what happens]. The hint is written from the effect, so the two always agree.
// effect: self (their morale), all (everyone's), fit (their fitness), fitAll, cost (true: a day's pay), fans, board, trust (dressing room), odds with bad: { ...effect, x: words }.
export const CLASHES = [
  { id: 'night', t: '{p} is on nights', x: '{p} works as {job}, and the shifts have changed. {He} would come straight from work to the game.', ch: [
    ['Pay for the shift to be covered', { cost: 1, self: 1 }, '{s} sleeps for eleven hours, wakes up and asks what day it is.'],
    ['Let {him} work it', { fit: -12, self: 0.3 }, '{s} turns up still in uniform, with an energy drink in each hand.'],
    ['Tell {him} to sort it out', { self: -1.2, trust: -2 }, '{s} swaps with someone who wants a favour back at Christmas.']] },
  { id: 'boss', t: 'A word from {p}\'s boss', x: '{s}\'s boss has rung the club. {He} has used up every day of leave, and there is a long away trip next.', ch: [
    ['Send the boss two season tickets', { odds: 0.6, self: 1, fans: 1, bad: { self: -0.6, fit: -5, x: 'The boss supports somebody else. {s} joins the bus at a service station.' } }, 'The boss comes to every game now, and thinks {he} should be captain.'],
    ['Pay for the day off', { cost: 1, self: 0.8 }, 'Sorted by lunch. {s} is first on the bus.'],
    ['Leave later, so {he} can work the morning', { fitAll: -3, self: 1.2, trust: 2 }, 'Everyone waits in the car park until one o\'clock. Nobody complains. Well, one does.']] },
  { id: 'offer', t: '{p} has been offered a promotion', x: 'More money, more hours, and training is at the same time as the new meeting. {s} wants to know what you think.', ch: [
    ['Move training back an hour', { self: 1.5, fitAll: -2, trust: 3 }, 'You train under half the lights. {s} brings doughnuts from the new office.'],
    ['Tell {him} football does not last for ever', { odds: 0.5, self: 1, board: 1, bad: { self: 0.5, fit: -8, x: '{s} takes the job, and keeps falling asleep in the video session.' } }, '{s} takes a week, says no to the job, and trains better than ever.'],
    ['Ask {him} to turn it down', { self: -1.5 }, '{s} turns it down. {He} tells you so, twice.']] },
  { id: 'van', t: '{p}\'s van will not start', x: 'It is {s}\'s only way to work and to training. Four others get a lift in it.', ch: [
    ['Pay for the repair', { cost: 1, self: 1.5, trust: 2 }, 'It was the battery. It is also the gearbox.'],
    ['Ask around for a mechanic', { odds: 0.7, self: 1, all: 0.2, bad: { self: -0.4, fitAll: -2, x: 'A supporter has a look. Now it will not start and the horn will not stop. Five of them miss a session.' } }, 'A supporter fixes it on the drive, for a photo with the pack.'],
    ['Tell them to share cars', { self: -0.3 }, 'Five of them fit in one hatchback. They have to be let out in order.']] },
  { id: 'back', t: '{p} has done {his} back at work', x: 'Not badly. But {he} spent the day lifting, and {he} can hardly bend.', ch: [
    ['Light week, and rest', { fit: -4, self: 0.6 }, 'By Friday {s} can put on {his} own socks.'],
    ['Pay for {him} to stay home until the game', { cost: 1, self: 1, fit: 4 }, 'Three days on the sofa. {s} calls it the best contract {he} has ever had.'],
    ['Say everybody is sore', { fit: -10, self: -0.8 }, 'It is true. It does not help.']] },
  { id: 'school', what: ['teacher', 'teaching assistant', 'youth worker'], t: '{p}\'s class wants to come', x: 'All thirty of them, plus parents. {s} has already told them you would say yes.', ch: [
    ['Give them the best seats', { fans: 3, self: 1 }, 'They have made a song. It has nine verses, and one of them is about you.'],
    ['Have them at training instead', { fans: 1, self: 0.8, all: 0.3 }, 'Thirty children tackle your front row. It is a good session.'],
    ['Say not this week', { self: -0.6 }, '{s} has to explain it to them on Monday. One of them writes you a letter.']] },
  { id: 'exam', what: ['student'], t: '{p} has an exam', x: 'It is on the morning of the last session before the game, and {he} has not opened a book.', ch: [
    ['Give {him} the week to study', { fit: -6, self: 1.2 }, '{s} passes. {He} frames it, and hangs it in the shed.'],
    ['Find {him} a tutor', { cost: 1, self: 1.5 }, 'Your oldest prop turns out to have a degree in it.'],
    ['Say it is {his} call', { odds: 0.5, self: 0.4, bad: { self: -0.8, x: '{s} does both, badly. The resit is in finals week.' } }, '{s} does both, and is unbearable about it.']] },
  { id: 'fix', what: ['electrician', 'plumber', 'roofer', 'joiner', 'scaffolder', 'landscape gardener', 'mechanic'], t: 'The clubhouse needs work', x: 'There is water coming through the bar ceiling. {p} happens to be {job}, and says it is a two-day job.', ch: [
    ['Let {him} do it', { fit: -5, self: 0.8, board: 2 }, 'It is done by Thursday. {s} signs the ceiling.'],
    ['Get somebody else in', { cost: 1, self: 0.2 }, 'It takes a week. {s} watches, and has comments.'],
    ['Put a bucket under it', { fans: -1, all: 0.2 }, 'The bucket gets a name, and a place in the team photo.']] },
  { id: 'cook', what: ['chef'], t: '{p} wants to cook for everyone', x: '{s} says what this side needs is a proper meal, and that {he} will do it after {his} shift.', ch: [
    ['Buy the food', { cost: 1, all: 0.7, trust: 2 }, 'Three courses. Two props cry at the pudding.'],
    ['Say yes, if {he} pays', { all: 0.3, self: -0.3 }, 'It is mostly potatoes. They are very good potatoes.'],
    ['Say diet sheets are diet sheets', { self: -0.6, fitAll: 1 }, 'Everyone has the chicken. Nobody looks at each other.']] },
];
export const LEVELS = [
  { n: 'Part-time', x: 'Three nights a week, after work. What most clubs at this level do.' },
  { n: 'Half and half', x: 'Your best eight give up their jobs and train in the day.' },
  { n: 'Full-time', x: 'Everybody trains in the day. Nobody has to be a roofer in the morning.' },
];
