// What you see in the dressing room at half-time (sheds.js), and what a word does. {n} the player's surname, {k} how many.
// Ways: arm (kind), hard (straight), job (one clear job).
export const SEE = {
  err: ['{n} has made {k} errors, and is staring into a boot.', '{n} has dropped it {k} times, and is asking for different tape.'],
  mt: ['{n} has missed {k} tackles, and is telling anyone who will listen about the wet grass.', '{n} has missed {k} tackles. Nobody has said anything. That is worse.'],
  pen: ['{n} has given away {k} penalties, and still thinks {k} of them were wrong.', '{n} has given away {k} penalties. The team manager is hiding the whistle.'],
  hot: ['{n} is having a day out, and cannot sit down.', '{n} has already asked twice when the second half starts.'],
  quiet: ['{n} has hardly touched the ball, and is peeling an orange very slowly.', 'You had to check that {n} was playing.'],
  tired: ['{n} has made {k} tackles, and is lying on the floor with both legs up the wall.', '{n} has made {k} tackles, and has an ice pack in places you did not know about.'],
  young: ['{n} is only {k}, and has gone very quiet.', '{n} is {k}, and is looking around as if somebody might ask for a ticket.'],
};
export const WAYS = [['arm', 'Sit down next to them', 'Kind words.'], ['hard', 'Tell them straight', 'No sugar on it.'], ['job', 'Give them one job', 'Hard to get wrong.']];
export const SAID = {
  arm: {
    good: ['{n} breathes out, and looks up for the first time since the siren.', '{n} laughs at something you said. You are not sure which part.'],
    ok: ['{n} nods, and says thanks.', '{n} offers you a piece of orange.'],
    bad: ['"I am fine," says {n}, who did not want a cuddle.', '{n} looks past you, at the door. They wanted to be told off.'],
  },
  hard: {
    good: ['"Fair," says {n}, and is first out of the door.', '{n} does not blink. Then {n} smiles. You nearly feel sorry for the other side.'],
    ok: ['{n} listens, and ties one lace very hard.', '{n} has heard it before, but not for a while.'],
    bad: ['{n} kicks a bin. It is a full bin.', '{n} goes red, then quiet, then red again.'],
  },
  job: {
    good: ['{n} says it back to you, word for word.', '"Just that?" says {n}. Just that.'],
    ok: ['{n} writes it on a wrist, in pen.', '{n} nods. One thing. Easy.'],
    bad: ['{n} asks what everyone else is doing, then.', '{n} was hoping for a bigger job.'],
  },
};
