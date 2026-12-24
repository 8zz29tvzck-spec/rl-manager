// Scouting: what you know about players outside your club, and how scouts learn more.
// Knowledge (0-100) narrows the attribute, rating and potential ranges you see.
import * as CH from './challenge.js?v=20261224230932';
import { CONFIG, ATTRS, LABEL } from './config.js?v=20261224230932';
import { rng, hash } from './rng.js?v=20261224230932';
import { nameFor, genPlayer, rollPA } from './gen.js?v=20261224230932';
import { rating, squadOf, capInfo } from './club.js?v=20261224230932';
import { ensurePl } from './pers.js?v=20261224230932';
import * as CO from './coach.js?v=20261224230932';

const SC = CONFIG.scouting;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const POS = Object.keys(CONFIG.positions);
const gOf = w => w.clubs[w.userClub].gender;
const kOf = w => { const c = w.clubs[w.userClub]; return SC.budget[c.fk] ? c.fk : c.gender; }; // budget and wage key

// ---------- setup ----------
function makeScout(r, g, lo, hi, n) {
  const skill = r.int(lo, hi);
  const [wl, wh] = SC.wage[g] || SC.wage.M;
  return {
    id: 's' + n + r.int(100, 999), name: nameFor(r, ['SL', 'CH'].includes(g) ? 'ENG' : 'AUS', r.chance(0.35) ? 'F' : 'M'),
    jc: clamp(skill + r.int(-2, 2), 4, 20), jp: clamp(skill + r.int(-3, 3), 4, 20),
    wage: Math.round((wl + (wh - wl) * (skill - 4) / 16) / 5000) * 5000, as: { t: 'none' }, last: null,
  };
}
export function ensureScouting(w) {
  if (!w.userClub) return;
  const g = kOf(w), gender = gOf(w), comp = w.clubs[w.userClub].comp;
  if (!w.scouts) {
    const r = rng(`${w.seed}|scouts|${w.userClub}`);
    w.scouts = [makeScout(r, g, 9, 13, 1), makeScout(r, g, 8, 12, 2)];
    w.scouts[0].as = { t: 'comp', v: comp };
    w.scouts[1].as = gender === 'M' ? (comp === 'NRL' ? { t: 'cup' } : { t: 'comp', v: comp === 'SL' ? 'NRL' : 'SL' }) : { t: 'junior' };
  }
  if (!w.scoutPool || w.scoutPool.season !== w.season) {
    const r = rng(`${w.seed}|scoutpool|${w.season}`);
    w.scoutPool = { season: w.season, list: Array.from({ length: SC.poolSize }, (_, i) => makeScout(r, g, 6, 19, 10 + i)) };
  }
  w.know = w.know || {}; w.watch = w.watch || []; w.short = w.short || []; w.trials = w.trials || []; w.trialled = w.trialled || [];
  if (!w.academyInit) { academyIntake(w, w.userClub, rng(`${w.seed}|academy0|${w.userClub}`)); w.academyInit = 1; }
  ensureTrialPool(w);
}

// A club's first junior intake (later ones arrive each off-season).
export function academyIntake(w, clubId, r) {
  const club = w.clubs[clubId], g = club.gender, out = [];
  for (let i = 0; i < CONFIG.regens.perClub[club.fk || g]; i++) {
    const pa = rollPA(r), [lo, hi] = CONFIG.regens.ca;
    const p = genPlayer(r, { pos: r.pick(POS), gender: g, region: club.region, clubId, ca: Math.min(pa, r.int(lo, hi)), pa, age: r.int(...CONFIG.regens.age), kind: 'regen', season: w.season });
    Object.assign(p, { morale: 12, fitness: 95, injury: null, susp: null }); p.contract.wage = 0;
    w.players[p.id] = p; out.push(p);
  }
  return out;
}

