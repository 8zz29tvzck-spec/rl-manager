// Half-time: who needs a word, and what it does to them. Rules only, no DOM. The match is told through an input of type 'word'.
import { CONFIG } from './config.js?v=20261224185034';
import { rng } from './rng.js?v=20261224185034';
import { pers, traitWords } from './pers.js?v=20261224185034';
import { SEE, WAYS, SAID } from './data/sheds.js?v=20261224185034';

const S = CONFIG.sheds, sur = p => p.name.split(' ').slice(1).join(' ') || p.name;
const put = (t, p, k) => t.replace(/\{n\}/g, sur(p)).replace(/\{k\}/g, k);
const dice = (w, m, what) => rng(`${w.seed}|sheds|${w.season}|${w.pl?.gp || 0}|${m.t[0].name}|${what}`);
// Up to three players who stand out, one for each reason: { p, k: reason, see, words }.
export function room(w, m, us) {
  const T = m.t[us], r = dice(w, m, 'see'), all = [...T.on, ...T.bench].filter(id => id && m.ps[id]?.secs > 900 && w.players[id]).map(id => ({ p: w.players[id], s: m.ps[id] }));
  const top = f => all.map(x => [x, f(x)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])[0];
  const why = [
    ['hot', top(({ s }) => (s.tries >= 2 || s.tries + s.ta + s.lb >= 3 ? s.tries * 2 + s.ta + s.lb : 0)), 0],
    ['err', top(({ s }) => (s.err >= 2 ? s.err : 0)), 1], ['pen', top(({ s }) => (s.pen >= 2 ? s.pen : 0)), 1], ['mt', top(({ s }) => (s.mt >= 3 ? s.mt : 0)), 1],
    ['young', top(({ p }) => (p.age <= 20 ? 30 - p.age : 0)), 0], ['tired', top(({ s }) => (s.tk >= 16 && s.cond < 72 ? s.tk : 0)), 1], ['quiet', top(({ s }) => (s.started && s.runs + s.tk < 9 ? 20 - s.runs - s.tk : 0)), 0],
  ];
  const out = [];
  for (const [k, hit, counts] of why) if (hit && out.length < S.most && !out.some(x => x.p === hit[0].p)) out.push({ p: hit[0].p, k, see: put(r.pick(SEE[k]), hit[0].p, k === 'young' ? hit[0].p.age : counts ? hit[1] : ''), words: traitWords(hit[0].p) });
  return out;
}
// How well a kind of word suits a player, from what is wrong and who they are.
function fit(p, k, way) {
  const v = pers(p); let x = 0;
  if (way === 'arm') x = (k === 'young' ? 1.4 : k === 'err' || k === 'tired' ? 0.7 : k === 'hot' || k === 'pen' ? -0.6 : 0) + (10.5 - v.amb) * 0.14 + (v.loy - 10.5) * 0.06;
  else if (way === 'hard') x = (k === 'pen' || k === 'mt' || k === 'quiet' ? 0.6 : k === 'young' ? -1.2 : k === 'tired' ? -0.7 : 0) + (v.tmp - 11.5) * 0.16 + (v.pro - 11.5) * 0.12;
  else x = 0.45 + (k === 'hot' ? -0.4 : 0) + (v.pro - 11.5) * 0.06 - Math.max(0, v.amb - 14) * 0.15;
  return x;
}
export const TELLS = WAYS;
// The word itself: { d: the lift in the second half, mood, line, how }.
export function word(w, m, us, id, way) {
  const x = room(w, m, us).find(q => q.p.id === id); if (!x || !SAID[way]) return null;
  const r = dice(w, m, `${id}|${way}`), v = fit(x.p, x.k, way) + (r.next() - 0.5) * S.luck, how = v > 0.75 ? 'good' : v > -0.35 ? 'ok' : 'bad';
  return { d: S.lift[how], mood: S.mood[how], how, line: put(r.pick(SAID[way][how]), x.p, '') };
}
