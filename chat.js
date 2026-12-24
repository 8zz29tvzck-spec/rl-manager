// Be a pro: the players' group chat. Some weeks a short thread turns up that fits what just happened, and you can answer it.
// State: w.pro.gc = { met: { id: season }, wk: week of the thread, id, cast, said: your answer }.
import { rng } from './rng.js?v=20261224183243';
import { CONFIG } from './config.js?v=20261224183243';
import { me, clubOf, game, sideId, give } from './pro.js?v=20261224183243';
import { squadOf, rating } from './club.js?v=20261224183243';
import { compRound } from './season.js?v=20261224183243';
import { isDerby } from './hooks.js?v=20261224183243';
import { pers } from './pers.js?v=20261224183243';
import { CHATS } from './data/groupchat.js?v=20261224183243';

const C = CONFIG.pro.chat, QUIET = 'Say nothing';
const first = p => p.name.split(' ')[0];
// The last league game your club played: { us, them, opp }.
function lastGame(w) {
  const c = clubOf(w), rds = w.fx?.[c.comp] || []; if (w.phase !== 'season') return null;
  const g = rds[compRound(w, c.comp) - 2]?.find(x => x[0] === c.id || x[1] === c.id); if (!g?.[2]) return null;
  if (g[1] === 'BYE') return { bye: 1 };
  const h = g[0] === c.id; return { us: g[2][h ? 0 : 1], them: g[2][h ? 1 : 0], opp: w.clubs[g[h ? 1 : 0]] };
}
// Who is who in the chat. No two people in a thread share a first name.
function casting(w, r) {
  const L = squadOf(w, clubOf(w).id).filter(p => p.id !== 'pro' && p.contract.grade !== 'junior'), used = new Set([w.pro.first]), out = {};
  const take = (k, sort, ok = () => true) => { const p = L.filter(x => ok(x) && !used.has(first(x))).sort(sort)[0]; if (p) { used.add(first(p)); out[k] = first(p); } return p; };
  const nice = p => pers(p).pro, any = new Map(L.map(p => [p.id, r.next()]));
  take('hurt', (a, b) => b.injury.weeks - a.injury.weeks, p => p.injury?.weeks > 1); const vet = take('vet', (a, b) => b.age - a.age);
  take('kid', (a, b) => a.age - b.age); take('joker', (a, b) => nice(a) - nice(b)); take('pro', (a, b) => nice(b) - nice(a)); take('star', (a, b) => rating(b) - rating(a));
  take('prop', (a, b) => any.get(a.id) - any.get(b.id), p => ['PR', 'LK'].includes(p.pos[0])); take('mate', (a, b) => any.get(a.id) - any.get(b.id));
  return { cast: out, age: Math.max(1, (vet?.age || 30) - 17), ok: L.length > 12 };
}
function fits(w, cast) {
  const on = new Set(['any']), g = lastGame(w), nx = w.phase === 'season' ? game(w)?.fix : null; let words = {};
  if (w.phase === 'pre') on.add('pre'); if (w.phase === 'post') on.add('post'); if (w.phase === 'finals') on.add('finals');
  if (g?.bye) on.add('bye');
  else if (g) { const d = g.us - g.them; words = { us: g.us, them: g.them, opp: g.opp.short }; on.add(d > 0 ? 'win' : d < 0 ? 'loss' : 'draw'); if (d >= 24) on.add('big'); if (d <= -24) on.add('thrash'); if (d > 0 && d <= 4) on.add('close'); }
  if (nx && isDerby(w, nx.home, nx.away)) { on.add('derby'); words.next = w.clubs[nx.home === sideId(w, game(w)) ? nx.away : nx.home].short; }
  if (cast.hurt && g && !g.bye) on.add('hurt'); if (w.pro.tot.g < 15) on.add('first'); return { on, words };
}
// This week's thread, or null. The first look each week picks it; later looks get the same one.
export function now(w) {
  const P = w.pro, S = P.gc; if (!clubOf(w)) return null;
  if (S?.wk === P.wk) return S.id ? thread(S) : null;
  const r = rng(`${w.seed}|chat|${P.wk}`), G = (P.gc = { met: S?.met || {}, wk: P.wk, id: '' }); if (!r.chance(C.odds)) return null;
  const { cast, age, ok } = casting(w, r); if (!ok) return null;
  const { on, words } = fits(w, cast);
  const L = CHATS.filter(c => c.on.some(o => on.has(o)) && !(w.season - (G.met[c.id] ?? -9) < C.rest) && c.says.every(([k]) => cast[k]) && c.reply.every(x => !x[3] || cast[x[3]]));
  if (!L.length) return null;
  const c = r.weighted(L.map(x => [x, x.on[0] === 'any' ? 1 : C.apt])); Object.assign(G, { id: c.id, v: { ...cast, ...words, age } }); G.met[c.id] = w.season; return thread(G);
}
const put = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
function thread(S) {
  const c = CHATS.find(x => x.id === S.id); if (!c) return null; const v = S.v;
  return { says: c.says.map(([k, t]) => [v[k], put(t, v)]), reply: c.reply.map(([t, e]) => [put(t, v), e]), said: S.said };
}
export function answer(w, i) {
  const S = w.pro.gc, c = now(w) && CHATS.find(x => x.id === S.id), a = c?.reply[i]; if (!a || S.said) return false;
  const [t, e, good, who, bad, whoBad] = a, { ok, ch } = give(w, e, `chat|${w.pro.wk}`), back = ok || !bad ? [who, good] : [whoBad || who, bad];
  S.said = { t: t === QUIET ? '' : put(t, S.v), ch, ok, back: back[1] ? [S.v[back[0]], put(back[1], S.v)] : null }; return true;
}
