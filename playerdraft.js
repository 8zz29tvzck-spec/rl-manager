// Player draft: before a career starts, every club in the competition gives up its squad and they pick again, one player at a time.
// Rules only, no DOM. State while it runs: { comp, club, order, seq, at, pool, squads, log, mine }. What is kept afterwards: w.uni.draft.
import { CONFIG } from './config.js?v=20261224171911';
import { rng } from './rng.js?v=20261224171911';
import { rating, squadOf, assignWages, autoPick, indexed, reindex } from './club.js?v=20261224171911';

const C = CONFIG.draft, GRADES = ['top30', 'dev', 'cup'];
export const NEED = C.need; // starters by position
const inDraft = p => GRADES.includes(p.contract.grade);
// What a player is worth to any club: how good they are now, a bit for youth, a bit less for age.
export const value = p => rating(p) + Math.max(0, C.young - p.age) * C.youth * Math.min(1, Math.max(0, p.pa - rating(p)) / 2) - Math.max(0, p.age - C.old) * C.age;

export function start(w, clubId, comp) {
  const r = rng(`${w.seed}|draft|${clubId}`), clubs = comp.clubs.slice(), order = [];
  while (clubs.length) order.push(clubs.splice(r.int(0, clubs.length - 1), 1)[0]);
  const slots = {}, pool = [];
  for (const id of order) { const sq = squadOf(w, id).filter(inDraft); slots[id] = Object.fromEntries(GRADES.map(g => [g, sq.filter(p => p.contract.grade === g).length])); for (const p of sq) pool.push(p.id); }
  // There and back again: whoever picks last in one round picks first in the next, until every list is full.
  const left = Object.fromEntries(order.map(id => [id, GRADES.reduce((s, g) => s + slots[id][g], 0)])), seq = [];
  for (let k = 0; seq.length < pool.length; k++) for (const id of k % 2 ? order.slice().reverse() : order) if (left[id]-- > 0) seq.push(id);
  pool.sort((a, b) => value(w.players[b]) - value(w.players[a]));
  const D = { comp: comp.id, club: clubId, order, seq, at: 0, pool, slots, squads: Object.fromEntries(order.map(id => [id, []])), log: [], from: Object.fromEntries(pool.map(id => [id, w.players[id].contract.clubId])), r };
  run(w, D); return D;
}
export const have = (w, D, id, pos) => D.squads[id].filter(x => w.players[x].pos[0] === pos).length;
// How much a club wants a player: worth, plus a push for an empty position, minus one for a position that is full.
export function want(w, D, id, p) {
  const pos = p.pos[0], n = have(w, D, id, pos), need = NEED[pos] || 1;
  return value(p) + (n < need ? C.gap : n >= need * 2 + 1 ? -C.full : 0);
}
export const best = (w, D, id, n = 1, noise = 0) => D.pool.slice(0, C.look).map(x => [x, want(w, D, id, w.players[x]) + (noise ? D.r.normal(0, noise) : 0)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
export const round = D => Math.floor(D.at / D.order.length) + 1;
export const mine = D => D.squads[D.club];
export const over = D => D.at >= D.seq.length || mine(D).length >= C.rounds;
function take(D, id) { const club = D.seq[D.at]; D.squads[club].push(id); D.pool.splice(D.pool.indexOf(id), 1); D.log.push([club, id]); D.at++; }
// Everyone else picks until it is your turn.
function run(w, D) { while (D.at < D.seq.length && D.seq[D.at] !== D.club) take(D, best(w, D, D.seq[D.at], 1, C.noise)[0]); }
export function pick(w, D, id) { if (over(D) || !D.pool.includes(id)) return false; D.since = D.log.length + 1; take(D, id); run(w, D); return true; }
// Your assistant picks the rest of your side.
export function auto(w, D, n = 99) { while (n-- > 0 && !over(D)) pick(w, D, best(w, D, D.club, 1, C.noise)[0]); }

// The lists fill up, everyone moves, and the wages are worked out again so that each club sits under its cap.
export function finish(w, D) {
  while (D.at < D.seq.length) take(D, best(w, D, D.seq[D.at], 1, C.noise)[0]);
  const first = D.squads[D.club].slice(0, C.rounds), top = D.log[0];
  for (const id of D.order) {
    const L = D.squads[id].map(x => w.players[x]).sort((a, b) => rating(b) - rating(a)), S = D.slots[id];
    L.forEach((p, i) => { p.contract.clubId = id; p.contract.grade = i < S.top30 ? 'top30' : i < S.top30 + S.dev ? 'dev' : 'cup'; if (p.next && !w.clubs[p.next.clubId]?.joins) delete p.next; });
    Object.assign(w.clubs[id].tac, { captain: null, goalKicker: null, kicker: null });
  }
  reindex(w); assignWages(w, new Set(D.order)); indexed(w, () => D.order.forEach(id => autoPick(w, id)));
  w.uni.draft = { y: w.season, comp: D.comp, club: D.club, spot: D.order.indexOf(D.club) + 1, mine: first, first: top };
  return w.uni.draft;
}
