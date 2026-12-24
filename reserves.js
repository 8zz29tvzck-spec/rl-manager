// Second-string football for a pro whose club has no reserve side in the game: the NRLW, Super League and Championship.
// The sides are made when you play: whoever the club left out, and local players who exist for that one game.
// Women also get a few State premiership games in the weeks before the NRLW starts, as in life.
import { CONFIG } from './config.js?v=20261224122930';
import { rng } from './rng.js?v=20261224122930';
import { squadOf, available, pickFrom, rating, autoPick, daySize, SLOTS } from './club.js?v=20261224122930';
import { genPlayer, setAside } from './gen.js?v=20261224122930';
import { sideOf, compRound } from './season.js?v=20261224122930';

const C = CONFIG.pro.reserves, FILL = 'FIL';
// The game for someone the club has not picked, or null. senior = the club's game this week.
export function fixtureFor(w, id, role, senior) {
  if (w.phase !== 'season' || role === 'out' || role === 'none') return null; const comp = w.clubs[id].comp, cr = compRound(w, comp);
  if (cr < 1) return comp === 'NRLW' && cr > -C.lead ? leadIn(w, id, comp, cr) : null;
  return role === 'reserve' && senior && !senior.cup ? { res: true, comp, home: senior.home, away: senior.away, round: senior.round, i: 0, tag: '' } : null;
}
function leadIn(w, id, comp, cr) {
  const r = rng(`${w.seed}|leadin|${w.season}`), ids = w.comps.find(c => c.id === comp).clubs.slice().sort(() => r.next() - 0.5), n = ids.length, k = cr + C.lead, at = ids.indexOf(id), foe = ids[(((at % 2 ? at - 2 * k + 1 : at + 2 * k - 1) % n) + n) % n]; // pairs off the shuffled list, a new one each week
  return foe === id ? null : { res: true, lead: true, comp, home: at % 2 ? id : foe, away: at % 2 ? foe : id, round: w.round, i: 0, tag: 'State premiership' };
}
export function clear(w) { for (const id in w.players) if (w.players[id].contract.clubId === FILL) delete w.players[id]; }
// Both sides, ready for the engine. keep = the players the club has named in first grade this week.
export function sides(w, fix, id, keep = []) {
  clear(w); const out = {};
  for (const c of [fix.home, fix.away]) {
    const club = w.clubs[c], side = sideOf(w, c), named = new Set(fix.lead ? [] : c === id ? keep : autoPick(w, c).slice(0, daySize(club))), sq = squadOf(w, c), pool = sq.filter(p => p.id !== 'pro' && available(p) && !named.has(p.id));
    const r = rng(`${w.seed}|reserves|${w.season}|${w.round}|${c}`), top = sq.map(rating).sort((a, b) => b - a).slice(0, 17), ca = Math.max(4, top.reduce((a, b) => a + b, 0) / (top.length || 1) - C.gap);
    const locals = setAside(() => SLOTS.map((s, i) => { const v = ca - r.next() * C.spread, p = genPlayer(r, { pos: ['INT', 'RES'].includes(s) ? r.pick(['PR', 'SR', 'HK', 'CE']) : s, gender: club.gender, region: club.region, clubId: FILL, ca: v, pa: v, age: r.int(19, 29), season: w.season }); p.id = `${FILL}-${c}-${i}`; return p; }));
    for (const p of locals) w.players[p.id] = p; out[c] = { ...side, sheet: pickFrom([...pool, ...locals]) };
  }
  return out;
}
