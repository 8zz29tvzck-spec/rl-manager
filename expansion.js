// Clubs that join a competition later on (today: the PNG Chiefs in 2028).
// Until then the club exists in w.clubs with `joins` set: it can sign players for its first season, but it is not in its
// competition's club list, so it has no fixtures, ladder place or coach. State lives in w.xp, which is saved.
import { CONFIG } from './config.js?v=20261224032416';
import { rng } from './rng.js?v=20261224032416';
import { rating, squadOf, marketWage } from './club.js?v=20261224032416';
import { parseLine } from './gen.js?v=20261224032416';
import { CHIEFS } from './data/chiefs.js?v=20261224032416';
import { OVERSEAS } from './data/overseas.js?v=20261224032416';

const C = CHIEFS, F = CONFIG.finance.M;
export const coming = w => Object.values(w.clubs).filter(c => c.joins);

// Adds the club to a world. xp: saved state, or null for a new career or a save from before the club existed.
export function addExpansion(w, xp = null) {
  w.xp = xp || { joins: Math.max(C.joins, w.season + 1), seen: [] }; // an older career already past 2028 gets them next season
  const c = w.clubs[C.id] || (w.clubs[C.id] = { id: C.id, name: C.name, short: C.short, comp: C.comp, region: C.region, colours: C.colours, ground: C.ground, rep: C.rep, gender: 'M', fk: 'M', level: 0 });
  if (w.xp.in) enter(w, c); else c.joins = w.xp.joins;
}
function enter(w, c) {
  delete c.joins; w.xp.in = 1;
  const comp = w.comps.find(x => x.id === c.comp); if (!comp.clubs.includes(c.id)) comp.clubs.push(c.id);
  if (w.clubs[C.feeder]) w.clubs[C.feeder].parent = c.id;
}

const find = (w, names) => Object.values(w.players).find(p => p.real && p.gender === 'M' && names.includes(p.name));
// Real signings become agreed deals the year before they start, the same way any pre-agreement works.
export function signDeals(w) {
  const X = w.xp, due = [];
  for (const [n, from, to, grade, loose] of C.signings) {
    if (X.seen.includes(n) || Math.max(from, X.joins) - 1 > w.season) continue;
    X.seen.push(n);
    const names = n.split('|');
    let p = find(w, names);
    if (!p && w.season === 2027) { // saves from before the players in overseas.js were added
      const line = OVERSEAS.split('\n').find(l => names.includes(l.split('|')[0]));
      if (line) { p = parseLine(rng(`${w.seed}|late|${n}`), line, 'OVS', 'M'); Object.assign(p, { morale: 12, fitness: 95, injury: null, susp: null }); p.contract.wage = 0; w.players[p.id] = p; }
    }
    if (!p || p.contract.clubId === 'RET' || p.contract.clubId === C.id) continue;
    // Rival clubs used to re-sign these players by mistake, so only a deal with you, or one struck without the tag, stands.
    const free = !p.next || ((p.tags || []).includes('OVS') && p.next.clubId !== w.userClub);
    p.tags = (p.tags || []).filter(t => t !== 'OVS');
    if (!free || (!loose && w.clubs[p.contract.clubId] && p.contract.ends > w.season)) continue; // tied up elsewhere in this career
    p.offer = null;
    p.next = { clubId: C.id, wage: grade === 'dev' ? F.devWage : marketWage(p, 'M') * CONFIG.market.taxFree[C.id], years: to - from + 1, grade };
    due.push(p);
  }
  // the first intake has to leave room for the rest of a squad
  const top = due.filter(p => p.next.grade === 'top30'), tot = top.reduce((s, p) => s + p.next.wage, 0), k = Math.min(1, F.cap * CONFIG.market.newClub.share / (tot || 1));
  for (const p of top) p.next.wage = Math.max(F.minWage, Math.round(p.next.wage * k / 5000) * 5000);
}
// The real deal a player has signed for a season further off, if any (for the player card).
export const laterDeal = (w, p) => { const s = p.real && (p.tags || []).includes('OVS') && w.xp && C.signings.find(x => x[0].split('|').includes(p.name) && !w.xp.seen.includes(x[0])); return s ? { club: C.name, from: Math.max(s[1], w.xp.joins) } : null; };
export const signedFor = (w, id) => Object.values(w.players).filter(p => p.next?.clubId === id).sort((a, b) => rating(b) - rating(a));

// Called as a new season begins, before contracts turn over. Returns the clubs that came in.
export function joinClubs(w) {
  const came = coming(w).filter(c => c.joins <= w.season);
  for (const c of came) { enter(w, c); c.fresh = w.season; }
  return came;
}
// After the moves: the best of the feeder side fills the new club's list, the rest are free agents.
export function takeFeeder(w, c) {
  const sz = CONFIG.squad.M, have = squadOf(w, c.id).filter(p => p.contract.grade !== 'junior').length;
  let room = sz.top + sz.dev - have;
  for (const p of squadOf(w, C.feeder).sort((a, b) => rating(b) - rating(a))) {
    if (p.contract.grade === 'junior') { p.contract.clubId = c.id; continue; }
    if (room-- > 0) Object.assign(p.contract, { clubId: c.id, grade: 'cup', wage: F.minWage, ends: Math.max(p.contract.ends, w.season) });
    else p.contract = { ...p.contract, clubId: 'FA', grade: 'top30', wage: 0 };
  }
}
