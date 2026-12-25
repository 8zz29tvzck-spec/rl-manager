// Knockout football outside the league: the Challenge Cup, and the World Club Challenge between the two champions.
// Ties are midweek games in a league week. Yours comes up before the league game, and the week moves on after both.
import { CONFIG } from './config.js?v=20261225000756';
import { rng } from './rng.js?v=20261225000756';

const C = CONFIG.cup, OUT = ['CAT', 'TOU']; // the French clubs are not in it
const pair = L => { const out = []; for (let i = 0; i + 1 < L.length; i += 2) out.push([L[i], L[i + 1]]); return out; };
const inSL = (w, id) => w.clubs[id]?.comp === 'SL';
export const cupClub = (w, id) => ['SL', 'CH'].includes(w.clubs[id]?.comp) && !OUT.includes(id);
export const winner = t => (t.res ? (t.res[0] > t.res[1] ? t.h : t.a) : null);
export const loser = t => (t.res ? (t.res[0] > t.res[1] ? t.a : t.h) : null);
export const roundName = k => C.names[k];

// The draw: sixteen in the fourth round, where the lower Super League clubs come in, and the top eight join the eight winners in the fifth.
export function ensureCup(w) {
  if (w.cup?.y === w.season) return w.cup;
  const hist = w.cup?.hist || [], late = w.phase !== 'pre' && (w.phase !== 'season' || w.round > C.rounds[0]); w.cup = { y: w.season, cc: [], top: [], hist, wcc: null };
  if (w.phase !== 'pre' && (w.phase !== 'season' || w.round > C.wcc.round)) w.cup.nowcc = 1; else {
    const P = c => (w.honours || []).find(h => h.season === w.season - 1 && h.comp === c)?.premiers || (w.season === C.wcc.first.season ? C.wcc.first[c] : null), h = P('SL'), a = P('NRL');
    if (h && a && w.clubs[h] && w.clubs[a]) w.cup.wcc = { h, a, res: null, ground: w.season === C.wcc.first.season ? C.wcc.first.ground : w.clubs[h].ground };
  }
  if (late) { w.cup.skip = 1; return w.cup; }
  const r = rng(`${w.seed}|cup|${w.season}`), by = L => L.map(id => [id, (w.clubs[id].rep || 10) + r.next() * 1.5]).sort((x, y) => y[1] - x[1]).map(x => x[0]), of = c => by(w.comps.find(x => x.id === c).clubs.filter(id => cupClub(w, id)));
  const sl = of('SL'), top = sl.slice(0, 8), low = sl.slice(8, 16), ch = of('CH'); let rest = ch.slice(0, 16 - low.length);
  const me = w.userClub || w.players.pro?.contract.clubId; if (ch.includes(me) && !rest.includes(me)) rest = [...rest.slice(0, -1), me]; // your club gets through the early rounds
  w.cup.top = top; w.cup.cc.push(draw(w, r, [...low, ...rest], 0)); return w.cup;
}
// Out of the hat. A club from the lower division gets the home game.
function draw(w, r, ids, k) {
  const L = ids.map(id => [r.next(), id]).sort((x, y) => x[0] - y[0]).map(x => x[1]), at = C.neutral.filter(([, id]) => !L.includes(id)); r.next();
  return pair(L).map(([a, b], i) => { const [h, x] = !inSL(w, a) || inSL(w, b) ? [a, b] : [b, a]; return { h, a: x, res: null, ...(k === 4 ? { ground: C.final } : k === 3 ? { ground: at[i % at.length][0] } : {}) }; });
}
// Games on this week: [tie, round index], where the World Club Challenge is round -1.
function on(w) {
  if (w.phase !== 'season') return []; const c = ensureCup(w), k = C.rounds.indexOf(w.round), out = [];
  if (w.round === C.wcc.round && c.wcc) out.push([c.wcc, -1]); if (k >= 0 && !c.skip) for (const t of c.cc[k] || []) out.push([t, k]); return out;
}
const tag = k => (k < 0 ? 'World Club Challenge' : `Challenge Cup ${C.names[k]}`);
const fixOf = (w, [t, k]) => ({ cup: true, k, comp: k < 0 ? 'WCC' : 'CC', tag: tag(k), home: t.h, away: t.a, round: w.round, i: k < 0 ? 0 : w.cup.cc[k].indexOf(t), ground: t.ground || w.clubs[t.h].ground, neutral: k >= 3, res: t.res });
export function tieFor(w, id) { if (!id || (w.phase !== 'season')) return null; const x = on(w).find(([t]) => !t.res && (t.h === id || t.a === id)); return x ? fixOf(w, x) : null; }
export const open = w => on(w).filter(([t]) => !t.res).map(x => fixOf(w, x));
const tieOf = (w, f) => (f.k < 0 ? w.cup.wcc : w.cup.cc[f.k][f.i]);
export const seed = (w, f) => `${w.seed}|${w.season}|${f.comp}|${f.k}|${f.i}`;
// Stores a result. When the round is complete the next one is drawn. Returns { news, media }.
export function store(w, f, res) {
  const t = tieOf(w, f), c = w.cup, news = [], media = []; t.res = res; const W = w.clubs[winner(t)], L = w.clubs[loser(t)], sc = `${Math.max(res[0], res[1])}–${Math.min(res[0], res[1])}`;
  if (f.k < 0) { c.hist.unshift({ y: w.season, k: 'wcc', w: W.id, l: L.id, sc }); media.push(`${W.name} are world club champions, ${sc} over ${L.name}`); return { news, media }; }
  const T = c.cc[f.k]; if (!inSL(w, W.id) && inSL(w, L.id)) media.push(`Cup shock: ${W.name} knock out ${L.name} ${sc}`);
  if (f.k === 4) { c.hist.unshift({ y: w.season, k: 'cc', w: W.id, l: L.id, sc }); media.push(`${W.name} win the Challenge Cup, ${sc} over ${L.name}`); }
  else if (T.every(x => x.res)) { const ids = [...T.map(winner), ...(f.k === 0 ? c.top : [])]; c.cc.push(draw(w, rng(`${w.seed}|cup|${w.season}|${f.k + 1}`), ids, f.k + 1)); }
  c.hist.length = Math.min(c.hist.length, 40); return { news, media };
}
// How a club stands in this year's cup: { t, next, alive, won } or null when it is not a cup club or the cup is not on.
export function standing(w, id) {
  const c = w.cup; if (c?.y !== w.season || c.skip || !cupClub(w, id)) return null;
  const k = c.cc.length - 1, T = c.cc[k] || [], t = T.find(x => x.h === id || x.a === id), beat = c.cc.flat().find(x => x.res && loser(x) === id);
  if (beat) return { alive: false, k: c.cc.findIndex(R => R.includes(beat)), t: beat }; if (k === 4 && t?.res) return { alive: false, won: true, k, t };
  if (t && !t.res) return { alive: true, k, t, wk: C.rounds[k] }; if (!t && c.top.includes(id)) return { alive: true, k: 1, bye: true, wk: C.rounds[1] };
  return t ? { alive: true, k: k + 1, wait: true, wk: C.rounds[k + 1] } : null; // through, and waiting for the draw
}
export const trophies = (w, id) => (w.cup?.hist || []).filter(h => h.w === id);
