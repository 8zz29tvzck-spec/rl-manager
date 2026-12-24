// The Nines: a weekend of nine-a-side football before the season, for the coach and for a pro. Eight clubs, three pool games, a semi and a final. Rules only, no DOM.
// State: w.uni.nn = { y: season, club, way, ids: your nine, opp: [three in your pool], oth: [the other four], at: ground, g: [{ o, us, them, t: [what happened] }], now, end, h: [{ y, club, r }] }.
// now: { o, us, them, m: moment, left: moments still to come, t: [...] }. end: 0 out in the pool, 1 semi, 2 lost the final, 3 won.
import { rng } from './rng.js?v=20261224232616';
import { squadOf, rating } from './club.js?v=20261224232616';
import { mood } from './pers.js?v=20261224232616';
import * as CR from './career.js?v=20261224232616';
import { COACH, PRO } from './data/nines.js?v=20261224232616';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mean = L => L.reduce((a, b) => a + b, 0) / (L.length || 1);
const suits = p => p.attr.pace * 0.3 + p.attr.acc * 0.15 + p.attr.agi * 0.2 + p.attr.hand * 0.2 + p.attr.stam * 0.15;
export const WAYS = {
  fast: { t: 'The fastest nine', x: 'Whoever suits the short game best', sort: suits },
  kids: { t: 'The kids', x: 'Nobody over 22, unless you run out of them', sort: p => (p.age <= 22 ? 100 : 0) + suits(p), young: 1 },
  names: { t: 'The big names', x: 'The best players you have, to fill the ground', sort: rating, names: 1 },
};
export const STAGES = ['Pool game 1', 'Pool game 2', 'Pool game 3', 'Semi-final', 'Final'];
export const ENDS = ['Out in the pool', 'Lost the semi-final', 'Lost the final', 'Won it'];
const HURT = 0.04, PRIZE = [0, 0.25, 0.5, 1], FANS = [0, 1, 2, 5], MOOD = [0, 0.5, 1, 2], TRIES = 2.4, EDGE = 0.1;
export const risk = games => 1 - (1 - HURT) ** games;
export const prizes = w => PRIZE.map(k => Math.round(CR.finalsPrize(w) * k / 1000) * 1000);
export const FAN_NAMES = 2; // extra supporters' mood for sending the big names

const clubNow = w => (w.pro ? w.players.pro?.contract.clubId : w.userClub);
export const state = w => (w.uni?.nn?.y === w.season && w.uni.nn.club === clubNow(w) ? w.uni.nn : null);
export const well = (w, club) => squadOf(w, club).filter(p => !p.injury && !p.susp?.weeks && p.contract.grade !== 'junior');
export const due = w => { const c = clubNow(w); return !!c && w.phase === 'pre' && w.week >= 3 && !state(w)?.end && state(w)?.end !== 0 && !state(w)?.no && w.comps.find(x => x.id === w.clubs[c].comp).clubs.length >= 8 && (!w.pro || !w.players.pro.injury) && well(w, c).length >= 13; };
export const pick = (w, club, way) => well(w, club).sort((a, b) => WAYS[way].sort(b) - WAYS[way].sort(a)).slice(0, 9);
const power = (w, id) => mean(pick(w, id, 'fast').map(suits)) - 0.3; // other clubs leave one or two of theirs at home
export const skip = w => { w.uni.nn = { y: w.season, club: clubNow(w), no: 1, h: w.uni.nn?.h || [] }; };

