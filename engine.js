// Match engine: a tackle-by-tackle simulation. No DOM here.
// The same seed, line-ups and in-match changes always replay the same match.
import * as RB from './rulebook.js?v=20261225001303';
import { call, carry } from './data/calls.js?v=20261225001303';
import * as WX from './weather.js?v=20261225001303';
import { themeOf, wetChance } from './universe.js?v=20261225001303';
import { CONFIG } from './config.js?v=20261225001303';
import { rng } from './rng.js?v=20261225001303';
import { compileAll, flip } from './design.js?v=20261225001303';
import { PLAYS, USED, edgeOf, LEAD, CHASE, KSTYLE, KICK_SKILL } from './playbook.js?v=20261225001303';
import { strange } from './club.js?v=20261225001303';
import { sx, start, end, rival, LAST } from './bench.js?v=20261225001303';
import { rateAt, knowHow } from './gen.js?v=20261225001303';

const M = CONFIG.match, BX = CONFIG.bench, W = CONFIG.weather;
export const SLOT_POS = ['FB', 'WG', 'CE', 'CE', 'WG', 'FE', 'HB', 'PR', 'HK', 'PR', 'SR', 'SR', 'LK'];
const FWD_SLOTS = [7, 9, 10, 11, 12, 8];
const HELP = { left: [6, 11, 2, 12, 9, 8], right: [5, 10, 3, 12, 7, 8] }; // second into a tackle on the edge: the half on that side first, then the back-rower and centre next to them
const EDGE = { left: [3, 4, 10, 0], right: [2, 1, 11, 0] }; // jersey 4/5/11 attack left, 3/2/12 right
const MIRROR = { 3: 2, 4: 1, 10: 11, 2: 3, 1: 4, 11: 10, 0: 0 };
export const TACTICS = {
  attack: ['structured', 'balanced', 'expansive'],
  edge: ['left', 'both', 'right'],
  tempo: ['patient', 'balanced', 'fast'],
  kicking: ['territory', 'balanced', 'attacking'],
  defence: ['drift', 'balanced', 'rush'],
  ruck: ['clean', 'balanced', 'wrestle'],
  bench: ['early', 'standard', 'late'],
};
export const defaultTactics = () => ({ attack: 'balanced', edge: 'both', tempo: 'balanced', kicking: 'balanced', defence: 'balanced', ruck: 'balanced', bench: 'standard', captain: null, goalKicker: null, kicker: null, instr: {}, plays: [], mark: 'none', lead: 'same', chase: 'same', kstyle: 'mixed' });

const sur = p => p.name.slice(p.name.indexOf(' ') + 1); // everything after the first name
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const mmss = s => `${Math.min(80, Math.floor(s / 60) + 1)}'`;

// effect lookup: e(T,'attack','err',1)
function e(T, g, k, d) {
  let v = M.tac[g]?.[T.tac[g]]?.[k]; if (v === undefined) v = d;
  const f = T.foc; // training focus: small, specific edges
  if (f) {
    if (f === 'attack' && g === 'attack') { if (k === 'err') v *= 0.95; else if (k === 'lb') v *= 1.05; }
    else if (f === 'defence' && g === 'defence') { if (k === 'lbE') v *= 0.9; else if (k === 'force') v *= 1.05; }
    else if (f === 'kicking' && g === 'kicking') { if (k === 'f20') v *= 1.15; else if (k === 'dist') v += 2; }
  }
  return v;
}

const knockTime = r => (r.chance(BX.knock.on) ? { at: r.int(...BX.knock.when), what: r.int(0, 3), x: r.next(), more: r.int(...BX.knock.more) } : null);
// ---------- set-up ----------
// side = { clubId, sheet:[19 ids], tac }
export function createMatch(w, { home, away, seed, kind = 'round', quiet = false, label = '', neutral = false, ctx = [], coach = null }) {
  const r = rng(seed);
  const m = {
    seed, kind, quiet, label, clock: 0, half: 1, poss: 1, tackle: 0, x: 25, plays: 0, phase: 'kickoff', kickTo: 0,
    done: false, gp: false, wet: r.chance(wetChance(w)), r, rl: RB.effects(w), // rules the clubs have voted in (rulebook.js)
    th: themeOf(w)[2], c: rng(seed + '|words'), nextAir: 540, low: [0, 0], log: [], inputs: [], P: {}, ps: {}, nextSub: 60, lastBall: null, hist: [], cur: null, num: {},
    // The coach's box, only in a match you watch. coach = your side, asks = stop for decisions, br = its own dice, flow = who is on top.
    coach: coach ? coach.side : -1, asks: !!coach?.asks, big: coach?.asks === 'big', auto: false, ask: null, ans: null, nAsk: 0, lastAsk: -999, br: coach ? rng(seed + '|bench') : null, nextRival: 300, flow: [],
    kn: coach && w.uni?.wx ? knockTime(rng(seed + '|knock')) : null, // when one of your best players picks up a knock, if they do
    t: [home, away].map((s, i) => {
      const T = {
        i, clubId: s.clubId, mod: s.mod || 0, foc: s.foc || '', cm: s.cm || 1, pb: s.pb || null, book: { ...PLAYS, ...compileAll(s.mine) }, tape: s.tape || {}, used2: {}, ed: { left: [0, 0, 0, 0], middle: [0, 0, 0, 0], right: [0, 0, 0, 0] }, mk: null, plan: '', sh: null, shl: [], nx: null, tap: 0, ea: [], sa: [], bx: { sh: BX.shouts, pl: BX.plays }, tac: { ...defaultTactics(), ...(s.tac || {}), instr: { ...(s.tac?.instr || {}) } },
        on: s.sheet.slice(0, 13), bench: s.sheet.slice(13, 13 + (s.bn?.named ?? 4)).filter(Boolean), bn: ((b, d) => ({ ...b, ic: b.ic + d }))({ ...M.bench.std, ...(s.bn || {}) }, RB.effects(w).ic || 0), came: [], out: [], bin: [], used: 0, score: 0, challenge: 1,
        st: { tries: 0, conv: 0, convAtt: 0, pg: 0, fg: 0, sets: 0, comp: 0, runs: 0, metres: 0, lb: 0, tackles: 0, missed: 0, errors: 0, pens: 0, six: 0, offloads: 0, kickM: 0, possSecs: 0, bins: 0, f20: 0, dropouts: 0 },
      };
      return T;
    }),
  };
  for (const T of m.t) {
    const club = w.clubs[T.clubId];
    T.day = 1 + r.normal(0, M.dayForm * (m.kind === 'rep' ? M.repSwing : 1)); // rep games swing more on the night
    for (const id of [...T.on, ...T.bench]) {
      if (!id || !w.players[id]) continue;
      const p = w.players[id]; m.P[id] = p;
      const boost = 1 + (p.morale - 12) * 0.005 + ((p.form ?? 10) - 10) * 0.006 + (T.i === 0 && !neutral ? M.homeBoost : 0) + (T.day - 1) + T.mod;
      m.ps[id] = { side: T.i, cond: p.fitness ?? 95, secs: 0, boost, job: 0, runs: 0, metres: 0, tk: 0, mt: 0, lb: 0, tries: 0, ta: 0, goals: 0, fg: 0, err: 0, off: 0, pen: 0, km: 0, started: T.on.includes(id) };
    }
    T.on = T.on.map(id => (id && m.P[id] ? id : null));
    T.on.forEach((id, i) => seat(m, id, i));
    T.name = club.short;
    const on17 = [...T.on, ...T.bench].filter(Boolean);
    const best = (ids, f) => ids.slice().sort((a, b) => f(m.P[b]) - f(m.P[a]))[0];
    if (!on17.includes(T.tac.captain)) T.tac.captain = best(T.on.filter(Boolean), p => p.attr.lead * 2 + p.attr.comp);
    if (!on17.includes(T.tac.goalKicker)) T.tac.goalKicker = best(T.on.filter(Boolean), p => p.attr.kickGoal);
    if (!on17.includes(T.tac.kicker)) T.tac.kicker = best([T.on[6], T.on[5], T.on[0]].filter(Boolean), p => p.attr.kickGen) || on17[0];
  }
  for (const T of m.t) [...T.on, ...T.bench].forEach((id, i) => { if (id) m.num[id] = i + 1; });
  for (const T of m.t) { T.mk = marked(m, m.t[1 - T.i], T.tac.mark); T.mkOn = T.mk ? markWorth(m, m.t[1 - T.i], T.mk, T.tac.mark) : 0; T.own = pick4(T.tac); }
  m.sky = m.wet ? null : WX.sky(w, seed, [home.clubId, away.clubId], m.t.map(T => T.tac)); // wind or heat (weather.js)
  // away kicks off the first half
  m.kickTo = 0;
  say(m, 2, -1, `${m.t[1].name} kick off${m.wet ? ' on a wet night' : m.sky?.k === 'heat' ? ' in the heat' : ''}. We're under way.`);
  if (m.sky?.k === 'wind') say(m, 2, -1, `${m.t[m.sky.toss].name} win the toss. ${m.t[m.sky.first].name} have the wind behind them until half-time.`);
  if (!quiet) for (const l of ctx) say(m, 2, -1, l);
  return m;
}

