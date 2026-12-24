// The big days: what a fixture is part of, and where it is played. The draw itself is made in season.js.
import { DAYS, GRAND, FEATURE, SETS } from './data/occasions.js?v=20261224181039';

const same = (p, a, b) => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a);
// The occasion for a league game: comp, round (from 1), its place in the round, home and away. Null for an ordinary week.
export function dayFor(w, comp, r, i, h, a) {
  const d = (DAYS[comp] || []).find(d => d.r === r && (!d.only || d.only === w.season) && (d.all || (d.first && i < d.first) || d.pairs?.some(p => same(p, h, a)) || (d.rivals && SETS[comp].pairs.some(p => same(p, h, a)))));
  return d ? { occ: { name: d.name, note: d.note, crowd: d.crowd || 1 }, ...(d.ground ? { ground: d.ground, neutral: !d.home?.includes(h) } : {}) } : null;
}
// A grand final is played at the game's biggest ground, whoever finished higher.
export const grand = (comp, tag) => (tag === 'Grand final' && GRAND[comp] ? { ground: GRAND[comp], neutral: true } : null);
// Games placed on a set round this season: { round: [[home, away], ...] }, only between clubs in the competition.
export function placed(season, comp, ids) {
  const src = FEATURE[season]?.[comp] || FEATURE.every[comp] || {}, out = {};
  for (const [r, L] of Object.entries(src)) { const ok = L.filter(p => p.every(id => ids.includes(id))); if (ok.length) out[r] = ok; }
  return out;
}
