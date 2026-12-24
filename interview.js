// Be a pro: the microphone after a match. Picks a question that fits what happened, and applies the answer.
// State: w.pro.iv = { ids: the last questions asked, at: week of the last one, dry: games since a try, run: wins in a row (minus for losses), boast: 1 when you have promised a win }.
import { rng } from './rng.js?v=20261224181039';
import { CONFIG } from './config.js?v=20261224181039';
import { me, AFTER, fill, give } from './pro.js?v=20261224181039';
import { isDerby } from './hooks.js?v=20261224181039';
import { ASKED } from './data/proask.js?v=20261224181039';

const C = CONFIG.pro.press;
// Everything the questions look at, from the finished match.
function facts(w, M, S) {
  const P = w.pro, s = S.s, log = M.m.log, gap = L => L.map(l => l.sc[M.side] - l.sc[1 - M.side]), leads = gap(log), late = M.done.filter(d => !d.free && d.min >= 70).at(-1), I = P.iv, over = I.dry;
  I.run = S.won ? Math.max(0, I.run) + 1 : S.lost ? Math.min(0, I.run) - 1 : 0; I.dry = s.tries ? 0 : I.dry + 1;
  const boast = I.boast; delete I.boast;
  return { won: S.won, lost: S.lost, by: Math.abs(S.us - S.them), us: S.us, them: S.them, t: s.tries, rt: S.rating, best: S.best, fg: s.fg > 0, miss: M.tee ? M.tee[1] - M.tee[0] : 0, late: late ? (late.ok ? 1 : -1) : 0,
    blew: S.lost && Math.max(...leads) >= 12, back: S.won && Math.min(...leads) <= -12, bin: !!s.binned, debut: P.tot.g === 1, first: s.tries > 0 && P.tot.t === s.tries, games: P.tot.g, derby: isDerby(w, M.fix.home, M.fix.away), final: !!M.fix.final, gf: M.fix.tag === 'Grand final',
    run: I.run, dry: I.dry, over: s.tries ? over : 0, wing: ['WG', 'CE', 'FB'].includes(me(w).pos[0]), cap: !!P.f.captain, bench: !s.started, boast, opp: S.opp };
}
// After each first-grade game you played in. Returns the question to queue, or null.
export function ask(w, M, S) {
  const I = (w.pro.iv = w.pro.iv || { ids: [], at: -9, dry: 0, run: 0 }), f = facts(w, M, S), r = rng(`${w.seed}|ask|${w.pro.wk}|${M.fix.cup ? 1 : 0}`), ready = w.pro.wk - I.at >= C.gap;
  const general = Object.keys(AFTER).filter(k => (k.startsWith('star') ? f.best || f.rt >= 8.2 : f.rt <= 4.8)).map(id => ({ id, w: 1 }));
  const fits = ASKED.filter(q => q.when(f) && (q.w >= 20 || !I.ids.includes(q.id))), top = fits.filter(q => q.w >= 9 && q.big), pool = top.length ? top : [...fits, ...general].filter(q => (q.big || ready) && !I.ids.includes(q.id));
  if (!pool.length || (!top.length && !r.chance(pool.some(q => q.big) ? C.big : C.odds))) return null;
  const q = r.weighted(pool.map(x => [x, x.w])); I.ids = [q.id, ...I.ids].slice(0, C.rest); I.at = w.pro.wk;
  return { k: 'after', id: q.id, v: { opp: S.opp, us: f.us, them: f.them, by: f.by === 1 ? 'one' : f.by, t: f.t, n: f.games, run: f.run, lossrun: -f.run, dry: f.dry, over: f.over } };
}
// The question on the screen: { q, ch: [[words, effect, what follows]] }.
export function question(w, x) {
  const a = ASKED.find(q => q.id === x.id), [q, ch] = a ? [a.q, a.ch] : AFTER[x.id], put = t => fill(w, t || '', x.v);
  return { q: put(q), ch: ch.map(([t, e, then]) => [put(t), e, put(then)]) };
}
export function answer(w, i) {
  const x = w.pro.q.shift(), q = question(w, x), [pick, e, txt] = q.ch[i]; if (e.boast) w.pro.iv.boast = 1;
  return { t: q.q, pick, txt, ...give(w, e, 'answer') };
}