// ---------- helpers ----------
// What happened on the field this play, for the 2D and 3D highlights. Only watched matches keep it, it is
// never saved (a replay rebuilds it), and it draws no random numbers, so it can't change a result.
const rec = (m, o) => { if (m.cur) m.cur.ev.push(o); };
// An ordinary play in the commentator's words. The dice are only for words, and a sim that nobody watches skips them.
const call_ = (m, key, A, D, id, v) => (m.quiet ? '' : call(m.c, key, { n: sur(m.P[id]), t: A.name, o: D.name, ...v }));
function say(m, k, side, txt, extra) {
  if (m.quiet && k < 2) return;
  m.log.push({ c: m.clock, h: m.half, k, s: side, txt, sc: [m.t[0].score, m.t[1].score], ...extra });
}
// Taking up a position: know-how there counts at its full rating, and a strange job costs a little sharpness.
const seat = (m, id, slot) => { if (id) { const p = m.P[id], pos = SLOT_POS[slot]; m.ps[id].job = knowHow(p, pos) * CONFIG.retrain.held - strange(p, pos) * CONFIG.retrain.oop; } };
const pv = (m, id, key) => { const p = m.P[id], s = m.ps[id]; return p.attr[key] * (0.76 + 0.24 * s.cond / 100) * (s.boost + s.job); };
const onField = T => T.on.filter(Boolean);
const men = T => { let n = 0; for (const id of T.on) if (id) n++; return n; };
// The match-up between the two set-ups, from the point of view of the side with the ball: metres, line breaks, errors.
export function clashOf(at, dt, cmA = 1, cmD = 1) {
  const o = { m: 0, lb: 1, err: 1 };
  let n = 0;
  for (const g in M.clash) {
    const [dg, table, fx] = M.clash[g], v = table[at[g]]?.[dt[dg]] || 0; if (!v) continue;
    const x = v * (v > 0 ? cmA : cmD) * (n++ ? 0.5 : 1); // a good analyst gets more out of the match-ups you win
    o.m += x * fx.m; o.lb *= 1 + x * fx.lb; o.err *= 1 - x * fx.err;
  }
  return o;
}
// These three run for every tackle of every match, so they avoid building lists.
function lineQ(m, T) {
  let s = 0, n = 0;
  for (const id of T.on) if (id) { const a = m.P[id].attr, x = m.ps[id], k = 0.76 + 0.24 * x.cond / 100, b = x.boost + x.job; s += a.tack * k * b * 0.5 + a.ant * k * b * 0.25 + a.work * k * b * 0.25; n++; }
  return s / Math.max(1, n);
}
function pickSlot(m, T, slots, wts) {
  let tot = 0, last = -1; for (let i = 0; i < slots.length; i++) if (T.on[slots[i]]) { tot += wts ? wts[i] : 1; last = slots[i]; }
  if (last < 0) return m.r.weighted(T.on.map((id, s) => [s, 1]).filter(([s]) => T.on[s]));
  let x = m.r.next() * tot;
  for (let i = 0; i < slots.length; i++) if (T.on[slots[i]] && (x -= wts ? wts[i] : 1) < 0) return slots[i];
  return last;
}
function tick(m, secs) {
  const dt = Array.isArray(secs) ? m.r.int(secs[0], secs[1]) : secs;
  m.clock += dt;
  const A = m.t[m.poss]; A.st.possSecs += dt;
  for (const T of m.t) {
    const fat = sx(T, 'fat') * sx(m.t[1 - T.i], 'fatO') * e(T, 'tempo', 'fat', 1) * (m.poss !== T.i ? e(T, 'defence', 'fat', 1) : 1), hot = m.sky?.k === 'heat';
    for (let s = 0; s < T.on.length; s++) {
      const id = T.on[s]; if (!id) continue;
      const st = m.ps[id], at = m.P[id].attr;
      st.secs += dt;
      const rate = (s >= 7 ? M.drain.fwd : M.drain.back) * (1.3 - at.stam / 20 * 0.6) * (1.12 - at.natFit / 20 * 0.24) * fat * (hot ? (s >= 7 ? W.hotFwd : W.hotBack) : 1);
      st.cond = Math.max(15, st.cond - rate * dt / 60);
    }
    for (const id of T.bench) { const st = m.ps[id]; st.cond = Math.min(100, st.cond + M.recover * dt / 60); }
    // sin-binned players return
    if (T.bin.length) T.bin = T.bin.filter(b => { if (m.clock >= b.back) { T.on[b.slot] = b.id; say(m, 1, T.i, `${sur(m.P[b.id])} is back on after ten minutes in the bin.`); return false; } return true; });
  }
}
function involve(m, id, extra = M.drain.involve) { const st = m.ps[id]; if (st) st.cond = Math.max(15, st.cond - extra); }

// ---------- plans: marking, and the last 20 minutes ----------
const pick4 = t => ({ attack: t.attack, tempo: t.tempo, kicking: t.kicking, defence: t.defence });
// Who a side is marking. Worked out from the sheet, so it needs no upkeep from week to week.
const RUNS = a => (a.run + a.str * 0.6 + a.pace * 0.4) / 2;
// How far the marked player stands above the others, in rating points, and what marking takes off their runs.
export function markGap(m, O, id, how) {
  const f = q => (how === 'runner' ? RUNS(m.P[q].attr) : how === 'kicker' ? (m.P[q].attr.kickGen + m.P[q].attr.vis + m.P[q].attr.pass) / 3 : rateAt(m.P[q], SLOT_POS[O.on.indexOf(q)]));
  const rest = O.on.filter(q => q && q !== id && m.P[q]); if (how === 'kicker') return (f(id) - 12) * 0.6;
  return (how === 'runner' ? 0.8 : 1) * (f(id) - rest.reduce((s, q) => s + f(q), 0) / Math.max(1, rest.length));
}
const markWorth = (m, O, id, how) => clamp(M.mark.on + M.mark.gap * markGap(m, O, id, how), 0, 7);
export function marked(m, O, how) {
  if (!how || how === 'none') return null;
  const ids = O.on.filter(Boolean), top = f => ids.slice().sort((a, b) => f(a) - f(b))[ids.length - 1] || null;
  if (how === 'kicker') return ids.includes(O.tac.kicker) ? O.tac.kicker : null;
  if (how === 'runner') return top(id => { const a = m.P[id].attr; return a.run + a.str * 0.6 + a.pace * 0.4; });
  return top(id => rateAt(m.P[id], SLOT_POS[O.on.indexOf(id)]));
}
function lateGame(m, T) {
  const d = T.score - m.t[1 - T.i].score, [k, t] = d > 0 && d <= 18 ? ['lead', LEAD[T.tac.lead]] : d < 0 ? ['chase', CHASE[T.tac.chase]] : ['', null];
  const want = t?.[2] ? k : '';
  if (want === T.plan) return;
  T.plan = want; Object.assign(T.tac, T.own, want ? t[2] : null);
  if (want) say(m, 1, T.i, want === 'lead' ? (T.tac.lead === 'shut' ? `${T.name} are shutting up shop.` : `${T.name} are going for the kill.`) : T.tac.chase === 'press' ? `${T.name} are rushing up. They need the ball back.` : `${T.name} are throwing it around now.`);
}

// ---------- inputs (live changes) ----------
export function input(m, inp) { inp.i = m.plays; m.inputs.push(inp); m._ap = m.inputs.length; applyInput(m, inp); }
function applyInput(m, inp) {
  const T = m.t[inp.side];
  if (inp.type === 'tac') { Object.assign(T.tac, inp.tac); if (inp.tac.mark) T.mk = marked(m, m.t[1 - T.i], inp.tac.mark); if (T.own) for (const k of Object.keys(T.own)) if (inp.tac[k]) T.own[k] = inp.tac[k]; if (!m.quiet && !inp.hush) say(m, 1, T.i, `${T.name} change their approach.`); }
  if (inp.type === 'shout' && !T.sh && T.bx.sh > 0) say(m, 1, T.i, start(m, T, inp.k, inp), { shout: inp.k });
  if (inp.type === 'call' && !T.nx && T.bx.pl > 0) { T.nx = { k: inp.k, c: m.clock }; T.bx.pl--; }
  if (inp.type === 'uncall' && T.nx) { T.nx = null; T.bx.pl++; }
  if (inp.type === 'ans') m.ans = inp.v;
  if (inp.type === 'asks') { m.asks = !!inp.on; m.big = inp.on === 'big'; }
  if (inp.type === 'auto') { m.auto = true; m.asks = false; } // skipped to full-time: both benches go quiet
  if (inp.type === 'sub') sub(m, T, inp.off, inp.on, false);
  if (inp.type === 'word' && m.phase === 'ht' && !T.word && m.ps[inp.id]) { T.word = inp.id; m.ps[inp.id].boost += inp.d; say(m, 1, T.i, inp.line); } // a word with one player
  if (inp.type === 'talk' && m.phase === 'ht' && !T.talk) { // half-time team talk: a small lift (or drag) on everyone for the second half
    T.talk = inp.kind;
    for (const id of [...T.on, ...T.bench]) if (id && m.ps[id]) m.ps[id].boost += inp.d;
    say(m, 1, T.i, inp.line || `${T.name}'s coach addresses the players at half-time.`);
  }
}
// Six are named but only four may come on. Starters, and anyone who has already been on, can always return.
export const mayCome = (m, T, id) => m.ps[id].started || T.came.includes(id) || T.came.length < T.bn.use;
export const icLeft = T => T.bn.ic - T.used;
const onNow = (m, T, id) => { if (!m.ps[id].started && !T.came.includes(id)) T.came.push(id); };
function sub(m, T, offId, onId, auto, free) {
  const s = T.on.indexOf(offId), b = T.bench.indexOf(onId);
  if (s < 0 || b < 0 || !mayCome(m, T, onId)) return false;
  if (!free && T.used >= T.bn.ic) return false;
  onNow(m, T, onId); T.on[s] = onId; seat(m, onId, s); T.bench.splice(b, 1); T.bench.push(offId);
  if (!free) T.used++;
  say(m, auto ? 0 : 1, T.i, `Interchange: ${sur(m.P[onId])} on for ${sur(m.P[offId])}.`);
  return true;
}
function autoSubs(m, T) {
  const thr = M.tac.bench[T.tac.bench] ?? 73;
  const reserve = m.clock < 4200 ? 1 : 0;
  // keep one fresh player in hand for an injury until early in the second half, unless you rotate early
  const hold = T.bn.named > T.bn.use && m.clock < M.holdOne && T.tac.bench !== 'early' ? 1 : 0;
  let pos; const worth = b => rateAt(m.P[b], pos) + (T.bn.named > T.bn.use && !m.ps[b].started && !T.came.includes(b) ? 2 : 0); // unused legs first
  for (const s of FWD_SLOTS) {
    if (T.used >= T.bn.ic - reserve) return;
    const id = T.on[s]; if (!id) continue;
    if (m.ps[id].cond >= (s === 8 ? thr - 6 : thr)) continue;
    pos = SLOT_POS[s];
    const cand = T.bench.filter(b => m.ps[b].cond >= 86 && mayCome(m, T, b) && (!hold || m.ps[b].started || T.came.includes(b) || T.came.length < T.bn.use - 1)).sort((a, b) => worth(b) - worth(a))[0];
    if (cand && rateAt(m.P[cand], pos) > rateAt(m.P[id], pos) - 4) sub(m, T, id, cand, true);
  }
}
function replaceInjured(m, T, s, hia) {
  const id = T.on[s]; T.on[s] = null; T.out.push(id);
  const pos = SLOT_POS[s];
  const can = T.bench.filter(b => mayCome(m, T, b)), cand = (can.length || !hia ? can : T.bench.slice()).sort((a, b) => rateAt(m.P[b], pos) - rateAt(m.P[a], pos))[0];
  if (cand && (hia || T.used < T.bn.ic)) {
    onNow(m, T, cand); T.on[s] = cand; seat(m, cand, s); T.bench.splice(T.bench.indexOf(cand), 1); if (!hia) T.used++;
    say(m, 1, T.i, `${sur(m.P[cand])} comes on${hia ? ' as an HIA replacement' : ''}.`);
  } else say(m, 2, T.i, `${T.name} have no one left to bring on and play a man short.`);
}

