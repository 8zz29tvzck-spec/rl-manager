// The coach's box: shouts, called plays, and the decisions that stop the match for you.
// Pure rules and wording, no DOM. The engine asks this file what a shout is worth. Numbers live in CONFIG.bench.
import { CONFIG } from './config.js?v=20261225001303';
import { PLAYS } from './playbook.js?v=20261225001303';

const B = CONFIG.bench;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const sur = p => p.name.slice(p.name.indexOf(' ') + 1);
const plural = (n, w, ws = w + 's') => `${n} ${n === 1 ? w : ws}`;

// n: name. d: what it does and costs. side: 1 = about your attack, -1 = about your defence. say: how it lands, from well to badly.
export const SHOUTS = {
  settle: { n: 'Settle it down', d: 'Fewer errors, but fewer metres and breaks. Best after a run of mistakes.', side: 1, say: ['They needed to hear that.', 'Heads nod. Back to basics.', 'They were not making mistakes anyway.'] },
  fast: { n: 'Play fast', d: 'Quick rucks that tire both packs. Best when their forwards are the tired ones.', side: 1, say: ['Their forwards are already dropping off.', 'Up on the front foot now.', 'The legs are not there for it.'] },
  arm: { n: 'Chance your arm', d: 'More offloads and breaks, and more dropped ball. Best when behind on a dry night.', side: 1, say: ['The shackles are off.', 'A bit of licence to play.', 'A risk they did not need to take.'] },
  feed: { n: 'Give it to...', d: 'One player gets the ball far more. The defence works it out after a few carries.', side: 1, say: ['And they want it.', 'And they want it.', 'And they want it.'] },
  speed: { n: 'Line speed', d: 'Cuts their metres and forces errors, but leaves holes out wide. Takes energy.', side: -1, say: ['They are flying off the line.', 'The line is up.', 'They are too tired to get up together.'] },
  hold: { n: 'Hold your line', d: 'Harder to break or score against close in, but they get easy metres. Best when pinned.', side: -1, say: ['Nobody is shooting out now.', 'Nobody is shooting out now.', 'Nobody is shooting out now.'] },
  lift: { n: 'Demand more', d: 'Everyone lifts, and tires. Best when behind or just scored against. Falls flat in front.', side: 0, say: ['That got a reaction.', 'A few heads come up.', 'That went down badly. They thought they were going well.'] },
};
// Calls for one play. The five set plays come from the playbook, these are the ones for late in the count.
export const LAST = {
  bomb: { n: 'Bomb', d: 'Up high for your best jumpers.', kind: 'bomb' },
  grubber: { n: 'Grubber', d: 'Along the ground, often for a repeat set.', kind: 'grubber' },
  cross: { n: 'Cross-field kick', d: 'To a winger. All or nothing.', kind: 'cross-field kick' },
  run: { n: 'Run it on the last', d: 'No kick. Score, or hand it over on the spot.' },
  fg: { n: 'Field goal', d: 'Your kicker takes the shot from the next good spot.' },
};
export const callName = (T, k) => ((T.book || PLAYS)[k] || LAST[k])?.n || '';

const pack = (m, T) => { const l = [7, 8, 9, 10, 11, 12].map(i => T.on[i]).filter(Boolean); return l.reduce((s, id) => s + m.ps[id].cond, 0) / Math.max(1, l.length); };
const side = (m, T) => { const l = T.on.filter(Boolean); return l.reduce((s, id) => s + m.ps[id].cond, 0) / Math.max(1, l.length); };
const since = (m, L, mins) => (L || []).filter(c => c >= m.clock - mins * 60).length;
const lead = (m, T) => T.score - m.t[1 - T.i].score;