// Unsigned local players who would love a trial. Refreshed each season.
function ensureTrialPool(w) {
  if (w.trialPool?.season === w.season) return;
  for (const id of w.trialPool?.ids || []) { const p = w.players[id]; if (p && p.contract.clubId === 'FA') delete w.players[id]; }
  const r = rng(`${w.seed}|trialpool|${w.season}`), g = gOf(w), club = w.clubs[w.userClub], ids = [];
  for (let i = 0; i < SC.trialPool; i++) {
    const pa = clamp(rollPA(r) + 1, 7, 18), ca = Math.min(pa, r.int(6, 11));
    const p = genPlayer(r, { pos: r.pick(POS), gender: g, region: club.region, clubId: 'FA', ca, pa, age: r.int(18, 24), kind: 'regen', season: w.season });
    p.isRegen = false; p.contract = { clubId: 'FA', ends: w.season, grade: 'top30', wage: 0 };
    Object.assign(p, { morale: 13, fitness: 92, injury: null, susp: null });
    w.players[p.id] = p; ids.push(p.id);
  }
  w.trialPool = { season: w.season, ids };
  w.trialled = (w.trialled || []).filter(id => w.players[id]);
}

// ---------- knowledge ----------
const isOwn = (w, p) => (p.loan?.from || p.contract.clubId) === w.userClub;
function baseKnow(w, p) {
  if (p.contract.clubId === 'FA' || p.contract.clubId === 'RET') return SC.base.FA;
  if (p.contract.grade === 'top30' && rating(p) >= 15) return SC.base.star;
  return SC.base[p.contract.grade] ?? 10;
}
export const knowOf = (w, p) => isOwn(w, p) ? 100 : Math.max(baseKnow(w, p), w.know?.[p.id]?.[0] || 0);
const headScout = w => (w.scouts || []).reduce((b, s) => (!b || s.jp > b.jp ? s : b), null);
function learn(w, p, gain, sc) {
  const cur = w.know[p.id] || [baseKnow(w, p), 6, 6];
  const k = Math.min(100, Math.max(cur[0], baseKnow(w, p)) + gain * (1 + CO.has(w, 'eye')));
  w.know[p.id] = [Math.round(k), Math.max(cur[1], sc.jc), Math.max(cur[2], sc.jp)];
  return k;
}

// What you can see of a player: exact for your own squad, ranges for everyone else.
let cache = new Map();
export const clearViewCache = () => { cache = new Map(); };
export function view(w, p) {
  const own = isOwn(w, p), k = knowOf(w, p), ck = `${p.id}|${k}|${own}|${w.know?.[p.id]?.[1]}|${w.know?.[p.id]?.[2]}`;
  if (cache.has(ck)) return cache.get(ck);
  const out = view0(w, p, own, k); cache.set(ck, out); return out;
}
function view0(w, p, own, k) {
  const kn = w.know?.[p.id], hs = headScout(w);
  const jc = own ? 20 : kn ? kn[1] : 6, jp = own ? Math.max(hs ? hs.jp : 8, kn ? kn[2] : 0) : kn ? Math.max(kn[2], 6) : 6;
  const noise = (key, j, scale) => { const r = rng(hash(w.seed, p.id, key)); return r.normal(0, 1) * (21 - j) / scale; };
  const range = (v, width, bias) => { const lo = clamp(Math.round(v + bias - width / 2), 1, 20), hi = clamp(Math.round(v + bias + width / 2), 1, 20); return [lo, Math.max(lo, hi)]; };
  const attr = {};
  if (own) for (const a of ATTRS) attr[a] = [p.attr[a], p.attr[a]];
  else if (k >= 15) {
    const width = SC.width * (1 - k / 100) + (20 - jc) / 8;
    for (const a of ATTRS) attr[a] = range(p.attr[a], width, noise(a, jc, 7) * (1 - k / 130));
  }
  const ca = rating(p);
  const caR = own ? [ca, ca] : range(ca, (SC.width * (1 - k / 100) + (20 - jc) / 10) / 1.5, noise('ca', jc, 9) * (1 - k / 130));
  const pk = own ? Math.max(70, kn ? kn[0] : 0) : k;
  const paTrue = Math.max(p.pa, ca);
  const paR = pk < 25 ? null : p.age >= 28 ? caR.slice() : range(paTrue, 9 * (1 - pk / 100) + (20 - jp) / 4, noise('pa', jp, 5) * (1 - pk / 140));
  if (paR && paR[0] < Math.floor(caR[0])) paR[0] = Math.floor(caR[0]);
  return { own, k, attr: k >= 15 || own ? attr : null, ca: caR, pa: paR, note: k >= 40 || own ? noteFor(p, attr, caR, paR) : '' };
}
export const fmtR = r => !r ? '?' : Math.round(r[0]) === Math.round(r[1]) ? String(Math.round(r[0] * 10) / 10) : `${Math.round(r[0])}–${Math.round(r[1])}`;
export const midR = r => r ? (r[0] + r[1]) / 2 : 0;

