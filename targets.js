// Short-term targets: you pick one of three, from safe to bold, and your next few games decide it.
// The chance shown comes from the opponents you are about to meet. State: w.pl.hk.obj (running) and w.pl.hk.opts (to choose from).
import { CONFIG } from './config.js?v=20261224234711';
import { rng } from './rng.js?v=20261224234711';
import { compRound } from './season.js?v=20261224234711';
import { squadOf, available } from './club.js?v=20261224234711';
import { ensurePl } from './pers.js?v=20261224234711';
import * as CR from './career.js?v=20261224234711';
import * as CO from './coach.js?v=20261224234711';

const T = CONFIG.targets, M = T.model;
export const TIERS = ['Safe', 'Solid', 'Bold'];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hkOf = w => { const pl = ensurePl(w); return pl.hk || (pl.hk = {}); };
const cdf = z => 1 / (1 + Math.exp(-1.702 * z)); // close enough to the normal curve
const num = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] || String(n);

// Your next games in this competition: how many points better you should be, home or away, and if theirs is the stronger squad.
export function ahead(w, from) {
  const id = w.userClub, comp = w.clubs[id].comp, mine = CR.strength(w, id), out = [];
  for (const rd of (w.fx?.[comp] || []).slice(from - 1)) {
    const g = rd.find(x => x[0] === id || x[1] === id); if (!g || g[1] === 'BYE' || g[2]) continue;
    const home = g[0] === id, gap = mine - CR.strength(w, home ? g[1] : g[0]);
    out.push({ mu: gap * M.slope + (home ? M.home : -M.home), home, up: gap < -0.15 });
    if (out.length === 4) break;
  }
  return out;
}
const atLeast = (ps, need) => { let d = [1]; for (const p of ps) d = Array.from({ length: d.length + 1 }, (_, i) => (d[i] || 0) * (1 - p) + (d[i - 1] || 0) * p); return d.slice(need).reduce((a, b) => a + b, 0); };
const my = g => M.points + g.mu / 2, their = g => M.points - g.mu / 2;
// kind: [chance in one game, counts this game, wording(need, of)]
const inNext = of => (of === 1 ? 'this week' : `in the next ${num(of)} games`);
const KINDS = {
  won: [g => cdf(g.mu / M.sd), (n, of) => (n === of ? (n === 1 ? 'Win your next game' : `Win your next ${num(n)} games`) : `Win ${num(n)} of the next ${num(of)} games`)],
  big: [g => cdf((g.mu - 12.5) / M.sd), (n, of) => `Win by 13 or more ${inNext(of)}`, 1],
  tight: [g => cdf((12.5 - their(g)) / M.spread), (n, of) => `Hold a side to 12 points or fewer ${inNext(of)}`, 1],
  high: [g => cdf((my(g) - 29.5) / M.spread), (n, of) => `Score 30 points in a game ${inNext(of)}`, 1],
  half: [g => cdf(g.mu / 2 / M.half), (n, of) => (n === of ? `Lead at half-time in the next ${num(of)} games` : `Lead at half-time in ${num(n)} of the next ${num(of)} games`)],
  away: [g => (g.home ? 0 : cdf(g.mu / M.sd)), (n, of) => `Win an away game ${inNext(of)}`, 1],
  strong: [g => (g.up ? cdf(g.mu / M.sd) : 0), (n, of) => `Beat a side with a stronger squad ${inNext(of)}`, 1],
};
function candidates(w, from) {
  const G = ahead(w, from), out = [];
  for (let of = 1; of <= G.length; of++) {
    const L = G.slice(0, of);
    for (const [k, [f, text, most]] of Object.entries(KINDS)) for (let need = 1; need <= Math.min(of, most || 4); need++) out.push({ k, need, of, text: text(need, of), p: atLeast(L.map(f), need) });
    if (of < 2 || of > 3) continue;
    const mine = L.reduce((s, g) => s + my(g), 0), theirs = L.reduce((s, g) => s + their(g), 0), sd = M.spread * Math.sqrt(of);
    for (let v = 20; v <= 140; v += 10) { out.push({ k: 'pts', need: v, of, text: `Score ${v} points across the next ${num(of)} games`, p: cdf((mine - v + 0.5) / sd) }); out.push({ k: 'few', need: v, of, text: `Concede ${v} points or fewer across the next ${num(of)} games`, p: cdf((v + 0.5 - theirs) / sd) }); }
  }
  // giving youth a go is up to you, so there is no chance to show
  const kids = squadOf(w, w.userClub).filter(p => p.age <= 21 && p.contract.grade !== 'junior' && available(p)).length, need = 6;
  if (G.length >= 3 && kids >= 2) out.push({ k: 'kids', need, of: 3, text: `Give players 21 and under ${num(need)} games between them in the next three weeks`, p: null });
  return out;
}
// Puts three targets in front of you, if there are enough games left to judge them.
export function offer(w, from) {
  const hk = hkOf(w); hk.opts = null;
  if (!w.userClub || w.phase !== 'season') return;
  const all = candidates(w, from), r = rng(`${w.seed}|target|${w.season}|${hk.objN || 0}`), out = [], old = hk.objLast || '';
  T.band.forEach(([lo, hi], t) => {
    let L = all.filter(o => (o.p === null ? t === 1 : o.p >= lo && o.p <= hi) && o.text !== old && !out.some(x => x.k === o.k)); if (!L.length) return;
    const kinds = [...new Set(L.map(o => o.k))], k = r.pick(kinds); L = L.filter(o => o.k === k); // each kind is as likely as the next, however many versions fit
    { const o = r.pick(L); out.push({ ...o, p: o.p === null ? null : Math.round(o.p * 100) / 100, t }); }
  });
  if (out.length) { hk.opts = out; hk.objN = (hk.objN || 0) + 1; }
}
export const running = w => hkOf(w).obj || null;
export const choices = w => (w.phase === 'season' && !hkOf(w).obj && hkOf(w).opts) || null;
export function pick(w, i) { const hk = hkOf(w), o = hk.opts?.[i]; if (!o || hk.obj) return false; hk.obj = { ...o, n: 0, got: 0 }; hk.objLast = o.text; hk.opts = null; return true; }

