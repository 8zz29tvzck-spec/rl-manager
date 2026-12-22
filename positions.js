// Position training: teach a player a new position, and choose which one they are rated at.
// Per player, saved with them: p.lt = { to: position being learned, f: { WG: 0.4 } progress kept per position,
// g: started there this week, a: season they were last asked, m: [season, old main position] }.
import { CONFIG, ATTRS } from './config.js?v=20261222112245';
import { posWeights, overall } from './gen.js?v=20261222112245';
import { squadOf, rating, near, SLOTS, reindex } from './club.js?v=20261222112245';
import { rng } from './rng.js?v=20261222112245';
import { pers, mood } from './pers.js?v=20261222112245';
import * as STAFF from './staff.js?v=20261222112245';

const C = CONFIG.retrain, BACKS = ['FB', 'WG', 'CE', 'FE', 'HB'];
const r1 = v => Math.round(v * 10) / 10;
const band = (t, age) => { let v = t[0][1]; for (const [a, x] of t) if (age >= a) v = x; return v; };
export const ALL = Object.keys(CONFIG.positions);
const lt = p => (p.lt = p.lt || { to: '', f: {} });
export const done = (p, pos) => p.lt?.f[pos] || 0;
export const mine = w => squadOf(w, w.userClub);
export const training = w => mine(w).filter(p => p.lt?.to);

// How many weeks the whole course takes. Nearby jobs are quicker, and so are young players, professionals and good coaches.
export function weeks(w, p, pos) {
  const base = p.pos.some(q => near(q, pos)) ? C.weeks.near : BACKS.includes(p.pos[0]) === BACKS.includes(pos) ? C.weeks.same : C.weeks.far;
  const off = Math.max(0, Math.abs(p.weightKg - CONFIG.body[p.gender][pos][1]) - C.sizeFree); // the wrong build for the job
  return base * band(C.age, p.age) * (1 + off * C.sizeSlow) / ((1 + (pers(p).pro - 11.5) * 0.02) * STAFF.retrainBoost(w));
}
export const left = (w, p, pos) => Math.max(1, Math.ceil(weeks(w, p, pos) * (1 - done(p, pos))));

// What the course does to each attribute: up where the new job needs more than the old one, down where it needs less.
// aff: 1 is the coaches' estimate, and the true figure only shows as the work is done.
function shifts(p, pos, share, aff = 1) {
  const a0 = posWeights[p.pos[0]], a1 = posWeights[pos], k = band(C.gainAge, p.age), out = {};
  for (const a of ATTRS) {
    const d = Math.sign(a1[a] - a0[a]); if (!d) continue;
    out[a] = d * share * (d > 0 ? (a1[a] === CONFIG.profileWeight.S ? C.gain : C.some) * k * aff : C.lose) * (C.slow.includes(a) ? C.slowBy : 1);
  }
  return out;
}
// Some players take to a new job and some never quite do. Fixed for each player and position.
const taken = (w, p, pos) => Math.max(0, Math.min(2, rng(`${w.seed}|takesto|${p.id}|${pos}`).normal(1, C.luck)));
const moved = (p, sh) => { const at = { ...p.attr }; for (const a in sh) at[a] = Math.max(1, Math.min(20, at[a] + sh[a])); return at; };
// { now, then: rating there once learned, main: today's rating, old: rating at the old position by then }
export function outlook(p, pos) {
  const at = moved(p, shifts(p, pos, 1 - Math.floor(done(p, pos) * C.steps + 1e-6) / C.steps));
  return { now: overall(p.attr, pos), then: overall(at, pos), main: rating(p), old: overall(at, p.pos[0]) };
}
// How the player takes being asked. Counted once a season, so changing your mind is free.
export function reaction(w, p, pos) {
  if (p.lt?.a === w.season) return 0;
  const o = outlook(p, pos), d = o.then - o.main;
  if (d >= 0.3) return C.keen;
  return d <= -0.8 && (p.age >= 28 || o.main >= 15 || pers(p).amb >= 14) ? C.sour : 0;
}
export function blocked(w, p, pos) {
  if (p.contract.clubId !== w.userClub) return 'Only your own players can train with you.';
  if (p.pos.includes(pos)) return 'Already plays there.';
  if (p.pos.length >= C.known) return `Knows ${C.known} positions, which is the most a player can hold.`;
  if (!p.lt?.to && training(w).length >= C.slots) return `${C.slots} players are already learning a position. Stop one first.`;
  return '';
}
export function start(w, p, pos) {
  const no = blocked(w, p, pos); if (no) return { ok: false, msg: no };
  const v = reaction(w, p, pos), x = lt(p);
  x.to = pos; x.a = w.season; x.g = 0;
  if (v) mood(w, p, v, 'Asked to change position');
  const n = left(w, p, pos);
  return { ok: true, msg: `${p.name} starts learning ${CONFIG.positions[pos].toLowerCase()}. About ${n} week${n === 1 ? '' : 's'}.${v < 0 ? ' It was not a popular idea.' : v > 0 ? ' Keen to try it.' : ''}` };
}
export function stop(p) { if (p.lt) p.lt.to = ''; }