export function enter(w, way) {
  if (!due(w) || state(w) || !WAYS[way]) return null; const club = clubNow(w), r = rng(`${w.seed}|nines|${w.season}|${club}`), ids = pick(w, club, way).map(p => p.id);
  if (w.pro && !ids.includes('pro')) ids[8] = 'pro';
  const L = w.comps.find(x => x.id === w.clubs[club].comp).clubs.filter(id => id !== club).sort(() => r.next() - 0.5);
  const n = (w.uni.nn = { y: w.season, club, way, ids, opp: L.slice(0, 3), oth: L.slice(3, 7), at: w.clubs[r.pick([club, ...L.slice(0, 7)])].ground, g: [], now: null, h: w.uni.nn?.h || [] });
  begin(w, n); return n;
}
const tries = (r, l) => { let k = 0, p = Math.exp(-l), s = p; const u = r.next(); while (u > s && k < 9) { k++; p *= l / k; s += p; } return k; };
const points = (r, l) => { let s = 0; for (let i = tries(r, l); i > 0; i--) s += (r.chance(0.2) ? 5 : 4) + (r.chance(0.55) ? 2 : 0); return s; };
const nine = (w, n) => n.ids.map(id => w.players[id]).filter(Boolean);
const top = (L, k) => L.slice().sort((a, b) => k(b) - k(a))[0];
const BACK = ['FB', 'WG', 'CE', 'FE', 'HB'];
// Who a line is about. A pro is never named in their own story.
export function cast(w, n, i = 0) {
  const L = nine(w, n).filter(p => p.id !== 'pro'), r = rng(`${w.seed}|ncast|${w.season}|${i}`), B = L.filter(p => BACK.includes(p.pos[0])), F = L.filter(p => !BACK.includes(p.pos[0]));
  const b = F.length ? r.pick(F) : top(L, p => p.attr.str), k = top(L.filter(p => p !== b), p => p.attr.kickGoal), rest = (B.length > 1 ? B : L).filter(p => p !== b && p !== k);
  return { a: r.pick(rest.length ? rest : L.filter(p => p !== b && p !== k)), b, k };
}
function part(w, n, half) { // one stretch of play, between two choices
  const G = n.now, r = rng(`${w.seed}|nplay|${w.season}|${n.g.length}|${half}`), d = mean(nine(w, n).map(suits)) - power(w, G.o), l = TRIES / (G.of + 1);
  const us = points(r, l * Math.exp(d * EDGE)), them = points(r, l * Math.exp(-d * EDGE)); G.us += us; G.them += them; return [us, them];
}
const deck = w => (w.pro ? PRO : COACH);
function begin(w, n) {
  const i = n.g.length, r = rng(`${w.seed}|nmom|${w.season}`), order = deck(w).map((_, k) => k).sort(() => r.next() - 0.5), used = n.used || (n.used = 0);
  n.now = { o: i < 3 ? n.opp[i] : i === 3 ? n.semi : n.fin, us: 0, them: 0, of: i < 3 ? 1 : 2, t: [], m: null }; part(w, n, 0);
  n.now.m = order[used % order.length]; n.used++;
}
export const moment = (w, n) => { const G = n.now, M = G && G.m !== null && deck(w)[G.m]; if (!M) return null; const C = cast(w, n, n.g.length * 2 + G.t.length); return { ...M, C, c: M.c.map(c => ({ ...c, odds: odds(w, C, c) })) }; };
const odds = (w, C, c) => clamp(c.p + ((c.w ? C[c.w] : w.players.pro).attr[c.a] - 12) * 0.035, 0.08, 0.95);
export const fill = (w, t, C, o) => t.replace(/\{([abko])\}/g, (_, k) => (k === 'o' ? w.clubs[o].short : C[k].name.split(' ').slice(1).join(' ') || C[k].name));

