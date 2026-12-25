// Scenarios: one-off matches you take over part-way through, with no career behind them. No DOM here.
// The start is a real match played by the engine: seeds are tried until one reaches the moment the scenario describes, so the stats,
// the tired legs and the commentary are all genuine. Every attempt then unfolds differently.
// What you have finished is kept on this device (localStorage rlm.scenarios).
import { CONFIG } from './config.js?v=20261225001303';
import { rng } from './rng.js?v=20261225001303';
import { createMatch, step } from './engine.js?v=20261225001303';
import { sideOf } from './season.js?v=20261225001303';

const KEY = 'rlm.scenarios', C = CONFIG.scenario, mins = m => m.clock / 60;
const won = r => r.us > r.them;
// us, them: clubs. at: the minute you take over. lead: your margin then, [from, to]. t: name. x: the story. goal: in words. ok: did you do it.
// sky: 'heat', or which half your side has the wind in. down: how many of your players have been sent off. bare: nobody left on your bench.
export const LIST = [
  { id: 'try', t: 'One try in it', us: 'CAN', them: 'SYD', at: 65, lead: [-6, -4], x: 'Fifteen minutes left, and one score changes everything.' },
  { id: 'hold', t: 'Hang on', us: 'NQL', them: 'BRI', away: true, at: 62, lead: [1, 2], x: 'You lead, just, with their whole ground on its feet.' },
  { id: 'half', t: 'The half-time spray', us: 'PAR', them: 'CBY', at: 40, lead: [-14, -10], x: 'Two tries and more behind. Forty minutes and one team talk to fix it.' },
  { id: 'nil', t: 'Shut the gate', us: 'PEN', them: 'MEL', at: 40, lead: [0, 8], x: 'Your captain wants a clean sheet for the second half.', goal: 'Win, and concede no more than one try after half-time', ok: r => won(r) && r.after <= 6 },
  { id: 'women', t: 'Pull away', us: 'BRIW', them: 'SYDW', at: 40, lead: [-4, 2], x: 'Nothing between them at the break. For and against could decide the finals.', goal: 'Win by ten or more', ok: r => r.us - r.them >= 10 },
  { id: 'wet', t: 'Mud and guts', us: 'CRO', them: 'MAN', at: 55, lead: [-4, 0], wet: true, x: 'It has not stopped raining, and nobody can hold the ball.' },
  { id: 'trafford', t: 'Under the lights', us: 'WIG', them: 'HKR', at: 70, lead: [-2, 0], final: true, neutral: true, x: 'A grand final at Old Trafford, and ten minutes to win it.' },
  { id: 'giant', t: 'Giant killers', us: 'WID', them: 'STH', at: 60, lead: [0, 6], final: true, x: 'A Championship side at home to Super League. Nobody thought you would still be in it with twenty minutes to go.' },
  { id: 'gasp', t: 'Last roll of the dice', us: 'NEW', them: 'STI', at: 74, lead: [-6, -5], x: 'Six minutes. One try, and maybe the kick after it.' },
  { id: 'wind', t: 'It turns at half-time', us: 'HFC', them: 'CAS', at: 40, lead: [-8, -4], sky: 'second', x: 'You have spent forty minutes kicking into a gale. Now it is behind you.' },
  { id: 'heat', t: 'Thirty-six degrees', us: 'NQL', them: 'STI', at: 50, lead: [-2, 4], sky: 'heat', x: 'A February afternoon in Townsville. Their forwards are cooked, and so are yours.' },
  { id: 'twelve', t: 'Twelve', us: 'WAR', them: 'LEI', at: 55, lead: [4, 10], down: 1, x: 'Your prop has been sent off, and there are twenty-five minutes to go.' },
  { id: 'bare', t: 'Thirteen and no more', us: 'GLD', them: 'SOU', at: 50, lead: [0, 6], bare: true, x: 'Four injuries. There is nobody left on the bench but the trainer, and the trainer is fifty-eight.' },
  { id: 'level', t: 'All square', us: 'NEWW', them: 'BRIW', at: 74, lead: [0, 0], final: true, neutral: true, x: 'An NRLW grand final, six minutes left, and nothing between them.' },
  { id: 'miracle', t: 'They have started to leave', us: 'MEL', them: 'CAN', at: 40, lead: [-22, -18], x: 'The car park is filling up already. Give them a reason to turn round.' },
];
export const goalOf = s => s.goal || 'Win';
export const met = (s, r) => (s.ok ? s.ok(r) : won(r));