function noteFor(p, attr, ca, pa) {
  const mids = Object.entries(attr).filter(([a]) => a !== 'injProne').map(([a, r]) => [a, (r[0] + r[1]) / 2]).sort((x, y) => y[1] - x[1]);
  const top = mids.slice(0, 2).map(([a]) => LABEL[a].toLowerCase());
  const c = midR(ca), pt = pa ? midR(pa) : c;
  const verdict = c >= 15 ? 'A first-grade regular who would walk into most sides.' : c >= 13 ? 'Good enough for first grade now.'
    : pt >= 15 ? 'Not ready yet, but could become a very good first-grader.' : pt >= 13 ? 'One for the future. Should push for first grade in a couple of seasons.'
      : c >= 11 ? 'A solid depth player.' : 'Unlikely to make first grade.';
  const inj = attr.injProne && midR(attr.injProne) >= 12 ? ' Has a history of injuries.' : '';
  return `Strengths: ${top.join(' and ')}. ${verdict}${inj}`;
}

// ---------- scopes and the weekly round of scouting ----------
export const SCOPES = g => [
  ...(g === 'M' ? [['comp:NRL', 'NRL'], ['comp:SL', 'Super League'], ['comp:CH', 'Championship'], ['cup', 'NRL reserve grade'], ['comp:QCUP', 'Queensland Cup clubs']] : [['comp:NRLW', 'NRLW']]),
  ['junior', 'Other clubs\' juniors'], ['fa', 'Free agents and trialists'],
];
export function scopeLabel(w, a) {
  if (!a || a.t === 'none') return 'Not assigned';
  if (a.t === 'comp') return w.comps.find(c => c.id === a.v)?.name || a.v;
  if (a.t === 'cup') return 'Reserve grade';
  if (a.t === 'junior') return 'Other clubs\' juniors';
  if (a.t === 'fa') return 'Free agents and trialists';
  if (a.t === 'club') return (w.clubs[a.v]?.name || 'A club') + (a.next ? ' (next opponent)' : '');
  if (a.t === 'player') return w.players[a.v]?.name || 'A player';
  return '';
}
export function scopePlayers(w, a) {
  const g = gOf(w), me = w.userClub;
  const all = Object.values(w.players).filter(p => p.gender === g && p.contract.clubId !== me && p.contract.clubId !== 'RET');
  if (a.t === 'comp') { const ids = new Set(w.comps.find(c => c.id === a.v)?.clubs || []); return all.filter(p => ids.has(p.contract.clubId) && (p.contract.grade === 'top30' || p.contract.grade === 'dev')); }
  if (a.t === 'cup') return all.filter(p => p.contract.grade === 'cup');
  if (a.t === 'junior') return all.filter(p => p.contract.grade === 'junior' && w.clubs[p.contract.clubId]);
  if (a.t === 'fa') return all.filter(p => p.contract.clubId === 'FA');
  if (a.t === 'club') return all.filter(p => p.contract.clubId === a.v);
  if (a.t === 'player') return w.players[a.v] ? [w.players[a.v]] : [];
  return [];
}

