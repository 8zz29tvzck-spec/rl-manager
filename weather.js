// What the day is like: wet, windy, hot, or none of them. Rules only, no DOM. A wet ball is drawn by the match itself (m.wet); the rest is worked out here, from the same
// seed, so the forecast is always right. w.uni.wx turns it on: weekTick() in club.js sets it, so a match already under way in an older save carries on as it was.
import { CONFIG } from './config.js?v=20261225000756';
import { rng } from './rng.js?v=20261225000756';
import { themeX, wetChance } from './universe.js?v=20261225000756';

const C = CONFIG.weather;
// Weeks count from the start of February. An Australian summer is at the start of the season, and a British one is near the end.
function chances(w, id) {
  const at = w.clubs[id]?.region, k = w.round || 0, south = !['UK', 'FRA'].includes(at), summer = w.phase === 'finals' ? 0.4 : south ? (k <= 9 ? 1 : 0) : k >= 17 && k <= 29 ? 1 : 0;
  return { heat: (at === 'PNG' ? C.png : summer * (C.heat[at] ?? C.heat.std)) * themeX(w, 'heat'), wind: C.wind[at] ?? C.wind.std };
}
// { k: 'heat' } or { k: 'wind', toss: side that won it, first: side with the wind before half-time }, or null. tacs: both sides' tactics, home first.
export function sky(w, seed, ids, tacs = []) {
  if (!w.uni?.wx) return null; const r = rng(seed + '|sky'), c = chances(w, ids[0]), x = r.next(), toss = r.int(0, 1), like = r.pick(['first', 'first', 'second']);
  if (x < c.heat) return { k: 'heat' }; if (x > c.heat + c.wind) return null;
  const want = tacs[toss]?.toss || (ids[toss] === w.userClub ? 'first' : like); return { k: 'wind', toss, first: want === 'first' ? toss : 1 - toss };
}
export function forecast(w, f, seed) { return rng(seed).chance(wetChance(w)) ? 'wet' : sky(w, seed, [f.home, f.away])?.k || 'dry'; }
// The light a game is drawn in: 'wet', 'night', 'day' or 'dusk'. Only for the eye. Hot games are in the afternoon, and finals are at night.
export function light(m) { if (m.wet) return 'wet'; if (m.sky?.k === 'heat') return 'day'; const x = rng(m.seed + '|light').next(); return m.kind !== 'round' ? 'night' : x < C.day ? 'day' : x < C.day + C.dusk ? 'dusk' : 'night'; }
export const SAY = {
  wet: ['Wet', 'More handling errors, shorter kicks and harder goals.'],
  wind: ['Windy', `One side has the wind before half-time and the other has it after. Long kicks go about ${C.kick} metres further with it, and goals are easier.`],
  heat: ['Hot', 'Everybody tires faster, the forwards most of all. A deep bench is worth more.'],
  dry: ['Fine', 'Nothing to worry about.'],
};
// Which half a side has the wind in: 1, -1 against it, 0 when there is none.
export const wind = (m, side) => (m.sky?.k === 'wind' ? ((m.half === 1) === (m.sky.first === side) ? 1 : -1) : 0);
