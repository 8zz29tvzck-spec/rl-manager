// Be a pro: your own podcast. An episode every few weeks: pick a guest, then how hard to push. Rules only, no DOM.
// State: w.pro.show = { n: name, y, eps, lis: listeners, at: week of the last episode, met: guests lately, got: money made }.
import { rng } from './rng.js?v=20261224225409';
import { CONFIG } from './config.js?v=20261224225409';
import { me, clubOf, say, log, bump, coachName } from './pro.js?v=20261224225409';
import { squadOf, rating } from './club.js?v=20261224225409';
import { GUESTS, NAMES } from './data/proshowtalk.js?v=20261224225409';

const C = CONFIG.pro.show;
export const STYLES = { soft: ['Keep it gentle', 0], fun: ['Go for laughs', 1], hot: ['Ask the hard question', 3] }; // [words, where its lines start in say]
const dice = (w, k) => rng(`${w.seed}|show|${k}`);
const cast = w => { const L = squadOf(w, clubOf(w)?.id).filter(p => p.id !== 'pro' && p.contract.grade !== 'junior').sort((a, b) => rating(b) - rating(a)).slice(0, 17), r = dice(w, `cast|${w.pro.show?.eps || 0}|${w.season}`), par = r.pick([w.pro.mum, w.pro.dad]); return { mate: L.length ? r.pick(L).name : 'A teammate', coach: coachName(w), club: clubOf(w)?.short || 'the club', town: w.pro.town, parent: par.name.split(' ')[0], last: w.pro.last, first: w.pro.first }; };
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
export const open = w => w.pro.tot.g >= C.games;
export const names = w => { const r = dice(w, 'name'), v = cast(w); return NAMES.slice().sort(() => r.next() - 0.5).slice(0, 4).map(t => fill(t, v)); };
export function start(w, i) { const n = names(w)[i]; if (!n || w.pro.show || !open(w)) return false; w.pro.show = { n, y: w.season, eps: 0, lis: Math.round(C.first * (0.4 + w.pro.st.fans / 80)), at: -99, met: [], got: 0 }; log(w, `Started a podcast, "${n}".`); return true; }
export function stop(w) { log(w, `Ended "${w.pro.show.n}" after ${w.pro.show.eps} episodes.`); delete w.pro.show; }
export const wait = w => Math.max(0, w.pro.show.at + C.gap - w.pro.wk);
export const due = w => !!w.pro.show && !!clubOf(w) && w.phase !== 'post' && wait(w) === 0;
// Three guests who have not been on lately.
export function guests(w) {
  const S = w.pro.show, r = dice(w, `guests|${S.eps}`), v = cast(w);
  return GUESTS.filter(g => !S.met.includes(g.id)).map(g => [r.next(), g]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, g]) => ({ ...g, n: fill(g.n, v), x: fill(g.x, v), say: g.say.map(t => fill(t, v)) }));
}
// How likely each way is to work: practice helps, and so does a room that likes you.
export const chance = (w, k) => { const c = C.style[k]; return Math.min(0.95, c.p + Math.min(C.learn, w.pro.show.eps * 0.01) + (w.pro.st.mates - 50) * 0.001); };
// What a good and a bad episode do: the screen shows these numbers, and episode() uses them.
export const effects = (w, g, k) => { const c = C.style[k]; return { up: { fans: c.fans, ...(k === 'soft' ? {} : g.st) }, dn: k === 'soft' ? {} : { fans: -c.risk, ...(k === 'hot' ? Object.fromEntries(Object.entries(g.st).filter(([s]) => s !== 'mor').map(([s, v]) => [s, -v])) : {}) } }; };
export function episode(w, id, k) {
  const S = w.pro.show, g = guests(w).find(x => x.id === id), c = C.style[k]; if (!g || !c || !due(w)) return null;
  const r = dice(w, `ep|${S.eps}|${id}|${k}`), ok = r.chance(chance(w, k)), E = effects(w, g, k), was = S.lis, fx = ok ? E.up : E.dn;
  const grow = ok ? c.grow * g.draw * (0.8 + 0.4 * r.next()) * (0.6 + w.pro.st.fans / 125) : -c.lose * r.next();
  S.lis = Math.max(200, Math.round((S.lis * (1 + grow / (1 + S.lis / C.size)) + (ok ? C.first * g.draw * 0.5 : 0)) / 10) * 10);
  const cash = Math.round(S.lis * C.ads * (w.pro.g === 'F' ? 0.7 : 1) / 10) * 10; w.pro.cash += cash; S.got += cash;
  const { mor, ...st } = fx; bump(w, st); if (mor) me(w).morale = Math.min(20, me(w).morale + mor);
  S.eps++; S.at = w.pro.wk; S.met = [id, ...S.met].slice(0, C.rest); S.best = Math.max(S.best || 0, S.lis);
  const line = g.say[STYLES[k][1] + (k === 'soft' || ok ? 0 : 1)], mark = C.marks.find(m => was < m && S.lis >= m && !(S.hit >= m)); if (mark) { S.hit = mark; log(w, `"${S.n}" passed ${mark.toLocaleString('en-AU')} listeners.`); say(w, `"${S.n}" now has more than ${mark.toLocaleString('en-AU')} listeners. Strangers do the intro at you in the street.`); }
  return { g, k, ok, line, was, now: S.lis, cash, fx, mark, n: S.eps };
}
