// Club life, part one: the weekly training plan, tactical familiarity, the scouting report on
// your next opponent, and the half-time team talk. No DOM here.
import { wetChance, past } from './universe.js?v=20261224184138';
import { CONFIG } from './config.js?v=20261224184138';
import * as STAFF from './staff.js?v=20261224184138';
import { rng } from './rng.js?v=20261224184138';
import { squadOf, rating, autoPick, available, daySize } from './club.js?v=20261224184138';
import { matchSeed } from './season.js?v=20261224184138';
import * as PE from './pers.js?v=20261224184138';
import * as DZ from './design.js?v=20261224184138';
import { PLAYS, LEARN, MARK, LEAD, CHASE, COACH } from './playbook.js?v=20261224184138';
import { marked, markGap } from './engine.js?v=20261224184138';
import { coachOf } from './universe.js?v=20261224184138';
import * as LE from './leaders.js?v=20261224184138';
import * as CO from './coach.js?v=20261224184138';

const L = CONFIG.life;
export const FOCUS = L.focus, INTENSITY = L.intensity;
const SIG = ['attack', 'tempo', 'kicking', 'defence', 'ruck'];
const sig = t => SIG.map(g => t?.[g] || 'balanced').join('/');

// All the club-life state lives in w.pl so it saves as one block.
export const ensure = PE.ensurePl;
export function setTraining(w, key, val) { const pl = ensure(w); if (key === 'focus' && FOCUS[val]) pl.train.focus = val; if (key === 'int' && INTENSITY[val]) pl.train.int = val; }

// ---------- systems and game plans ----------
// The squad remembers systems it has played before, so going back to one is quicker than starting again.
export function famOf(w, tac) { const pl = ensure(w), s = sig(tac); return pl.fam.sig === s ? pl.fam.v : !pl.fam.sig ? 1 : Math.max(L.famStart, (pl.fams?.[s] || 0) - 0.08); }
function switchTo(pl, cur) {
  pl.fams = pl.fams || {}; const old = pl.fam.sig;
  if (old) { delete pl.fams[old]; pl.fams[old] = Math.round(pl.fam.v * 100) / 100; const k = Object.keys(pl.fams); while (k.length > 6) delete pl.fams[k.shift()]; }
  pl.fam = { sig: cur, v: old ? Math.max(L.famStart, (pl.fams[cur] || 0) - 0.08) : 1 };
}
const PLAN_KEYS = [...SIG, 'edge', 'bench', 'plays', 'mark', 'lead', 'chase', 'kstyle'];
export function savePlan(w, i) { const pl = ensure(w), t = w.clubs[w.userClub].tac; pl.plans = pl.plans || [null, null, null]; pl.plans[i] = Object.fromEntries(PLAN_KEYS.filter(k => t[k] !== undefined).map(k => [k, Array.isArray(t[k]) ? t[k].slice() : t[k]])); }
export function loadPlan(w, i) { const p = ensure(w).plans?.[i]; if (!p) return false; const t = w.clubs[w.userClub].tac; for (const k of Object.keys(p)) t[k] = Array.isArray(p[k]) ? p[k].slice() : p[k]; if (t.plays) { const b = book(w); t.plays = t.plays.filter(x => b[x]); } return true; }
export const samePlan = (p, t) => !!p && PLAN_KEYS.every(k => p[k] === undefined || String(p[k]) === String(t[k] ?? ''));