// How well a shout suits the moment. 1 = as described, below 1 = little to gain, below 0 = it backfires.
export function fit(m, T, k) {
  const O = m.t[1 - T.i], d = lead(m, T);
  if (k === 'settle') return [0.6, 0.95][since(m, T.ea, 15)] ?? 1.35;
  if (k === 'fast') return clamp(0.85 + (pack(m, T) - pack(m, O)) * 0.04 + (76 - pack(m, O)) * 0.015, 0.4, 1.5);
  if (k === 'arm') return (d < 0 ? 1.15 : d > 6 ? 0.7 : 0.9) - (m.wet ? 0.35 : 0);
  if (k === 'speed') return clamp(1 + (side(m, T) - 80) * 0.03, 0.4, 1.3);
  if (k === 'lift') return d < -18 ? 0.5 : d < 0 || since(m, O.sa, 6) ? 1.2 : d <= 6 ? 0.6 : -0.5;
  return 1;
}
// The facts that matter for each shout. The judgement stays yours.
export function facts(m, T, k) {
  const O = m.t[1 - T.i], d = lead(m, T), pc = v => `${Math.round(v)}%`;
  const at = d > 0 ? `In front by ${d}` : d < 0 ? `Behind by ${-d}` : 'Level';
  if (k === 'settle') return `${plural(since(m, T.ea, 15), 'error')} in 15 minutes`;
  if (k === 'fast') return `Forwards: yours ${pc(pack(m, T))}, theirs ${pc(pack(m, O))}`;
  if (k === 'arm') return `${at}, ${m.wet ? 'wet' : 'dry'} ball`;
  if (k === 'speed') return `Your side has ${pc(side(m, T))} energy`;
  if (k === 'hold') return `${plural(O.st.lb, 'break')} against you so far`;
  if (k === 'lift') return since(m, O.sa, 6) ? `${at}, just scored against` : at;
  return 'Pick a player';
}
// Who is worth more ball: carries that go somewhere, with some energy left.
export function hands(m, T) {
  const v = id => { const s = m.ps[id], a = m.P[id].attr; return (a.run + a.pace + a.str) / 3 + (s.runs ? (s.metres / s.runs - 9) * 0.35 : 0) + s.lb + s.tries * 1.5 + (s.cond - 75) * 0.04; };
  return T.on.filter((id, i) => id && i !== 8).sort((a, b) => v(b) - v(a)).slice(0, 4);
}
export const left = (T, what) => Math.max(0, T.bx[what]);
// What stops you giving a shout or calling a play right now, if anything.
export const shoutBlock = T => (T.sh ? 'They are still on your last shout.' : T.bx.sh < 1 ? 'That is all they will listen to this half.' : '');
export const callBlock = T => (T.nx ? 'A play is already called.' : T.bx.pl < 1 ? 'No more called plays this half.' : '');

// ---------- effects ----------
// Multipliers default to 1 and added metres to 0, so a side with no shout plays exactly as before.
const ADD = new Set(['m', 'mD']);
export function sx(T, key) {
  const s = T.sh, base = ADD.has(key) ? 0 : 1; if (!s) return base;
  const F = B.fx[s.k], g = F.good[key], c = F.cost[key]; let v = base;
  if (g !== undefined) v = base ? v * Math.max(0.2, 1 + (g - 1) * Math.max(0, s.s)) : v + g * Math.max(0, s.s);
  if (c !== undefined) v = base ? v * c : v + c;
  return v;
}
const snap = m => m.t.map(T => ({ runs: T.st.runs, m: T.st.metres, err: T.st.errors, lb: T.st.lb, pts: T.score }));
// Start a shout. x: how your squad takes a rev-up (1 = average). Returns the line for the commentary.
export function start(m, T, k, { id = null, x = 1 } = {}) {
  const again = T.shl.filter(q => q.k === k && (k !== 'feed' || q.id === id)).length, f = fit(m, T, k);
  const s = Math.round(f * (f > 0 ? x : 2 - x) * (B.again[again] ?? B.again[B.again.length - 1]) * 100) / 100;
  const log = { k, id, c: m.clock, s, again };
  T.sh = { k, id, s, n: 0, log, from: m.clock, until: m.clock + B.mins * 60, snap: snap(m) }; T.bx.sh--;
  T.shl.push(log);
  if (k === 'lift') for (const q in m.ps) if (m.ps[q].side === T.i) m.ps[q].boost += B.lift * s;
  const how = again && f > 0 ? (k === 'feed' ? 'The defence has seen this one.' : 'They have heard it before, though.') : SHOUTS[k].say[s >= 1.1 ? 0 : s >= 0.65 ? 1 : 2];
  return `${T.name}'s coach: "${k === 'feed' ? `Give it to ${sur(m.P[id])}` : SHOUTS[k].n}!" ${how}`;
}
// The shout wears off. Returns what happened on the field while it was on, against what came before it.
export function end(m, T) {
  const s = T.sh, sd = SHOUTS[s.k].side, i = sd < 0 ? 1 - T.i : T.i, now = snap(m)[i], was = s.snap[i], O = m.t[i];
  if (s.k === 'lift') for (const q in m.ps) if (m.ps[q].side === T.i) m.ps[q].boost -= B.lift * s.s;
  T.sh = null;
  const runs = now.runs - was.runs, av = (a, n) => (a / n).toFixed(1), pts = now.pts - was.pts, err = now.err - was.err, lb = now.lb - was.lb;
  let t;
  if (s.k === 'feed') t = `${sur(m.P[s.id])} had it ${plural(s.n, 'time')}. As a side: ${av(now.m - was.m, Math.max(1, runs))} m a carry`;
  else if (!runs) t = `${O.name} hardly had the ball`;
  else t = `${O.name} made ${av(now.m - was.m, runs)} m a carry${was.runs >= 10 ? ` (${av(was.m, was.runs)} before)` : ''}`;
  t += `, ${plural(err, 'error')}, ${plural(lb, 'break')}, ${plural(pts, 'point')}.`;
  s.log.t = t;
  return `${s.k === 'feed' ? 'Time is up on that call' : `"${SHOUTS[s.k].n}" has worn off`}. ${t}`;
}

