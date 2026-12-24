// The season in review: what actually happened, picked out of your own results. Rules only, no DOM.
import { CONFIG } from './config.js?v=20261224161313';
import { squadOf, rating } from './club.js?v=20261224161313';
import { ladderOf, posIn } from './season.js?v=20261224161313';
import { isDerby } from './hooks.js?v=20261224161313';
import * as CR from './career.js?v=20261224161313';
import * as TG from './targets.js?v=20261224161313';

const M = CONFIG.targets.model;

// Every game your club played this season, in order. mu is the margin the two squads would lead you to expect.
export function games(w, id = w.userClub) {
  const comp = w.clubs[id].comp, out = [], mine = CR.strength(w, id);
  const put = (h, a, res, at) => { if (!res || a === 'BYE' || (h !== id && a !== id)) return; const home = h === id, opp = home ? a : h; out.push({ ...at, opp, home, us: home ? res[0] : res[1], them: home ? res[1] : res[0], gp: !!res[2], mu: (mine - CR.strength(w, opp)) * M.slope + (at.final ? 0 : home ? M.home : -M.home) }); };
  (w.fx?.[comp] || []).forEach((rd, i) => rd.forEach(([h, a, res]) => put(h, a, res, { at: `Round ${i + 1}`, n: i + 1 })));
  (w.finals?.[comp] || []).forEach(t => put(t.h, t.a, t.res, { at: t.tag, n: 100 + t.wk, final: true }));
  return out;
}

// Your ladder place after every round.
export function journey(w, id = w.userClub) {
  const c = w.clubs[id], comp = c.comp, bye = CONFIG.season.byePoints[comp] ?? 0, T = {}, out = [];
  for (const x of w.comps.find(k => k.id === comp).clubs) if (!c.group || w.clubs[x].group === c.group) T[x] = [0, 0];
  for (const rd of w.fx?.[comp] || []) {
    if (!rd.some(g => g[2])) break;
    for (const [h, a, res] of rd) {
      if (a === 'BYE') { if (T[h]) T[h][0] += bye; continue; } if (!res) continue;
      const m = res[0] - res[1]; for (const [x, d] of [[h, m], [a, -m]]) if (T[x]) { T[x][0] += d > 0 ? 2 : d ? 0 : 1; T[x][1] += d; }
    }
    out.push(Object.entries(T).filter(([x, v]) => x !== id && (v[0] > T[id][0] || (v[0] === T[id][0] && v[1] > T[id][1]))).length + 1);
  }
  return out;
}

const streak = (G, won) => { let best = null, cur = []; for (const g of [...G, null]) { if (g && (won ? g.us > g.them : g.us < g.them)) cur.push(g); else { if (cur.length > (best?.length || 0)) best = cur; cur = []; } } return best; };
const sc = g => `${g.us}–${g.them}`;

// Up to six moments, in the order they happened. Each game is used once.
export function moments(w) {
  const G = games(w), used = new Set(), out = [], sh = id => w.clubs[id].short;
  const add = (g, k, t) => { if (!g || used.has(g)) return; used.add(g); out.push({ n: g.n, at: g.at, k, t }); };
  const wins = G.filter(g => g.us > g.them), losses = G.filter(g => g.us < g.them), odd = g => g.us - g.them - g.mu;
  const gf = G.find(g => g.at === 'Grand final'), end = G.filter(g => g.final).at(-1);
  if (gf) add(gf, gf.us > gf.them ? 'top' : 'bad', gf.us > gf.them ? `Beat ${sh(gf.opp)} ${sc(gf)} in the grand final. Premiers.` : `Lost the grand final to ${sh(gf.opp)}, ${sc(gf)}.`);
  else if (end) add(end, 'bad', `The season ended against ${sh(end.opp)}, ${sc(end)}.`);
  const best = wins.slice().sort((a, b) => odd(b) - odd(a))[0]; if (best) add(best, 'good', best.mu < -4 ? `Nobody picked you, and you beat ${sh(best.opp)} ${sc(best)}.` : `The best of you: ${sh(best.opp)} beaten ${sc(best)}.`);
  const worst = losses.slice().sort((a, b) => odd(a) - odd(b))[0]; add(worst, 'bad', worst && (worst.them - worst.us >= 20 ? `The low point, ${sc(worst)} against ${sh(worst.opp)}.` : `The one that got away: ${sh(worst.opp)}, ${sc(worst)}.`));
  const up = streak(G, true), dn = streak(G, false);
  if (up?.length >= 3) out.push({ n: up.at(-1).n + 0.5, at: `${up[0].at} to ${up.at(-1).at.toLowerCase().replace(/^round /, '')}`, k: 'good', t: `${up.length} wins in a row.` });
  if (dn?.length >= 4) out.push({ n: dn.at(-1).n + 0.5, at: `${dn[0].at} to ${dn.at(-1).at.toLowerCase().replace(/^round /, '')}`, k: 'bad', t: `${dn.length} defeats in a row.` });
  const close = wins.filter(g => !used.has(g) && (g.gp || g.us - g.them <= 2)).at(-1); add(close, 'good', close && `Held your nerve against ${sh(close.opp)}, ${sc(close)}${close.gp ? ' in golden point' : ''}.`);
  const derby = G.filter(g => !used.has(g) && !g.final && g.us !== g.them && isDerby(w, w.userClub, g.opp)).sort((a, b) => Math.abs(b.us - b.them) - Math.abs(a.us - a.them))[0];
  if (out.length < 6) add(derby, derby?.us > derby?.them ? 'good' : 'bad', derby && `${derby.us > derby.them ? 'Took' : 'Dropped'} the derby with ${sh(derby.opp)}, ${sc(derby)}.`);
  return out.sort((a, b) => a.n - b.n).slice(0, 7);
}