// ---------- the step ----------
export function step(m) {
  if (m.done) return;
  if (m.quiet) return play(m);
  m.cur = { i: m.plays, c: m.clock, h: m.half, poss: m.poss, x: m.x, tk: m.tackle, sc: [m.t[0].score, m.t[1].score], on: null, n0: m.log.length, n1: 0, ev: [] };
  play(m);
  const k = m.cur; m.cur = null; k.n1 = m.log.length;
  if (k.ev.length) m.hist.push(k);
}
const pending = m => { m._ap = m._ap || 0; while (!m.done && m._ap < m.inputs.length && m.inputs[m._ap].i <= m.plays) applyInput(m, m.inputs[m._ap++]); };
function play(m) {
  pending(m);
  m.plays++; m.called = null;
  if (m.coach >= 0) { if (m.ask) { answer(m); if (!m.ask) checkClock(m); return; } box(m); }
  if (m.phase === 'ht') { secondHalf(m); return; }
  if (m.phase === 'kickoff') { kickoff(m); return; }
  if (m.clock >= m.nextSub) { m.nextSub = m.clock + 60; for (const T of m.t) autoSubs(m, T); }
  if (m.clock >= M.full - 1200 && !m.gp) for (const T of m.t) lateGame(m, T);
  if (!m.quiet && m.clock >= m.nextAir) atmosphere(m);
  if (m.cur) m.cur.on = m.t.map(T => T.on.slice()); // after any interchange, before anyone is hurt or binned
  if (m.kn && knock(m)) return;
  const A = m.t[m.poss], mine = m.poss === m.coach && m.asks;
  if (mine && prePlay(m, A)) return;
  if (A.nx?.k === 'fg' && m.x >= BX_FG && m.tackle >= 3) { took(m, A); fieldGoal(m); }
  else if (!mine && fgTime(m)) fieldGoal(m);
  else if (m.tackle >= 5 && A.nx?.k === 'run' && m.x >= 50) { took(m, A); runLast(m, A); }
  else if (m.tackle >= 5) kickPlay(m); else runPlay(m);
  if (!m.quiet) flow(m, A);
  if (!m.ask) checkClock(m);
}

// ---------- the coach's box ----------
const BX_FG = 55;
// A called play happens now: the highlights and the commentary say so.
function took(m, A) { m.called = A.nx.k; if (m.cur) m.cur.called = A.nx.k; A.shl.push({ call: A.nx.k, c: m.clock }); A.nx = null; }
// Who is on top: field position and breaks, in two-minute blocks. Above 0 is the home side.
function flow(m, A) {
  const i = Math.min(m.gp ? 44 : 39, Math.floor(m.clock / 120)), x = Math.max(0, m.poss === A.i ? m.x - 25 : 0) / 75;
  m.flow[i] = (m.flow[i] || 0) + (A.i === 0 ? 1 : -1) * (x ** 1.4 + (m.cur?.ev.some(v => v.broke || v.t === 'try') ? 1.2 : 0));
}
const wearOff = (m, T) => { const l = end(m, T); say(m, T.i === m.coach ? 2 : 1, T.i, l); };
function box(m) {
  for (const T of m.t) if (T.sh && m.clock >= T.sh.until) wearOff(m, T);
  if (m.phase === 'ht') return;
  if (m.gp && !m.gpx) { m.gpx = true; for (const T of m.t) { T.bx.sh++; T.bx.pl++; } }
  const O = m.t[1 - m.coach];
  if (!m.auto && m.clock >= m.nextRival) { m.nextRival = m.clock + BX.rivalGap; const k = rival(m, O, m.br); if (k) say(m, 2, O.i, start(m, O, k), { shout: k }); }
}
// Stop for a decision. big ones ignore the limits.
function stop(m, q, big) {
  if (!m.asks || (!big && (m.nAsk >= BX.ask.max || m.clock - m.lastAsk < BX.ask.gap))) return false;
  m.ask = { side: m.coach, ...q }; m.ans = null; m.nAsk++; m.lastAsk = m.clock; return true;
}
const kickerOf = (m, T, job, key) => (T.tac[job] && T.on.includes(T.tac[job]) ? T.tac[job] : bestKicker(m, T, key));
// Decisions before a tackle: a field goal that matters, and the last tackle of a tight finish.
function prePlay(m, A) {
  if (A.nx) return false;
  const D = m.t[1 - A.i], d = A.score - D.score, left = M.full + (m.gp ? M.goldenPoint : 0) - m.clock, set = `${m.half}|${A.st.sets}`, dist = Math.round(100 - m.x);
  if (m.half === 2 && m.tackle >= 3 && m.fgNo !== set && (m.x >= M.fgReach && (m.gp || (left <= 480 && [-1, 0, 1, 2, 6].includes(d))) || fgWorth(m) === 2 && m.x >= M.fgLong && left <= 480 && [-2, -1, 0, 5, 6].includes(d))) {
    const k = kickerOf(m, A, 'kicker', 'kickGen'); m.fgNo = set;
    if (stop(m, { k: 'fg', id: k, p: fgP(m, k), dist, two: fgWorth(m) === 2 }, true)) return true;
  }
  if (m.tackle >= 5 && m.x >= 70 && m.lastNo !== set && ((m.half === 2 && left <= 720 && d <= 6 && d >= -18) || (m.half === 1 && M.half - m.clock <= 150))) {
    m.lastNo = set; if (stop(m, { k: 'last', dist }, m.half === 2 && left <= 360)) return true;
  }
  return false;
}
// One of your three best on the field has a knock. Leave them on and they play a little below their best, and it may give way later.
function knock(m) {
  const K = m.kn, B = BX.knock, T = m.t[m.coach];
  if (K.id) { // you left them on
    if (m.clock < K.go) return false;
    const s = T.on.indexOf(K.id); m.kn = null; if (s < 0) return false;
    m.ps[K.id].inj = 'inj'; say(m, 2, T.i, `${sur(m.P[K.id])} pulls up and has to go off. That knock was worse than it looked.`); replaceInjured(m, T, s, false); return false;
  }
  if (m.clock < K.at || !m.asks || m.poss !== m.coach) return false;
  if (m.clock > K.at + 900 || T.used >= T.bn.ic || !T.bench.some(b => mayCome(m, T, b))) { m.kn = null; return false; } // too late to matter, or nobody to bring on
  const id = T.on.filter(Boolean).sort((a, b) => rateAt(m.P[b], SLOT_POS[T.on.indexOf(b)]) - rateAt(m.P[a], SLOT_POS[T.on.indexOf(a)]))[Math.floor(K.x * 3)], p = m.P[id];
  return stop(m, { k: 'knock', id, what: K.what, p: clamp(B.p + (100 - m.ps[id].cond) * B.tired + (p.age - 28) * B.age + (p.attr.injProne - 8) * B.prone, ...B.range) }, false);
}
// Carry on from a decision. No answer means your assistant decides.
function answer(m) {
  const q = m.ask, v = m.ans, T = m.t[q.side]; m.ask = m.ans = null;
  if (m.cur) m.cur.on = m.t.map(X => X.on.slice());
  if (q.k === 'pen') return penaltyPick(m, T, m.t[1 - T.i], v || (wantTwo(m, T, m.t[1 - T.i]) ? 'two' : 'set'));
  if (q.k === 'chal') {
    let won = false;
    if (v === 'yes' || (!v && q.sure > 0)) { T.challenge--; won = m.br.chance(q.p); if (won) T.challenge++; say(m, 2, T.i, `${T.name} use their captain's challenge... ${won ? 'and it\'s overturned!' : 'but the call stands.'}`); }
    if (q.w === 'err') return errorGo(m, T, m.t[1 - T.i], won);
    if (q.w === 'penA') return penaltyAgainstGo(m, T, m.t[1 - T.i], won);
    return penaltyGo(m, m.t[1 - T.i], T, won);
  }
  if (q.k === 'knock') {
    const K = m.kn, s = T.on.indexOf(q.id), nm = sur(m.P[q.id]); m.kn = null; if (s < 0) return; // you changed them yourself while the match was stopped
    if (v === 'off' || (!v && q.p > BX.knock.wary)) { say(m, 2, T.i, `${nm} comes off, and does not look happy about it.`); return replaceInjured(m, T, s, false); }
    m.ps[q.id].boost -= BX.knock.less; say(m, 2, T.i, `${nm} waves the trainer away and stays on.`);
    if (m.br.chance(q.p)) m.kn = { id: q.id, go: m.clock + K.more };
    return;
  }
  if (q.k === 'drop') return dropOut(m, m.t[1 - T.i], T, v === 'short');
  if (q.k === 'ko') { m.koShort = v === 'short'; m.koAsked = true; return kickoff(m); }
  if (q.k === 'fg') { if (v === 'fg' || (!v && fgTime(m))) return fieldGoal(m); if (m.tackle >= 5) return kickPlay(m); return runPlay(m); }
  if (v === 'run') { m.called = 'run'; if (m.cur) m.cur.called = 'run'; return runLast(m, T); }
  if (v) { T.nx = { k: v }; }
  return kickPlay(m);
}
// Running it on the last: no score means they get it where you were tackled.
function runLast(m, A) {
  const s = A.st.sets; m.tackle = 5; runPlay(m);
  if (!m.ask && m.phase === 'play' && m.poss === A.i && m.tackle >= 6 && A.st.sets === s) { say(m, 1, A.i, `They ran it on the last and got nothing. ${m.t[1 - A.i].name} ball.`); endSet(m, true); newSet(m, 1 - A.i, 100 - m.x); m.lastBall = 0; }
}
function dropOut(m, A, D, short) {
  if (short) {
    const got = m.br.chance(BX.drop.p); tick(m, M.secs.dropout);
    say(m, 2, got ? D.i : A.i, got ? `Short drop-out, and ${D.name} win it back!` : `${D.name} go short from under the posts, but ${A.name} grab it right on their line.`);
    return got ? newSet(m, D.i, BX.drop.win) : newSet(m, A.i, BX.drop.lose);
  }
  tick(m, M.secs.dropout); newSet(m, A.i, 55 + m.r.normal(0, 6));
}
// Your captain's view of a call against you. sure tells you how often they turn out to be right.
function contest(m, T, w, what) {
  if (T.i !== m.coach || !m.asks || T.challenge < 1) return false;
  const C = BX.chal, big = m.clock > M.full - 900 || m.x > 75 || m.x < 25; if (!m.br.chance(big ? C.big : C.on)) return false;
  const sure = m.br.weighted(C.w.map((x, i) => [i, x]));
  if (m.big && sure < (m.clock > M.full - 900 ? 1 : 2)) return false; // big calls only: your captain has to be sure, or nearly sure late on
  return stop(m, { k: 'chal', w, what, sure, p: C.p[sure] }, false);
}
// replay helper: run to the end (or to a play count)
export function runTo(m, plays = Infinity) { while (!m.done && m.plays < plays && !(m.phase === 'ht' && m.plays >= plays)) step(m); pending(m); return m; }
export function simMatch(w, opts) { const m = createMatch(w, { ...opts, quiet: true }); while (!m.done) step(m); return m; }