// Changing the main position changes the rating, so potential moves by the same amount. Once a season.
export const canSwitch = (w, p) => p.lt?.m?.[0] !== w.season;
export function setMain(w, p, pos) {
  if (!p.pos.includes(pos) || p.pos[0] === pos || !canSwitch(w, p)) return false;
  const was = rating(p);
  lt(p).m = [w.season, p.pos[0]];
  p.pos = [pos, ...p.pos.filter(q => q !== pos)];
  p.pa = r1(Math.max(rating(p), Math.min(20, p.pa + rating(p) - was)));
  reindex(w);
  return true;
}

// After a match: a start in the position being learned counts as an extra week.
export function played(w, p, no) { if (p.lt?.to && p.contract.clubId === w.userClub && no <= 13 && SLOTS[no - 1] === p.lt.to) p.lt.g = 1; }

// One week of training. Returns club news.
export function week(w) {
  const news = []; if (!w.userClub) return news;
  for (const p of training(w)) {
    const x = p.lt, pos = x.to, f0 = done(p, pos), g = x.g; x.g = 0;
    if (p.injury) continue;
    const f = Math.min(1, f0 + (1 + (g ? C.game : 0)) * (w.phase === 'pre' ? C.pre : 1) / weeks(w, p, pos));
    const n = Math.floor(f * C.steps + 1e-6) - Math.floor(f0 * C.steps + 1e-6);
    if (n > 0) { // attributes are kept to one decimal, so the small change is dealt out in tenths
      const r = rng(`${w.seed}|retrain|${p.id}|${pos}|${Math.floor(f * C.steps + 1e-6)}`), sh = shifts(p, pos, n / C.steps, taken(w, p, pos));
      for (const a in sh) { const t = Math.abs(sh[a]) * 10, k = Math.floor(t) + (r.next() < t % 1 ? 1 : 0); sh[a] = Math.sign(sh[a]) * k / 10; }
      const at = moved(p, sh); for (const a in at) p.attr[a] = r1(at[a]);
      p.pa = Math.max(p.pa, rating(p));
    }
    if (f < 1 - 1e-9) { x.f[pos] = Math.round(f * 1000) / 1000; continue; }
    delete x.f[pos]; x.to = ''; p.pos = [...p.pos, pos];
    const a = overall(p.attr, pos), d = r1(a - rating(p)), nm = CONFIG.positions[pos].toLowerCase(), old = CONFIG.positions[p.pos[0]].toLowerCase();
    news.push(`${p.name} has learned to play ${nm}, rated ${a.toFixed(1)} there. ${d > 0 ? `That is ${d.toFixed(1)} better than at ${old}, so think about making it the main position.` : d < 0 ? `That is ${(-d).toFixed(1)} below ${old}, so it is cover more than a new career.` : `The same as at ${old}.`}`);
  }
  if (news.length) reindex(w);
  return news;
}

// Players who could end up better somewhere else, best gain first.
export function ideas(w, n = 6) {
  return mine(w).filter(p => !p.lt?.to && p.pos.length < C.known).map(p => {
    const best = ALL.filter(q => !p.pos.includes(q)).map(q => [q, outlook(p, q)]).sort((a, b) => b[1].then - a[1].then)[0];
    return { p, pos: best[0], o: best[1], d: r1(best[1].then - best[1].main) };
  }).filter(x => x.d >= 0.1).sort((a, b) => b.d - a.d).slice(0, n);
}
