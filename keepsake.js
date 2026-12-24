// Derby trophies: every pair of old rivals plays for a silly thing that has changed hands for years. Used by both games. Rules only, no DOM.
// State: w.uni.ks = { 'AAA|BBB': { by: holder, y: since, n: wins in a row, log: [[season, winner, 'score', loser]] } }. Only league games count, never finals. A draw leaves it where it is.
import { rng } from './rng.js?v=20261224232616';
import { DERBIES } from './hooks.js?v=20261224232616';
import { KEEPS } from './data/keeps.js?v=20261224232616';

const men = (w, id) => (w.clubs[id]?.gender === 'F' ? id.replace(/W$/, '') : id);
const find = (w, a, b) => { const x = men(w, a), y = men(w, b); return DERBIES.findIndex(([p, q]) => (p === x && q === y) || (p === y && q === x)); };
const key = (a, b) => [a, b].sort().join('|');
// The trophy between two clubs, or null if they are not old rivals. Before their first derby in this world somebody already holds it.
export function between(w, a, b) {
  const i = a && b && w.uni && w.clubs[a] && w.clubs[b] ? find(w, a, b) : -1; if (i < 0) return null; const k = key(a, b);
  const deal = rng(`${w.seed}|keeps`).int(0, KEEPS.length - 1), [n, x] = KEEPS[(deal + i * 7) % KEEPS.length], r = rng(`${w.seed}|keep|${k}`), now = w.uni.ks?.[k];
  return { k, name: n, x, a, b, ...(now || { by: r.pick(k.split('|')), y: 2026 - r.int(0, 3), n: 1, log: [] }) };
}
const the = n => n[0].toLowerCase() + n.slice(1);
export const rivals = (w, id) => Object.keys(w.clubs).filter(o => o !== id && w.clubs[o].comp === w.clubs[id].comp && w.clubs[o].gender === w.clubs[id].gender && find(w, id, o) >= 0);
export const all = (w, id) => rivals(w, id).map(o => between(w, id, o));
export const held = (w, id) => all(w, id).filter(t => t.by === id);
// One line before the game.
export function stake(w, club, opp) {
  const t = between(w, club, opp); if (!t) return ''; const me = t.by === club;
  return `You play for ${the(t.name)}. ${me ? 'You' : 'They'} have had it since ${t.y}.`;
}
// After a round. Returns what to tell somebody at that club: { t, won: 1 took it, 2 kept it, -1 lost it, 0 still theirs } or null.
export function week(w, results, club) {
  if (!w.uni) return null; let out = null;
  for (const x of results || []) {
    if (x.final || x.cup || x.hs === x.as) continue; const t = between(w, x.h, x.a); if (!t) continue;
    const win = x.hs > x.as ? x.h : x.a, lose = win === x.h ? x.a : x.h, same = t.by === win, s = `${Math.max(x.hs, x.as)}–${Math.min(x.hs, x.as)}`;
    const T = ((w.uni.ks ||= {})[t.k] = { by: win, y: same ? t.y : w.season, n: same ? t.n + 1 : 1, log: [[w.season, win, s, lose], ...t.log].slice(0, 8) });
    if (club !== win && club !== lose) continue; const o = w.clubs[club === win ? lose : win].short, n = the(t.name);
    out = club === win ? { won: same ? 2 : 1, t: same ? `You keep ${n}, after beating ${o} ${s}. That is ${T.n} in a row.` : `You take ${n} off ${o}, ${s}. It is going on the shelf.` }
      : { won: same ? 0 : -1, t: same ? `${o} beat you ${s} and still have ${n}. They sent a picture of it.` : `${o} beat you ${s} and leave with ${n}. There is a clean patch on the shelf where it was.` };
  }
  return out;
}