function checkClock(m) {
  if (m.phase !== 'play' && m.phase !== 'kickoff') return;
  if (m.half === 1 && m.clock >= M.half) { m.clock = M.half; m.phase = 'ht'; for (const T of m.t) { if (T.sh) wearOff(m, T); T.bx = { sh: BX.shouts, pl: BX.plays }; } say(m, 2, -1, `Half-time. ${scoreLine(m)}.`, { ht: 1 }); return; }
  const end = M.full + (m.gp ? (m.kind === 'final' ? 1e9 : M.goldenPoint) : 0); // finals play on until someone scores
  if (m.half === 2 && m.clock >= end) {
    if (m.t[0].score === m.t[1].score && !m.gp && m.kind !== 'trial' && !(m.rl.nogp && m.kind !== 'final')) { m.gp = true; m.clock = M.full; for (const T of m.t) T.bn.ic += T.bn.gp || 0; say(m, 2, -1, `Full-time and it's level at ${m.t[0].score} all. Golden point!`); m.phase = 'kickoff'; m.kickTo = 1; return; }
    finish(m);
  }
}
function finish(m) {
  m.done = true; m.phase = 'ft'; m.ask = null; for (const T of m.t) if (T.sh) end(m, T);
  if (m.gp && m.clock > M.full) m.clock = Math.min(m.clock, M.full + M.goldenPoint);
  say(m, 2, -1, `Full-time. ${scoreLine(m)}.`, { ft: 1 });
  rateAll(m);
}
const scoreLine = m => { const [a, b] = m.t; return a.score === b.score ? `${a.name} ${a.score}, ${b.name} ${b.score}. All square` : a.score > b.score ? `${a.name} ${a.score}, ${b.name} ${b.score}` : `${b.name} ${b.score}, ${a.name} ${a.score}`; };
function secondHalf(m) { m.half = 2; m.phase = 'kickoff'; m.kickTo = 1; say(m, 2, -1, `The second half is under way. ${m.t[0].name} kick off.${m.sky?.k === 'wind' ? ` ${m.t[1 - m.sky.first].name} have the wind now.` : ''}`); }

function newSet(m, side, x, extra) {
  const A = m.t[m.poss];
  m.poss = side; m.x = clamp(x, 1, 99); m.tackle = extra ? -1 : 0; m.t[side].st.sets++;
}
function endSet(m, completed) { if (completed) m.t[m.poss].st.comp++; }

function kickoff(m) {
  const R = m.t[m.kickTo];
  if (m.coach >= 0) {
    const K = m.t[1 - R.i], down = R.score - K.score, open = m.clock === 0 || m.clock === M.half || (m.gp && m.clock === M.full);
    if (!open && !m.koAsked && K.i === m.coach && down > 0 && down <= 18 && m.clock > M.full - 1200 && stop(m, { k: 'ko' }, m.clock > M.full - 480)) return;
    if (K.i !== m.coach && !m.auto && !open && down > 0 && down <= 12 && m.clock > M.full - 480) m.koShort = m.br.chance(0.5);
    m.koAsked = false;
    if (m.koShort) {
      m.koShort = false; m.phase = 'play'; const got = m.br.chance(BX.ko.p); tick(m, M.secs.kickoff);
      say(m, 2, got ? K.i : R.i, got ? `Short kick-off, and ${K.name} come down with it!` : `${K.name} go short with the kick-off, but ${R.name} take it cleanly.`);
      return got ? newSet(m, K.i, BX.ko.win) : newSet(m, R.i, BX.ko.lose);
    }
  }
  m.phase = 'play';
  const ret = 18 + m.r.normal(6, 4);
  newSet(m, R.i, ret);
  const id = R.on[0] || onField(R)[0];
  if (m.cur && (m.clock === 0 || m.clock === M.half || (m.gp && m.clock === M.full))) { // the ones that open a half or golden point are shown
    const K = m.t[1 - R.i]; Object.assign(m.cur, { poss: R.i, x: m.x, on: m.t.map(T => T.on.slice()) });
    rec(m, { t: 'ko', k: K.on.includes(K.tac.kicker) ? K.tac.kicker : onField(K)[0], by: id, x1: m.x, part: m.gp ? 'gp' : m.half });
  }
  if (id) { m.ps[id].runs++; m.ps[id].metres += Math.max(0, Math.round(ret - 10)); }
  tick(m, M.secs.kickoff);
}

