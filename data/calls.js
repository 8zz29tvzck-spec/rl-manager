// What the commentator says for the ordinary plays. Words only: they are picked with their own dice (m.c) and never change a result.
// {n} the player, {m} metres, {t} the attacking side, {o} the other side, {s} left or right, {d} metres to the line.
export const CALLS = {
  hit: ['{n} takes the hit-up. {m} m.', '{n} carts it up. {m} m.', 'Up the middle, {n}. {m} m.', '{n} into heavy traffic. {m} m.', 'Three in the tackle on {n}. {m} m.', '{n} tucks it under the arm and goes. {m} m.', 'One out to {n}. {m} m.', '{n} runs off the back fence. {m} m.', 'Settler from {n}. {m} m.', '{n} puts the head down. {m} m.', 'Inside ball for {n}. {m} m.', '{n} straight and hard. {m} m.'],
  hitGood: ['{n} bends the line. {m} m.', 'Post-contact metres for {n}. {m} m.', '{n} carries two of them along. {m} m.', 'Good leg drive from {n}. {m} m.', 'They cannot get {n} to ground. {m} m.', '{n} wins that one. {m} m.'],
  hitBad: ['{n} goes nowhere. {m} m.', '{o} drive {n} back. {m} m.', 'Met by a wall, {n}. {m} m.', '{o} were waiting for {n}. {m} m.', 'Dominant tackle on {n}. {m} m.', 'Nothing there for {n}. {m} m.'],
  edge: ['{t} shift to the {s}. {n} carries, {m} m.', 'Out the back to {n} on the {s}. {m} m.', '{t} go {s}. {n} has it, {m} m.', 'Through the hands to the {s}, and {n} is tackled. {m} m.', '{n} runs a hard line on the {s}. {m} m.', 'Quick hands to the {s}. {n}, {m} m.', '{t} look {s}. {n} takes it on, {m} m.', 'Wide to the {s} for {n}. {m} m.'],
  edgeGood: ['{n} finds some room on the {s}. {m} m.', 'Space on the {s}, and {n} takes it. {m} m.', '{n} beats the first one on the {s}. {m} m.', '{t} stretch them to the {s}. {n} makes {m} m.', '{n} pushes off a tackler out {s}. {m} m.'],
  edgeBad: ['{t} go {s}, and {o} slide with it. {n}, {m} m.', '{n} is wrapped up on the {s}. {m} m.', '{o} jam in on {n}. {m} m.', 'Not much on the {s}. {n}, {m} m.', '{n} is shepherded to the touchline. {m} m.'],
  dummy: ['{n} darts out of dummy-half. {m} m.', '{n} scoots from the ruck. {m} m.', 'Quick thinking from {n} at dummy-half. {m} m.', '{n} catches the markers asleep. {m} m.', 'No pass from {n}, just a run. {m} m.'],
  close: ['{n} reaches for the line. Held, {d} m out.', '{o} scramble, and {n} is stopped {d} m out.', '{n} is held up just short. {d} m to go.', 'So close! {n} is pulled down {d} m out.', '{o} are hanging on. {n} is tackled {d} m out.'],
  offload: ['{n} gets the offload away. {m} metres.', 'Second phase from {n}. {m} metres.', '{n} gets an arm free, and it is still alive. {m} metres.', 'Lovely late ball from {n}. {m} metres.', '{n} pops it up in the tackle. {m} metres.'],
  strong: ['Strong run from {n}, {m} metres.', '{n} charges onto it. {m} metres.', '{n} eats up {m} metres.', 'What a carry from {n}. {m} metres.', '{n} gives {t} a lift with {m} metres.'],
  kick: ['{n} puts up a {k}.', '{n} goes to the boot. It is a {k}.', 'Last tackle. {n}, and a {k}.', 'It is a {k} from {n}.'],
  cover: ['{n} hauls the runner down. Brilliant cover tackle.', '{n} comes from nowhere and makes the tackle.', 'Try-saver from {n}!', '{n} turns, chases and gets there. What a tackle.', 'It looked like a try, until {n} arrived.'],
  long: ['{n} kicks long, {m} metres. {r} brings it back {b}.', '{n} finds the grass, {m} metres downfield. {r} returns it {b}.', 'Big kick from {n}, {m} metres. {r} makes {b} on the return.', '{n} turns them around with {m} metres. {r} gets {b} back.'],
  safe: ['{n} defuses it.', '{n} is under it, and takes it well.', 'Safe as a bank, {n}.', '{n} cleans it up.'],
  safeRun: ['{n} defuses it and runs it back.', '{n} takes it on the run and brings it out.', '{n} fields it and gets {o} moving forward.'],
  goalSafe: ['{n} takes it in-goal. Seven-tackle set from the 20.', '{n} catches it over the line, so {o} restart from the 20 with seven tackles.'],
  drop: ['{n} is forced to ground it in-goal. Goal-line drop-out, {t} get the ball back.', '{n} is trapped behind the line. Drop-out, and {t} come again.', 'Great pressure! {n} cannot get out of the in-goal. Goal-line drop-out.'],
};
export const call = (dice, key, v) => dice.pick(CALLS[key]).replace(/\{(\w)\}/g, (_, k) => v[k]);
// Which list a carry belongs in.
export const carry = (type, gain, x) => (x >= 94 && gain >= 1 ? 'close' : type === 'dummy' ? 'dummy' : (type === 'hitup' ? 'hit' : 'edge') + (gain >= 11 ? 'Good' : gain <= 3 ? 'Bad' : ''));
