// The playbook: set plays, marking a danger man, plans for the last 20 minutes and kick style.
// Pure rules and wording. The engine asks what a play is worth; plan.js looks after learning it.

// slots: who carries (jersey index, left then right). use: the attributes that make it work.
// beats / fails: [their tactic group, value]. lb and err are multipliers on a normal edge play.
export const PLAYS = {
  sweep: { n: 'Fullback sweep', d: 'The fullback swings around the back and arrives at pace.', slots: { left: [0], right: [0] }, use: ['pace', 'vis'], feed: 'pass', beats: ['defence', 'rush'], fails: ['defence', 'drift'], lb: 1.4, err: 1.35 },
  inside: { n: 'Inside ball', d: 'A winger comes back against the flow, off the half\'s shoulder.', slots: { left: [1], right: [4] }, use: ['agi', 'acc'], feed: 'dec', beats: ['defence', 'drift'], fails: ['defence', 'rush'], lb: 2.3, err: 1, m: 1 },
  crash: { n: 'Crash ball', d: 'A short pass to a back-rower at full tilt. Best close to the line.', slots: { left: [10], right: [11] }, use: ['run', 'str'], feed: 'pass', beats: ['ruck', 'clean'], fails: ['ruck', 'wrestle'], lb: 1.25, err: 0.9, near: 1.7, m: 0.8 },
  short: { n: 'Short-side raid', d: 'The hooker goes blind at a tired prop while they are still folding.', slots: { left: [8], right: [8] }, use: ['acc', 'dec'], feed: null, own: { acc: 0.45, dec: 0.3, agi: 0.25 }, beats: ['ruck', 'wrestle'], fails: ['ruck', 'clean'], lb: 3.4, err: 0.7, near: 2.1, m: 3.2 },
  block: { n: 'Double block', d: 'Two decoys and a pass behind them to a centre.', slots: { left: [3], right: [2] }, use: ['hand', 'pace'], feed: 'vis', beats: ['attack', 'expansive'], fails: ['tempo', 'patient'], lb: 1.5, err: 1.4 },
};
export const USED = [2, 3, 4]; // tackles a called play can come on
export const LEARN = { start: 0.35, game: 0.14, week: 0.08, rust: 0.02, tape: 0.13, fresh: 0.28, coach: 0.6 };

// How good a play is right now, around 0 for an average side that half knows it.
// skill: carrier and passer over their opponents. known: 0 to 1. tape: how much rivals have seen it. used: calls so far today.
export function edgeOf(key, { skill = 0, known = LEARN.coach, tape = 0, used = 0, foe = {} }) {
  const p = typeof key === 'string' ? PLAYS[key] : key; if (!p) return 0; // a designed play is passed in whole
  let v = skill * 0.05 + (known - 0.6) * 0.7 + (p.q || 0) - tape * 0.35 - Math.max(0, used - 2) * 0.06;
  if (foe[p.beats[0]] === p.beats[1]) v += 0.3;
  if (foe[p.fails[0]] === p.fails[1]) v -= 0.3;
  return Math.max(-0.7, Math.min(0.7, v));
}

export const MARK = {
  none: ['Nobody', 'Everyone defends their own channel.'],
  star: ['Best player', 'Two eyes on their best player. Worth it when one player carries the side. If the talent is spread, the thinner line costs you more.'],
  kicker: ['Playmaker', 'Pressure on their main kicker. Shorter kicks and rushed passes, but a thinner line. Best against a class half.'],
  runner: ['Runner', 'Numbers in the tackle on their best ball runner, with a thinner line elsewhere. Best against one standout runner.'],
};
export const LEAD = {
  same: ['Same again', 'Keep playing the same way when in front.', null],
  shut: ['Shut it down', 'In front late, play safe: structured, patient, long kicks.', { attack: 'structured', tempo: 'patient', kicking: 'territory' }],
  foot: ['Foot down', 'In front late, keep attacking and try to bury them.', { attack: 'expansive', tempo: 'fast' }],
};
export const CHASE = {
  same: ['Same again', 'Trust the system when behind.', null],
  throw: ['Throw it around', 'Behind late, chance your arm: expansive, fast, attacking kicks.', { attack: 'expansive', tempo: 'fast', kicking: 'attacking' }],
  press: ['Rush up', 'Behind late, chase the ball back with a rushing line.', { defence: 'rush', tempo: 'fast' }],
};
export const KSTYLE = {
  mixed: ['Mixed', 'Keeps them guessing.', null],
  bomb: ['Bombs', 'High balls. You want jumpers chasing.', { bomb: 4, grubber: 0.6, chip: 0.3, 'cross-field kick': 0.8 }],
  grubber: ['Grubbers', 'Along the ground for pace, and more drop-outs. Risky in the wet if they read it.', { bomb: 0.6, grubber: 4, chip: 0.6, 'cross-field kick': 0.3 }],
  cross: ['Cross-field', 'To the wingers. All or nothing.', { bomb: 0.6, grubber: 0.5, chip: 0.3, 'cross-field kick': 3.5 }],
};
// What each kick asks of the chaser and the catcher.
export const KICK_SKILL = { bomb: [['jump', 'jump', 'pace'], ['jump', 'jump', 'ant']], grubber: [['pace', 'acc'], ['ant', 'acc']], chip: [['pace', 'agi'], ['ant', 'pace']], 'cross-field kick': [['jump', 'jump', 'hand'], ['jump', 'ant']] };

// How each kind of rival coach fills in the same sheet.
export const COACH = {
  grinder: { plays: ['crash'], lead: 'shut', chase: 'same', mark: 'none', kstyle: 'grubber' },
  romantic: { plays: ['sweep', 'block'], lead: 'foot', chase: 'throw', mark: 'none', kstyle: 'cross' },
  wall: { plays: ['crash', 'short'], lead: 'shut', chase: 'press', mark: 'runner', kstyle: 'bomb' },
  mad: { plays: ['block', 'inside'], lead: 'same', chase: 'throw', mark: 'kicker', kstyle: 'mixed' },
  fox: { plays: ['inside', 'short'], lead: 'shut', chase: 'throw', mark: 'star', kstyle: 'grubber' },
  mate: { plays: ['sweep', 'inside'], lead: 'same', chase: 'throw', mark: 'none', kstyle: 'bomb' },
};
