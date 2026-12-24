// Power rankings: how good each side looks right now, and how the rest of the season might go. Worked out from the results each time, never stored.
import { CONFIG } from './config.js?v=20261224230932';
import { rng } from './rng.js?v=20261224230932';
import { indexed } from './club.js?v=20261224230932';
import { strength } from './career.js?v=20261224230932';
import { ladder } from './season.js?v=20261224230932';

const C = CONFIG.rankings, M = CONFIG.targets.model, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mean = L => L.reduce((a, b) => a + b, 0) / (L.length || 1);
// Points better or worse than an average side in this competition, after round n.
function form(w, comp, str, n) {
  const avg = mean(Object.values(str)), out = {};
  for (const id of comp.clubs) {
    const G = []; (w.fx[comp.id] || []).slice(0, n).forEach((rd, i) => { const g = rd.find(x => x[2] && x[1] !== 'BYE' && (x[0] === id || x[1] === id)); if (!g) return; const home = g[0] === id, opp = home ? g[1] : g[0], m = (g[2][0] - g[2][1]) * (home ? 1 : -1); G.push({ i, m, v: clamp(m, -C.cap, C.cap) - (home ? 1 : -1) * M.home + (str[opp] - avg) * M.slope }); });
    const wt = G.map(g => C.fade ** (G.at(-1).i - g.i)), seen = wt.reduce((a, b) => a + b, 0), got = G.reduce((s, g, k) => s + g.v * wt[k], 0), base = (str[id] - avg) * M.slope;
    out[id] = { id, v: (base * C.squad + got) / (C.squad + seen), base, G };
  }
  return out;
}
const run = (G, won) => { let n = 0; for (let k = G.length - 1; k >= 0 && (won ? G[k].m > 0 : G[k].m < 0); k--) n++; return n; };
function word(x, n) {
  const W = run(x.G, true), L = run(x.G, false), big = x.G.at(-1)?.m || 0, luck = x.pos - x.at;
  return W >= 4 ? `${W} wins in a row.` : L >= 4 ? `${L} defeats in a row.` : big >= 30 ? `Won their last game by ${big}.` : big <= -30 ? `Lost their last game by ${-big}.` : luck >= 5 ? 'Better than the ladder says.' : luck <= -5 ? 'The ladder flatters them.'
    : x.was - x.at >= 3 ? 'Climbing fast.' : x.at - x.was >= 3 ? 'Sliding.' : x.base - x.v > 6 ? 'Should be doing better with this squad.' : x.v - x.base > 6 ? 'Getting more out of this squad than anyone expected.' : x.at <= Math.ceil(n / 4) ? 'Among the best on form.' : x.at > n - Math.ceil(n / 4) ? 'Struggling.' : 'Holding steady.';
}
// The table for a competition, best first, or null before enough games to say anything. finals: how often they made it, out of 100, when the rest of the season was played C.runs times.
export function table(w, compId) {
  const comp = w.comps.find(c => c.id === compId), rds = w.fx?.[compId] || [], n = rds.filter(rd => rd.some(g => g[2] && g[1] !== 'BYE')).length; if (n < C.from) return null;
  return indexed(w, () => {
    const str = Object.fromEntries(comp.clubs.map(id => [id, strength(w, id)])), now = form(w, comp, str, n), was = form(w, comp, str, n - 1), order = F => Object.values(F).sort((a, b) => b.v - a.v).map(x => x.id), A = order(now), B = order(was), L = ladder(w, compId), pos = Object.fromEntries(L.map((r, i) => [r.id, i + 1]));
    const left = rds.flatMap(rd => rd.filter(g => !g[2])), spots = CONFIG.season.finals[compId] || 6, byes = CONFIG.season.byePoints[compId] || 0, r = rng(`${w.seed}|power|${w.season}|${compId}|${n}`), hit = {}, top = {}, open = !comp.groups && w.phase === 'season' && left.length > 0;
    if (open) for (let k = 0; k < C.runs; k++) {
      const T = Object.fromEntries(L.map(x => [x.id, x.pts + (x.pf - x.pa) / 1000])); // points difference breaks ties
      const real = Object.fromEntries(comp.clubs.map(id => [id, now[id].v + r.normal(0, C.doubt)])); // nobody is exactly as good as the ranking says
      for (const [h, a] of left) { if (a === 'BYE') { T[h] += byes; continue; } const m = real[h] - real[a] + M.home + r.normal(0, M.sd); T[m > 0 ? h : a] += 2; T[h] += m / 1000; T[a] -= m / 1000; }
      const E = Object.keys(T).sort((a, b) => T[b] - T[a]); E.slice(0, spots).forEach(id => { hit[id] = (hit[id] || 0) + 1; }); top[E[0]] = (top[E[0]] || 0) + 1;
    }
    const pc = v => Math.round((v || 0) / C.runs * 100);
    const rows = A.map((id, i) => { const x = { ...now[id], at: i + 1, was: B.indexOf(id) + 1, pos: pos[id] }; return { id, at: x.at, move: n > C.from ? x.was - x.at : 0, pos: x.pos, form: x.G.slice(-5).map(g => (g.m > 0 ? 'W' : g.m < 0 ? 'L' : 'D')), say: word(x, A.length), finals: open ? pc(hit[id]) : null, first: open ? pc(top[id]) : null }; });
    return { rows, round: n, spots, open };
  });
}
