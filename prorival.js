// Be a pro: the player everyone measures you against. Same position, close to your age, at another club, for as long as you both play.
// State: w.pro.riv = { id, name, since, games: [won, lost], years: [won, lost] }. Rules only, no DOM.
import { CONFIG } from './config.js?v=20261224181039';
import { rng } from './rng.js?v=20261224181039';
import { rating, squadOf } from './club.js?v=20261224181039';
import * as AW from './awards.js?v=20261224181039';

const R = CONFIG.pro.rival;
const senior = (w, p) => { const c = w.clubs[p.contract.clubId], mine = w.clubs[w.players.pro.contract.clubId]; return c && mine && c.comp === mine.comp ? c : null; };
export const rival = w => { const V = w.pro.riv, p = V && w.players[V.id]; return p && senior(w, p) && p.contract.clubId !== w.players.pro.contract.clubId ? p : null; };

// Good enough to be picked every week: a club names two each of these, and one of the rest.
const PAIR = ['WG', 'CE', 'PR', 'SR'];
const starts = (w, p) => squadOf(w, p.contract.clubId).filter(q => q.pos[0] === p.pos[0] && rating(q) > rating(p)).length < (PAIR.includes(p.pos[0]) ? 2 : 1);
function find(w, not) {
  const me = w.players.pro, pos = me.pos[0], r = rng(`${w.seed}|rival|${w.season}|${me.contract.clubId}`);
  const all = Object.values(w.players).filter(p => p.id !== 'pro' && p.id !== not && p.gender === me.gender && p.pos[0] === pos && p.contract.clubId !== me.contract.clubId && senior(w, p) && p.contract.grade !== 'junior');
  for (const gap of [2, 4, 7]) { // the best few near your age: someone you will have to chase
    const L = all.filter(p => Math.abs(p.age - me.age) <= gap && rating(p) >= rating(me) - 1 && starts(w, p)).sort((a, b) => b.pa + rating(b) - a.pa - rating(a)).slice(0, 4);
    if (L.length) return r.pick(L);
  }
  return null;
}
// Makes sure there is a rival. Returns a line of news when there is a new one.
export function check(w) {
  const P = w.pro, V = P.riv, now = rival(w); if (!senior(w, w.players.pro)) return '';
  const opening = now && w.round <= 1 + (CONFIG.season.offset[w.clubs[now.contract.clubId].comp] || 0), left = opening && V.since < w.season && rating(now) < rating(w.players.pro) - R.drop;
  if (now && !left) return '';
  const old = V && w.players[V.id], p = find(w, V?.id); if (!p) return '';
  const why = !V ? '' : left ? `You have left ${V.name} behind. ` : old?.contract.clubId === w.players.pro.contract.clubId ? `${V.name} is a teammate now. ` : `${V.name} is out of the picture. `;
  P.riv = { id: p.id, name: p.name, since: w.season, games: [0, 0], years: [0, 0] };
  return `${why}The papers have picked your rival: ${p.name} of ${w.clubs[p.contract.clubId].name}, ${p.age}. Same position, same generation. Expect to be compared.`;
}

const line = (w, p) => { const s = p.ss?.y === w.season ? p.ss : null; return { rt: rating(p), g: s?.g || 0, t: s?.t || 0, avg: s?.g ? s.rs / s.g : 0, v: s?.v || 0 }; };
// Side by side this season. Votes drop out once the count is sealed.
export function compare(w) {
  const p = rival(w); if (!p) return null; const a = line(w, w.players.pro), b = line(w, p), comp = w.clubs[p.contract.clubId].comp, V = w.pro.riv;
  const rows = [['Rating', a.rt, b.rt, 1], ['Games', a.g, b.g, 0], ['Average', a.avg, b.avg, 1], ['Tries', a.t, b.t, 0], ...(AW.hidden(w, comp) ? [] : [['Medal votes', a.v, b.v, 0]])];
  return { p, club: w.clubs[p.contract.clubId], rows, V };
}
// The two of you on the same field. Returns { ok, them } for the result page, or null.
export function met(w, m) {
  const p = rival(w), s = p && m.ps[p.id], me = m.ps.pro; if (!s || !(s.secs > 0) || !(me.secs > 0) || s.rating == null || me.rating == null || s.side === me.side) return null;
  const ok = me.rating > s.rating ? 1 : me.rating < s.rating ? 0 : null; if (ok !== null) w.pro.riv.games[ok ? 0 : 1]++;
  return { ok, name: p.name, them: s.rating, me: me.rating, xp: ok ? R.game : 0 };
}
// Who had the better year, on average match rating, if both of you played enough.
export function season(w) {
  const x = compare(w); if (!x) return null; const a = line(w, w.players.pro), b = line(w, x.p), V = w.pro.riv;
  const least = w.pro.g === 'F' ? R.least / 2 : R.least;
  if (a.g < least || b.g < least) return { name: x.p.name, ok: null, me: a, them: b, years: [...V.years] };
  const ok = a.avg >= b.avg; V.years[ok ? 0 : 1]++;
  return { name: x.p.name, ok, me: a, them: b, xp: ok ? R.season : 0, years: [...V.years] };
}