function runPlay(m) {
  const r = m.r, A = m.t[m.poss], D = m.t[1 - m.poss];
  // choose the play
  const edgeW = (m.tackle >= 2 ? 1.2 : 0.55) * (m.x > 50 ? 1.3 : 0.8) * e(A, 'attack', 'edge', 1);
  const call = callPlay(m, A);
  const F = !call && A.sh?.k === 'feed' && A.on.includes(A.sh.id) && r.chance(BX.feed.share) ? A.on.indexOf(A.sh.id) : -1;
  const type = call ? 'edge' : F >= 0 ? (F >= 7 ? 'hitup' : 'edge') : r.weighted([['hitup', m.tackle <= 1 ? 1.5 : 0.8], ['edge', edgeW], ['dummy', 0.18]]);
  let side = A.tac.edge === 'left' ? (r.chance(0.68) ? 'left' : 'right') : A.tac.edge === 'right' ? (r.chance(0.68) ? 'right' : 'left') : (r.chance(0.5) ? 'left' : 'right');
  let cs, ds, bp = null;
  if (F >= 0) {
    cs = F; A.sh.n++; if ([3, 4, 10].includes(F)) side = 'left'; else if ([1, 2, 11].includes(F)) side = 'right';
    ds = F >= 7 ? pickSlot(m, D, [7, 9, 12, 10, 11, 8]) : D.on[MIRROR[F]] ? MIRROR[F] : pickSlot(m, D, [2, 3, 5, 6, 10, 11]);
    if (F < 7) { const h = F === 6 ? A.on[5] : A.on[6]; bp = h && h !== A.on[F] ? h : null; }
  }
  else if (call) { [cs, ds, bp] = setPlay(m, A, D, call, side); }
  else if (type === 'hitup') { cs = pickSlot(m, A, [7, 9, 12, 10, 11, 8, 2, 3], [m.tackle === 0 ? 3 : 1.5, m.tackle === 0 ? 3 : 1.5, 1.5, 1.2, 1.2, 0.4, 0.3, 0.3]); ds = pickSlot(m, D, [7, 9, 12, 10, 11, 8], [1.2, 1.2, 1.4, 1, 1, 1.2]); }
  else if (type === 'dummy') { cs = A.on[8] ? 8 : pickSlot(m, A, [12, 6]); ds = pickSlot(m, D, [12, 8, 7, 9]); }
  else {
    const slots = EDGE[side]; cs = pickSlot(m, A, slots, [1.1, 0.75, 1, 0.6]);
    ds = D.on[MIRROR[cs]] ? MIRROR[cs] : pickSlot(m, D, [1, 2, 3, 4, 0, 10, 11]);
    const bps = side === 'left' ? [5, 6] : [6, 5]; bp = A.on[bps[0]] || A.on[bps[1]] || null;
    // the ball-player takes it on himself now and then, more often close to the line
    if (bp && r.chance(M.takeOn[m.x > 80 ? 1 : 0])) { cs = A.on.indexOf(bp); bp = null; ds = pickSlot(m, D, [5, 6, 12, 10, 11]); }
  }
  const c = A.on[cs], d = D.on[ds];
  if (!c) { m.tackle++; tick(m, M.secs.run); return; }
  const run = { t: 'run', type, side: type === 'edge' ? side : '', c, d: d || null, bp, x0: m.x, x1: m.x, off: false, broke: false, cover: false, end: 'tackle' };
  rec(m, run);
  const lane = type === 'edge' ? side : 'middle', pe = call ? playEdge(m, A, D, call, c, bp, d) : 0, pl = call ? A.book[call] : null;
  if (pl?.path) run.dz = drawn(A, pl, side); // so a highlight can show it the way you drew it
  const P = k => pv(m, c, k), Q = k => (d ? pv(m, d, k) : 6);
  let av = type === 'hitup' ? P('run') * 0.4 + P('str') * 0.35 + P('acc') * 0.15 + P('work') * 0.1
    : type === 'dummy' ? P('acc') * 0.4 + P('agi') * 0.3 + P('dec') * 0.3
      : P('run') * 0.3 + P('pace') * 0.25 + P('agi') * 0.2 + P('hand') * 0.15 + P('str') * 0.1;
  if (pl?.own) av = Object.entries(pl.own).reduce((s, [k, x]) => s + P(k) * x, 0); // a play that asks something different of its runner
  if (bp) av = av * 0.8 + (pv(m, bp, 'pass') + pv(m, bp, 'vis')) / 2 * 0.2;
  const dv = Q('tack') * 0.45 + Q('str') * 0.2 + Q('ant') * 0.2 + Q('work') * 0.15;
  const line = lineQ(m, D), short = 13 - men(D), mk = D.mk && D.on.filter(Boolean).length > 10 ? (D.mk === c ? D.mkOn : (D.mk === bp ? D.mkOn * M.mark.feed : 0) - M.mark.off) : 0, cl = clashOf(A.tac, D.tac, A.cm, D.cm), aShort = 13 - men(A);
  const diff = (F >= 0 ? (A.sh.n <= BX.feed.wise - 2 * A.sh.log.again ? BX.feed.edge * A.sh.s : BX.feed.after) : 0) + av - dv - mk + (av - line) * 0.3 + short * 1.2 - aShort * 0.8;
  m.ps[c].runs++; A.st.runs++; involve(m, c); A.ed[lane][0]++;
  if (call) { A.used2[call] = A.used2[call] || [0, 0, 0, 0, 0]; A.used2[call][0]++; }
  if (d) { m.ps[d].tk++; D.st.tackles += 1; involve(m, d, 0.25); const d2 = D.on[type === 'edge' ? pickSlot(m, D, HELP[side], M.help) : pickSlot(m, D, FWD_SLOTS)]; if (d2 && d2 !== d && r.chance(0.8)) { m.ps[d2].tk++; D.st.tackles++; } }

  if (maybeInjure(m, A, c) || (d && maybeInjure(m, D, d))) { run.end = 'injury'; m.tackle++; tick(m, M.secs.injury); return; }
  // penalties and six-agains first (the ruck)
  const penMul = e(D, 'ruck', 'pen', 1) * e(D, 'defence', 'pen', 1) * (1 + (13 - men(D)) * 0.1);
  if (r.chance(M.penFor * penMul * sx(D, 'pen') * (m.th.pen ?? 1))) { run.end = 'pen'; return penaltyTo(m, A, D, d); }
  if (r.chance(M.sixAgain * sx(A, 'sixA') * e(D, 'ruck', 'six', 1) * (m.th.six ?? 1) * (m.rl.six ?? 1))) {
    run.end = 'six'; D.st.six++; m.tackle = 0; say(m, 1, A.i, r.pick([`Six again. ${D.name} are slow to get out of the ruck.`, `Set restart to ${A.name}. Holding down in the tackle.`, `The ref calls six again for ${A.name}.`]));
    tick(m, M.secs.run); m.x = clamp(m.x + 1, 1, 99); return;
  }
  if (r.chance(M.penAgainst)) { run.end = 'penAgainst'; return penaltyAgainst(m, A, D, c); }

  // offload?
  const instr = A.tac.instr[c];
  const offP = M.offload * sx(A, 'off') * (m.th.off ?? 1) * (P('offl') / 12) ** 1.5 * e(A, 'attack', 'off', 1) * (instr === 'offload' ? 1.8 : instr === 'safe' ? 0.3 : 1) * (type === 'hitup' ? 1 : 0.7);
  const offload = r.chance(offP);
  // error?
  const tap = A.tap > 0 ? BX.tap : null; if (tap) A.tap--;
  const errP = (M.error * sx(A, 'err') * sx(D, 'force') * (tap ? tap.err : 1) * e(A, 'attack', 'err', 1) * e(A, 'tempo', 'err', 1) * e(D, 'defence', 'force', 1) * cl.err * (m.wet ? M.wetError : m.sky?.k === 'wind' ? W.err : 1)
    * (pl ? pl.err * (1 - pe * 0.35) : 1) * (1 + (12 - P('hand')) / 40) * (1 + (100 - m.ps[c].cond) / 220)) + (offload ? M.offloadErr * (instr === 'offload' ? 1.2 : 1) : 0);
  if (r.chance(errP)) { run.end = 'error'; run.off = offload; if (call) A.used2[call][4]++; return error(m, A, D, c, offload); }
  if (offload) { m.ps[c].off++; A.st.offloads++; }

  // metres and line breaks
  const ruckBonus = (m.lastBall ?? 0) + e(A, 'tempo', 'm', 0) + e(A, 'attack', 'm', 0) + e(D, 'defence', 'm', 0) + e(D, 'ruck', 'm', 0) + cl.m + sx(A, 'm') + sx(D, 'mD') + (tap ? tap.m : 0) + (m.wet ? -0.5 : 0);
  let gain = M.base[type] + pe * M.play.m + (pl?.m || 0) + diff * M.diffM + ruckBonus + (offload ? 3.5 : 0) + r.normal(0, M.sd);
  gain = Math.max(-1, gain * (m.x > 85 ? 0.5 : m.x > 72 ? 0.8 : 1)); // the line stiffens near the try line
  const lbP = M.lb[type] * sx(A, 'lb') * sx(D, 'lbE') * (tap ? tap.lb : 1) * (m.th.lb ?? 1) * Math.exp(diff * M.lb.scale) * e(A, 'attack', 'lb', 1) * e(A, 'tempo', 'lb', 1) * cl.lb * (type === 'edge' ? e(D, 'defence', 'lbE', 1) : 1) * (offload ? 1.9 : 1) * (1 + short * 0.4) * (pl ? pl.lb * M.play.lb * Math.exp(pe * M.play.pe) : 1);
  let broke = r.chance(lbP);
  if (broke) {
    A.ed[lane][2]++; if (call) A.used2[call][2]++;
    gain += r.int(...M.lbExtra); m.ps[c].lb++; A.st.lb++; if (d) { m.ps[d].mt++; D.st.missed++; }
    // cover defence: fullback chases
    const fb = D.on[0];
    if (fb && m.x + gain > 70 && r.chance(0.42 + (pv(m, fb, 'pace') - P('pace')) * 0.04 + (pv(m, fb, 'ant') - 12) * 0.02)) { run.cover = true; gain = Math.min(gain, 96 - m.x); say(m, 1, D.i, call_(m, 'cover', A, D, fb)); }
  } else if (r.chance(0.09 + Math.max(0, diff) * 0.02)) { if (d) { m.ps[d].mt++; D.st.missed++; } }
  // tackled close to the line: chance to score anyway
  const startX = m.x;
  m.x += gain;
  if (!broke && m.x >= 99) m.x = 99 - m.r.next() * 2; // held up short: close-range tries come from the roll below
  run.x1 = clamp(m.x, 0, 100); run.off = offload; run.broke = broke;
  m.ps[c].metres += Math.max(0, Math.round(gain)); A.st.metres += Math.max(0, gain);
  A.ed[lane][1] += Math.max(0, gain); if (call) A.used2[call][1] += Math.max(0, gain);
  m.lastBall = clamp((pv(m, c, 'ptb') - 11) * 0.15 - (D.tac.ruck === 'wrestle' ? 0.5 : 0) + (A.tac.tempo === 'fast' ? 0.4 : 0), -1.2, 1.5);
  if (globalThis.DBG) globalThis.DBG[m.x >= 100 ? "cross" + (startX >= 88 ? "Near" : "Far") : "n"]++;
  if (m.x >= 100 || (startX >= 88 && r.chance(M.tryClose * sx(D, 'near') * Math.exp(diff * 0.15) * (1 + (startX - 88) / 14) * (type === 'edge' ? 1.3 : 1) * (pl?.near ? pl.near * Math.exp(pe * 0.6) : 1) * ({ PR: 0.45, HK: 0.8, LK: 0.8, HB: 1.4, FE: 1.4 }[SLOT_POS[cs]] || 1) * (1 + short * 0.35)))) {
    // who scores: on an edge the winger often finishes
    let scorer = c, assist = bp;
    if (type === 'edge' && cs !== 1 && cs !== 4 && r.chance(0.2)) { const wg = A.on[side === 'left' ? 4 : 1]; if (wg) { assist = c; scorer = wg; } }
    const where = type === 'edge' ? (scorer === A.on[1] || scorer === A.on[4] ? 'wide' : r.pick(['wide', 'mid'])) : r.pick(['centre', 'centre', 'mid']);
    const mate = support(m, A, scorer); if (mate) { assist = scorer; scorer = mate; }
    if (call) say(m, 1, A.i, `${pl.n}, straight off the training paddock.`);
    run.end = 'try'; run.x1 = 100; run.sc = scorer;
    A.ed[lane][3]++; if (call) A.used2[call][3]++;
    return tryScored(m, A, D, scorer, assist, where, broke ? 'break' : type);
  }
  m.x = clamp(m.x, 1, 99);
  if (call && !m.quiet) say(m, broke || m.called ? 1 : 0, A.i, `${pl.n} to the ${side}${broke ? ', and it works a treat' : gain < 5 ? ', and they read it' : ''}.`);
  if (broke) say(m, 2, A.i, r.pick([`Line break! ${sur(m.P[c])} is through and away to the ${Math.round(100 - m.x)}.`, `Gone! ${sur(m.P[c])} finds a gap you could park a bus in.`, `${sur(m.P[c])} steps, steps again, and there is nobody home. ${A.name} pour through.`, `Oh, that is lovely from ${sur(m.P[c])}. Clean through the line.`, `${sur(m.P[c])} busts the line${d ? ` past ${sur(m.P[d])}` : ''}. ${A.name} are on the attack.`]));
  else if (offload) say(m, 1, A.i, call_(m, 'offload', A, D, c, { m: Math.round(gain) }));
  else if (gain >= 14) say(m, 1, A.i, call_(m, 'strong', A, D, c, { m: Math.round(gain) }));
  else if (!m.quiet) say(m, 0, A.i, call_(m, carry(type, gain, m.x), A, D, c, { m: Math.max(0, Math.round(gain)), s: side, d: Math.max(1, Math.round(100 - m.x)) }));
  m.tackle++;
  tick(m, M.secs.run);
}