// ---------- the playbook ----------
// Every play you can practise: the five standard ones and any you have designed.
export const book = w => ({ ...PLAYS, ...DZ.compileAll(ensure(w).mine) });
export const known = (w, k) => ensure(w).pb?.[k] ?? LEARN.start;
export const tape = (w, k) => ensure(w).tape?.[k] || 0;
export function togglePlay(w, k) { const t = w.clubs[w.userClub].tac, l = t.plays || []; if (l.includes(k)) t.plays = l.filter(x => x !== k); else if (l.length < 2) t.plays = [...l, k]; else return false; return true; }
// ---------- plays you design ----------
export function saveDesign(w, d) {
  const pl = ensure(w), L = pl.mine = pl.mine || [], x = DZ.copy(d); if (!DZ.valid(x)) return null;
  x.n = DZ.cleanName(x.n) || DZ.freshName(L);
  const i = L.findIndex(y => y.id === x.id && x.id);
  if (i >= 0) { // a changed play is partly new to your squad, and partly new to rivals who have studied it
    if (!DZ.sameCall(L[i], x)) { if (pl.pb?.[x.id]) pl.pb[x.id] = Math.max(LEARN.start, Math.round(pl.pb[x.id] * 60) / 100); if (pl.tape?.[x.id]) pl.tape[x.id] = Math.round(pl.tape[x.id] * 60) / 100; }
    L[i] = x;
  } else { if (L.length >= DZ.MAX) return null; pl.mineN = (pl.mineN || 0) + 1; x.id = 'd' + pl.mineN; L.push(x); }
  return x.id;
}
export function dropDesign(w, id) {
  const pl = ensure(w), t = w.clubs[w.userClub].tac; pl.mine = (pl.mine || []).filter(d => d.id !== id);
  if (t?.plays) t.plays = t.plays.filter(k => k !== id);
  for (const p of pl.plans || []) if (p?.plays) p.plays = p.plays.filter(k => k !== id);
  if (pl.pb) delete pl.pb[id]; if (pl.tape) delete pl.tape[id];
}
function rehearse(w, game) {
  const pl = ensure(w), on = w.clubs[w.userClub].tac?.plays || [], f = pl.train.focus === 'attack' ? 1.6 : 1; pl.pb = pl.pb || {}; pl.tape = pl.tape || {};
  const r2 = v => Math.round(v * 100) / 100;
  for (const k in book(w)) {
    if (on.includes(k)) { pl.pb[k] = r2(Math.min(1, known(w, k) + (game ? LEARN.game : LEARN.week) * f * STAFF.famBoost(w) * LE.learnBoost(w))); if (game) pl.tape[k] = r2(Math.min(1, tape(w, k) + LEARN.tape)); }
    else { if (pl.pb[k]) pl.pb[k] = r2(Math.max(LEARN.start, pl.pb[k] - LEARN.rust)); if (pl.tape[k]) pl.tape[k] = r2(Math.max(0, pl.tape[k] - LEARN.fresh)); }
  }
}
// The attackers who would run a play for you, by name.
export function runner(w, k) { const sh = w.clubs[w.userClub].sheet || [], s = book(w)[k].slots; return [...new Set([...s.left, ...s.right])].map(i => w.players[sh[i]]).filter(Boolean); }
const fit = p => p.use;
export function suits(w, k) { const r = runner(w, k); if (!r.length) return 0; return r.reduce((s, p) => s + fit(book(w)[k]).reduce((a, x) => a + p.attr[x], 0) / 2, 0) / r.length; }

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
// What your set-up does against theirs. The match-ups are the ones the match engine uses (config match.clash),
// so the advice is always about something that really happens on the field.
const CLASH = CONFIG.match.clash;
const SAY = {
  'expansive/rush': 'Expansive play finds the gaps a rushing line leaves out wide', 'expansive/drift': 'A drifting line smothers expansive play',
  'structured/drift': 'Structured carries bend a drifting line back', 'structured/rush': 'A rushing line meets structured carries before they get going',
  'fast/clean': 'Fast play-the-balls get away from a clean ruck', 'fast/wrestle': 'Wrestling takes the speed out of a fast ruck',
  'patient/wrestle': 'Patient play takes the sting out of a wrestling side', 'patient/clean': 'A clean ruck gives a patient side nothing to work with',
};
const NAME = { attack: 'attack', defence: 'defensive line', tempo: 'ruck speed', ruck: 'ruck defence' };
// hit: match-ups you win, miss: ones you lose, idea: changes that would help. Level 1 reports do not show their ruck defence.
export function counters(mine, theirs, level) {
  const hit = [], miss = [], idea = [], seen = g => level >= 2 || g !== 'ruck';
  for (const g in CLASH) {
    const [dg, table] = CLASH[g];
    if (seen(dg)) { // you with the ball
      const v = table[mine[g]]?.[theirs[dg]] || 0;
      if (v) (v > 0 ? hit : miss).push(SAY[`${mine[g]}/${theirs[dg]}`]);
      const best = Object.keys(table).find(k => table[k][theirs[dg]] > 0);
      if (v <= 0 && best && level >= 2) idea.push({ g, v: best, t: `${SAY[`${best}/${theirs[dg]}`]}. Set your ${NAME[g]} to ${best}.` });
    }
    if (seen(g)) { // them with the ball
      const row = table[theirs[g]] || {}, v = -(row[mine[dg]] || 0);
      if (v) (v > 0 ? hit : miss).push(SAY[`${theirs[g]}/${mine[dg]}`]);
      const best = Object.keys(row).find(k => row[k] < 0);
      if (v <= 0 && best && level >= 2) idea.push({ g: dg, v: best, t: `${SAY[`${theirs[g]}/${best}`]}. Set your ${NAME[dg]} to ${best}.` });
    }
  }
  return { hit, miss, idea };
}
// What one tactical change does to how well the squad knows the system: { from, to, mod } (mod is sharpness on the day).
export function changeCost(w, g, v) { const t = w.clubs[w.userClub].tac, from = famOf(w, t), to = famOf(w, { ...t, [g]: v }); return { from, to, mod: (to - from) * L.famPenalty }; }

