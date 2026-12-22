// Club life, part one: the weekly training plan, tactical familiarity, the scouting report on
// your next opponent, and the half-time team talk. No DOM here.
import { wetChance, past } from './universe.js?v=20261222005448';
import { CONFIG } from './config.js?v=20261222005448';
import * as STAFF from './staff.js?v=20261222005448';
import { rng } from './rng.js?v=20261222005448';
import { squadOf, rating, autoPick, available } from './club.js?v=20261222005448';
import { matchSeed } from './season.js?v=20261222005448';
import * as PE from './pers.js?v=20261222005448';

const L = CONFIG.life;
export const FOCUS = L.focus, INTENSITY = L.intensity;
const SIG = ['attack', 'tempo', 'kicking', 'defence', 'ruck'];
const sig = t => SIG.map(g => t?.[g] || 'balanced').join('/');

// All the club-life state lives in w.pl so it saves as one block.
export const ensure = PE.ensurePl;
export function setTraining(w, key, val) { const pl = ensure(w); if (key === 'focus' && FOCUS[val]) pl.train.focus = val; if (key === 'int' && INTENSITY[val]) pl.train.int = val; }

// ---------- scouting the next opponent ----------
// Level 0: form only. Level 1: any scout on the staff, so you see their attack, defence and tempo.
// Level 2: a scout assigned to that club (or following your next opponent), so you see everything.
export function reportLevel(w, oppId) {
  const base = !w.scouts?.length ? 0 : w.scouts.some(s => s.as?.t === 'club' && s.as.v === oppId) ? 2 : 1;
  return Math.min(2, base + STAFF.reportBonus(w));
}
// Scouts on "next opponent" duty follow the fixture list.
export function followNext(w, oppId) {
  for (const s of w.scouts || []) if (s.as?.next) { if (oppId) s.as = { t: 'club', v: oppId, next: true }; else s.as = { t: 'none' }; }
}
// What your set-up does against theirs. Each rule is [their setting, your setting, text].
const RULES = [
  [['attack', 'expansive'], ['defence', 'drift'], 'Drift defence smothers their wide shifts'],
  [['attack', 'structured'], ['defence', 'rush'], 'Rush defence suits a side that hits it up through the middle'],
  [['defence', 'rush'], ['attack', 'expansive'], 'Their rush leaves gaps on the edges for expansive play'],
  [['defence', 'drift'], ['tempo', 'fast'], 'Fast play-the-balls punish a drifting line'],
  [['tempo', 'fast'], ['tempo', 'patient'], 'Patient ruck speed saves your legs against a fast side'],
];
const NAME = { attack: 'attack', defence: 'defence', tempo: 'ruck speed' };
export function counters(mine, theirs, level) {
  const hit = [], idea = [];
  for (const [[tg, tv], [mg, mv], text] of RULES) {
    if (theirs[tg] !== tv) continue;
    if (mine[mg] === mv) hit.push(text);
    else if (level >= 2) idea.push(`${text}. Set your ${NAME[mg]} to ${mv}.`);
  }
  return { hit, idea };
}

export function forecast(w, f) { return !!f && rng(matchSeed(w, f)).chance(wetChance(w)); }

const THREATS = [['pace', 'Pace to burn'], ['offl', 'Offloads out of the tackle'], ['run', 'Hard ball runner'], ['kickGen', 'Dangerous kicker'], ['tack', 'Defensive rock'], ['pass', 'Good distributor'], ['agi', 'Hard to tackle'], ['lead', 'Drives the team']];
export function report(w, oppId, fix) {
  const level = reportLevel(w, oppId), c = w.clubs[oppId];
  const out = { level, form: [], tac: null, threats: [], likely: [] };
  if (level >= 1) out.tac = { ...c.tac };
  if (level >= 2) {
    const sheet = autoPick(w, oppId).slice(0, 17).filter(Boolean).map(id => w.players[id]);
    out.likely = sheet.map(p => p.id);
    out.threats = sheet.sort((a, b) => rating(b) - rating(a)).slice(0, 3).map(p => {
      const best = THREATS.map(([k, t]) => [t, p.attr[k]]).sort((a, b) => b[1] - a[1])[0];
      return { id: p.id, why: best[1] >= 14 ? best[0] : 'Class player' };
    });
  }
  if (fix) out.wet = forecast(w, fix);
  return out;
}

