// Player generation: expands roster lines, makes fillers and regens.
import { CONFIG, ATTRS } from './config.js?v=20261224165838';
import { NAMES, NATION_MIX } from './data/names.js?v=20261224165838';

const C = CONFIG;
const clamp = (v, lo = C.attrMin, hi = C.attrMax) => Math.max(lo, Math.min(hi, v));
const POS = Object.keys(C.positions);

// Weight of each attribute for a position (used for overall rating).
const W = {};
for (const p of POS) {
  W[p] = {};
  const pr = C.posProfile[p];
  for (const a of ATTRS) W[p][a] = a === 'injProne' ? 0 : C.profileWeight[pr.S.includes(a) ? 'S' : pr.W.includes(a) ? 'W' : 'N'];
}
export const posWeights = W;
const WL = {}, WT = {}; for (const p of POS) { WL[p] = ATTRS.map(a => W[p][a]); WT[p] = WL[p].reduce((s, x) => s + x, 0); }

// Overall rating (1-20, one decimal) of a player at a position.
export function overall(attr, pos) {
  const w = WL[pos]; let s = 0;
  for (let i = 0; i < ATTRS.length; i++) s += attr[ATTRS[i]] * w[i];
  return Math.round((s / WT[pos]) * 10) / 10;
}

// The rating a player holds at a position: how their attributes fit the job, plus what they have learned doing it.
// Know-how is kept per position (p.lt.k, set by positions.js), so learning one job never costs them another.
export const knowHow = (p, pos) => p.lt?.k?.[pos] || 0;
export const rateAt = (p, pos) => { const k = knowHow(p, pos), v = overall(p.attr, pos); return k ? Math.min(20, Math.round((v + k) * 10) / 10) : v; };

// Build a full attribute set that rates `ca` at `pos`.
export function makeAttrs(r, pos, ca, tags = [], gender = 'M') {
  const pr = C.posProfile[pos], at = {};
  for (const a of ATTRS) {
    const k = pr.S.includes(a) ? 'S' : pr.W.includes(a) ? 'W' : 'N';
    at[a] = ca + C.profileOffset[k] + r.normal(0, C.genNoise);
  }
  for (const t of tags) for (const [a, d] of Object.entries(C.tags[t] || {})) at[a] += d;
  // shift so the weighted overall lands on ca (tags keep their relative effect)
  for (let i = 0; i < 3; i++) {
    let s = 0, t = 0;
    for (const a of ATTRS) { s += clamp(at[a]) * W[pos][a]; t += W[pos][a]; }
    const d = ca - s / t;
    for (const a of ATTRS) if (a !== 'injProne') at[a] += d;
  }
  at.injProne = 6 + r.normal(0, 3) + (tags.includes('INJ') ? 6 : 0) - (tags.includes('DUR') ? 4 : 0);
  for (const a of ATTRS) at[a] = Math.round(clamp(at[a]));
  return at;
}

export function body(r, pos, gender) {
  const [h, w] = C.body[gender][pos];
  const hh = Math.round(r.normal(h, 4));
  return { heightCm: hh, weightKg: Math.round(r.normal(w + (hh - h) * 0.9, 3.5)) };
}

export function nameFor(r, pool, gender) {
  const P = NAMES[pool] || NAMES.AUS;
  return `${r.pick(P[gender])} ${r.pick(P.S)}`;
}

let uid = 0;
export const resetIds = n => { uid = n || 0; };
// Players made inside do not use up ids, so a game with made-up opponents changes nothing for anyone born later.
export function setAside(fn) { const n = uid; try { return fn(); } finally { uid = n; } }
const newId = () => 'p' + (++uid).toString(36);

function basePlayer(o) {
  return {
    id: newId(), name: o.name, nat: o.nat, gender: o.gender, age: o.age, pos: o.pos,
    ...o.body, attr: o.attr, pa: o.pa, tags: o.tags || [],
    form: 10, morale: 12, fitness: 100,
    contract: { clubId: o.clubId, ends: o.ends, grade: o.grade || 'top30' },
    isFiller: !!o.filler, isRegen: !!o.regen, real: !!o.real,
    history: [],
  };
}