// Rivals watch your games too. Play the same attack or ruck speed week after week and the sharper coaches set up for it.
const HABIT = CONFIG.life.habit;
export function habit(w) {
  const h = ensure(w).seen || [], out = {};
  for (const [i, g] of [[0, 'attack'], [1, 'tempo']]) { const l = h.slice(-HABIT.games).map(x => x.split('/')[i]); if (l.length >= HABIT.games && l[0] !== 'balanced' && l.every(v => v === l[0])) out[g] = l[0]; }
  return out;
}
function rivalPrep(w, oppId) {
  const pl = ensure(w), t = w.clubs[w.userClub].tac, c = coachOf(w, oppId), hb = habit(w), r = rng(`${w.seed}|prep|${w.season}|${w.round}|${w.fweek || 0}|${oppId}`);
  pl.adj = null;
  if (c && r.chance(HABIT.chance + (c.a - 12) * 0.03)) for (const g in hb) {
    const [dg, table] = CLASH[g], best = Object.keys(table[hb[g]]).find(k => table[hb[g]][k] < 0);
    pl.adj = { ...(pl.adj || { id: oppId }), [dg]: best };
  }
  pl.seen = [...(pl.seen || []), `${t.attack}/${t.tempo}`].slice(-HABIT.games);
}

export function forecast(w, f) { return !!f && rng(matchSeed(w, f)).chance(wetChance(w)); }

const THREATS = [['pace', 'Pace to burn'], ['offl', 'Offloads out of the tackle'], ['run', 'Hard ball runner'], ['kickGen', 'Dangerous kicker'], ['tack', 'Defensive rock'], ['pass', 'Good distributor'], ['agi', 'Hard to tackle'], ['lead', 'Drives the team']];
export function report(w, oppId, fix) {
  const level = reportLevel(w, oppId), c = w.clubs[oppId];
  const out = { level, form: [], tac: null, threats: [], likely: [] };
  if (level >= 1) { out.tac = { ...c.tac }; const x = extras(w, oppId); if (level >= 2) out.extras = x; }
  if (level >= 2) {
    const sheet = autoPick(w, oppId).slice(0, daySize(w.clubs[oppId])).filter(Boolean).map(id => w.players[id]);
    out.likely = sheet.map(p => p.id);
    out.threats = sheet.sort((a, b) => rating(b) - rating(a)).slice(0, 3).map(p => {
      const best = THREATS.map(([k, t]) => [t, p.attr[k]]).sort((a, b) => b[1] - a[1])[0];
      return { id: p.id, why: best[1] >= 14 ? best[0] : 'Class player' };
    });
  }
  if (level >= 1) out.soft = softSide(w, oppId);
  if (fix) out.wet = forecast(w, fix);
  return out;
}