// A new one every day, the same for everyone.
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function daily(w, day = today()) {
  const r = rng(`daily|${day}`), code = r.pick(['NRL', 'NRL', 'NRLW', 'SL']), comp = w.comps.find(c => c.id === code), L = comp.clubs.slice();
  const us = L.splice(Math.floor(r.next() * L.length), 1)[0], them = L[Math.floor(r.next() * L.length)], [at, lead, x] = r.pick([[40, [-12, -6], 'A half to turn it around.'], [55, [-8, -4], 'Twenty-five minutes to find a way back.'], [65, [-6, -2], 'Fifteen minutes, and one score behind.'], [60, [0, 4], 'Barely in front, with a long way to go.'], [70, [-2, 2], 'Ten minutes, and nothing in it.']]);
  return { id: `d${day}`, day, t: 'Today\'s match', us, them, away: r.chance(0.5), at, lead, x };
}
export const find = (w, id) => LIST.find(s => s.id === id) || daily(w, id.slice(1));

// ---------- setting it up ----------
export function begin(w, s, attempt, asks) {
  const home = s.away ? s.them : s.us, away = s.away ? s.us : s.them, side = s.away ? 1 : 0, sides = [sideOf(w, home), sideOf(w, away)], label = s.final && s.neutral ? 'Grand final' : s.t;
  let near = null;
  for (let i = 0; i < C.tries; i++) {
    const m = createMatch(w, { home: sides[0], away: sides[1], seed: `scn|${s.id}|${i}`, kind: s.final ? 'final' : 'round', label, neutral: !!s.neutral, coach: { side, asks: false } });
    if (s.wet) m.wet = true; if (s.sky) m.sky = s.sky === 'heat' ? { k: 'heat' } : { k: 'wind', toss: 1 - side, first: s.sky === 'first' ? side : 1 - side };
    if (s.at === 40) while (!m.done && m.phase !== 'ht') step(m); else while (!m.done && mins(m) < s.at) step(m);
    const d = m.t[side].score - m.t[1 - side].score, off = Math.max(0, s.lead[0] - d, d - s.lead[1]);
    if (!near || off < near.off) near = { m, off }; if (!off) break;
  }
  const m = near.m, T = m.t[side], hurt = T.bench.splice(0, s.bare ? 99 : 0); if (hurt.length) T.out.push(...hurt);
  for (let k = 0; k < (s.down || 0); k++) { const at = [7, 9, 10].find(i => T.on[i]); m.ps[T.on[at]].sentOff = 1; T.out.push(T.on[at]); T.on[at] = null; }
  m.r = rng(`scn|${s.id}|go|${attempt}`); m.br = rng(`scn|${s.id}|box|${attempt}`); m.kn = null; m.asks = !!asks; m.big = asks === 'big';
  return { m, home, away, side, sides, label, from: m.t[1 - side].score };
}
export const result = (m, side, from) => ({ us: m.t[side].score, them: m.t[1 - side].score, after: m.t[1 - side].score - from });

// ---------- what you have done ----------
let M = null;
export function book() { if (!M) { try { M = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { M = {}; } } return M; }
export function record(id, ok) {
  const B = book(), b = B[id] || (B[id] = { n: 0 }); if (!b.ok) { b.n++; if (ok) b.ok = b.n; }
  const old = Object.keys(B).filter(k => /^d\d/.test(k)).sort().slice(0, -C.days); old.forEach(k => delete B[k]);
  try { localStorage.setItem(KEY, JSON.stringify(B)); } catch {}
  return b;
}
export const done = () => LIST.filter(s => book()[s.id]?.ok).length;
export const days = () => Object.keys(book()).filter(k => /^d\d/.test(k) && book()[k].ok).length;