const last = p => p.history?.at(-1);
export function people(w) {
  const sq = squadOf(w, w.userClub).filter(p => p.ss?.y === w.season && p.ss.g > 0), avg = p => p.ss.rs / p.ss.g, out = [];
  const add = (l, p, t) => { if (p) out.push({ l, id: p.id, n: p.name, t }); };
  const best = sq.filter(p => p.ss.g >= 6).sort((a, b) => avg(b) - avg(a))[0]; add('Best player', best, best && `${avg(best).toFixed(1)} average over ${best.ss.g} games`);
  const t = sq.slice().sort((a, b) => b.ss.t - a.ss.t)[0]; if (t?.ss.t >= 3) add('Most tries', t, `${t.ss.t} in ${t.ss.g} games`);
  const up = sq.filter(p => last(p) && last(p).season === w.season - 1).map(p => [p, rating(p) - last(p).ca]).sort((a, b) => b[1] - a[1])[0]; if (up?.[1] >= 0.4) add('Most improved', up[0], `Up ${up[1].toFixed(1)} to ${rating(up[0]).toFixed(1)}`);
  const kid = sq.filter(p => p.age <= 21 && p.ss.g >= 3 && !p.history?.some(h => h.g) && (p.career?.g || 0) <= p.ss.g).sort((a, b) => avg(b) - avg(a))[0]; add('New face', kid, kid && `${kid.age}, with ${kid.ss.g} games in a first season`);
  return out;
}

// What is waiting: the reasons to start the next season.
export function next(w) {
  const sq = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior').sort((a, b) => rating(b) - rating(a)), out = [], uc = w.clubs[w.userClub], G = games(w), end = G.filter(g => g.final && g.us < g.them).at(-1);
  if (end) out.push(`${w.clubs[end.opp].name} ended your season. You will meet again.`);
  const star = sq.slice(0, 8).find(p => p.contract.ends === w.season + 1 && !p.next); if (star) out.push(`${star.name} has one year left on the deal.`);
  const old = sq.slice(0, 10).find(p => p.age >= 32); if (old) out.push(`${old.name} is ${old.age}. How many more?`);
  const kid = squadOf(w, w.userClub).filter(p => p.age <= 20 && p.pa >= 15).sort((a, b) => b.pa - a.pa)[0]; if (kid) out.push(`${kid.name}, ${kid.age}, is on the way up.`);
  if (w.board.conf < 40) out.push('The board wants to see something soon.');
  const cut = CONFIG.season.finals[uc.comp], pos = posIn(w, uc.id); if (!G.some(g => g.final) && pos > cut && pos <= cut + 3) out.push(`${pos - cut === 1 ? 'One place' : `${pos - cut} places`} short of the finals.`);
  return out.slice(0, 3);
}

export function book(w) {
  const G = games(w), L = ladderOf(w, w.userClub), h = (w.honours || []).find(x => x.season === w.season && x.comp === w.clubs[w.userClub].comp), sum = k => G.reduce((s, g) => s + g[k], 0);
  const ch = (w.uni?.log || []).find(x => x.k === 'chapter' && x.s === w.season)?.t || '', cut = ch.search(/[.?!]/);
  return {
    title: cut > 0 ? ch.slice(0, cut + (ch[cut] === '.' ? 0 : 1)) : `The ${w.season} season`, pos: posIn(w, w.userClub), of: L.length, rank: w.board?.rank, target: w.board?.target,
    w: G.filter(g => g.us > g.them).length, l: G.filter(g => g.us < g.them).length, d: G.filter(g => g.us === g.them).length, f: sum('us'), a: sum('them'),
    path: journey(w), moments: moments(w), people: people(w), next: next(w), targets: TG.tally(w), won: h?.premiers === w.userClub, coy: h?.coy || null, final: !!w.clubs[w.userClub] && CONFIG.season.finals[w.clubs[w.userClub].comp],
  };
}

// The night itself. Works for the coach's club and for a pro's.
export function champs(w, id) {
  const comp = w.comps.find(c => c.id === w.clubs[id].comp), gf = (w.finals?.[comp.id] || []).find(t => t.tag === 'Grand final' && t.res); if (!gf) return null;
  const home = gf.h === id, titles = (w.honours || []).filter(h => h.comp === comp.id && h.premiers === id).length;
  const side = squadOf(w, id).filter(p => p.ss?.y === w.season && p.ss.g > 0).sort((a, b) => (b.id === 'pro') - (a.id === 'pro') || b.ss.g - a.ss.g).slice(0, 17); // you always make the list
  return { club: id, comp: comp.short || comp.name, opp: home ? gf.a : gf.h, us: gf.res[home ? 0 : 1], them: gf.res[home ? 1 : 0], gp: !!gf.res[2], titles, side: side.map(p => [p.id, p.name, p.ss.g]) };
}