// What a rival coach adds to the basic settings: set plays, marking, late-game plans.
export function extras(w, id) { const s = coachOf(w, id)?.st; return COACH[s] || {}; }
// Which side of their line is easiest to get through. Left means your left edge, so their right-side defenders.
export function softSide(w, id) {
  const sh = autoPick(w, id), q = L => { const ps = L.map(i => w.players[sh[i]]).filter(Boolean); return ps.reduce((s, p) => s + p.attr.tack * 0.5 + p.attr.ant * 0.3 + p.attr.pace * 0.2, 0) / Math.max(1, ps.length); };
  const l = q([2, 1, 11]), r = q([3, 4, 10]), d = Math.abs(l - r);
  if (d < 0.5) return null;
  const side = l < r ? 'left' : 'right', who = (side === 'left' ? [2, 1, 11] : [3, 4, 10]).map(i => w.players[sh[i]]).filter(Boolean).sort((a, b) => a.attr.tack + a.attr.ant - b.attr.tack - b.attr.ant)[0];
  return { side, big: d > 1.4, id: who?.id };
}
// Who your marking instruction would land on this week.
export function markTarget(w, oppId, how, detail) {
  const on = autoPick(w, oppId).slice(0, 13), P = Object.fromEntries(on.filter(Boolean).map(id => [id, w.players[id]]));
  const kicker = [on[6], on[5], on[0]].filter(Boolean).sort((a, b) => P[b].attr.kickGen - P[a].attr.kickGen)[0];
  const O = { on, tac: { kicker } }, id = marked({ P }, O, how); if (!id) return null;
  return detail ? { p: w.players[id], gap: markGap({ P }, O, id, how) } : w.players[id];
}

// ---------- after the match: what worked ----------
export function review(w, m) {
  const us = m.t[0].clubId === w.userClub ? 0 : 1, T = m.t[us], O = m.t[1 - us], out = [], pc = (x, n) => (n ? x / n : 0);
  for (const [k, [n, mt, lb, tr, er]] of Object.entries(T.used2 || {})) {
    const good = tr + lb * 0.6 - er * 0.7 + (pc(mt, n) - 9) * n * 0.04;
    out.push([n < 2 ? 0 : good > 0.6 ? 1 : good < -0.5 ? -1 : 0, `${(T.book?.[k] || PLAYS[k])?.n || 'A designed play'}: run ${n} time${n === 1 ? '' : 's'}, ${Math.round(pc(mt, n))} m a carry${lb ? `, ${lb} break${lb === 1 ? '' : 's'}` : ''}${tr ? `, ${tr} ${tr === 1 ? 'try' : 'tries'}` : ''}${er ? `, ${er} dropped` : ''}.`]);
  }
  const adj = ensure(w).adj; if (adj?.id === O.clubId) out.push([-1, `They had prepared for you. Their ${Object.keys(adj).filter(k => k !== 'id').map(k => `${NAME[k]} was set to ${adj[k]}`).join(' and their ')}, because you have played the same way for weeks.`]);
  const E = Object.entries(T.ed).filter(x => x[1][0] >= 8).map(([k, v]) => [k, v, v[3] * 4 + v[2] * 2 + pc(v[1], v[0]) - 8]).sort((a, b) => b[2] - a[2]);
  const lane = k => (k === 'middle' ? 'the middle' : `the ${k} edge`);
  if (E.length > 1) { const [k, v] = E[0]; out.push([v[2] + v[3] ? 1 : 0, `Most came through ${lane(k)}: ${Math.round(pc(v[1], v[0]))} m a carry, ${v[2]} break${v[2] === 1 ? '' : 's'}, ${v[3]} ${v[3] === 1 ? 'try' : 'tries'}.`]); }
  const F = Object.entries(O.ed).filter(x => x[1][0] >= 5).sort((a, b) => b[1][3] * 4 + b[1][2] * 2 - a[1][3] * 4 - a[1][2] * 2)[0];
  if (F && F[1][2] + F[1][3] >= 2) out.push([-1, `They hurt you through ${F[0] === 'middle' ? 'the middle' : `your ${F[0] === 'left' ? 'right' : 'left'} side`}: ${F[1][2]} break${F[1][2] === 1 ? '' : 's'}, ${F[1][3]} ${F[1][3] === 1 ? 'try' : 'tries'}.`]);
  if (T.mk && m.ps[T.mk]) { const s = m.ps[T.mk], p = m.P[T.mk], quiet = s.lb + s.tries * 2 + s.ta <= 0; out.push([quiet ? 1 : s.tries + s.lb > 1 ? -1 : 0, `Marked ${p.name}: ${s.metres} m, ${s.lb} break${s.lb === 1 ? '' : 's'}, ${s.tries} ${s.tries === 1 ? 'try' : 'tries'}${quiet ? '. Job done' : ''}.`]); }
  else { const top = Object.entries(m.ps).filter(([, s]) => s.side !== us).sort((a, b) => b[1].tries * 3 + b[1].lb * 2 + b[1].ta - a[1].tries * 3 - a[1].lb * 2 - a[1].ta)[0]; if (top && top[1].tries * 3 + top[1].lb * 2 >= 5) out.push([-1, `${m.P[top[0]].name} did the damage: ${top[1].tries} ${top[1].tries === 1 ? 'try' : 'tries'}, ${top[1].lb} break${top[1].lb === 1 ? '' : 's'}. Consider marking ${m.P[top[0]].gender === 'F' ? 'her' : 'him'} next time.`]); }
  if (T.kt) out.push([1, `${T.kt} ${T.kt === 1 ? 'try' : 'tries'} from kicks.`]);
  if (T.plan) out.push([T.score > O.score ? 1 : 0, T.plan === 'lead' ? `Late plan while in front: ${LEAD[T.tac.lead][0].toLowerCase()}.` : `Late plan while behind: ${CHASE[T.tac.chase][0].toLowerCase()}.`]);
  const cr = pc(T.st.comp, T.st.sets); if (cr < 0.68) out.push([-1, `You completed only ${Math.round(cr * 100)}% of sets. A structured attack or patient ruck speed would help.`]);
  if (O.st.six + T.st.pens > 0 && T.st.pens >= O.st.pens + 4) out.push([-1, `You gave away ${T.st.pens} penalties to their ${O.st.pens}. Cleaner ruck work would help.`]);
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
  if (w.userClub && !trial) { const c = LE.onField(w); if (Math.abs(c.v) >= 0.0005) add(!c.p ? 'No leader in the side' : c.how === 'stand' ? `${c.p.name} leads in the captain's absence` : `Captain ${c.p.name}`, c.v); }
  if (pl.lose) add('Charity day cost a session', -0.006);
  { const sh = STAFF.sharp(w); if (Math.abs(sh) >= 0.0005) add(sh > 0 ? 'Assistant coach' : 'Weak assistant coaching', sh); }
  const c = w.clubs[w.userClub];
  const cur = sig(c.tac);
  const fam = famOf(w, c.tac);
  if (fam < 0.995) add(`New system, ${Math.round(fam * 100)}% learned`, -(1 - fam) * L.famPenalty);
  return { lines, mod: Math.max(-0.05, Math.min(L.modCap, mod)), fam };
}