// Does this side call a set play now? No plays set means no random draw, so older matches replay the same.
function callPlay(m, A) {
  if (A.nx && A.book[A.nx.k] && m.tackle >= 1 && m.x >= 30) { const k = A.nx.k; took(m, A); return k; }
  const ps = (A.tac.plays || []).filter(k => A.book[k]);
  if (!ps.length || !USED.includes(m.tackle) || m.x < 35 || !m.r.chance(M.play.use)) return null;
  return m.r.pick(ps);
}
function setPlay(m, A, D, k, side) {
  const p = A.book[k];
  if (p.path) { // one you drew: the last man in the chain carries it at the defender in front of him
    const [x] = p.slots[side], cs = A.on[x] ? x : pickSlot(m, A, EDGE[side]), from = p.path.length > 1 ? p.path.at(-2) : 8, bp = A.on[side === 'left' ? flip(from) : from];
    return [cs, D.on[p.spot[side]] ? p.spot[side] : pickSlot(m, D, [2, 3, 10, 11, 12]), bp && bp !== A.on[cs] ? bp : null];
  }
  const cs = p.slots[side].find(s => A.on[s]) ?? pickSlot(m, A, EDGE[side]), hb = side === 'left' ? [5, 6] : [6, 5];
  const bp = A.on[hb[0]] || A.on[hb[1]] || null, spot = { sweep: side === 'left' ? 2 : 3, inside: 12, crash: MIRROR[cs], short: side === 'left' ? 9 : 7, block: MIRROR[cs] }[k];
  return [cs, D.on[spot] ? spot : pickSlot(m, D, [2, 3, 10, 11, 12]), p.feed && bp && bp !== A.on[cs] ? bp : null];
}
const drawn = (T, p, side) => { const id = s => T.on[side === 'left' ? flip(s) : s]; return { path: p.path.map(s => [id(s), s]), run: p.run, decoys: Object.keys(p.run).map(Number).filter(s => !p.path.includes(s)).map(s => [id(s), s]) }; };
function playEdge(m, A, D, k, c, bp, d) {
  const p = A.book[k], own = p.use.reduce((s, a) => s + pv(m, c, a), 0) / p.use.length, feed = p.feed && bp ? pv(m, bp, p.feed) : own;
  const foe = d ? (pv(m, d, 'tack') + pv(m, d, 'ant')) / 2 : 6;
  return edgeOf(p, { skill: own * 0.6 + feed * 0.4 - foe, known: A.pb ? A.pb[k] ?? 0.35 : undefined, tape: A.tape[k] || 0, used: A.used2[k]?.[0] || 0, foe: D.tac });
}

function error(m, A, D, c, offload) {
  const r = m.r;
  m.ps[c].err++; A.st.errors++;
  say(m, 1, A.i, offload ? `The offload from ${sur(m.P[c])} goes to ground. Handover.` : r.pick([`Knock-on by ${sur(m.P[c])}. Scrum feed to ${D.name}.`, `${sur(m.P[c])} loses it in contact. ${D.name} ball.`, `Error from ${A.name}. ${sur(m.P[c])} spills it.`, `Dropped cold by ${sur(m.P[c])}. ${D.name} can't believe their luck.`, `${sur(m.P[c])} takes his eye off it for a second, and that is all it takes.`.replace('his', m.P[c].gender === 'F' ? 'her' : 'his')]));
  if (contest(m, A, 'err', `Knock-on called against ${sur(m.P[c])}.`)) return;
  errorGo(m, A, D, !box1(m, A) && challenge(m, A, 'the knock-on call'));
}
// With decisions on, your challenge is only ever used by you.
const box1 = (m, T) => m.asks && T.i === m.coach;
function errorGo(m, A, D, won) {
  if (won) { m.tackle++; tick(m, M.secs.run); return; }
  A.ea.push(m.clock);
  endSet(m, false);
  newSet(m, D.i, 100 - m.x);
  m.lastBall = 0;
  tick(m, M.secs.error);
}
function challenge(m, T, what) {
  if (T.challenge < 1) return false;
  const big = m.clock > M.full - 600 || m.x > 75 || m.x < 25;
  if (!m.r.chance(M.challenge.use * (big ? 2 : 1))) return false;
  T.challenge--;
  const won = m.r.chance(M.challenge.win);
  say(m, 2, T.i, `${T.name} use their captain's challenge on ${what}... ${won ? 'and it\'s overturned!' : 'but the call stands.'}`);
  if (won) T.challenge++;
  return won;
}
function penaltyTo(m, A, D, d) {
  const r = m.r;
  D.st.pens++; if (d) m.ps[d].pen++;
  const why = r.pick(['holding down', 'offside', 'a hand on the ball in the ruck', 'a high shot', 'lying in the ruck', 'a shoulder charge']);
  // judging whether it's a professional foul / sin bin
  const binP = (m.x > 80 ? M.binRedZone : M.binOnPen) * (m.th.bin ?? 1);
  let binned = false;
  if (d && r.chance(binP) && D.on.includes(d)) {
    const s = D.on.indexOf(d); D.on[s] = null; D.bin.push({ id: d, slot: s, back: m.clock + (m.rl.bin || M.binSecs) }); D.st.bins++; binned = true; rec(m, { t: 'bin', id: d });
    m.ps[d].binned = (m.ps[d].binned || 0) + 1; m.ps[d].why = why;
    say(m, 2, D.i, `Sin bin! ${sur(m.P[d])} is off for ${{ 300: 'five', 900: 'fifteen' }[m.rl.bin] || 'ten'} minutes for ${why}. ${D.name} down to ${men(D)}.`);
  } else if (d && r.chance(M.sendOff) && D.on.includes(d)) {
    const s = D.on.indexOf(d); D.on[s] = null; D.out.push(d); m.ps[d].sentOff = 1; rec(m, { t: 'bin', id: d, off: 1 });
    say(m, 2, D.i, `Sent off! ${sur(m.P[d])} is marched for a dangerous tackle.`);
  } else say(m, 1, A.i, `Penalty to ${A.name} for ${why}.`);
  if (!binned && contest(m, D, 'pen', `Penalty against ${d ? sur(m.P[d]) : D.name} for ${why}.`)) return;
  penaltyGo(m, A, D, !binned && !box1(m, D) && challenge(m, D, 'the penalty'));
}
// Is this the time to take the two? How rival coaches, and your assistant, see it.
function wantTwo(m, A) {
  const D = m.t[1 - A.i], diff = A.score - D.score, late = m.clock > M.full - 900, dist = 100 - m.x;
  return dist <= 40 && (m.gp || (late && diff >= -2 && diff <= 6) || (late && diff >= -8 && diff <= -7) || (m.clock > M.full - 300 && diff === -1) || (!late && dist < 22 && m.r.chance(0.12)));
}
const penP = (m, k) => clamp(0.92 - (100 - m.x - 10) * 0.012 + (pv(m, k, 'kickGoal') - 12) * M.goalAdj - (m.wet ? 0.05 : 0) + WX.wind(m, m.ps[k]?.side ?? 0) * W.goal, 0.2, 0.98);
// From 40 metres or more a field goal is worth two (the NRL since 2021, England from 2027).
const fgWorth = m => (100 - m.x >= M.fgTwo && !m.rl.nofg ? 2 : 1);
const fgP = (m, k) => clamp(0.38 + (pv(m, k, 'kickGen') - 12) * 0.03 + (pv(m, k, 'comp') - 12) * 0.015 + (m.x - 60) / 90 - (m.wet ? 0.08 : 0) + WX.wind(m, m.ps[k]?.side ?? 0) * W.goal - (100 - m.x >= M.fgTwo ? 0.1 : 0), 0.06, 0.85);
function penaltyGo(m, A, D, won) {
  if (won) { m.tackle++; tick(m, M.secs.run); return; }
  tick(m, M.secs.pen);
  m.x = clamp(m.x + 10, 1, 99);
  // take the two?
  if (A.i === m.coach && 100 - m.x <= 40) { const k = kickerOf(m, A, 'goalKicker', 'kickGoal'); if (stop(m, { k: 'pen', id: k, p: penP(m, k), dist: Math.round(100 - m.x) }, m.gp || m.clock > M.full - 600)) return; }
  penaltyPick(m, A, D, wantTwo(m, A) ? 'two' : 'set');
}
function penaltyGoal(m, A, D, k, ok) {
  const dist = 100 - m.x;
  rec(m, { t: 'goal', kind: 'pen', k, ok, x: m.x, where: 'mid' });
  tick(m, M.secs.goal);
  if (ok) {
    A.score += 2; A.st.pg++; m.ps[k].goals++;
    say(m, 2, A.i, `${sur(m.P[k])} slots the penalty goal from ${Math.round(dist)} metres. ${A.name} ${A.score}, ${D.name} ${D.score}.`, { score: 1 });
    endSet(m, true);
    if (m.gp) return finish(m);
    m.phase = 'kickoff'; m.kickTo = A.i; return;
  }
  say(m, 2, A.i, `${sur(m.P[k])} misses the penalty goal.`);
  endSet(m, true);
  newSet(m, D.i, 20); m.tackle = 0; return;
}
// In Be a pro you can take your side's kicks for goal yourself. m.tee is the kicker the match waits for; m.kick is the kick it is waiting on.
export function takeKick(m, ok) {
  const k = m.kick, A = m.t[m.ps[m.tee].side], D = m.t[1 - A.i]; m.kick = null;
  if (k.kind === 'pen') penaltyGoal(m, A, D, m.tee, ok); else conversion(m, A, D, m.tee, k.where, ok);
}
function penaltyPick(m, A, D, v) {
  const r = m.r, dist = 100 - m.x;
  if (v === 'two') {
    const k = kickerOf(m, A, 'goalKicker', 'kickGoal'), p = penP(m, k);
    if (k === m.tee && !m.gp) { m.kick = { kind: 'pen', p, dist: Math.round(dist) }; return; }
    penaltyGoal(m, A, D, k, r.chance(p)); return;
  }
  if (v === 'tap') { m.tackle = 0; m.lastBall = 1; A.tap = BX.tap.n; say(m, 1, A.i, `Quick tap! ${A.name} are away while ${D.name} are still walking back.`); return; }
  // kick for touch and a fresh set
  m.x = clamp(m.x + 18 + r.normal(0, 4), 1, 95); m.tackle = 0;
  m.lastBall = 0.5; // same possession, fresh tackle count
}
function penaltyAgainst(m, A, D, c) {
  A.st.pens++; m.ps[c].pen++;
  say(m, 1, D.i, m.r.pick([`Penalty against ${A.name}. Obstruction on the lead runner.`, `${A.name} penalised for a forward pass... no, it's a flop in the ruck. ${D.name} ball.`, `${sur(m.P[c])} is pinged for a voluntary tackle. Penalty ${D.name}.`]));
  if (contest(m, A, 'penA', `Penalty against ${sur(m.P[c])}.`)) return;
  penaltyAgainstGo(m, A, D, !box1(m, A) && challenge(m, A, 'the penalty'));
}
function penaltyAgainstGo(m, A, D, won) {
  if (won) { m.tackle++; tick(m, M.secs.run); return; }
  endSet(m, false);
  newSet(m, D.i, clamp(100 - m.x + 22, 1, 95));
  tick(m, M.secs.pen);
}
function maybeInjure(m, T, id) {
  const p = m.P[id]; if (!m.r.chance(M.injury * p.attr.injProne / 8 * (1.3 - m.ps[id].cond / 300))) return false;
  const hia = m.r.chance(M.hiaShare), s = T.on.indexOf(id); if (s < 0) return false;
  m.ps[id].inj = hia ? 'hia' : 'inj';
  say(m, 2, T.i, hia ? `${sur(p)} is taken from the field for a head injury assessment.` : `${sur(p)} is hurt and is helped from the field. That doesn't look good for ${T.name}.`);
  replaceInjured(m, T, s, hia);
  return true;
}
function bestKicker(m, T, key) { return onField(T).sort((a, b) => pv(m, b, key) - pv(m, a, key))[0]; }