// ---------- what the week's preparation is worth ----------
// Returns the lines shown to you and the total match sharpness.
export function preview(w, oppId, trial) {
  const pl = ensure(w), tr = pl.train, f = FOCUS[tr.focus][2], i = INTENSITY[tr.int][2], lines = [];
  const lvl = oppId ? reportLevel(w, oppId) : 0;
  let mod = 0;
  const add = (t, v) => { mod += v; lines.push([t, v]); };
  const EDGE = { attack: 'fewer handling errors, more line breaks', defence: 'fewer edge line breaks against, more forced errors', kicking: 'longer kicks, more 40/20 chances' };
  if (EDGE[tr.focus]) lines.push([`${FOCUS[tr.focus][0]} focus: ${EDGE[tr.focus]}`, null]);
  if (f.mod) add(`${FOCUS[tr.focus][0]} week${tr.focus === 'opponent' && lvl === 0 ? ' (no scout report)' : ''}`, f.mod);
  if (tr.focus === 'opponent' && lvl >= 1) add('Report on them', L.reportBonus);
  if (i.mod) add(`${INTENSITY[tr.int][0]} sessions`, i.mod);
  if (pl.lose) add('Charity day cost a session', -0.006);
  { const sh = STAFF.sharp(w); if (Math.abs(sh) >= 0.0005) add(sh > 0 ? 'Assistant coach' : 'Weak assistant coaching', sh); }
  const c = w.clubs[w.userClub];
  const cur = sig(c.tac);
  const fam = pl.fam.sig === cur ? pl.fam.v : L.famStart;
  if (fam < 0.995) add(`New system, ${Math.round(fam * 100)}% learned`, -(1 - fam) * L.famPenalty);
  if (oppId && lvl >= 1 && !trial) {
    const k = counters(c.tac, w.clubs[oppId].tac, lvl);
    if (k.hit.length) add(`Your set-up counters theirs (${k.hit.length})`, Math.min(L.counterCap, k.hit.length * L.counter) * STAFF.counterMult(w));
  }
  return { lines, mod: Math.max(-0.05, Math.min(0.06, mod)), fam };
}

// ---------- kickoff and the quiet weeks ----------
// Called once when your game kicks off: training pays out, familiarity moves on, and the side gets its sharpness.
export function kickoff(w, oppId, trial) {
  const pl = ensure(w), c = w.clubs[w.userClub], cur = sig(c.tac);
  const f = FOCUS[pl.train.focus][2];
  if (pl.fam.sig !== cur) pl.fam = { sig: cur, v: pl.fam.sig ? L.famStart : 1 };
  else pl.fam.v = Math.min(1, pl.fam.v + f.fam * STAFF.famBoost(w));
  const p = preview(w, oppId, trial); // after familiarity moved
  pl.mod = p.mod; pl.lose = false; pl.foc = ['attack', 'defence', 'kicking'].includes(pl.train.focus) ? pl.train.focus : '';
  trainPlayers(w);
  return p;
}
// A week with no game (pre-season): sessions still count.
export function quietWeek(w) {
  const pl = ensure(w), c = w.clubs[w.userClub], cur = sig(c.tac);
  if (pl.fam.sig !== cur) pl.fam = { sig: cur, v: pl.fam.sig ? L.famStart : 1 };
  else pl.fam.v = Math.min(1, pl.fam.v + FOCUS[pl.train.focus][2].fam * STAFF.famBoost(w));
  trainPlayers(w);
}
function trainPlayers(w) {
  const pl = ensure(w), d = FOCUS[pl.train.focus][2].fit + INTENSITY[pl.train.int][2].fit;
  if (!d) return;
  for (const p of squadOf(w, w.userClub)) if (available(p) && p.contract.grade !== 'junior') p.fitness = Math.max(40, Math.min(100, Math.round(p.fitness + d)));
}
// Injury risk multiplier for this week's sessions (read by club.weekTick).
export const injuryMult = w => { const t = w.pl?.train; return t ? FOCUS[t.focus][2].inj * INTENSITY[t.int][2].inj : 1; };

// ---------- half-time team talk ----------
export const TALKS = [['calm', 'Steady the ship', 'Stick to the plan. Best when you lead.'], ['fire', 'Fire them up', 'Big lift when you trail. Risky when you lead.'], ['praise', 'Praise the effort', 'Keeps a good half going.']];
export function halfTime(w, kind, lead) {
  let d = 0;
  if (kind === 'fire') d = lead < 0 ? L.talk.fire : lead <= 6 ? L.talk.fire * 0.35 : -L.talk.fire * 0.55;
  else if (kind === 'calm') d = lead < -6 ? L.talk.calm * 0.3 : lead <= 0 ? L.talk.calm * 0.65 : L.talk.calm;
  else if (kind === 'praise') d = lead > 0 ? L.talk.praise : lead === 0 ? L.talk.praise * 0.5 : 0;
  d = d * PE.squadTalkScale(w, kind) * (1 + past(w, 'firebrand') * 0.33 - past(w, 'analyst') * 0.15);
  const line = { fire: lead < 0 ? 'The coach is fired up at half-time, and the players know it.' : 'The coach gives them both barrels at half-time.', calm: 'The coach keeps it calm at half-time: back to the plan.', praise: 'The coach praises the effort at half-time.' }[kind];
  return { d: Math.round(d * 1000) / 1000, line };
}