// ---------- the other coach ----------
// Rivals get the same shouts with the same rules. They judge the moment fairly well, not perfectly.
export function rival(m, T, r) {
  const d = lead(m, T), late = m.clock > 3600;
  if (T.sh || T.bx.sh < 1 || !r.chance(B.rival + (T.bx.sh > 1 && m.half === 1 && m.clock > 1500 || late ? 0.1 : 0))) return null;
  const L = ['settle', 'fast', 'arm', 'speed', 'hold', 'lift'].map(k => [k, Math.max(0.02, fit(m, T, k) - 0.55) ** 1.5 * (T.shl.some(q => q.k === k) ? 0.3 : 1) * (k === 'hold' ? (late && d > 0 ? 1.4 : 0.4) : 1)]);
  return r.weighted(L);
}

// ---------- decisions ----------
// Words for the choice in front of you. Chances come from the engine and are the ones it will use.
const pct = p => `${Math.round(p * 100)}%`;
const togo = m => { const e = m.gp ? 0 : Math.max(0, (m.half === 1 ? 2400 : 4800) - m.clock); return Math.max(1, Math.ceil(e / 60)); };
const KNOCKS = ['A twisted ankle. The trainer is making a face.', 'A tight hamstring. They say it is nothing. They always say that.', 'A corked thigh. They are running like a shopping trolley.', 'A sore shoulder. They are tackling with the other one.'];
export function askCard(m) {
  const q = m.ask, T = m.t[q.side], d = lead(m, T), at = d > 0 ? `up by ${d}` : d < 0 ? `down by ${-d}` : 'level';
  const when = m.gp ? 'Golden point' : `${plural(togo(m), 'minute')} ${m.half === 1 ? 'to half-time' : 'left'}, ${at}`;
  if (q.k === 'pen') return { h: 'Penalty in range', t: `${q.dist} m out. ${when}.`, o: [['two', m.gp ? 'Kick to win it' : 'Take the two', `${sur(m.P[q.id])}, ${pct(q.p)}`], ['set', 'Kick for touch', 'Six fresh tackles close to the line'], ['tap', 'Quick tap', 'Catch them walking back. Riskier with the ball']] };
  if (q.k === 'chal') return { h: 'Use your challenge?', t: `${q.what} ${['Your captain is not sure.', 'Your captain thinks it is worth a look.', 'Your captain is certain.'][q.sure]} ${when}.`, o: [['yes', 'Challenge it', `Right about ${pct(q.p)} of the time. Lose it and it is gone`], ['no', 'Leave it', 'Keep your challenge for later']] };
  if (q.k === 'knock') return { h: `${sur(m.P[q.id])} has a knock`, t: `${KNOCKS[q.what]} ${when}.`, o: [['on', 'Leave them on', `Plays a bit below their best. ${pct(q.p)} chance it gets worse, and they miss games`], ['off', 'Take them off', `Done for the day, but fit for next week. Uses an interchange (${T.bn.ic - T.used} left)`]] };
  if (q.k === 'drop') return { h: 'Goal-line drop-out', t: `You are under your own posts. ${when}.`, o: [['long', 'Go long', 'They start again from about halfway'], ['short', 'Go short', `${pct(B.drop.p)} to win it back. Miss and they are on your line`]] };
  if (q.k === 'ko') return { h: 'Restart', t: `You need the ball. ${when}.`, o: [['long', 'Kick deep', 'Make them bring it out'], ['short', 'Short kick-off', `${pct(B.ko.p)} to win it back. Miss and they have it at halfway`]] };
  if (q.k === 'fg') return { h: 'Field goal on', t: `${sur(m.P[q.id])} is in the pocket, ${q.dist} m out, tackle ${m.tackle + 1}. ${when}.`, o: [['fg', 'Take the shot', q.two ? `${pct(q.p)}, and worth two from here` : pct(q.p)], ['on', 'Play on', 'Look for the try this set']] };
  return { h: 'Fifth and last', t: `${q.dist} m out. ${when}.`, o: ['bomb', 'grubber', 'cross', 'run'].map(k => [k, LAST[k].n, LAST[k].d]) };
}