export function choose(w, i) {
  const n = state(w), M = n && moment(w, n), c = M?.c[i]; if (!c) return null; const G = n.now, step = G.t.length, r = rng(`${w.seed}|nroll|${w.season}|${n.g.length}|${step}|${i}`), ok = r.chance(c.odds);
  if (ok) G.us += c.us; else G.them += c.them || 0;
  G.t.push([M.t, fill(w, ok ? c.y : c.no, M.C, G.o), ok ? c.us : -(c.them || 0)]); if (w.pro) { n.did = (n.did || 0) + (ok ? 1 : 0); n.had = (n.had || 0) + 1; }
  part(w, n, step + 1); G.m = null;
  if (G.t.length < G.of) { const r2 = rng(`${w.seed}|nmom|${w.season}`), order = deck(w).map((_, k) => k).sort(() => r2.next() - 0.5); G.m = order[n.used % order.length]; n.used++; }
  else finish(w, n);
  return ok;
}
function finish(w, n) {
  const G = n.now, i = n.g.length, r = rng(`${w.seed}|nend|${w.season}|${i}`);
  if (G.us === G.them) { const d = i >= 3 || r.chance(0.7); if (d) { if (r.chance(0.5)) G.us += 4; else G.them += 4; G.gp = 1; } } // golden try; a pool game can stay level
  const hurt = r.chance(HURT) ? r.pick(nine(w, n).filter(p => !p.injury && p.id !== 'pro')) : null; if (hurt) { hurt.injury = { type: r.pick(['Hamstring strain', 'Ankle sprain']), weeks: r.int(2, 6) }; }
  n.g.push({ o: G.o, us: G.us, them: G.them, t: G.t, gp: G.gp, hurt: hurt ? [hurt.name, hurt.injury.weeks] : null });
  if (i === 2) pools(w, n); if (i === 3) other(w, n);
  const won = G.us > G.them; if (i === 2 && !n.semi) end(w, n, 0); else if (i === 3 && !won) end(w, n, 1); else if (i === 4) end(w, n, won ? 3 : 2);
  n.now = null;
}
export const next = w => { const n = state(w); if (n && !n.now && n.end === undefined) begin(w, n); };
const sim = (w, r, a, b) => { const d = (power(w, a) - power(w, b)) * EDGE, x = points(r, TRIES * Math.exp(d)), y = points(r, TRIES * Math.exp(-d)); return [x, y]; };
function table(w, ids, games) {
  const T = Object.fromEntries(ids.map(id => [id, { id, p: 0, d: 0 }]));
  for (const [a, b, x, y] of games) { T[a].d += x - y; T[b].d += y - x; if (x === y) { T[a].p++; T[b].p++; } else T[x > y ? a : b].p += 2; }
  return Object.values(T).sort((a, b) => b.p - a.p || b.d - a.d || (a.id < b.id ? -1 : 1));
}
const pairs = L => L.flatMap((a, i) => L.slice(i + 1).map(b => [a, b]));
function pools(w, n) {
  const r = rng(`${w.seed}|npool|${w.season}`), played = L => pairs(L).map(([a, b]) => [a, b, ...sim(w, r, a, b)]);
  n.pool = table(w, [n.club, ...n.opp], [...n.g.map(g => [n.club, g.o, g.us, g.them]), ...played(n.opp)]); n.two = table(w, n.oth, played(n.oth));
  const at = n.pool.findIndex(x => x.id === n.club); if (at < 2) { n.semi = n.two[1 - at].id; n.sf = [n.pool[1 - at].id, n.two[at].id]; }
}
function other(w, n) { const r = rng(`${w.seed}|nsemi|${w.season}`), [a, b] = n.sf; let [x, y] = sim(w, r, a, b); if (x === y) x += 4; n.fin = x > y ? a : b; }

// What it was worth. The coach's side is settled here; a pro's comes back as an effect for pro.js to apply.
function end(w, n, e) {
  n.end = e; n.h = [{ y: w.season, club: n.club, r: e }, ...n.h].slice(0, 25); if (w.pro) return;
  n.got = []; const c = w.clubs[n.club], put = (t, s) => n.got.push([t, s]), money = prizes(w)[e], fans = FANS[e] + (WAYS[n.way].names ? FAN_NAMES : 0);
  if (money) { CR.prize(w, money); put(`Prize money $${money.toLocaleString('en-AU')}`, 1); }
  if (fans) { w.uni.fans = clamp((w.uni.fans ?? 55) + fans, 0, 100); put(`Supporters +${fans}`, 1); }
  if (MOOD[e]) { for (const p of nine(w, n)) mood(w, p, MOOD[e], 'The Nines'); put('Your nine are happier', 1); }
  const kids = nine(w, n).filter(p => p.age <= 22); for (const p of kids) for (const a of ['hand', 'dec', 'comp']) p.attr[a] = Math.round(clamp(p.attr[a] + 0.2, 1, 20) * 10) / 10;
  if (kids.length) put(`${kids.length} player${kids.length > 1 ? 's' : ''} aged 22 or under learned something`, 1);
  if (e === 3) CR.headline(w, `${c.short} win the Nines, and insist it means nothing`);
}
// For a pro: what the weekend does, by how it went. Their own choices count as much as the result.
export const reward = n => { const good = (n.did || 0) / (n.had || 1); return { fans: Math.round(2 + good * 6 + FANS[n.end]), coach: Math.round(good * 5 - 1), mates: 1 + n.end, fit: -2, cash: [0, 1000, 2500, 6000][n.end], mor: [0, 0.5, 0.5, 1.5][n.end] }; };