// Defences crowd a danger man, more so once he has scored, so some of his tries go to a team-mate in support.
// This has its own dice, so who gets the four points never changes the score.
const FINISH = [2.4, 4, 2.4, 2.4, 4, 0.9, 0.9, 0.35, 0.4, 0.35, 1, 1, 0.35];
function support(m, A, id) {
  const quick = x => { const a = m.P[x].attr; return (a.pace + a.acc + a.run) / 3; }, slot = A.on.indexOf(id), backs = [0, 1, 2, 3, 4].map(s => A.on[s]).filter(Boolean);
  const above = quick(id) - backs.reduce((t, x) => t + quick(x), 0) / Math.max(1, backs.length), S = M.share, ss = m.P[id].ss;
  const p = clamp((S.slot[SLOT_POS[slot]] || 0) + m.ps[id].tries * S.done + Math.max(0, above) * S.above + (ss?.g >= 5 ? Math.max(0, ss.t / ss.g - S.par) * S.lead : 0) + (id === 'pro' ? S.pro : 0), 0, S.max), r = rng(`${m.seed}|finish|${m.clock}|${A.score}`);
  if (!r.chance(p)) return null;
  const L = A.on.map((x, s) => [x, FINISH[s] / (1 + m.ps[x]?.tries)]).filter(([x]) => x && x !== id);
  return L.length ? r.weighted(L) : null;
}
function tryScored(m, A, D, scorer, assist, where, how) {
  const r = m.r;
  tick(m, M.secs.video);
  const tr = { t: 'try', sc: scorer, as: assist && assist !== scorer ? assist : null, where, how, ok: true }; rec(m, tr);
  if (r.chance(M.videoNo * (m.th.video ?? 1))) {
    tr.ok = false;
    say(m, 2, A.i, `${sur(m.P[scorer])} goes over... but the Bunker rules no try. ${r.pick(['Obstruction in the lead-up.', 'He lost the ball as he grounded it.', 'A knock-on earlier in the play.'])}`);
    endSet(m, false); newSet(m, D.i, 20); m.lastBall = 0; return;
  }
  if (how === 'kick') A.kt = (A.kt || 0) + 1;
  A.sa.push(m.clock); A.score += 4; A.st.tries++; m.ps[scorer].tries++; if (assist && assist !== scorer && m.ps[assist]) m.ps[assist].ta++;
  m.x = 100;
  say(m, 2, A.i, how === 'break' ? `TRY! ${sur(m.P[scorer])} finishes off the break${assist && assist !== scorer ? ` from ${sur(m.P[assist])}` : ''}.`
    : how === 'kick' ? `TRY! ${sur(m.P[scorer])} gets to the kick first and grounds it.`
      : r.pick([`TRY! ${sur(m.P[scorer])} crashes over${assist && assist !== scorer ? ` from ${sur(m.P[assist])}'s pass` : ''}.`, `TRY! ${sur(m.P[scorer])} scores${where === 'wide' ? ' out wide' : ' near the posts'}.`, `TRY to ${A.name}! ${sur(m.P[scorer])} with the four-pointer.`, `TRY! ${sur(m.P[scorer])}, under pressure, through two of them and down.`, `They could not stop ${sur(m.P[scorer])}. TRY to ${A.name}!`, `TRY! ${sur(m.P[scorer])} slides in and disappears under teammates.`]), { score: 1 });
  if (!m.quiet) tryStory(m, A, D, scorer);
  endSet(m, true);
  if (m.gp) return finish(m);
  // conversion
  const k = A.tac.goalKicker && A.on.includes(A.tac.goalKicker) ? A.tac.goalKicker : bestKicker(m, A, 'kickGoal');
  const p = convP(m, k, where);
  A.st.convAtt++;
  tick(m, M.secs.try);
  if (k === m.tee) { m.kick = { kind: 'conv', p, where }; return; } // you are taking it: see takeKick
  conversion(m, A, D, k, where, r.chance(p));
}
export const convP = (m, k, where) => clamp(M.conv[where] + (pv(m, k, 'kickGoal') - 12) * M.goalAdj - (m.wet ? 0.06 : 0) + WX.wind(m, m.ps[k]?.side ?? 0) * W.goal, 0.15, 0.99);
function conversion(m, A, D, k, where, good) {
  rec(m, { t: 'goal', kind: 'conv', k, ok: good, where });
  if (good) { A.score += 2; A.st.conv++; m.ps[k].goals++; say(m, 1, A.i, `${sur(m.P[k])} converts${where === 'wide' ? ' from out wide' : ''}. ${A.name} ${A.score}, ${D.name} ${D.score}.`, { score: 1 }); }
  else say(m, 1, A.i, `${sur(m.P[k])} misses the conversion${where === 'wide' ? ' from the sideline' : ''}. ${A.name} ${A.score}, ${D.name} ${D.score}.`);
  tick(m, M.secs.conv);
  m.phase = 'kickoff'; m.kickTo = A.i; m.lastBall = 0;
}

// Colour around the play. Uses its own random stream (m.c), so words never change a result.
function tryStory(m, A, D, id) {
  const p = m.P[id], s = m.ps[id], n = sur(p), lead = A.score - D.score, was = lead - 4, late = m.clock > M.full - 900;
  m.low[A.i] = Math.max(m.low[A.i], -was);
  const L = [];
  if (s.tries === 3) L.push([2, `That's a hat-trick for ${n}!`]);
  else if (s.tries > 3) L.push([2, `${s.tries} for ${n} now. Somebody might like to mark ${p.gender === 'F' ? 'her' : 'him'}.`]);
  else if ((p.history || []).some(h => h.clubId === D.clubId)) L.push([2, `Against the old club, too. ${n} does not celebrate. Well, not much.`]);
  else if (p.age <= 19) L.push([1, `${n} is ${p.age}. There is a family up in row M losing their minds.`]);
  else if (p.age >= 34) L.push([1, `${p.age} years old, ${n}, and still getting there first.`]);
  if (late && was < 0 && lead >= 0) L.push([2, lead ? `${A.name} hit the front with ${Math.max(1, Math.round((M.full - m.clock) / 60))} to go! The place has erupted.` : `Level! With ${Math.max(1, Math.round((M.full - m.clock) / 60))} to go it is anyone's.`]);
  else if (was < 0 && lead > 0 && m.low[A.i] >= 12) L.push([2, `From ${m.low[A.i]} down, ${A.name} lead. What a turnaround.`]);
  else if (lead <= -18) L.push([1, m.c.pick(['A consolation, and the celebration says as much.', 'Handshakes rather than hugs. There is a long way back.'])]);
  else if (lead >= 24) L.push([1, m.c.pick([`${D.name} fans are heading for the car park.`, 'This is a training run now.', `The ${D.name} players cannot look at each other behind the posts.`])]);
  for (const [k, t] of L.slice(0, 2)) say(m, k, A.i, t);
}
function atmosphere(m) {
  m.nextAir = m.clock + m.c.int(560, 900);
  const [H, V] = m.t, d = H.score - V.score, late = m.clock > M.full - 780, big = Math.abs(d) >= 18, one = d >= 0 ? H : V, two = d >= 0 ? V : H;
  const all = [...H.on, ...V.on].filter(Boolean), star = all.sort((a, b) => (m.ps[b].metres + m.ps[b].tk * 4 + m.ps[b].tries * 60) - (m.ps[a].metres + m.ps[a].tk * 4 + m.ps[a].tries * 60))[0], tired = all.slice().sort((a, b) => m.ps[a].cond - m.ps[b].cond)[0];
  const L = [`${sur(m.P[star])} is everywhere: ${m.ps[star].metres} metres and ${m.ps[star].tk} tackles already.`];
  if (m.ps[tired].cond < 62) L.push(`${sur(m.P[tired])} has hands on hips. That edge is worth a look.`);
  if (m.sky?.k === 'wind') L.push('The corner flags are pointing at the car park.', 'That wind has moved the ball a metre while the kicker was looking at it.', 'The big screen is flapping, and it is not meant to flap.');
  if (m.sky?.k === 'heat') L.push('There is a queue for the water, and the referee is in it.', 'Hot enough out there to cook an egg on the crossbar.', 'The forwards are walking between plays now. So would you.');
  if (m.wet) L.push('The ball is like a cake of soap out there.', 'Steam coming off the scrum. Proper winter football.');
  if (big) L.push(`The noise has gone out of the ${two.name} end.`, `${one.name} are playing with a smile.`);
  else if (late) L.push('Nobody is sitting down.', 'Every tackle is being cheered like a try.', 'You can hear the coaches from here.');
  else if (d === 0) L.push('Nothing in it. Neither side will blink.', 'Set for set. Somebody has to make a mistake.');
  else L.push(`${two.name} are still in this, and they know it.`, `${one.name} lead, but it does not feel safe.`, `Good contest, this. The ${H.name} crowd are up for it.`);
  if (H.st.errors + V.st.errors > 16) L.push('It has been scrappy. Coaches will not enjoy the review.');
  say(m, late && !big ? 2 : 1, -1, m.c.pick(L));
}

function fgTime(m) {
  const A = m.t[m.poss], D = m.t[1 - m.poss], diff = A.score - D.score, left = M.full + (m.gp ? M.goldenPoint : 0) - m.clock;
  if (fgWorth(m) === 2 && m.x >= M.fgLong && m.tackle >= 3 && !m.gp) {
    if (m.half < 2) return M.half - m.clock <= 45 && m.r.chance(0.25); // nothing to lose on the half-time siren
    if (diff === -2 && left <= 240 || diff === -1 && left <= 120) return m.r.chance(0.5);
    if (m.x < M.fgReach) return false;
  }
  if (m.x < M.fgReach || m.tackle < 3 || m.half < 2) return false;
  if (m.gp) return m.r.chance(0.55);
  if (left > 420) return false;
  if (diff === 0) return m.r.chance(left < 180 ? 0.6 : 0.25);
  if (diff >= 1 && diff <= 6 && (diff % 6 !== 0)) return m.r.chance(diff >= 5 || diff === 1 ? 0.28 : 0.12);
  return false;
}
function fieldGoal(m) {
  const r = m.r, A = m.t[m.poss], D = m.t[1 - m.poss];
  const k = A.tac.kicker && A.on.includes(A.tac.kicker) ? A.tac.kicker : bestKicker(m, A, 'kickGen');
  const p = fgP(m, k);
  tick(m, M.secs.kick);
  const good = r.chance(p); rec(m, { t: 'goal', kind: 'fg', k, ok: good, x: m.x, where: 'mid' });
  if (good) {
    const two = fgWorth(m) === 2; A.score += two ? 2 : 1; A.st.fg++; m.ps[k].fg++; if (two) m.ps[k].fg2 = (m.ps[k].fg2 || 0) + 1;
    say(m, 2, A.i, `${two ? 'Two-point field goal' : 'Field goal'}! ${sur(m.P[k])} ${two ? 'lands it' : 'snaps it'} from ${Math.round(100 - m.x)} metres. ${A.name} ${A.score}, ${D.name} ${D.score}.`, { score: 1 });
    endSet(m, true);
    if (m.gp) return finish(m);
    m.phase = 'kickoff'; m.kickTo = A.i; return;
  }
  say(m, 2, A.i, `${sur(m.P[k])} pots for a field goal... and misses.`);
  endSet(m, true);
  newSet(m, D.i, 20, true);
}

function kickPlay(m) {
  const r = m.r, A = m.t[m.poss], D = m.t[1 - m.poss];
  const k = A.tac.kicker && A.on.includes(A.tac.kicker) ? A.tac.kicker : bestKicker(m, A, 'kickGen');
  const kg = pv(m, k, 'kickGen') - (D.mk === k ? M.mark.kick : 0);
  endSet(m, true);
  m.ps[k].kicks = (m.ps[k].kicks || 0) + 1;
  // charge-down
  if (r.chance(0.008)) { rec(m, { t: 'kick', kind: 'down', k, x0: m.x, by: null, end: 'down' }); say(m, 2, D.i, `Charged down! ${D.name} pounce on ${sur(m.P[k])}'s kick.`); tick(m, M.secs.kick); newSet(m, D.i, 100 - m.x); return; }
  const own = A.nx && LAST[A.nx.k]?.kind && m.x >= 60 ? LAST[A.nx.k].kind : ''; if (own) took(m, A);
  if (own || m.x >= M.attackKickFrom + e(A, 'kicking', 'from', 0)) {
    // attacking kick
    const ks = own ? { [own]: 1 } : KSTYLE[A.tac.kstyle]?.[2], kind = own || r.weighted(ks ? Object.entries(ks) : [['bomb', 1], ['grubber', 1], ['chip', 0.4], ['cross-field kick', 0.5]]);
    const chaser = A.on[r.weighted(kind === 'cross-field kick' && ks ? [[1, 1], [4, 1]] : [[1, 1], [4, 1], [2, 1], [3, 1], [0, 0.8], [10, 0.6], [11, 0.6], [5, 0.4], [6, 0.3]])] || onField(A)[0];
    const defender = D.on[r.pick([0, 1, 4])] || onField(D)[0];
    const mean = (id, L) => L.reduce((s, a) => s + pv(m, id, a), 0) / L.length;
    const edge = ks ? mean(chaser, KICK_SKILL[kind][0]) - mean(defender, KICK_SKILL[kind][1]) - 0.4 : (pv(m, chaser, 'jump') + pv(m, chaser, 'pace')) / 2 - (pv(m, defender, 'jump') + pv(m, defender, 'ant')) / 2;
    const tw = M.attackKick.try * e(A, 'kicking', 'att', 1) * Math.exp(edge * 0.08 + (kg - 12) * 0.05) * (m.wet ? 0.8 : 1);
    const o = r.weighted([['try', tw], ['dropout', M.attackKick.dropout * (kind === 'grubber' ? 1.5 : 0.8)], ['error', M.attackKick.error * (m.wet ? 1.5 : 1)], ['ingoal', M.attackKick.inGoal], ['caught', Math.max(0.1, 1 - tw - 0.45)]]);
    rec(m, { t: 'kick', kind, k, x0: m.x, to: chaser, by: defender, end: o });
    tick(m, M.secs.kick);
    say(m, 0, A.i, call_(m, 'kick', A, D, k, { k: kind }));
    if (o === 'try') return tryScored(m, A, D, chaser, k, kind === 'cross-field kick' ? 'wide' : r.pick(['mid', 'wide', 'centre']), 'kick');
    if (o === 'dropout') { D.st.dropouts++; say(m, 1, A.i, call_(m, 'drop', A, D, defender)); if (D.i === m.coach && (!m.big || m.half === 2 || D.score < A.score) && stop(m, { k: 'drop' }, false)) return;
      const go = m.coach >= 0 && !m.auto && D.i !== m.coach && D.score < A.score && m.clock > 3000 && m.br.chance(0.5); return dropOut(m, A, D, go); }
    if (o === 'error') { m.ps[defender].err++; D.st.errors++; say(m, 2, D.i, `${sur(m.P[defender])} drops the ${kind}! ${A.name} have a scrum ten out.`); newSet(m, A.i, 90); return; }
    if (o === 'ingoal') { say(m, 0, D.i, call_(m, 'goalSafe', A, D, defender)); newSet(m, D.i, 20, true); return; }
    const runBack = m.x < 82 ? r.normal(11, 4) : r.normal(4, 3); // short kicks from further out get run back
    say(m, 0, D.i, call_(m, runBack > 9 ? 'safeRun' : 'safe', A, D, defender)); newSet(m, D.i, clamp(100 - m.x - 4 + runBack, 2, 40)); return;
  }
  // territory kick
  const dist = Math.max(18, M.kickDist + (kg - 12) * 1.6 + e(A, 'kicking', 'dist', 0) + r.normal(0, 6) - (m.wet ? 3 : 0) + WX.wind(m, A.i) * W.kick);
  let land = m.x + dist;
  // a well-placed long kick pins them deep instead of rolling dead
  if (land >= 100 && m.r.chance(A.tac.kicking === 'territory' ? 0.7 : 0.35 + (kg - 12) * 0.03)) land = 92 + m.r.next() * 6;
  m.ps[k].km += Math.round(Math.min(dist, 100 - m.x)); A.st.kickM += Math.min(dist, 100 - m.x);
  tick(m, M.secs.kick);
  if (m.x < 50 && land >= 80 && land < 100 && r.chance(M.forty20 * e(A, 'kicking', 'f20', 1) * (1 + (kg - 12) * 0.12))) {
    rec(m, { t: 'kick', kind: '40/20', k, x0: m.x, land, end: 'touch' }); A.st.f20++; say(m, 2, A.i, `40/20! ${sur(m.P[k])} finds touch inside the 20. ${A.name} keep the ball.`); newSet(m, A.i, 80); return;
  }
  if (land >= 100) { say(m, 0, D.i, `${sur(m.P[k])}'s kick rolls dead. Seven-tackle set for ${D.name}.`); newSet(m, D.i, 20, true); return; }
  const ret = D.on[0] || D.on[1] || onField(D)[0];
  const back = Math.max(0, 6 + (pv(m, ret, 'pace') - 12) * 0.6 + r.normal(2, 4) - (A.tac.kicking === 'territory' ? 1 : 0));
  m.ps[ret].runs++; m.ps[ret].metres += Math.round(back); D.st.runs++; D.st.metres += back;
  say(m, 0, A.i, call_(m, 'long', A, D, k, { m: Math.round(dist), r: sur(m.P[ret]), b: Math.round(back) }));
  newSet(m, D.i, 100 - land + back);
  m.tackle = 1; // the kick return counts as the first tackle
}

// ---------- ratings ----------
export function rateAll(m) {
  for (const [id, s] of Object.entries(m.ps)) {
    if (!s.secs) { s.rating = null; continue; }
    const T = m.t[s.side], O = m.t[1 - s.side];
    const res = T.score > O.score ? 0.35 : T.score < O.score ? -0.25 : 0;
    let v = 6 + s.tries * 0.55 + s.ta * 0.3 + s.metres * 0.007 + s.tk * 0.018 - s.mt * 0.12 + s.lb * 0.35 + s.goals * 0.1 + s.fg * 0.4 - s.err * 0.4 - s.pen * 0.25 + s.off * 0.1 + s.km * 0.0015 - (s.binned ? 0.8 : 0) - (s.sentOff ? 2 : 0) + res * 1.6;
    const share = Math.min(1, s.secs / 2400);
    v = 6 + (v - 6) * (0.4 + 0.6 * share);
    s.rating = Math.round(clamp(v, 3, 10) * 10) / 10;
  }
}

// Summary used by the UI and the save file.
export function summary(m) {
  const best = Object.entries(m.ps).filter(([, s]) => s.rating != null).sort((a, b) => b[1].rating - a[1].rating)[0];
  const scorers = side => Object.entries(m.ps).filter(([, s]) => s.side === side && (s.tries || s.goals || s.fg)).map(([id, s]) => [sur(m.P[id]), s.tries, s.goals, s.fg]);
  return { hs: m.t[0].score, as: m.t[1].score, gp: m.gp, motm: best ? best[0] : null, sc: [scorers(0), scorers(1)] };
}
export { mmss };
