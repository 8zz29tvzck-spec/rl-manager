// Handing decisions to your backroom staff: one at a time, or a whole duty for good.
// How good the calls are depends on that person's ability. An empty post hands the duty back to you.
// No DOM here. State lives in w.pl.dg: { on: {duty: 1}, log: [{ t, by, n }], new }.
import { rng } from './rng.js?v=20261224165140';
import { ensurePl } from './pers.js?v=20261224165140';
import { SLOTS, suit, available, squadOf, sheetIssues, daySize, slotFit } from './club.js?v=20261224165140';
import * as STAFF from './staff.js?v=20261224165140';
import * as PE from './people.js?v=20261224165140';
import * as MED from './medical.js?v=20261224165140';
import * as MEDIA from './media.js?v=20261224165140';
import * as CR from './career.js?v=20261224165140';
import * as PR from './press.js?v=20261224165140';
import * as IMP from './impact.js?v=20261224165140';
import * as DOF from './director.js?v=20261224165140';

// duty: [name, staff role, what it covers, decision kinds]
export const DUTIES = {
  med: ['Injuries', 'med', 'Treatment plans, and whether a hurt player gets an injection to play.', ['inject']],
  team: ['Late changes to the team', 'asst', 'Replaces injured, suspended or departed players. The rest of your side stays as you picked it.', []],
  media: ['Media', 'asst', 'Press conferences and interviews, answered in your name.', []],
  disc: ['Discipline and community', 'well', 'Judiciary charges, players in trouble and charity requests.', ['judiciary', 'incident', 'community']],
  load: ['Origin workload', 'perf', 'Whether your Origin players rest or train as normal.', ['origin']],
  youth: ['Local juniors', 'youth', 'Whether to sign a junior your scouts have found.', ['find', 'find2']],
  con: ['Contract talks', 'dof', 'New deals for your players, and offers to rival players you name. Swaps, releases and trades stay with you.', []],
};
const ofKind = k => Object.keys(DUTIES).find(d => DUTIES[d][3].includes(k));

export function ensure(w) { const pl = ensurePl(w); return pl.dg || (pl.dg = { on: {}, log: [], new: 0 }); }
export const holder = (w, duty) => STAFF.head(w, DUTIES[duty][1]);
export const isOn = (w, duty) => !!ensure(w).on[duty] && !!holder(w, duty);
export function set(w, duty, on) { const g = ensure(w); if (on) g.on[duty] = 1; else delete g.on[duty]; if (duty === 'con') { const c = DOF.ensure(w); c.ask = []; delete c.begun; if (on) DOF.switched(w); } }
export const forEvent = (w, ev) => { const d = ofKind(ev.kind); return d && holder(w, d) ? d : null; };

// How often they make the call you would want: about half the time at 5, two in three at 10, nearly always at 20.
export const odds = a => Math.max(0.4, Math.min(0.97, 0.37 + a * 0.03));
export const judgement = a => (a >= 17 ? 'Rarely gets one wrong' : a >= 13 ? 'Good judgement' : a >= 9 ? 'Gets most of them right' : 'Hit and miss');

function log(w, by, t) { const g = ensure(w); g.log.unshift({ t, by: by.name, role: STAFF.ROLES[by.role][1] }); g.log.length = Math.min(g.log.length, 12); g.new = Math.min(12, (g.new || 0) + 1); return t; }
// ranked: options from best to worst. A miss lands on one of the others.
function call(w, by, tag, ranked) {
  const r = rng(`${w.seed}|dg|${by.id}|${tag}`);
  return ranked.length < 2 || r.chance(odds(by.a)) ? ranked[0] : r.pick(ranked.slice(1));
}

const when = w => (w.phase === 'season' ? `${w.season} · Week ${w.round}` : w.phase === 'finals' ? `${w.season} · Finals week ${w.fweek}` : w.phase === 'post' ? `${w.season} · Season over` : `${w.season} · Pre-season week ${w.week}`);
// ---------- one decision ----------
const RANK = {
  inject: w => (w.phase === 'finals' ? [0, 1] : [1, 0]),
  judiciary: () => [0, 1],
  incident: (w, p) => (w.board?.conf < 40 ? [0, 1, 2] : p && p.morale < 8 ? [2, 1, 0] : [1, 0, 2]),
  community: w => (w.phase === 'finals' ? [1, 2, 0] : [0, 1, 2]),
  origin: () => [0, 1],
  find: (w, p, ev) => (!ev.v2 ? (p?.pa >= 16 ? [0, 1] : [1, 0]) : p?.pa >= 16 ? [0, 1, 2] : p?.pa >= 14 ? [1, 0, 2] : [2, 1, 0]),
  find2: (w, p) => (p?.pa >= 14 ? [0, 1] : [1, 0]),
};
const VERB = { back: 'backs', decline: 'declines', pass: 'passes' };
export function decide(w, ev) {
  const duty = forEvent(w, ev); if (!duty) return null;
  const by = holder(w, duty), idx = call(w, by, `ev${ev.id}`, RANK[ev.kind](w, w.players[ev.pid], ev));
  const [r, imp] = IMP.track(w, ev.title, when(w), () => PE.resolve(w, ev.id, idx)), text = r.text.replace(/^You (\w+)/, (m, v) => (VERB[v] ? `${by.name} ${VERB[v]}` : m));
  MEDIA.afterEvent(w, ev, idx);
  log(w, by, `${ev.title}: ${text}`);
  return { by, text, choice: ev.choices[idx][0], duty, imp };
}

