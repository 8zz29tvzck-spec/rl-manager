// The tipping competition, in both games: pick the winner of every game in your league, against six regulars. Rules only, no DOM.
// State: w.uni.tp = { y, c, on: you have joined, n: rounds counted, p: points by person (you, then REGULARS), t: your tips this round by game number,
// x: 1 if this round counts double, xu: the double round is used, last: { r, p, best }, hot: perfect rounds this season, h: [{ y, c, p, at }] past seasons }.
import { CONFIG } from './config.js?v=20261224234711';
import { rng } from './rng.js?v=20261224234711';
import { indexed } from './club.js?v=20261224234711';
import { strength } from './career.js?v=20261224234711';
import { compRound, ladder } from './season.js?v=20261224234711';

const M = CONFIG.targets.model;
// id: [name, how they tip, pick(game) → 'h' or 'a']. A game knows h, a, p (the home side's chance), hp and ap (ladder places), mine (your club's side) and r (dice).
export const REGULARS = {
  bus: ['The bus driver', 'Always tips the home side. Has never said why.', () => 'h'],
  sums: ['Sam from accounts', 'Has a spreadsheet, and a second one that checks the first.', g => (g.p >= 0.5 ? 'h' : 'a')],
  ladder: ['The gatekeeper', 'Goes by the ladder, printed out and folded in four.', g => (g.hp <= g.ap ? 'h' : 'a')],
  nan: ['Somebody\'s nan', 'Your club every week. The rest by which jersey she would knit.', g => g.mine || (g.r.chance(0.5) ? 'h' : 'a')],
  dog: ['The club dog', 'Two bowls. Whichever is empty first.', g => (g.r.chance(0.5) ? 'h' : 'a')],
  brave: ['The apprentice', 'Picks the favourites, and then three upsets, loudly.', g => (g.r.chance(0.3) === g.p >= 0.5 ? 'a' : 'h')],
};
const KEYS = Object.keys(REGULARS), mean = L => L.reduce((a, b) => a + b, 0) / (L.length || 1);
export function state(w, c) {
  const u = w.uni; if (!u || !c) return null; let t = u.tp;
  if (!t || t.y !== w.season || t.c !== c) t = u.tp = { y: w.season, c, on: t?.on ? 1 : 0, n: 0, p: Array(KEYS.length + 1).fill(0), t: {}, x: 0, xu: 0, last: null, hot: 0, h: t?.h || [] };
  return t;
}
// This week's games: [{ i, h, a, p, hp, ap, mine }]. Your own club is always tipped for you.
export function games(w, c, club) {
  const n = compRound(w, c), rd = w.phase === 'season' && n >= 1 ? w.fx?.[c]?.[n - 1] : null; if (!rd) return [];
  return indexed(w, () => {
    const L = ladder(w, c), at = Object.fromEntries(L.map((r, i) => [r.id, i + 1])), S = {}, str = id => (S[id] ??= strength(w, id));
    return rd.map((g, i) => ({ g, i })).filter(({ g }) => g[1] !== 'BYE').map(({ g: [h, a, res], i }) => ({ i, h, a, res, p: 1 / (1 + Math.exp(-1.7 * (M.home + (str(h) - str(a)) * M.slope) / M.sd)), hp: at[h], ap: at[a], mine: h === club ? 'h' : a === club ? 'a' : '' }));
  });
}
export const tipOf = (t, g) => g.mine || t.t[g.i] || '';
export const left = (t, G) => G.filter(g => !tipOf(t, g)).length;
export function tip(w, c, v) { // 'fav', 'x2', or game and side: '3h'
  const t = state(w, c); if (!t) return; const club = w.pro ? w.players.pro.contract.clubId : w.userClub, G = games(w, c, club); t.on = 1;
  if (v === 'fav') { for (const g of G) if (!g.mine && !t.t[g.i]) t.t[g.i] = g.p >= 0.5 ? 'h' : 'a'; return; }
  if (v === 'x2') { if (!t.xu) t.x = t.x ? 0 : 1; return; }
  const i = parseInt(v, 10), g = G.find(x => x.i === i); if (g && !g.mine) t.t[i] = v.slice(-1);
}
export const names = you => [you, ...KEYS.map(k => REGULARS[k][0])];
export const table = (t, you) => { const L = names(you).map((n, i) => ({ n, i, p: t.p[i], w: t.last?.p[i] ?? null, x: i ? REGULARS[KEYS[i - 1]][1] : '' })).filter(r => r.i || t.on).sort((a, b) => b.p - a.p || a.i - b.i); L.forEach((r, k) => { r.at = k && L[k - 1].p === r.p ? L[k - 1].at : k + 1; }); return L; };
// The regulars tipped before this round was played, so its results must not show in the ladder they looked at.
function before(w, c, fn) { const rd = w.fx?.[c]?.[compRound(w, c) - 1] || [], R = rd.map(g => g[2]); rd.forEach(g => { g[2] = null; }); try { return fn(); } finally { rd.forEach((g, i) => { g[2] = R[i]; }); } }
// The round has been played, and w.round has not moved on. Anyone who forgets gets the away sides, as in every office. Returns { n, of, perfect, end } or null.
export function week(w, c, club) {
  const t = state(w, c); if (!t || w.phase !== 'season') return null; const n = compRound(w, c), G = before(w, c, () => games(w, c, club)).map(g => ({ ...g, res: w.fx[c][n - 1][g.i][2] })).filter(g => g.res); if (!G.length || t.n >= n) return null;
  const ok = (g, s) => g.res[0] === g.res[1] || (s === 'h') === g.res[0] > g.res[1], got = [G.filter(g => ok(g, tipOf(t, g) || 'a')).length], full = !left(t, G);
  KEYS.forEach((k, j) => got.push(G.filter(g => ok(g, REGULARS[k][2]({ ...g, r: rng(`${w.seed}|tip|${w.season}|${c}|${n}|${k}|${g.i}`) }))).length));
  KEYS.forEach((k, j) => { if (n === 1 + rng(`${w.seed}|tipx2|${w.season}|${c}|${k}`).int(0, (w.fx[c] || []).length - 1)) got[j + 1] *= 2; }); // everybody has one double round
  const perfect = !!t.on && full && got[0] === G.length; if (perfect) t.hot++;
  if (t.x) { got[0] *= 2; t.xu = 1; }
  got.forEach((v, i) => { t.p[i] += v; }); t.last = { r: n, p: got, of: G.length, x: t.x, wrong: G.filter(g => !ok(g, tipOf(t, g) || 'a')).map(g => (g.res[0] > g.res[1] ? [g.h, g.a] : [g.a, g.h])) }; t.n = n; t.t = {}; t.x = 0;
  const end = n >= (w.fx[c] || []).length; let at = 0;
  if (end && t.on) { at = 1 + t.p.filter((v, i) => i && v > t.p[0]).length; t.h = [{ y: w.season, c, p: t.p[0], at }, ...t.h].slice(0, 30); }
  return t.on ? { n: got[0], of: G.length, perfect, end, at, p: t.p[0] } : null;
}
// What to say about it, for the news.
export function say(x) {
  const nth = n => n + (['th', 'st', 'nd', 'rd'][n] || 'th'), L = [];
  if (x.perfect) L.push(`Tipping: a perfect round, ${x.of} from ${x.of}. You mention it to everybody.`);
  if (x.end) L.push(x.at === 1 ? `You win the tipping competition with ${x.p} points. The prize is a meat tray and a mug that says "Expert".` : `You finish ${nth(x.at)} in the tipping competition.${x.at === 7 ? ' The dog beat you.' : ''}`);
  return L;
}
