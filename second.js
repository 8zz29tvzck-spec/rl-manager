// A second career: a retired pro takes over a club in the same world, with the people they played with and against still in it.
import { squadOf, indexed, reindex, autoPick, rating } from './club.js?v=20261224130249';
import * as UNI from './universe.js?v=20261224130249';
import * as SC from './scout.js?v=20261224130249';
import * as CR from './career.js?v=20261224130249';
import * as STAFF from './staff.js?v=20261224130249';
import * as VO from './voices.js?v=20261224130249';
import * as DL from './deals.js?v=20261224130249';
import { rng } from './rng.js?v=20261224130249';

const big = e => e.v >= 210 || e.t + e.o >= 5;
// Clubs who would give you a start: the one you finished at if you left it well, one that is struggling, and one to learn the trade at.
export function jobs(w) {
  const P = w.pro, e = P.end, own = w.players.pro?.contract.clubId, r = rng(`${w.seed}|second|${w.season}`), out = [], add = (id, why) => { if (id && w.clubs[id] && !out.some(x => x.id === id)) out.push({ id, why }); };
  const L = w.comps.filter(c => c.kind === 'senior' && c.gender === e.g).flatMap(c => c.clubs), main = w.clubs[own]?.comp && w.clubs[own].comp !== 'CH' ? w.clubs[own].comp : e.g === 'F' ? 'NRLW' : 'NRL', of = L.filter(id => w.clubs[id].comp === main && id !== own), weak = of.slice().sort((a, b) => CR.strength(w, a) - CR.strength(w, b));
  if (own && (big(e) || P.st.fans + P.st.coach >= 100)) add(own, 'They know you, and the fans would sing your name before you won a game.');
  if (big(e)) add(r.pick(weak.slice(-Math.ceil(of.length / 2))), 'They want your name on the door, and they expect to win.');
  add(r.pick(weak.slice(0, Math.ceil(of.length / 3))), 'They are struggling, and nobody else picked up the phone.');
  const small = e.g === 'M' ? L.filter(id => w.clubs[id].comp === 'CH') : weak.slice(0, 5); add(r.pick(small.filter(id => !out.some(x => x.id === id))), e.g === 'M' ? 'A small club in the Championship. A good place to make your mistakes.' : 'A quiet start, away from the headlines.');
  return out;
}
// Turns the pro's world into a coach's one. Returns the news to open with.
export function takeOver(w, id) {
  const P = w.pro, e = P.end, p = w.players.pro, from = p?.contract.clubId, was = P.rows?.map(r => r.club) || [];
  if (p) { p.contract.clubId = 'RET'; p.contract.grade = 'dev'; if (p.history.at(-1)?.season !== w.season) p.history.push({ season: w.season, clubId: from, ca: rating(p), g: 0, t: 0, pts: 0 }); } delete w.pro; reindex(w);
  for (const c of Object.values(w.clubs)) for (const L of [c.sheet]) if (L) { const i = L.indexOf('pro'); if (i >= 0) c.sheet = null; }
  Object.assign(w, { userClub: id, board: null, fin: null, sacked: null, live: null, pending: null, reports: [], short: [], watch: [], inbox: [] });
  UNI.ensureUniverse(w); SC.ensureScouting(w); CR.ensureCareer(w); STAFF.ensure(w); DL.ensure(w); UNI.changedClub(w, null); autoPick(w, id);
  const news = VO.begin(w, { n: e.name, past: big(e) ? 'legend' : 'firebrand' }), op = w.phase === 'pre' ? indexed(w, () => DL.openMarket(w, true)) : null; if (op) { news.push(...op.news); op.media.forEach(h => CR.headline(w, h, 'transfer')); }
  const home = id === from || was.includes(id), c = w.clubs[id]; if (home) w.uni.fans = Math.min(100, (w.uni.fans ?? 55) + 14);
  const mates = home ? squadOf(w, id).filter(q => q.age >= 22 && q.contract.grade !== 'junior').sort((a, b) => rating(b) - rating(a)).slice(0, 5) : []; for (const q of mates) q.morale = Math.min(20, q.morale + 2);
  if (mates.length) news.push(`You played with ${mates.slice(0, 3).map(q => q.name).join(', ')}${mates.length > 3 ? ' and others' : ''}. They are glad it is you.`);
  news.push(`After ${e.games} games as a player, you are head coach of ${c.name}.`); CR.headline(w, `From the field to the coach's box: ${e.name} takes over at ${c.short}`); UNI.note(w, 'job', `Hung up the boots after ${e.games} games, and took over at ${c.name}.`);
  w.uni.first = 1; w.inbox = news.map(text => ({ when: w.phase === 'post' ? `${w.season} · Season over` : `${w.season}`, text })).reverse(); // first: the promises to the board come up when the game opens
  return news;
}