export function scoutWeek(w) {
  if (!w.userClub || !w.scouts) return [];
  const tops = []; let watched = 0;
  const news = [], r = rng(`${w.seed}|scoutweek|${w.season}|${w.week}|${w.round || 0}`);
  for (const sc of w.scouts) {
    const a = sc.as; if (!a || a.t === 'none') { sc.last = null; continue; }
    const pool = scopePlayers(w, a); if (!pool.length) { sc.last = { n: 0 }; continue; }
    const f = 0.55 + sc.jc / 22;
    if (a.t === 'player') {
      const p = pool[0], k = learn(w, p, SC.perWeek.player * f, sc);
      sc.last = { n: 1, best: p.id };
      if (k >= 100) { news.push(`${sc.name} has finished the report on ${p.name}.`); sc.as = { t: 'none' }; }
      continue;
    }
    const kind = a.t === 'club' ? 'club' : 'wide';
    const n = Math.max(1, Math.round(SC.seen[kind] * f));
    const seen = [];
    const cand = pool.slice();
    for (let i = 0; i < n && cand.length; i++) {
      const p = r.weighted(cand.map(p => [p, Math.max(5, 100 - knowOf(w, p)) * (1 + Math.max(0, rating(p) - 8) / 3)]));
      cand.splice(cand.indexOf(p), 1);
      learn(w, p, SC.perWeek[kind] * f * (0.7 + r.next() * 0.6) + (knowOf(w, p) < 20 ? 12 : 0), sc);
      seen.push(p);
    }
    // the standout: best estimated potential among those seen
    const best = seen.map(p => [p, view(w, p)]).sort((x, y) => midR(y[1].pa || y[1].ca) - midR(x[1].pa || x[1].ca))[0];
    sc.last = { n: seen.length, best: best?.[0].id };
    watched += seen.length; if (best) tops.push([best[0], best[1], scopeLabel(w, a)]);
  }
  // one line a week for the whole scouting team, best find first
  // and only names you have not been told about this season
  const pl = ensurePl(w), told = pl.told?.y === w.season ? pl.told : (pl.told = { y: w.season, ids: [] });
  const fresh = tops.filter(t => !told.ids.includes(t[0].id) && !w.short.includes(t[0].id) && !w.watch.includes(t[0].id));
  if (fresh.length) {
    const L = [...new Map(fresh.sort((x, y) => midR(y[1].pa || y[1].ca) - midR(x[1].pa || x[1].ca)).map(t => [t[0].id, t])).values()].slice(0, 2);
    told.ids.push(...L.map(t => t[0].id));
    news.push(`Scouting: ${watched} players watched. Best seen: ${L.map(([p, v, s]) => `${p.name} (${s}), rated ${fmtR(v.ca)}${v.pa ? `, potential ${fmtR(v.pa)}` : ''}`).join('; ')}.`);
  }
  // watched and shortlisted players get a look every week
  const hs = headScout(w);
  if (hs) for (const id of new Set([...w.watch, ...w.short])) { const p = w.players[id]; if (p && !isOwn(w, p)) learn(w, p, SC.watch, hs); }
  // trials: one week with your staff tells you everything
  for (const id of w.trials) {
    const p = w.players[id]; if (!p) continue;
    w.know[id] = [100, Math.max(14, hs?.jc || 0), Math.max(14, hs?.jp || 0)];
    if (!w.trialled.includes(id)) w.trialled.push(id);
    const v = view(w, p);
    news.push(`Trial: ${p.name} (${p.pos[0]}, ${p.age}) ${midR(v.pa) >= 14 ? 'impressed the coaching staff' : midR(v.ca) >= 10 ? 'held their own' : 'struggled'}. Rated ${fmtR(v.ca)}, potential ${fmtR(v.pa)}.`);
  }
  w.trials = [];
  return news;
}