// ---------- kickoff and the quiet weeks ----------
// Called once when your game kicks off: training pays out, familiarity moves on, and the side gets its sharpness.
export function kickoff(w, oppId, trial) {
  const pl = ensure(w), c = w.clubs[w.userClub], cur = sig(c.tac);
  const f = FOCUS[pl.train.focus][2];
  if (pl.fam.sig !== cur) switchTo(pl, cur);
  else pl.fam.v = Math.min(1, pl.fam.v + f.fam * STAFF.famBoost(w) * LE.learnBoost(w));
  rehearse(w, true);
  const p = preview(w, oppId, trial); // after familiarity moved
  if (trial) pl.adj = null; else rivalPrep(w, oppId);
  pl.mod = p.mod; pl.lose = false; pl.foc = ['attack', 'defence', 'kicking'].includes(pl.train.focus) ? pl.train.focus : '';
  trainPlayers(w);
  return p;
}
// A week with no game (pre-season): sessions still count.
export function quietWeek(w) {
  const pl = ensure(w), c = w.clubs[w.userClub], cur = sig(c.tac);
  if (pl.fam.sig !== cur) switchTo(pl, cur);
  else pl.fam.v = Math.min(1, pl.fam.v + FOCUS[pl.train.focus][2].fam * STAFF.famBoost(w) * LE.learnBoost(w));
  rehearse(w, false);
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
  d = d * PE.squadTalkScale(w, kind) * LE.talkBoost(w, kind) * (1 + past(w, 'firebrand') * 0.33 - past(w, 'analyst') * 0.15 + CO.has(w, 'speech'));
  const line = { fire: lead < 0 ? 'The coach is fired up at half-time, and the players know it.' : 'The coach gives them both barrels at half-time.', calm: 'The coach keeps it calm at half-time: back to the plan.', praise: 'The coach praises the effort at half-time.' }[kind];
  return { d: Math.round(d * 1000) / 1000, line };
}