const worth = o => { const t = o.t ?? 1; return { up: T.up[t], down: T.down[t], xp: T.xp[t] }; }; // targets from older saves count as solid
// Judges the running target on this week's game, then offers the next three. If you did not choose, the safe one runs.
export function week(w, res) {
  const news = [], hk = hkOf(w); hk.done = null;
  if (!w.userClub || w.phase !== 'season') return news;
  const played = res && typeof res.for === 'number', comp = w.clubs[w.userClub].comp;
  if (played && !hk.obj && hk.opts) pick(w, 0);
  if (hk.obj && played) {
    const o = hk.obj, m = res.for - res.against, f = w.pl.mt || {}, V = worth(o); o.n++;
    o.got += { won: m > 0, big: m >= 13, tight: res.against <= 12, low: res.against <= 18, high: res.for >= 30, half: f.htU > f.htT, away: m > 0 && !res.home, strong: m > 0 && CR.strength(w, res.opp) > CR.strength(w, w.userClub) + 0.15,
      pts: res.for, few: res.against, kids: Object.keys(res.ratings || {}).filter(id => w.players[id]?.age <= 21 && w.players[id].contract.clubId === w.userClub).length }[o.k || 'won'] * 1;
    const left = o.of - o.n, few = o.k === 'few', ok = few ? !left && o.got <= o.need : o.got >= o.need, dead = few ? o.got > o.need : !left || (!['pts', 'kids'].includes(o.k) && o.got + left < o.need);
    if (ok || dead) {
      const d = ok ? V.up : -V.down; if (w.board) w.board.conf = clamp(w.board.conf + d, 0, 100);
      const xp = ok ? Math.round(V.xp * (1 + CO.has(w, 'goal'))) : 0; CO.earn(w, [['Target met', xp]]);
      news.push(ok ? `Target met: ${o.text}. The board is pleased.` : `Target missed: ${o.text}. The board expected better.`);
      hk.done = { ok, text: o.text, d, xp }; hk.obj = null; const y = hk.objY?.y === w.season ? hk.objY : (hk.objY = { y: w.season, ok: 0, n: 0 }); y.n++; if (ok) { y.ok++; hk.objMet = (hk.objMet || 0) + 1; }
    }
  }
  if (!hk.obj && (!hk.opts || played)) offer(w, compRound(w, comp) + 1);
  return news;
}
export const done = w => hkOf(w).done || null; // how the target ended this week, for the results page
export const tally = w => (hkOf(w).objY?.y === w.season ? hkOf(w).objY : null);
export const stake = o => { const V = worth(o); return `Board +${V.up}, or −${V.down} if you miss. ${V.xp} experience.`; };
export const odds = o => (o.p === null || o.p === undefined ? 'Up to you' : `${Math.round(o.p * 20) * 5}% chance`);
export function progress(o) {
  const left = o.of - o.n, sum = ['pts', 'few', 'kids'].includes(o.k);
  return `${o.k === 'few' ? `${o.got} conceded, limit ${o.need}` : `${o.got} of ${o.need}${sum ? '' : ' so far'}`}, ${left} game${left === 1 ? '' : 's'} to go`;
}
export const bar = o => clamp(o.got / o.need, 0, 1);
