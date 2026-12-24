// Haggling over a contract: what this player values, what you can promise, and a final offer they can walk away from. Rules only, no DOM.
// State: w.pl.hag = { player id: { y: season, till: matches played when they will talk again, n: times they walked away } }.
import { CONFIG } from './config.js?v=20261224175034';
import { rng } from './rng.js?v=20261224175034';
import { asking, offer } from './club.js?v=20261224175034';
import { pers, mood, ensurePl } from './pers.js?v=20261224175034';
import { makePromise, roleOf } from './people.js?v=20261224175034';
import * as MK from './market.js?v=20261224175034';

const C = CONFIG.finance.haggle;
const state = (w, p) => { const x = ensurePl(w).hag?.[p.id]; return x?.y === w.season ? x : null; };
export const cold = (w, p) => Math.max(0, (state(w, p)?.till ?? 0) - ensurePl(w).gp); // matches until they will talk again
// 'long': wants to feel safe. 'short': wants to be free again soon. '': does not mind.
export const wants = p => { const v = pers(p); return p.age >= 29 || (v.loy >= 14 && v.amb < 14) ? 'long' : p.age <= 26 && v.amb >= 14 ? 'short' : ''; };
export const canPromise = (w, p, mode) => (mode === 'fa' ? w.phase !== 'post' : mode === 'renew' && ['rot', 'dev'].includes(roleOf(w, p))) && !ensurePl(w).promises.some(x => x.pid === p.id && x.kind === 'game');
const base = (w, p, mode) => (mode === 'rival' ? MK.rivalAsk(w, p) : mode === 'fa' ? MK.faAsk(w, p) : asking(p));

// What they want on these terms. parts: [why, change as a share of the wage].
export function terms(w, p, mode, years, promise) {
  const a = base(w, p, mode), d = Math.sign(years - a.years), t = wants(p), n = state(w, p)?.n || 0, parts = [];
  if (t && d) { const good = (t === 'long') === (d > 0); parts.push([d > 0 ? 'A longer deal' : 'A shorter deal', good ? -C.years : C.years]); }
  if (promise && canPromise(w, p, mode)) parts.push(['A game soon', pers(p).amb >= 12 ? -C.game : -C.game / 2]);
  if (n) parts.push(['You pushed too hard before', n * C.sore]);
  const f = CONFIG.finance[w.clubs[w.userClub].fk || p.gender], full = a.wage * parts.reduce((m, x) => m * (1 + x[1]), 1);
  return { wage: Math.max(f.minWage, mode === 'renew' ? p.offer?.wage || 0 : 0, Math.round(full / 5000) * 5000), years: a.years, parts };
}
const put = (w, p, mode, wage, years, opt) => (mode === 'rival' ? MK.approach(w, p, wage, years, opt) : mode === 'fa' ? MK.signFree(w, p, wage, years, opt) : offer(w, p, wage, years, opt));
// What would happen, without doing it: { ok } or { ok: false, msg, low } where low means only the money is wrong.
export const check = (w, p, mode, wage, years, promise) => put(w, p, mode, wage, years, { ask: terms(w, p, mode, years, promise).wage, dry: true });
export function chance(w, p, mode, wage, years, promise) {
  const a = terms(w, p, mode, years, promise).wage, short = Math.max(0, (a - wage) / a - CONFIG.finance.acceptSlack), v = pers(p);
  return Math.max(0.03, Math.min(0.85, C.base - short * C.steep + (p.contract.clubId === w.userClub ? (p.morale - 12) * 0.015 + (v.loy - 10) * 0.012 : 0) - (v.amb - 10) * 0.008));
}
const NO = ['The manager closes the folder. "We are done here."', 'There is a long silence, and then a chair being pushed back.', 'The manager laughs, sees that you are serious, and stops laughing.', 'The answer is no. The biscuits go back in the tin.'];
// final: a last offer below what they want. If it fails, they stop talking for a while and want more next time.
export function deal(w, p, mode, wage, years, promise, final) {
  const wait = cold(w, p); if (wait) return { ok: false, msg: coldText(w, p) };
  const ask = terms(w, p, mode, years, promise).wage, r = rng(`${w.seed}|haggle|${p.id}|${w.season}|${ensurePl(w).gp}|${state(w, p)?.n || 0}`), took = !final || r.chance(chance(w, p, mode, wage, years, promise));
  if (took) {
    const res = put(w, p, mode, wage, years, { ask: final ? Math.min(ask, wage) : ask }); if (!res.ok) return res;
    if (promise && terms(w, p, mode, years, true).parts.some(x => x[0] === 'A game soon') && makePromise(w, p, 'game')) res.msg += ' You promised a first-grade game within four matches.';
    return res;
  }
  const pl = ensurePl(w), n = (state(w, p)?.n || 0) + 1; (pl.hag ||= {})[p.id] = { y: w.season, till: pl.gp + C.cold, n };
  for (const id in pl.hag) if (pl.hag[id].y !== w.season) delete pl.hag[id];
  if (p.contract.clubId === w.userClub) mood(w, p, -0.6, 'Contract talks broke down');
  return { ok: false, walked: true, msg: `${r.pick(NO)} ${coldText(w, p)}` };
}
export function coldText(w, p) { const n = cold(w, p); return w.phase === 'post' ? 'They will not talk to you again before next season.' : w.phase === 'season' || w.phase === 'finals' ? `They will not talk to you for ${n} more ${n === 1 ? 'match' : 'matches'}.` : `They will not talk to you until ${n} matches into the season.`; }