// ---------- actions ----------
const budgetUsed = w => w.scouts.reduce((s, x) => s + x.wage, 0);
export const budgetInfo = w => ({ used: budgetUsed(w), max: SC.budget[kOf(w)] });
export function hireScout(w, id) {
  const i = w.scoutPool.list.findIndex(s => s.id === id), s = w.scoutPool.list[i];
  if (!s) return { ok: false, msg: 'That scout is no longer available.' };
  if (w.scouts.length >= SC.maxScouts) return { ok: false, msg: `You can have up to ${SC.maxScouts} scouts. Release one first.` };
  if (budgetUsed(w) + s.wage > SC.budget[kOf(w)]) return { ok: false, msg: 'That wage is over your scouting budget. Release a scout first.' };
  w.scoutPool.list.splice(i, 1); w.scouts.push(s);
  return { ok: true, msg: `${s.name} joins your scouting team.` };
}
export function releaseScout(w, id) { w.scouts = w.scouts.filter(s => s.id !== id); }

export function toggleList(w, list, id) { const L = w[list]; const i = L.indexOf(id); if (i >= 0) L.splice(i, 1); else L.push(id); return i < 0; }

export function inviteTrial(w, id) {
  if (w.phase !== 'pre') return { ok: false, msg: 'Trials run in pre-season.' };
  if (w.trials.includes(id)) { w.trials.splice(w.trials.indexOf(id), 1); return { ok: true, msg: 'Trial invitation withdrawn.' }; }
  if (w.trials.length >= SC.trialSlots) return { ok: false, msg: `You can trial ${SC.trialSlots} players a week.` };
  w.trials.push(id); return { ok: true, msg: `${w.players[id].name} will train with you this week.` };
}

// Sign a free agent you have trialled, or promote one of your juniors.
export function signFA(w, p) {
  const club = w.clubs[w.userClub], g = club.fk || club.gender, f = CONFIG.finance[g], sz = CONFIG.squad[g];
  if (p.contract.clubId !== 'FA') return { ok: false, msg: 'They are not a free agent.' };
  const bar = CH.barred(w, p); if (bar) return { ok: false, msg: bar };
  if (!w.trialled.includes(p.id)) return { ok: false, msg: 'Trial them first.' };
  const sq = squadOf(w, club.id);
  const dev = sq.filter(x => x.contract.grade === 'dev').length, cap = capInfo(w, club.id);
  if (p.age <= 22 && dev < sz.dev) Object.assign(p.contract, { clubId: club.id, grade: 'dev', wage: f.devWage, ends: w.season + 1 });
  else if (cap.topCount < cap.topMax && cap.room >= f.minWage) Object.assign(p.contract, { clubId: club.id, grade: 'top30', wage: f.minWage, ends: w.season + 1 });
  else return { ok: false, msg: `No room: your top ${cap.topMax} list or the cap is full${sz.dev ? ', and the development list is full or they are over 22' : ''}.` };
  w.trialled = w.trialled.filter(x => x !== p.id);
  return { ok: true, msg: `${p.name} signs a ${p.contract.grade === 'dev' ? 'development' : 'top ' + cap.topMax} deal through ${p.contract.ends}.` };
}
// Where a junior goes if you move them up now: 'dev', 'top30', or nothing when both lists are full.
export function juniorSpot(w) {
  const club = w.clubs[w.userClub], g = club.fk || club.gender, f = CONFIG.finance[g], cap = capInfo(w, club.id);
  if (squadOf(w, club.id).filter(x => x.contract.grade === 'dev').length < CONFIG.squad[g].dev) return 'dev';
  return cap.topCount < cap.topMax && cap.room >= f.minWage ? 'top30' : null;
}
export function promoteJunior(w, p) {
  const club = w.clubs[w.userClub], g = club.fk || club.gender, f = CONFIG.finance[g], cap = capInfo(w, club.id), spot = juniorSpot(w);
  if (spot === 'dev') Object.assign(p.contract, { grade: 'dev', wage: f.devWage, ends: w.season + 2 });
  else if (spot) Object.assign(p.contract, { grade: 'top30', wage: f.minWage, ends: w.season + 2 });
  else return { ok: false, msg: 'No room on the development or top lists.' };
  p.academyGrad = true;
  return { ok: true, msg: `${p.name} moves up to the ${p.contract.grade === 'dev' ? 'development list' : `top ${cap.topMax}`}.` };
}
