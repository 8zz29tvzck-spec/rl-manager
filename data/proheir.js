// Be a pro: stories for a player whose mother or father is a career you finished (nextgen.js). {leg} is that parent's name.
const heir = c => !!c.f.heir;
export const HEIR_EVENTS = [
  { id: 'hr_name', w: 14, once: 1, when: c => heir(c) && c.on, t: 'The wrong name', x: 'You make a good tackle, and the commentator calls you {leg}. They say sorry. Then they do it again.', ch: [
    ['Print it on a training shirt', { mates: 5, fans: 3 }, 'It says "Not {leg}". By Friday, so does everybody\'s.'],
    ['Do something they never did', { need: ['kickGen', 11], fans: 6, mor: 1, bad: { fans: -2, coach: -2 } }, 'You put one on the dead-ball line from halfway. The commentator gets your name right all night.', 'It goes out on the full. "{leg} never did that," says the commentator, which is true.'],
    ['Take it as a compliment', { mor: 1.5, fam: 3 }, 'It is not the worst name to be called.']] },
  { id: 'hr_locker', w: 12, once: 1, when: c => heir(c) && c.on, t: 'The same locker', x: 'The kit manager has been here for ever. They walk you to a locker in the corner, and point at a small dent. "That was {leg}," they say. "Nineteen kilos of bad temper."', ch: [
    ['Take the locker', { mor: 1.5, coach: 1, mates: -1 }, 'You fit your fist into the dent. It is a bit too big for you, for now.'],
    ['Ask for a different one', { mates: 3, cap: { comp: 0.3 } }, 'You pick the one next to the door that sticks. You start your own dent.'],
    ['Ask to hear the whole story', { mates: 2, fam: 4 }, 'It takes an hour, and it is not at all the version you were told at home.']] },
  { id: 'hr_tape', w: 10, once: 1, when: c => heir(c) && c.age <= 24, t: 'An old recording', x: 'Somebody has found a full game of {leg}\'s and put it online. The hair alone has had a million views.', ch: [
    ['Watch it with them', { fam: 8, mor: 1 }, 'They go quiet in the second half. "I should have passed there," they say.'],
    ['Study it, twice', { coach: 2, att: { ant: 0.5, dec: 0.3 }, fit: -1 }, 'There is a thing they do with their eyes, just before they pass. You steal it.'],
    ['Copy the haircut', { fans: 6, mates: 2, fam: -2 }, 'You look like a mop that has had bad news. The crowd adores it.']] },
  { id: 'hr_record', w: 9, once: 1, when: c => heir(c) && c.on && c.sg >= 30, t: 'Compared', x: 'A newspaper has printed two columns, side by side: {leg} at your age, and you. You have not decided whether to read it.', ch: [
    ['Read it, and pin it up', { cap: { work: 0.4 }, mor: -0.5, coach: 2 }, 'They were ahead of you in four lines out of six. You circle the other two.'],
    ['Send it to {leg}', { fam: 5, mor: 0.5 }, 'It comes back with corrections, in red pen. All of them are in your favour.'],
    ['Line the bin with it', { mor: 1, fans: -1 }, 'There is a photo of you, at six, in a jersey down to your ankles. You take that part out of the bin.']] },
  { id: 'hr_advice', w: 9, once: 1, when: c => heir(c) && c.on, t: 'Eleven messages', x: 'You were dropped at half-time in a trial game, eleven months ago, and {leg} has still not stopped sending advice about it.', ch: [
    ['"Please stop"', { fam: -4, mor: 1 }, 'There is one more message. It says, "OK." Then it says, "But your left foot."'],
    ['Do what it says', { p: 0.6, coach: 4, fam: 5, bad: { coach: -3, fam: 2 } }, 'It works. You will never hear the end of it.', '{k} asks who told you to do that. You look at the floor.'],
    ['Pass them on to {k}', { coach: 2, fam: 1 }, '{k} reads all eleven, and asks for the number.']] },
];