// "Name|Pos/Pos2|Age|Nat|CA|PA|Tags|End", then optional checked facts: "|Height|Weight|c" (c = contract year confirmed).
export function parseLine(r, line, clubId, gender) {
  const [name, pos, age, nat, ca, pa, tags, end, cm, kg, sure] = line.split('|').map(s => s.trim());
  const posList = pos.split('/');
  const tg = tags ? tags.split(',').filter(Boolean) : [];
  const n = nat === 'IND' ? 'AUS' : nat;
  const p = basePlayer({
    name, nat: n, gender, age: +age, pos: posList, tags: tg, real: true,
    attr: makeAttrs(r, posList[0], +ca, tg, gender), pa: Math.max(+pa, +ca),
    body: body(r, posList[0], gender), clubId, ends: +end, grade: tg.includes('DEV') ? 'dev' : tg.includes('CUP') ? 'cup' : 'top30',
  });
  if (+cm) p.heightCm = +cm;
  if (+kg) p.weightKg = +kg;
  if (sure === 'c') p.contract.sure = true; // only used while a new career is set up, and not saved
  return p;
}

// Generated player. kind: 'filler' | 'regen'
export function genPlayer(r, { pos, gender, region, clubId, ca, pa, age, kind = 'filler', season }) {
  const pool = r.weighted(NATION_MIX[region] || NATION_MIX.NSW);
  const tags = [];
  if (r.chance(0.12)) tags.push(r.pick(['PACE', 'BIG', 'OFFL', 'TACK', 'ENG', 'STEP', 'KICK', 'AIR']));
  if (['HB', 'FE', 'FB', 'CE', 'WG'].includes(pos) && r.chance(0.12)) tags.push('GK');
  const p = basePlayer({
    name: nameFor(r, pool, gender), nat: pool === 'IND' ? 'AUS' : pool, gender, age, pos: [pos], tags,
    attr: makeAttrs(r, pos, ca, tags, gender), pa: Math.max(pa, ca), body: body(r, pos, gender),
    clubId, ends: season + (kind === 'regen' ? 2 : r.int(0, 2)), grade: kind === 'regen' ? 'junior' : 'top30',
    filler: kind === 'filler', regen: kind === 'regen',
  });
  if (age < 21) { // juniors are lighter and still filling out
    p.weightKg -= (21 - age) * 2; p.heightCm -= Math.max(0, 18 - age);
  }
  return p;
}

export function rollPA(r) {
  const x = r.next();
  for (const [cum, lo, hi] of C.regens.pa) if (x <= cum) return r.int(lo, hi);
  return 10;
}

// Positions needed to round out a squad of `size` (spine first).
const SHAPE = { FB: 3, WG: 4, CE: 4, FE: 2, HB: 3, HK: 3, PR: 6, SR: 6, LK: 3 };
export function fillSquad(r, club, players, size, gender, season) {
  const have = {}; for (const p of players) have[p.pos[0]] = (have[p.pos[0]] || 0) + 1;
  const out = [];
  const scale = size / 34;
  const base = 9.5 + (club.rep || 12) * 0.2 + (club.level || 0); // fillers track club standing, not current squad (avoids drift)
  while (players.length + out.length < size) {
    // pick the position furthest below its target share
    let best = 'SR', gap = -99;
    for (const [pos, n] of Object.entries(SHAPE)) {
      const g = n * scale - (have[pos] || 0);
      if (g > gap) { gap = g; best = pos; }
    }
    have[best] = (have[best] || 0) + 1;
    const age = r.int(19, 29);
    const ca = Math.round(Math.max(5, Math.min(13, base - 1 + r.normal(0, 1.3) - (age < 21 ? 1.5 : 0))));
    out.push(genPlayer(r, { pos: best, gender, region: club.region, clubId: club.id, ca, pa: ca + (age < 23 ? r.int(0, 4) : r.int(0, 1)), age, season }));
  }
  return out;
}
