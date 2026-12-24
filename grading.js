// Club grading decides who plays in Super League. Rules only, no DOM.
// State: w.gr = { off: { club: points away from the pitch }, prev: { club: last season's rank }, jobs: { y, left }, done: { club: [job ids] }, last: { y, club: score } }.
import { CONFIG } from './config.js?v=20261224183434';
import { rng } from './rng.js?v=20261224183434';
import { ladder } from './season.js?v=20261224183434';
import { ensurePl } from './pers.js?v=20261224183434';
import * as WORKS from './works.js?v=20261224183434';
import * as CR from './career.js?v=20261224183434';
import { PILLARS, SCORES, EST, JOBS, A, B } from './data/grading.js?v=20261224183434';

const G = CONFIG.grading, OFF = PILLARS.filter(p => p[0] !== 'perf'), OFFMAX = OFF.reduce((t, p) => t + p[2], 0);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = v => Math.round(v * 100) / 100;
const comp = (w, id) => w.comps.find(c => c.id === id);
const byRank = n => clamp(5 * (35 - n) / 34, 0, 5);
export const inUK = w => ['SL', 'CH'].includes(w.clubs[w.userClub]?.comp);
export const grade = v => (v >= A ? 'A' : v >= B ? 'B' : 'C');

export function ensure(w) {
  if (w.gr) return w.gr;
  const g = w.gr = { off: {}, prev: {}, done: {} };
  const ids = [...(comp(w, 'SL')?.clubs || []), ...(comp(w, 'CH')?.clubs || [])], known = id => SCORES[id] ?? EST[id] ?? (w.clubs[id].rep || 9) * 0.75;
  ids.slice().sort((a, b) => known(b) - known(a)).forEach((id, i) => { g.prev[id] = i + 1; g.off[id] = r2(clamp(known(id) - byRank(i + 1), 1.5, OFFMAX - 0.5)); });
  return g;
}
// Where every club stands in the country now: Super League first, then the Championship.
export function ranks(w) {
  const out = {}; let n = 0;
  for (const c of ['SL', 'CH']) if (comp(w, c)) for (const r of ladder(w, c)) out[r.id] = ++n;
  return out;
}
function bonus(w, id) {
  const won = c => (w.honours || []).some(h => h.season === w.season && h.comp === c && h.premiers === id);
  return (won('SL') ? 0.75 : 0) + (won('CH') ? 0.5 : 0) + ((w.cup?.hist || []).some(h => h.y === w.season && h.k === 'cc' && h.w === id) ? 0.25 : 0);
}
// Points for each pillar, and the total. Your own club also moves with its crowd, its bank and its stands.
export function score(w, id, R = ranks(w), extra = 0) {
  const g = ensure(w), off = g.off[id] ?? 4, you = id === w.userClub, add = { fan: 0, fin: 0, sta: 0, com: 0, ...(g.add?.[id] || {}) }, P = {};
  if (you) {
    add.fan += ((w.uni?.fans ?? 55) - 55) * G.fans; add.sta += WORKS.level(w, 'stand') * G.stand;
    if (w.fin) add.fin += w.fin.bal < 0 ? G.debt : w.fin.bal >= WORKS.reserve(w) ? G.rich : 0;
  }
  P.perf = r2(clamp(byRank(R[id] || 34) * 0.65 + byRank(g.prev[id] || R[id] || 34) * 0.35 + bonus(w, id) + extra, 0, 6));
  for (const [k, , max] of OFF) P[k] = r2(clamp(off * max / OFFMAX + add[k], 0, max));
  return { ...P, total: r2(Object.values(P).reduce((t, v) => t + v, 0)) };
}
// Every club in the two leagues, best first.
export function table(w) {
  const R = ranks(w);
  return Object.keys(R).map(id => ({ id, comp: w.clubs[id].comp, v: score(w, id, R).total })).sort((a, b) => b.v - a.v);
}
export const lowest = w => table(w).filter(r => r.comp === 'SL').pop();
// What your club would score by finishing top of the Championship and winning it.
export function asChampions(w) { const n = comp(w, 'SL').clubs.length + 1; return score(w, w.userClub, { ...ranks(w), [w.userClub]: n }, bonus(w, w.userClub) ? 0 : 0.5).total; }

// ---------- jobs for the office ----------
const unit = w => { const c = w.clubs[w.userClub]; return (CONFIG.money[c.fk || c.gender] || CONFIG.money[c.gender]).unit; };
export const cost = (w, j) => Math.round(j.c * unit(w) * G.price / 1000) * 1000;
export function left(w) { const g = ensure(w); return g.jobs?.y === w.season && g.jobs.club === w.userClub ? g.jobs.left : G.jobs; }
const doneBy = w => ensure(w).done[w.userClub] || [];
// A grade C club has the most easy wins, so the same job is worth more there.
const gain = (w, j) => { const max = PILLARS.find(p => p[0] === j.p)[2], s = score(w, w.userClub); return r2(Math.min(j.v * (s.total < B ? G.small : 1), max - s[j.p])); };
// Up to three jobs on offer this season, the same all season.
export function offers(w) {
  const r = rng(`${w.seed}|grading|${w.season}|${w.userClub}`), done = doneBy(w), this_ = done.filter(d => d.y === w.season).map(d => d.id);
  const L = JOBS.map(j => [j, r.next()]).filter(([j]) => this_.includes(j.id) || !(j.once && done.some(d => d.id === j.id))).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const out = []; for (const j of L) if (out.length < G.offers && out.filter(x => x.p === j.p).length < 2) out.push(j);
  return out.map(j => ({ ...j, cost: cost(w, j), gain: this_.includes(j.id) ? 0 : gain(w, j), done: this_.includes(j.id) }));
}
export function why(w, j) { return j.done ? 'done' : left(w) <= 0 ? 'none left' : j.gain <= 0 ? 'full' : j.cost && (w.fin?.bal ?? 0) < j.cost ? 'money' : null; }
// Points your club keeps, for one pillar.
export function lift(w, k, v) { const a = ((ensure(w).add ||= {})[w.userClub] ||= {}); a[k] = Math.round(((a[k] || 0) + v) * 1000) / 1000; }
export function start(w, id) {
  const j = offers(w).find(x => x.id === id), g = ensure(w); if (!j || !inUK(w) || why(w, j)) return null;
  g.jobs = { y: w.season, club: w.userClub, left: left(w) - 1 };
  if (j.cost) CR.spend(w, j.cost, 'projects'); if (j.board && w.board) w.board.conf = clamp(w.board.conf + j.board, 0, 100);
  lift(w, j.p, j.gain);
  (g.done[w.userClub] ||= []).push({ id, y: w.season }); ensurePl(w);
  return j;
}

// ---------- the end of a season ----------
// Call once the honours are in and before clubs change leagues. T is table(w).
export function close(w, T) {
  const g = ensure(w), R = ranks(w), r = rng(`${w.seed}|grades|${w.season}`);
  g.last = { y: w.season, v: Object.fromEntries(T.map(x => [x.id, x.v])) };
  for (const id of Object.keys(R)) { g.prev[id] = R[id]; if (id !== w.userClub) g.off[id] = r2(clamp((g.off[id] ?? 4) + (r.next() - 0.45) * G.drift, 1.5, OFFMAX - 0.5)); }
}
// The clubs that swapped places: Super League money helps, and losing it hurts.
export function moved(w, up, down) { const g = ensure(w); g.off[up] = r2((g.off[up] ?? 6) + G.up); g.off[down] = r2(Math.max(1.5, (g.off[down] ?? 7) - G.down)); }
