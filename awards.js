// The medal race, team of the round and stat leaders, for both games. No DOM here.
// Every regular-season match gives 3, 2 and 1 votes to its best three players. The count is public until partway
// through the season, then sealed until medal night. State: p.ss.v (votes), p.ss.sw (games suspended), w.aw.
import { CONFIG } from './config.js?v=20261224164719';
import { compRound, roundsOf } from './season.js?v=20261224164719';

const A = CONFIG.awards;
const SPOTS = { FB: 1, WG: 2, CE: 2, FE: 1, HB: 1, PR: 2, HK: 1, SR: 2, LK: 1 };
export const XIII = ['FB', 'WG', 'CE', 'CE', 'WG', 'FE', 'HB', 'PR', 'HK', 'PR', 'SR', 'SR', 'LK'];
const JERSEY = i => XIII[i - 1];
export const homeComp = w => (w.clubs[w.userClub] || w.clubs[w.players.pro?.contract.clubId])?.comp || null;
export const cutRound = comp => Math.round(roundsOf(comp) * A.sealed);
const book = w => { if (w.aw?.y !== w.season) w.aw = { y: w.season, log: [], best: {}, seal: {} }; return w.aw; };
const cur = (w, p) => (p.ss?.y === w.season ? p.ss : null);
const inComp = (w, comp) => Object.values(w.players).filter(p => cur(w, p)?.g && w.clubs[p.contract.clubId]?.comp === comp);

// Called for each regular-season first-grade match, once the players' season lines are up to date.
export function count(w, m) {
  if (m.kind !== 'round' || w.phase !== 'season') return;
  const comp = w.clubs[m.t[0].clubId]?.comp, B = book(w), home = homeComp(w);
  const L = Object.entries(m.ps).filter(([id, s]) => s.secs && s.rating != null && cur(w, w.players[id] || {})).sort((a, b) => b[1].rating - a[1].rating || b[1].tries - a[1].tries || (a[0] < b[0] ? -1 : 1));
  const top = L.slice(0, 3).map(x => x[0]); top.forEach((id, i) => { const s = w.players[id].ss; s.v = (s.v || 0) + 3 - i; });
  if (comp !== home) return;
  if (B.c !== comp) Object.assign(B, { c: comp, log: [], best: {} }); // a move to another league starts a fresh sheet
  B.log.push([compRound(w, comp), ...top]);
  for (const [id, s] of L) { const k = JERSEY(m.num[id]); if (!k || !s.started) continue; const b = B.best[k] || (B.best[k] = []); b.push([id, s.rating]); b.sort((x, y) => y[1] - x[1]); b.length = Math.min(b.length, SPOTS[k]); }
}
// Once a week, after every game and before bans tick down. Returns the team of the round if there is one.
export function week(w) {
  if (w.phase !== 'season') return null;
  const B = book(w);
  for (const p of Object.values(w.players)) if (p.susp && cur(w, p)) p.ss.sw = (p.ss.sw || 0) + 1;
  for (const c of w.comps) if (c.kind === 'senior' || !c.kind) if (compRound(w, c.id) === cutRound(c.id) && !B.seal[c.id]) B.seal[c.id] = tally(w, c.id).slice(0, 10).map(x => [x.p.id, x.v]);
  if (!Object.keys(B.best).length) return null;
  const left = Object.fromEntries(Object.entries(B.best).map(([k, l]) => [k, l.slice()]));
  B.tm = { r: compRound(w, B.c), L: XIII.map(k => left[k]?.shift() || null).filter(Boolean) }; B.best = {};
  return B.tm;
}

// A ban of two or more games rules a player out. A one-game ban ends the week it starts, so it counts once.
export const barred = p => (p.ss?.sw || 0) > A.ban;
function tally(w, comp) { return inComp(w, comp).filter(p => p.ss.v).map(p => ({ p, v: p.ss.v })).sort((a, b) => b.v - a.v || b.p.ss.rs / b.p.ss.g - a.p.ss.rs / a.p.ss.g); }
// Seasons that were under way before votes existed fall back to average match rating.
export function counted(w, comp) {
  let games = 0; for (const rd of w.fx?.[comp] || []) for (const g of rd) if (g[2] && g[1] !== 'BYE') games++;
  return games > 0 && inComp(w, comp).reduce((t, p) => t + (p.ss.v || 0), 0) >= games * 6 * 0.85;
}
export const sealed = (w, comp) => w.phase === 'season' && compRound(w, comp) > cutRound(comp);
// Votes stay hidden until medal night: every league's through the finals, and your own until you open them.
export const hidden = (w, comp) => sealed(w, comp) || (w.phase === 'finals' && !w.aw?.open) || (w.aw?.c === comp && nightReady(w));
export const standing = (w, comp) => { // what everyone can see: [player, votes]
  if (hidden(w, comp)) { const s = w.aw?.y === w.season && w.aw.seal[comp]; if (s) return s.map(([id, v]) => [w.players[id], v]).filter(x => x[0]); }
  return tally(w, comp).slice(0, 10).map(x => [x.p, x.v]);
};
export const winner = (w, comp) => (counted(w, comp) ? tally(w, comp).find(x => !barred(x.p)) || null : null);

// ---------- medal night ----------
// The sealed rounds are opened in a few envelopes, so the lead can change on the way.
export const nightReady = w => (w.phase === 'finals' || w.phase === 'post') && w.aw?.y === w.season && !w.aw.open && w.aw.c === homeComp(w) && w.aw.log.length > 20 && counted(w, w.aw.c);
export function nightSteps(comp) { const a = cutRound(comp), n = roundsOf(comp), k = A.envelopes; return Array.from({ length: k + 1 }, (_, i) => Math.round(a + (n - a) * i / k)); }
export function countTo(w, round) {
  const T = {}; for (const [r, ...ids] of w.aw.log) if (r <= round) ids.forEach((id, i) => { T[id] = (T[id] || 0) + 3 - i; });
  return Object.entries(T).map(([id, v]) => ({ p: w.players[id], v })).filter(x => x.p).sort((a, b) => b.v - a.v || (b.p.ss?.v || 0) - (a.p.ss?.v || 0));
}
// Best thirteen of the season: average rating, helped along by votes, in each player's main position.
export function teamOfYear(w, comp) {
  const min = Math.round(roundsOf(comp) * 0.55), L = inComp(w, comp).filter(p => p.ss.g >= min).map(p => [p, p.ss.rs / p.ss.g + (p.ss.v || 0) * 0.03]).sort((a, b) => b[1] - a[1]), used = new Set();
  return XIII.map(k => { const x = L.find(([p]) => p.pos[0] === k && !used.has(p.id)) || L.find(([p]) => p.pos.includes(k) && !used.has(p.id)); if (x) used.add(x[0].id); return x && [k, x[0]]; }).filter(Boolean);
}

// ---------- stat leaders ----------
export const STATS = { t: ['Tries', p => p.ss.t], pts: ['Points', p => p.ss.pts], tk: ['Tackles', p => p.ss.tk], m: ['Metres', p => Math.round(p.ss.m)], avg: ['Rating', p => p.ss.rs / p.ss.g] };
export function leaders(w, comp, key, n = 10) {
  const f = STATS[key][1], most = Math.max(0, ...inComp(w, comp).map(p => p.ss.g));
  return inComp(w, comp).filter(p => (key === 'avg' ? p.ss.g >= Math.max(1, most * 0.6) : f(p) > 0)).map(p => [p, f(p)]).sort((a, b) => b[1] - a[1] || a[0].ss.g - b[0].ss.g).slice(0, n);
}
