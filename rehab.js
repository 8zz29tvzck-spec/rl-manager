// Be a pro: weeks out injured. Choose one thing a week to do with it. Rules only, no DOM.
// State: w.pro.rh = { wk: week you last chose, r: { n, t, ch, ok } what came of it, out: weeks out so far, done: { id: times } }.
import { rng } from './rng.js?v=20261225000402';
import { me, fill, give } from './pro.js?v=20261225000402';
import { WAYS } from './data/prorehab.js?v=20261225000402';

export const open = w => !!me(w).injury && me(w).injury.weeks > 0 && w.phase !== 'post';
export const done = w => (w.pro.rh?.wk === w.pro.wk ? w.pro.rh.r : null);
// Four of the six each week, so it is not the same list every time. Nothing that would make the injury worse for certain.
export function ways(w) {
  const r = rng(`${w.seed}|rehab|${w.pro.wk}`), type = me(w).injury?.type || '', L = WAYS.filter(x => !(x.min > w.pro.tot.g) && !x.not?.test(type) && !(x.e.heal && me(w).injury.weeks < 2)), last = w.pro.rh?.last;
  return L.map(x => [x.id === last ? 2 : r.next(), x]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, x]) => x);
}
export function pick(w, id) {
  const x = open(w) && !done(w) && ways(w).find(y => y.id === id); if (!x) return null;
  const P = w.pro, S = (P.rh ||= { out: 0, done: {} }), n = (S.done[id] = (S.done[id] || 0) + 1), { ok, ch } = give(w, x.e, `rehab|${P.wk}`), L = ok || !x.no ? x.say : x.no;
  S.wk = P.wk; S.last = id; S.r = { n: x.n, t: fill(w, L[(n - 1) % L.length]), ch, ok }; return S.r;
}
// Counts the weeks out. Returns true in the week you are fit again after a long lay-off.
export function tick(w) {
  const P = w.pro, hurt = !!me(w).injury; if (hurt) { (P.rh ||= { out: 0, done: {} }).out++; return false; }
  const long = (P.rh?.out || 0) >= 5; if (P.rh) P.rh.out = 0; return long;
}