// ---------- injuries ----------
export function treat(w, p) {
  const by = holder(w, 'med'), opts = by ? MED.options(w, p) : []; if (!opts.length) return null;
  const bal = w.fin?.bal ?? 0, ranked = ['surgery', 'prp', 'physio', 'needle', 'rest'].filter(k => opts.includes(k) && (k === 'rest' || MED.cost(w, k) * 4 <= bal)); // never gambles on a player's health or empties the bank
  const r = MED.treat(w, p, call(w, by, `tx${p.id}${w.season}${w.week}${w.round}`, ranked));
  return r.ok ? { by, text: log(w, by, r.msg) } : null;
}

// ---------- media ----------
const worth = (w, fx) => (fx || []).reduce((s, [k, v, t]) => s + v * (k === 'conf' ? (w.board?.conf < 45 ? 1 : 0.4) : k === 'sq' ? 5 : k === 'grp' ? t.length * 0.2 : k === 'fans' ? 0.3 : 1), 0);
const byWorth = (w, a) => a.slice().sort((x, y) => worth(w, y[3]) - worth(w, x[3]));
export function interview(w, id) {
  const by = holder(w, 'media'), it = MEDIA.pending(w).find(x => x.id === id); if (!by || !it) return null;
  const [a, imp] = IMP.track(w, `${by.name} on ${it.topic}`, when(w), () => MEDIA.answer(w, id, call(w, by, `iv${id}`, byWorth(w, it.a))[0]));
  return { by, choice: a[1], imp, text: log(w, by, `On ${it.topic}: “${a[1]}”`) };
}
export function press(w, P) {
  const by = holder(w, 'media'); if (!by) return null;
  const [a, imp] = IMP.track(w, `${by.name} at the press conference`, when(w), () => PR.answer(w, P, call(w, by, `pr${w.season}${w.round}${w.fweek || 0}`, byWorth(w, P.a))[0]));
  CR.headline(w, `${w.clubs[w.userClub].short} coach: “${a[1]}”`, 'press');
  return { by, imp, text: log(w, by, `After the game: “${a[1]}”`) };
}

// ---------- the team sheet ----------
export function fixTeam(w) {
  const by = holder(w, 'team'), c = w.clubs[w.userClub], sh = c.sheet; if (!by || !sh || w.phase === 'post' || !sheetIssues(w, c.id).length) return null;
  const fine = id => { const p = w.players[id]; return p && p.contract.clubId === c.id && available(p); }, swaps = [];
  const n = daySize(c);
  for (let i = 0; i < sh.length; i++) {
    if (fine(sh[i])) continue;
    const used = new Set(sh.filter((id, j) => j !== i && (j < n || i >= n) && fine(id)));
    const best = squadOf(w, c.id).filter(p => available(p) && p.contract.grade !== 'junior' && !used.has(p.id)).sort((a, b) => slotFit(b, i) - slotFit(a, i)).slice(0, 3);
    if (!best.length) continue; // nobody left: this one comes back to you
    const p = call(w, by, `tm${w.season}${w.round}${w.week}${i}`, best), j = sh.indexOf(p.id), out = w.players[sh[i]];
    if (j >= 0) sh[j] = null;
    sh[i] = p.id;
    if (i < n) swaps.push(out ? `${p.name} in for ${out.name}` : `${p.name} in at ${i + 1}`);
  }
  return swaps.length ? { by, text: log(w, by, `Team changes: ${swaps.join(', ')}.`) } : null;
}

// Everything your staff have been told to look after. Safe to call at any time.
// free: nobody will be there to answer (a season simmed in one go), so the director does not wait for a sign-off.
export function run(w, free = false) {
  if (!w?.userClub || w.live || w.sacked) return;
  if (isOn(w, 'med')) squadOf(w, w.userClub).filter(p => p.injury && !p.injury.tx).forEach(p => treat(w, p));
  for (const ev of PE.pending(w).slice()) { const d = forEvent(w, ev); if (d && isOn(w, d)) decide(w, ev); }
  if (isOn(w, 'media')) MEDIA.pending(w).slice().forEach(x => interview(w, x.id));
  if (isOn(w, 'team')) fixTeam(w);
  DOF.run(w, free);
}
