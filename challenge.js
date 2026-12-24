// Challenge careers: a rule or a deadline you take on when you start. Rules only, no DOM.
// State: w.uni.chal = { k, club, y0, n, seen: last season counted, over: 'won' | 'lost' | undefined, why }
import { CONFIG } from './config.js?v=20261224231242';
import { ladderOf, posIn, inFinals } from './season.js?v=20261224231242';
import * as UNI from './universe.js?v=20261224231242';

const C = CONFIG.challenge;
const honour = (w, id = w.userClub) => (w.honours || []).find(h => h.season === w.season && h.comp === w.clubs[id].comp);
const premiers = w => honour(w)?.premiers === w.userClub, final = w => premiers(w) || honour(w)?.runnerUp === w.userClub;
// years: seasons allowed. fit(rank, size, comp): which clubs it can start from. need: how many seasons must pass test. bar: who you cannot bring in.
export const LIST = {
  bottom: { t: 'From the bottom', x: y => `Take one of the three weakest squads and win the premiership within ${y} seasons.`, fit: (r, n) => r > n - 3, need: 1, test: premiers },
  now: { t: 'Win now', x: () => 'Win the premiership in your first season. Any club outside the top four.', fit: r => r > 4, need: 1, test: premiers },
  kids: { t: 'Kids only', x: y => `Nobody you bring in may be older than ${C.kidAge}. Reach a grand final within ${y} seasons.`, fit: () => true, need: 1, test: final, bar: p => p.age > C.kidAge && `Your challenge is kids only: nobody older than ${C.kidAge}.` },
  closed: { t: 'Closed shop', x: y => `A squad from the bottom half. Sign nobody from outside. Your own players and academy only. Make the finals twice in ${y} seasons.`, fit: (r, n) => r > n / 2, need: 2, test: w => inFinals(w, w.userClub), bar: () => 'Your challenge is a closed shop: nobody comes in from outside.' },
  climb: { t: 'Take them up', x: y => `Start in the Championship. Finish in the top half of Super League within ${y} seasons.`, fit: (r, n, comp) => comp === 'CH', need: 1, test: w => w.clubs[w.userClub].comp === 'SL' && posIn(w, w.userClub) <= Math.floor(ladderOf(w, w.userClub).length / 2) },
  dynasty: { t: 'Dynasty', x: y => `Win three premierships within ${y} seasons, at any club.`, fit: () => true, need: 3, test: premiers },
};
export const text = k => LIST[k].x(C.years[k]);
export const of = w => w?.uni?.chal || null;
export function start(w, k) { if (LIST[k]) w.uni.chal = { k, club: w.userClub, y0: w.season, n: 0 }; }
// Why your challenge stops you bringing this player in, or ''.
export function barred(w, p) { const c = of(w); return c && !c.over && p && p.contract.clubId !== w.userClub && LIST[c.k].bar?.(p) || ''; }
export const left = w => { const c = of(w); return c.y0 + C.years[c.k] - w.season - (c.seen === w.season ? 1 : 0); };
function end(w, over, why) {
  const c = of(w); Object.assign(c, { over, why, at: w.season }); const line = over === 'won' ? `Challenge met: ${LIST[c.k].t}.` : `Challenge over: ${LIST[c.k].t}. ${why}`;
  UNI.note(w, over === 'won' ? 'title' : 'job', line); return line;
}
// Counts a finished season once. Returns a line for the news when the challenge ends, or ''.
export function check(w) {
  const c = of(w); if (!c || c.over) return '';
  if (w.userClub !== c.club) return end(w, 'lost', 'You changed clubs.');
  if (w.phase !== 'post' || c.seen === w.season || !honour(w)) return '';
  c.seen = w.season; if (LIST[c.k].test(w)) c.n++;
  return c.n >= LIST[c.k].need ? end(w, 'won', '') : left(w) + c.n < LIST[c.k].need ? end(w, 'lost', 'Time ran out.') : '';
}
export function progress(w) {
  const c = of(w), L = LIST[c.k], y = left(w); if (c.over) return c.over === 'won' ? 'Done.' : c.why;
  return `${L.need > 1 ? `${c.n} of ${L.need} so far. ` : ''}${y === 1 ? 'This is the last season for it.' : y < 1 ? '' : `${y} seasons left.`}`;
}
