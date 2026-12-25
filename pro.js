// Be a pro: one player's career. Rules only, no DOM (proui.js draws it, proapp.js runs it).
// The world is the same one the coach game uses, with nobody in the coach's chair (w.userClub is null).
// Your state is w.pro. You are an ordinary player in w.players, so every club, ladder and rep side treats you like one.
import * as DR from './drills.js?v=20261225000402';
import { CONFIG, ATTRS } from './config.js?v=20261225000402';
import { rng } from './rng.js?v=20261225000402';
import { ARCH, ABIL, COMBOS, STAFF, MOVES, MOVE_EVENTS } from './data/proskills.js?v=20261225000402';
import { OPENERS, STEPS, NEAR, FOLLOW, PRE, HALFTIME, TWISTS, STORIES } from './data/propaths.js?v=20261225000402';
import * as IV from './interview.js?v=20261225000402';
import { MORE, TAILS, MORE_EVENTS, MORE_AFTER } from './data/promoments.js?v=20261225000402';
import { LAST_EVENTS, SAID } from './data/prolast.js?v=20261225000402';
import * as SB from './sibling.js?v=20261225000402';
import { SIB_EVENTS } from './data/prosib.js?v=20261225000402';
import { CAP_MOMENTS, CAP_EVENTS } from './data/procaptain.js?v=20261225000402';
import { HEIR_EVENTS } from './data/proheir.js?v=20261225000402';
import { PLACE_EVENTS } from './data/proplace.js?v=20261225000402';
import * as KS from './keepsake.js?v=20261225000402';
import * as TP from './tips.js?v=20261225000402';
import { PRE_MORE, HALF_MORE } from './data/protalks.js?v=20261225000402';
import { CAREER_EVENTS, SUMMERS } from './data/procareer.js?v=20261225000402';
import { PARENTS, HOMES, HERITAGE, YOUTH, MOMENTS as BASE, EVENTS as LIFE_EVENTS, AFTER as BASE_AFTER, LANDS } from './data/prolife.js?v=20261225000402';
import { nameFor, body, overall, rateAt } from './gen.js?v=20261225000402';
import { injText, rating, squadOf, indexed, reindex, weekTick, available, pickFrom, farOff, suit, slotFit, daySize, marketWage, fkOfClub, money, exact, near } from './club.js?v=20261225000402';
import { createMatch, step, input, summary, takeKick, convP } from './engine.js?v=20261225000402';
import { cupHeads, simRound, simFinalsWeek, startFinals, buildFinals, userFixture, applyMatch, sideOf, matchSeed, compRound, premiers, inFinals, ladder, posIn } from './season.js?v=20261225000402';
import { advanceYear } from './world.js?v=20261225000402';
import { inSeasonDev } from './dev.js?v=20261225000402';
import { marketWeek, needs } from './market.js?v=20261225000402';
import { lastRound, promotion } from './loop.js?v=20261225000402';
import * as UNI from './universe.js?v=20261225000402';
import * as AW from './awards.js?v=20261225000402';
import * as CR from './career.js?v=20261225000402';
import { isDerby } from './hooks.js?v=20261225000402';
import { OTHER, OTHER_EVENTS } from './data/proother.js?v=20261225000402';
import * as NK from './nick.js?v=20261225000402';
import { BYE_EVENTS } from './data/probye.js?v=20261225000402';
import * as WX from './weather.js?v=20261225000402';
import { SKY_MOMENTS, SKY_PRE } from './data/prosky.js?v=20261225000402';
import * as PAPER from './paper.js?v=20261225000402';
import * as RITE from './rite.js?v=20261225000402';
import { RITES, RITE_EVENTS } from './data/prorite.js?v=20261225000402';
import { MILES, MILE_EVENTS } from './data/promile.js?v=20261225000402';
import { NICK_EVENTS } from './data/pronick.js?v=20261225000402';
import * as RH from './rehab.js?v=20261225000402';
import { BACK } from './data/prorehab.js?v=20261225000402';
import { PRESEASON } from './data/propre.js?v=20261225000402';
import * as SP from './prospend.js?v=20261225000402';
import * as RV from './prorival.js?v=20261225000402';
import * as CP from './cup.js?v=20261225000402';
import * as RS from './reserves.js?v=20261225000402';
import * as REP from './rep.js?v=20261225000402';
const MOMENTS = [...BASE, ...MORE, ...SKY_MOMENTS, ...CAP_MOMENTS, ...OPENERS], STEP = Object.fromEntries(STEPS.map(x => [x.id, x])), EVENTS = [BACK, ...OTHER_EVENTS, ...LIFE_EVENTS, ...MORE_EVENTS, ...MOVE_EVENTS, ...STORIES, ...CAREER_EVENTS, ...PLACE_EVENTS, ...HEIR_EVENTS, ...NICK_EVENTS, ...MILE_EVENTS, ...RITE_EVENTS, ...BYE_EVENTS, ...CAP_EVENTS, ...SIB_EVENTS, ...LAST_EVENTS, ...SUMMERS, ...PRESEASON];
export const AFTER = { ...BASE_AFTER, ...MORE_AFTER };

const C = CONFIG.pro;
const PHYS = ['pace', 'acc', 'agi', 'stam', 'jump', 'natFit', 'str'], MENT = Object.keys(CONFIG.groups.Mental);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), look = (t, x) => { let v = t[0][1]; for (const [a, y] of t) if (x >= a) v = y; return v; };
const r5 = v => Math.round(v / 5000) * 5000, r10 = v => Math.round(v * 10) / 10;
export const me = w => w.players[w.pro.id];
export const clubOf = w => w.clubs[me(w).contract.clubId] || null;
export const coachName = w => UNI.coachOf(w, me(w).contract.clubId)?.n || 'The caretaker coach';
const dice = (w, tag) => rng(`${w.seed}|pro|${tag}|${w.season}|${w.phase}|${w.round}|${w.week}|${w.fweek || 0}|${w.pro ? ++w.pro.n : 0}`);

// ---------- creating a player ----------
// Four people to choose from for each parent. hall: retired pros of your own, who can be a parent too.
export const homeNat = state => LANDS[state]?.[1] || 'AUS';
// state: where the family lives. Most parents come from there.
export function rollParents(seed, side, hall = [], state = 'NSW') {
  const r = rng(`${seed}|${side}`), g = side === 'mum' ? 'F' : 'M', keys = Object.keys(PARENTS), out = [];
  while (out.length < 4) { const k = r.pick(keys); if (out.some(p => p.k === k)) continue; const x = r.weighted(HERITAGE), home = homeNat(state), nat = home === 'AUS' ? x : ['AUS', 'IND'].includes(x) ? home : x === home ? 'AUS' : x; out.push({ k, nat, name: nameFor(r, nat, g) }); }
  const own = hall.filter(h => h.g === g); if (own.length) { const h = r.pick(own); out[0] = { k: 'own', nat: h.nat === 'AUS' ? 'AUS' : h.nat, name: h.name, own: { job: h.line, up: h.up, body: h.body || [0, 0] } }; }
  return out;
}
export const parentInfo = p => (p.own ? { job: 'Your own retired pro', line: p.own.job, up: p.own.up, body: p.own.body, home: 'famous' } : { job: PARENTS[p.k][0], line: PARENTS[p.k][1], up: PARENTS[p.k][2], body: PARENTS[p.k][3], home: PARENTS[p.k][4] });
export const homeText = p => HOMES[parentInfo(p).home];
// What two parents are worth at a position, in rating points on the natural ceiling.
export function geneFit(parents, pos) {
  const base = ceiling(pos, []); return overall(ceiling(pos, parents), pos) - overall(base, pos);
}
function ceiling(pos, parents, r) {
  const pr = CONFIG.posProfile[pos], cap = {};
  for (const a of ATTRS) {
    cap[a] = a === 'injProne' ? 7 : C.ceil[pr.S.includes(a) ? 'S' : pr.W.includes(a) ? 'W' : 'N'];
    for (const p of parents.filter(Boolean)) cap[a] += (parentInfo(p).up[a] || 0) * C.gene;
    if (r) cap[a] += r.normal(0, C.luck);
    cap[a] = clamp(cap[a], 1, 20);
  }
  return cap;
}
export const yearsOf = seed => { const r = rng(seed + '|youth'); return YOUTH.map(two => r.pick(two)); };
export const potential = w => overall(w.pro.cap, me(w).pos[0]);

// d: { first, last, g, pos, state, town, other (sport), dad, mum, youth: [choice index at each age] }
function born(seed, d) {
  const r = rng(seed + '|me|' + d.first + d.last), cap = ceiling(d.pos, [d.dad, d.mum], r), pr = CONFIG.posProfile[d.pos], at = {};
  for (const a of ATTRS) at[a] = a === 'injProne' ? cap[a] : cap[a] - C.gap[pr.S.includes(a) ? 'S' : pr.W.includes(a) ? 'W' : 'N'] + r.normal(0, 0.5);
  return { r, cap, at };
}
export function create(w, d) {
  const sd = d.seed || w.seed, { r, cap, at } = born(sd, d), parents = [d.dad, d.mum];
  const b = body(r, d.pos, d.g), st = { coach: 50, mates: 50, fans: 20, fam: 65, body: 100 };
  for (const p of parents) { const x = parentInfo(p).body; b.heightCm += Math.round(x[0] * 0.6); b.weightKg += Math.round(x[1] * 0.6); }
  const P = { v: 1, n: 0, ...(sd === w.seed ? {} : { sd }), id: 'pro', first: d.first, last: d.last, g: d.g, state: d.state, town: d.town, dad: { ...d.dad }, mum: { ...d.mum }, cap, at, st, cash: 2000, f: d.heir ? { heir: w.season } : {}, seen: {}, later: [], q: [], news: [], media: [], log: [], aw: [], sea: null, tot: { g: 0, t: 0, pts: 0, rg: 0, rt: 0, best: 0 }, caps: { o: 0, t: 0 }, titles: 0, plan: { focus: 'skill', life: 'rest' }, miss: 0, stage: 'offers', role: null, body0: [b.heightCm, b.weightKg] };
  w.pro = P; P.sea = freshSeason();
  if (OTHER[d.other]) { P.xs = d.other; for (const [a, v] of Object.entries(OTHER[d.other][2])) { cap[a] = clamp(cap[a] + v, 1, 20); at[a] += v; } }
  yearsOf(sd).forEach((y, i) => { const e = y[3][d.youth[i] ?? 0][2]; for (const [a, v] of Object.entries(e.cap || {})) cap[a] = clamp(cap[a] + v, 1, 20); for (const [a, v] of Object.entries(e.att || {})) at[a] += v; for (const [k, v] of Object.entries(e.st || {})) st[k] = clamp(st[k] + v, 0, 100); if (e.flag) P.f[e.flag] = w.season; if (e.cash) P.cash += e.cash; if (e.body) { b.heightCm += e.body[0]; b.weightKg += e.body[1]; } });
  const p = { id: 'pro', name: `${d.first} ${d.last}`, nat: homeNat(d.state), gender: d.g, age: 18, pos: [d.pos], heightCm: b.heightCm, weightKg: b.weightKg - 5, attr: {}, pa: 15, tags: [], form: 10, morale: 14, fitness: 100, contract: { clubId: 'FA', ends: w.season, grade: 'dev', wage: 0 }, isFiller: false, isRegen: false, real: false, injury: null, susp: null, history: [], ss: null, next: null, offer: null };
  w.players.pro = p; P.pos0 = d.pos; if (d.arch) setArch(w, d.arch); sync(w); 
  const her = [d.mum, d.dad].map(x => x.nat).find(n => n !== p.nat && n !== 'IND'); if (her) P.her = her;
  const h = homeText(d.dad); say(w, `${d.town} junior, ${CONFIG.positions[d.pos].toLowerCase()}, 18 years old.`);
  P.offers = firstOffers(w); marks(w); return p;
}
// ---------- archetypes, abilities and the people you pay ----------
// Careers begun before these existed get points for the games they have already played.
function kit(w) {
  const P = w.pro; P.pos0 = P.pos0 || me(w).pos[0]; P.ab = P.ab || { own: [], on: [] }; P.ab.mix = P.ab.mix || []; P.staff = P.staff || []; P.acts = P.acts || {}; P.wk = P.wk || 1;
  if (P.xp == null) P.xp = 100 + P.tot.g * 16 + P.tot.rg * 8 + P.aw.length * 30 + (P.caps.o + P.caps.t) * 15;
}
export const archetypes = pos => ARCH[pos].map(([id, n, x, up, sig]) => ({ id, n, x, up, sig }));
export const archOf = w => (w.pro.arch ? archetypes(w.pro.arch.pos).find(a => a.id === w.pro.arch.id) : null);
// Picks an archetype, once: it moves your ceilings, and half of that shows straight away.
export function setArch(w, id) {
  const P = w.pro, pos = P.pos0 || me(w).pos[0], a = archetypes(pos).find(x => x.id === id); if (!a || P.arch) return; P.arch = { pos, id };
  for (const [k, v] of Object.entries(a.up)) { P.cap[k] = clamp(P.cap[k] + v, 1, 20); P.at[k] = clamp(Math.min(P.at[k] + v / 2, P.cap[k]), 1, 20); } sync(w);
}
export const abilities = () => ABIL.map(([id, n, g, cost, x, need, e]) => ({ id, n, g, cost, x, need, e }));
const ALL_ABIL = abilities(), abil = id => ALL_ABIL.find(a => a.id === id);
export const combos = () => COMBOS.map(([id, n, a, b, x, e]) => ({ id, n, a: abil(a), b: abil(b), x, e }));
const ALL_COMBOS = combos(), combo = id => ALL_COMBOS.find(c => c.id === id);
export const comboWith = (w, id) => ALL_COMBOS.find(c => w.pro.ab.mix.includes(c.id) && (c.a.id === id || c.b.id === id)) || null; // the combination an ability is part of now
// What stops you combining these two: '' when nothing does.
export function mixBlock(w, id) {
  const A = w.pro.ab, c = combo(id), gone = [c.a, c.b].filter(x => !A.own.includes(x.id)); if (gone.length) return gone.length === 2 ? 'You need both' : `You still need ${gone[0].n}`;
  const n = C.combo - points(w); return n > 0 ? `Costs ${C.combo} points` : '';
}
// Two become one, and free a slot. Taking them apart gives the points back.
export function mix(w, id) { const A = w.pro.ab, c = combo(id); if (!c || A.mix.includes(id) || mixBlock(w, id)) return false; A.mix.push(id); A.on = A.on.filter(x => x !== c.a.id && x !== c.b.id); if (A.on.length < slots(w)) A.on.push(id); sync(w); return true; }
export function unmix(w, id) { const A = w.pro.ab, c = combo(id); if (!A.mix.includes(id)) return false; const was = A.on.includes(id); A.mix = A.mix.filter(x => x !== id); A.on = A.on.filter(x => x !== id); if (was) for (const x of [c.a.id, c.b.id]) if (A.on.length < slots(w)) A.on.push(x); sync(w); return true; }
export const points = w => Math.floor(w.pro.xp / 100) - w.pro.ab.own.reduce((s, id) => s + (abil(id)?.cost || 0), 0) - w.pro.ab.mix.length * C.combo;
export const slots = w => 2 + [30, 100, 200].filter(n => w.pro.tot.g >= n).length;
export const nextSlot = w => [30, 100, 200].find(n => w.pro.tot.g < n) || 0;
export function buyBlock(w, id) { const a = abil(id), p = me(w); for (const [k, v] of Object.entries(a.need || {})) if (p.attr[k] < v) return `Needs ${attrName(k).toLowerCase()} ${v}. You have ${p.attr[k].toFixed(1)}`; return points(w) < a.cost ? `Costs ${a.cost} point${a.cost > 1 ? 's' : ''}` : ''; }
export function buy(w, id) { const A = w.pro.ab; if (A.own.includes(id) || buyBlock(w, id)) return false; A.own.push(id); if (A.on.length < slots(w)) A.on.push(id); sync(w); return true; }
export function equip(w, id) { const A = w.pro.ab; if (A.on.includes(id)) A.on = A.on.filter(x => x !== id); else if ((A.mix.includes(id) || (A.own.includes(id) && !comboWith(w, id))) && A.on.length < slots(w)) A.on.push(id); else return false; sync(w); return true; }
export const staffList = () => STAFF.map(([id, n, cost, x, e]) => ({ id, n, cost, x, e }));
export const staffCost = w => staffList().filter(s => w.pro.staff.includes(s.id)).reduce((t, s) => t + s.cost, 0);
export const weekPay = w => Math.round(me(w).contract.wage * C.save / 52);
export function hire(w, id) { const P = w.pro, s = staffList().find(x => x.id === id); if (P.staff.includes(id)) P.staff = P.staff.filter(x => x !== id); else if (P.cash >= s.cost * 4) P.staff.push(id); else return false; sync(w); return true; }
// Everything working for you at the moment, by name.
const working = w => { const P = w.pro, a = archOf(w); return [...(a ? [a.sig] : []), ...(P.ab?.on || []).flatMap(id => { const c = combo(id); return c ? [c.a.e, c.b.e, c.e].map(e => ({ n: c.n, e })) : abil(id) || []; }), ...staffList().filter(s => P.staff?.includes(s.id))]; };
const times = (w, k) => working(w).reduce((m, s) => m * (s.e[k] ?? 1), 1), sum = (w, k) => working(w).reduce((m, s) => m + (s.e[k] || 0), 0);
export const signatures = w => Math.min(C.sig.max, sum(w, 'sig') + (w.pro.ab?.on || []).filter(combo).length);
// What moves the odds of one choice in a match, by name: [[name, change]]. Abilities together never add more than CONFIG.pro.lift.
export function boosts(w, M, mo, ch) {
  const by = {}, add = (n, v) => { if (v) by[n] = (by[n] || 0) + v; }, s = M.now === mo && M.facts ? M.facts : (M.facts = facts(w, M));
  for (const x of working(w)) add(x.n, (x.e.on?.[mo.on] || 0) + (x.e.kind?.[ch[3]] || 0) + (x.e.odds && ch[1].some(a => x.e.odds[0].includes(a)) ? x.e.odds[1] : 0) + (mo.step ? x.e.chain || 0 : 0) + (M.hot < 0 ? x.e.bounce || 0 : 0) + Object.entries(x.e.time || {}).reduce((t, [k, v]) => t + (s[k] ? v : 0), 0));
  const L = Object.entries(by), tot = L.reduce((t, x) => t + x[1], 0); if (tot > C.lift) for (const x of L) x[1] *= C.lift / tot;
  const hot = clamp(M.hot, -C.hot.max, C.hot.max), extra = [[M.mods.n, M.mods[mo.on] || 0], hot > 0 ? ['Hot streak', hot * C.hot.up * (1 + Math.min(1, sum(w, 'roll')))] : hot < 0 && !sum(w, 'bounce') ? ['Rattled', hot * C.hot.down] : ['', 0], ['Signature play', M.armed ? C.sig.add : 0], [RITE.name(w) && fill(w, RITE.name(w)), M.reserve || M.rep ? 0 : RITE.worth(w)], ['Marked man', ch[3] === 'try' ? -watched(w, M) : 0]];
  return [...L, ...extra.filter(x => x[1])];
}
// Score more than your position usually does and defences come looking for you: a try gets harder, a pass gets better.
export function watched(w, M) {
  const X = C.watch, p = me(w), ss = p.ss?.y === w.season ? p.ss : null, par = X.par[p.pos[0]] ?? 0.4, now = M?.m.ps.pro?.tries || 0; if (M?.reserve) return 0;
  const v = clamp((((ss?.t || 0) + now + par * X.early) / ((ss?.g || 0) + 1 + X.early) / par - 1) * X.k * times(w, 'marked'), 0, X.max); return v < 0.01 ? 0 : v;
}
const facts = (w, M) => { const avg = i => { const L = M.m.t[i].on.filter(Boolean).map(id => rating(M.m.P[id])); return L.reduce((a, b) => a + b, 0) / (L.length || 1); }, t = M.m.clock / 60; return { first: t < 30, last: t >= 60, final: !!M.fix.final || !!M.rep || M.fix.k === 4 || M.fix.k < 0, away: M.side === 1 && !M.rep?.opt.neutral && !M.fix.neutral, wet: !!M.m.wet, bench: M.role === 'bench', under: avg(1 - M.side) > avg(M.side) + 0.1 }; };
function addXp(w, n) { n *= times(w, 'xp'); const P = w.pro, was = Math.floor(P.xp / 100); P.xp += Math.round(n); if (Math.floor(P.xp / 100) > was) say(w, 'You have earned an ability point.'); return Math.round(n); }

// ---------- how far you have come ----------
const shownNow = w => Object.fromEntries(ATTRS.map(a => [a, me(w).attr[a]]));
// Your skills at 18 (P.at0) and at the start of this season (P.sea.at). Careers begun before these were kept
// get the first from the seed, trying each childhood and keeping the one nearest to today's ceilings.
export function marks(w) {
  const P = w.pro, p = me(w); if (!p) return; kit(w); if (P.look) p.look = P.look;
  if (!P.at0) {
    if (!P.tot.g && !P.tot.rg && P.stage === 'offers') P.at0 = shownNow(w);
    else {
      const sd = P.sd || w.seed, b = born(sd, { first: P.first, last: P.last, pos: P.pos0 || p.pos[0], dad: P.dad, mum: P.mum }), Y = yearsOf(sd).map(y => y[3].map(c => c[2])); let best = null, off = Infinity;
      for (let n = 0; n < 81; n++) {
        const pick = [0, 1, 2, 3].map(i => Y[i][Math.floor(n / 3 ** i) % 3]), cap = { ...b.cap }; for (const e of pick) for (const [a, v] of Object.entries(e.cap || {})) cap[a] = clamp(cap[a] + v, 1, 20);
        const d = ATTRS.reduce((t, a) => t + Math.abs(cap[a] - P.cap[a]), 0); if (d < off) { off = d; best = pick; }
      }
      for (const e of best) for (const [a, v] of Object.entries(e.att || {})) b.at[a] += v;
      P.at0 = Object.fromEntries(ATTRS.map(a => [a, r10(clamp(b.at[a], 1, 20))]));
    }
  }
  if (!P.sea.at) { const first = p.age === 18; P.sea.at = first ? { ...P.at0 } : shownNow(w); if (!first) P.sea.since = when(w); }
}
// What changed since 'season' or 'career' began: { from, d: { skill: change }, rt: change in rating, since }
export function gains(w, span) {
  marks(w); const P = w.pro, p = me(w), from = span === 'career' ? P.at0 : P.sea.at, d = {};
  for (const a of ATTRS) if (a !== 'injProne') d[a] = r10(p.attr[a] - from[a]);
  return { from, d, rt: r10(rating(p) - overall(from, p.pos[0])), since: span === 'season' ? P.sea.since || '' : '' };
}
const freshSeason = () => ({ rg: 0, rt: 0, rrs: 0, ms: [0, 0] });
// Your exact attributes live in w.pro.at, because a save rounds a player's to one decimal place.
function sync(w) { const p = me(w), P = w.pro; for (const a of ATTRS) p.attr[a] = r10(clamp(P.at[a], 1, 20)); p.attr.injProne = r10(clamp(P.at.injProne + Math.max(0, 80 - P.st.body) * 0.07 + sum(w, 'inj'), 1, 20)); p.pa = r10(Math.max(rating(p), overall(P.cap, p.pos[0]))); }

// ---------- clubs who want you ----------
export const rivalFor = (w, id, pos) => squadOf(w, id).filter(q => q.id !== 'pro' && q.pos.includes(pos) && q.contract.grade !== 'junior').sort((a, b) => rating(b) - rating(a))[({ WG: 1, CE: 1, SR: 1, PR: 1 })[pos] || 0] || null;
function firstOffers(w) {
  const S = w.pro.state, uk = S === 'ENG' && w.pro.g === 'M', r = rng((w.pro.sd || w.seed) + '|first'), comp = w.comps.find(c => c.id === (uk ? 'SL' : w.pro.g === 'F' ? 'NRLW' : 'NRL')), f = CONFIG.finance[uk ? 'SL' : w.pro.g];
  const L = comp.clubs.map(id => w.clubs[id]).sort((a, b) => (b.rep || 12) - (a.rep || 12)), n = L.length, near_ = L.filter(c => (S === 'NZ' ? /^NZW/.test(c.id) : c.region === S)), out = [];
  const take = list => { const c = r.pick(list.filter(x => !out.includes(x))); if (c) out.push(c); };
  take(L.slice(0, Math.ceil(n / 3))); take(near_.length ? near_ : L); take(L.slice(-Math.ceil(n / 3)));
  return out.map((c, i) => ({ club: c.id, wage: Math.round(f.devWage * (1 + i * 0.12) / 1000) * 1000, years: 2, grade: 'dev', first: true }));
}
const wants = (w, id) => { const p = me(w), top = squadOf(w, id).filter(q => q.id !== 'pro' && q.contract.grade !== 'junior').map(rating).sort((a, b) => b - a); return rating(p) > (top[23] ?? 0) || (p.age <= 21 && p.pa >= 14.5 && rating(p) > (top[31] ?? 0) - 1); };
export function offers(w) {
  const r = dice(w, 'offers'), P = w.pro, p = me(w), own = P.loan ? w.clubs[P.loan.from] : clubOf(w), deal = times(w, 'deal'), g = P.g, ids = w.comps.filter(c => c.kind === 'senior' && c.gender === g).flatMap(c => c.clubs), out = [];
  const main = own?.comp || (g === 'F' ? 'NRLW' : 'NRL'), pot = Math.max(0, p.pa - rating(p)) * (p.age <= 23 ? 0.07 : 0);
  const make = (id, k) => { const c = w.clubs[id], fk = fkOfClub(c), base = marketWage(p, fk) * (1 + pot) * (0.9 + r.next() * 0.2) * (1 + (P.st.fans - 50) * 0.0015) * k * deal; return { club: id, wage: Math.max(CONFIG.finance[fk].minWage, r5(base)), years: clamp(p.age >= 33 ? 1 : p.age >= 30 ? r.int(1, 2) : r.int(1, 4), 1, 4), grade: 'top30' }; };
  if (own && P.st.coach >= 22 && (wants(w, own.id) || P.st.coach >= 65) && !P.f.goneBy) out.push({ ...make(own.id, 0.96 + (P.st.coach - 50) * 0.002), own: true });
  const pool = ids.filter(id => id !== own?.id && w.clubs[id].comp === main && wants(w, id)).map(id => [id, (w.clubs[id].rep || 12) * 0.4 + r.next() * 8]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  for (const [id] of pool) out.push(make(id, 1.04));
  if (out.length < 3 && g === 'M' && main !== 'SL') { const uk = ids.filter(id => w.clubs[id].comp === 'SL' && wants(w, id)); if (uk.length) out.push(make(r.pick(uk), 1.05)); }
  if (out.length < 4 && g === 'M' && main === 'SL') { const au = ids.filter(id => w.clubs[id].comp === 'NRL' && wants(w, id)); if (au.length) out.push(make(r.pick(au), 1.05)); }
  if (!out.length && p.age < 34) { const low = ids.filter(id => id !== own?.id).map(id => w.clubs[id]).filter(c => g === 'F' || c.comp !== 'NRL' || rating(p) >= 9.5).sort((a, b) => (a.level || 0) + (a.rep || 12) / 10 - (b.level || 0) - (b.rep || 12) / 10).slice(0, 6); if (low.length) out.push({ ...make(r.pick(low).id, 0.8), years: 1 }); }
  return out.slice(0, 4);
}
// Your agent asks for more, up to twice for each offer. A no can cost you the offer, unless it is the only one you have.
export const ASKS = {
  wage: ['More money', 'About a tenth more, every season', 0],
  cash: ['Cash when you sign', 'A tenth of the whole deal, up front', 0.05],
  long: ['One more year', 'The same wage for longer', 0.12],
  vow: ['A fair go', 'The coach picks you if it is close, for your first five weeks', 0.02],
};
const upFront = o => r5(o.wage * o.years * 0.1);
export const canAsk = (w, o, k) => !o.first && !o.loan && (o.asks || 0) < 2 && !(k === 'long' && (o.years >= 5 || me(w).age >= 33)) && !(k !== 'wage' && o.got?.includes(k));
// Chances of [yes, no but the offer stands]. What is left over is the club walking away.
export function askOdds(w, o, k) {
  const age = me(w).age, yes = clamp(0.5 + ASKS[k][2] + (w.pro.st.fans - 50) * 0.003 + (rating(me(w)) - 13) * 0.03 + sum(w, 'push') - (o.asks || 0) * 0.25 - (k === 'long' && age >= 30 ? 0.3 : 0), 0.05, 0.92);
  return [yes, w.pro.offers.length === 1 ? 1 - yes : Math.min(1 - yes, (1 - yes) * (o.asks ? 0.5 : 0.75))];
}
export function push(w, i, k) {
  const o = w.pro.offers[i]; if (!o || !ASKS[k] || !canAsk(w, o, k)) return { ok: false, t: 'That is as far as they will go.' };
  const r = dice(w, `push|${o.club}|${k}|${o.asks || 0}`), [yes, stay] = askOdds(w, o, k), x = r.next(), nm = w.clubs[o.club].name; o.asks = (o.asks || 0) + 1;
  if (x < yes) {
    (o.got ||= []).push(k); if (k === 'wage') { o.wage = r5(o.wage * (1.07 + r.next() * 0.07)); return { ok: true, t: `${nm} come back with ${money(o.wage)} a season.` }; }
    if (k === 'cash') { o.cash = upFront(o); return { ok: true, t: `${nm} will pay you ${money(o.cash)} on the day you sign.` }; }
    if (k === 'long') { o.years++; return { ok: true, t: `${nm} make it ${o.years} years.` }; }
    o.vow = 1; return { ok: true, t: `The coach at ${nm} gives you a handshake on it.` };
  }
  if (x < yes + stay) return { ok: false, t: `${nm} will not move. The offer stands.` };
  w.pro.offers.splice(i, 1); return { ok: false, t: `${nm} lose patience and pull out.` };
}
export function sign(w, i) {
  const P = w.pro, p = me(w), o = P.offers[i], c = w.clubs[o.club], from = P.loan?.from || p.contract.clubId; P.offers = null; if (o.cash) P.cash += o.cash; if (o.vow) P.f.vow = 5;
  if (o.loan) { P.loan = { from }; p.contract.clubId = c.id; arrive(w, true); log(w, `Went to ${c.name} on loan from ${w.clubs[from].name}.`); say(w, `You join ${c.name} on loan until the end of the season.`); reindex(w); return; }
  if (o.first || !w.clubs[from]) {
    Object.assign(p.contract, { clubId: c.id, wage: o.wage, grade: o.grade, ends: w.season + o.years - (w.phase === 'post' ? 0 : 1) }); if (P.stage === 'offers') P.stage = 'play'; arrive(w, true);
    log(w, `Signed with ${c.name}.`); say(w, `You sign with ${c.name} until ${p.contract.ends}, on ${money(o.wage)} a season.`); if (o.first) preseason(w, dice(w, 'event'), ctx(w));
  } else if (o.now) {
    Object.assign(p.contract, { clubId: c.id, wage: o.wage, grade: 'top30', ends: w.season + o.years - 1 }); arrive(w); delete P.rel; log(w, `Released by ${w.clubs[from].name}, and signed with ${c.name}.`); say(w, `${w.clubs[from].name} let you go. You sign with ${c.name} until ${p.contract.ends}, on ${money(o.wage)} a season.`);
  } else {
    p.next = { clubId: c.id, wage: o.wage, years: o.years, grade: 'top30' }; say(w, `You ${c.id === from ? 're-sign with' : 'will join'} ${c.name} ${c.id === from ? 'until' : `in ${w.season + 1}, and stay until`} ${w.season + o.years}, on ${money(o.wage)} a season.`);
    if (c.id !== from) { log(w, `Agreed to join ${c.name}.`); P.st.fans = clamp(P.st.fans - 6, 0, 100); P.st.coach = clamp(P.st.coach - 3, 0, 100); }
  }
  delete P.f.market; delete P.f.wantout; delete P.f.goneBy; delete P.rel; reindex(w);
}
function arrive(w, quiet) { const P = w.pro; P.kn = coachName(w); P.st.coach = 50; P.st.mates = Math.min(P.st.mates, 45) + 5; delete P.f.captain; P.lastRole = null; if (!quiet) P.st.fans = clamp(P.st.fans * 0.8, 0, 100); }

// ---------- news ----------
export const when = w => (w.phase === 'pre' ? `Pre-season week ${w.week}` : w.phase === 'post' ? (w.pro && repDue(w) ? 'After the season' : 'Season over') : w.phase === 'finals' ? `Finals week ${w.fweek}` : compRound(w, compId(w)) >= 1 ? `Round ${compRound(w, compId(w))}` : toGo(1 - compRound(w, compId(w))));
const toGo = n => `${n} week${n === 1 ? '' : 's'} to round 1`;
export const compId = w => clubOf(w)?.comp || (w.pro.g === 'F' ? 'NRLW' : 'NRL');
export function say(w, t) { const P = w.pro; P.news.unshift({ s: w.season, r: P.id && w.players.pro ? when(w) : '', t }); P.news.length = Math.min(P.news.length, 60); }
export function log(w, t) { w.pro.log.unshift({ s: w.season, a: me(w).age, t }); if (w.pro.log.length > 120) w.pro.log.length = 120; }

// ---------- picking the side ----------
const INBENCH = ['PR', 'SR', 'LK', 'HK', 'HB'];
const LEGS = { PR: [7, 9, 12], SR: [10, 11, 12], LK: [12, 7, 9], HK: [8, 12], HB: [6, 8, 5] }; // who a bench player relieves
// Where you stand this week: { role: 'start' | 'bench' | 'reserve' | 'out' | 'none', slot, sheet, rival, why }
export function selection(w) {
  const P = w.pro, p = me(w), c = clubOf(w); if (!c) return { role: 'none', why: 'You have no club.' };
  if (p.injury) return { role: 'out', why: `Out with ${injText(p.injury.type)}, ${p.injury.weeks} week${p.injury.weeks === 1 ? '' : 's'}` };
  if (p.susp) return { role: 'out', why: `Suspended, ${p.susp.weeks} week${p.susp.weeks === 1 ? '' : 's'}` };
  if (P.miss > 0) return { role: 'out', why: 'Unavailable this week' };
  const pool = squadOf(w, c.id).filter(q => q.id !== 'pro' && available(q)), sheet = pickFrom(pool, q => -CONFIG.rotate.rival * (100 - (q.fitness ?? 95))), n = daySize(c);
  const lift = (P.st.coach - 50) * C.trust + (P.st.mates - 50) * 0.004 + (P.f.captain ? 0.6 : 0) + sum(w, 'sel') + (P.f.chance ? 4 : 0) - CONFIG.rotate.rival * (100 - p.fitness), bias = q => ((q.form ?? 10) - 10) * 0.08;
  let slot = -1, gain = P.lastRole === 'start' ? -0.35 : 0, rival = null, close = null, closeBy = -99;
  for (let i = 0; i < 13; i++) {
    const pos = CONFIG_SLOTS[i], q = w.players[sheet[i]]; if (pos !== p.pos[0] && !p.pos.includes(pos) && !near(p.pos[0], pos)) continue;
    const d = suit(p, pos) + lift + bias(p) - (q ? suit(q, pos) - farOff(q, i) + bias(q) : 0) - (p.pos.includes(pos) ? 0 : 0.6);
    if (p.pos.includes(pos) && d > closeBy) { closeBy = d; close = q; }
    if (d > gain) { gain = d; slot = i; rival = q; }
  }
  if (slot >= 0) { const off = sheet[slot]; sheet[slot] = 'pro'; for (let i = 13; i < n; i++) { const q = w.players[sheet[i]], o = w.players[off]; if (o && (!q || slotFit(o, i) > slotFit(q, i) + 0.5)) { sheet[i] = off; break; } } return { role: 'start', slot, sheet, rival: rival && farOff(rival, slot) ? null : rival, gap: gain }; }
  if (INBENCH.includes(p.pos[0])) for (let i = 13; i < Math.min(n, 17); i++) { const q = w.players[sheet[i]], d = slotFit(p, i) + lift + bias(p) - (q ? slotFit(q, i) + bias(q) : 0); if (d > 0) { sheet[i] = 'pro'; return { role: 'bench', slot: i, sheet, rival: close, gap: closeBy }; } }
  if (close && !p.pos.some(x => close.pos.includes(x) || close.pos.some(y => near(y, x)))) close = rivalFor(w, c.id, p.pos[0]); // name somebody who does your job
  return { role: 'reserve', slot: -1, sheet, rival: close, gap: closeBy };
}
const CONFIG_SLOTS = ['FB', 'WG', 'CE', 'CE', 'WG', 'FE', 'HB', 'PR', 'HK', 'PR', 'SR', 'SR', 'LK'];
export const reserveClub = w => { const c = clubOf(w); return c && Object.values(w.clubs).find(x => x.parent === c.id) || null; };
// This week's game for you: { fix, sel, reserve } or null when there is none.
export function game(w) {
  const c = clubOf(w); if (!c || !['season', 'finals'].includes(w.phase)) return null;
  const sel = selection(w), f = userFixture(w, c.id), senior = f && !f.bye ? f : null;
  if (['start', 'bench'].includes(sel.role) && senior) return { fix: senior, sel, reserve: false, senior };
  const rs = reserveClub(w), rf = rs && userFixture(w, rs.id);
  if (sel.role === 'reserve' && rf && !rf.bye) return { fix: rf, sel, reserve: true, senior };
  const lf = rs ? null : RS.fixtureFor(w, c.id, sel.role, senior); if (lf) return { fix: lf, sel: lf.lead ? { ...sel, role: 'start', rival: null } : sel, reserve: true, senior };
  return { fix: null, sel, senior, bye: !!f?.bye };
}

// The club whose side you are in this week.
export const sideId = (w, g) => (g?.reserve ? reserveClub(w)?.id : null) || clubOf(w)?.id;

// ---------- playing ----------
export function startMatch(w) {
  const g = game(w); if (!g?.fix) return null;
  const { fix, sel, reserve } = g, P = w.pro, p = me(w), id = sideId(w, g), home = fix.home === id, sides = fix.res ? RS.sides(w, fix, id, sel.sheet?.slice(0, daySize(w.clubs[id]))) : { [fix.home]: sideOf(w, fix.home), [fix.away]: sideOf(w, fix.away) }, mine = sides[id];
  if (!reserve) mine.sheet = sel.sheet.slice(0, 19);
  else { mine.sheet = mine.sheet.map(x => (x === 'pro' ? null : x)); const opts = CONFIG_SLOTS.map((s, i) => [i, suit(p, s) - (w.players[mine.sheet[i]] ? suit(w.players[mine.sheet[i]], s) : 0) + (p.pos.includes(s) ? 5 : 0)]).sort((a, b) => b[1] - a[1]); const i = opts[0][0], off = mine.sheet[i]; mine.sheet[i] = 'pro'; const hole = mine.sheet.findIndex((x, k) => !x && k !== i); if (hole >= 0) mine.sheet[hole] = off; }
  if (P.f.captain && !reserve) mine.tac.captain = 'pro';
  if (!fix.res) w.clubs[id].sheet = mine.sheet;
  return kickoff(w, createMatch(w, { home: sides[fix.home], away: sides[fix.away], seed: matchSeed(w, fix), kind: fix.final || fix.cup ? 'final' : 'round', neutral: !!fix.neutral }), { fix, reserve, side: home ? 0 : 1, id, role: reserve ? 'reserve' : sel.role });
}
function kickoff(w, m, M) {
  const P = w.pro, r = rng(m.seed + '|moments'), start = M.role !== 'bench', n = start ? 3 + (M.fix.final || M.fix.k >= 3 || M.fix.k < 0 || M.rep || M.fix.occ?.crowd >= 1.3 || r.chance(0.5) ? 1 : 0) + sum(w, 'more') : 2, at = [];
  for (let k = 0; k < n; k++) at.push((start ? 6 : 36) * 60 + (start ? 4100 : 2300) / n * (k + 0.25 + r.next() * 0.55));
  return { m, ...M, at, kinds: at.map(() => (r.chance(0.24) ? 'x' : r.chance(0.58) ? 'a' : 'd')), b0: { ...P.st }, done: [], used: [], hot: 0, mods: {}, echo: [], run: 0, sig: signatures(w), r, on: (22 + r.next() * 22) * 60, seenLog: 0 };
}

// ---------- Origin and Tests ----------
// Your next representative game: Origin the week it is on, or a Test after the season. null when you are not picked.
export function repDue(w) {
  const p = me(w); if (!available(p)) return null; const S = w.phase === 'season' ? REP.originNow(w, w.pro.g) : w.phase === 'post' ? REP.nextTest(w) : null; if (!S) return null;
  const code = [S.h, S.a].find(c => S.sheets[c].slice(0, S.opt.home.sheet.length).includes('pro')); if (!code) return null;
  const i = S.sheets[code].indexOf('pro'), n = 13 + (CONFIG.match.bench[w.pro.g] || CONFIG.match.bench.std).named; if (i >= n) return null;
  return { S, code, foe: S.h === code ? S.a : S.h, slot: i, role: i < 13 ? 'start' : 'bench', test: w.phase === 'post', caps: capsOf(w) };
}
// A coach for the rep side, who stays for three years.
export const repCoach = (w, code) => nameFor(rng(`${w.seed}|repcoach|${code}|${Math.floor(w.season / 3)}`), ['QLD', 'NSW'].includes(code) ? 'AUS' : code, 'M').split(' ').slice(1).join(' ');
export function startRep(w) {
  const R = repDue(w); if (!R) return null; const { S, code } = R;
  return kickoff(w, createMatch(S.wx, S.opt), { fix: { home: S.h, away: S.a }, rep: S, test: R.test, clubs: S.wx.clubs, reserve: false, side: S.h === code ? 0 : 1, id: code, role: R.role, k: repCoach(w, code), was: R.caps });
}
function endRep(w, M) {
  const { m, rep: S } = M, P = w.pro, p = me(w), s = m.ps.pro, was = !!p.injury, b0 = M.b0; swing(M);
  const r = M.test ? REP.bankTest(w, S, m) : REP.bankOrigin(w, S, m), sm = summary(m); heads(w, r.media);
  const us = M.side ? sm.as : sm.hs, them = M.side ? sm.hs : sm.as, won = us > them, lost = us < them, played = s.secs > 0, rt = s.rating ?? null, best = sm.motm === 'pro', opp = S.wx.clubs[M.side ? S.h : S.a];
  if (played) bump(w, { fans: clamp((rt - 6) * 1.5, -3, 6), mates: won ? 0.5 : 0, body: -times(w, 'wear') * C.wear * (s.secs / 4800) });
  const xp0 = P.xp; if (played) addXp(w, 4 + Math.max(0, rt - 5) * 5 + (best ? 12 : 0)); 
  say(w, `${S.label}: ${REP.teamName(M.id)} ${won ? 'beat' : lost ? 'lose to' : 'draw with'} ${REP.teamName(M.side ? S.h : S.a)} ${us}–${them}. ${played ? `You rated ${rt.toFixed(1)}${s.tries ? ` and scored ${s.tries === 1 ? 'a try' : `${s.tries} tries`}` : ''}${best ? '. You were the best player on the field' : ''}.` : `You were on the bench and did not get on, so it does not count as ${M.test ? 'a Test' : 'an Origin game'}.`}`); repNews(w, M.was, 1);
  M.sum = { rep: M.test ? 'test' : 'origin', label: S.label, title: S.g === 'F' && !M.test ? `Women's ${S.label}` : S.label, calls: M.done.filter(d => !d.free).map(({ pick, ok, kind, min, step }) => ({ pick, ok, kind, min, step })), xp: P.xp - xp0, us, them, won, lost, opp: opp.short, played, rating: rt, best, s: { ...s }, mins: Math.round(s.secs / 60), inj: !was && p.injury ? { ...p.injury } : null, st: Object.fromEntries(Object.keys(b0).map(k => [k, r10(P.st[k] - b0[k])])), honour: P.repHon?.at === S.label && P.repHon.y === w.season ? P.repHon.t : '', series: M.test ? null : REP.originSeries(w.rep.origin[P.g]) };
  if (M.sum.inj) say(w, `You are out for ${p.injury.weeks} week${p.injury.weeks === 1 ? '' : 's'} with ${injText(p.injury.type)}.`);
  return M.sum;
}
// The Tests after the season, up to the next one you are picked for.
export function tour(w) {
  const c0 = capsOf(w), out = REP.intlWindow(w, () => !!repDue(w)); heads(w, out.media); if (capsOf(w).t > c0.t) repNews(w, c0); return !!out.next;
}
// Signings in the men's game are not news to a player in the women's game, and the other way round.
const sameGame = (w, L) => { const other = Object.values(w.players).filter(p => p.gender !== w.pro.g).map(p => p.name); return (L || []).filter(t => !other.some(n => t.includes(n))); };
const heads = (w, L) => { const P = w.pro; for (const t of L || []) P.media.unshift({ s: w.season, r: when(w), t }); P.media.length = Math.min(P.media.length, 40); };
export const attrAvg = (w, keys) => { const p = me(w); return keys.reduce((s, k) => s + p.attr[k], 0) / keys.length; };
export function chance(w, M, mo, ch) {
  const m = M.m, p = me(w), opp = m.t[1 - M.side].on.filter(Boolean).map(id => rating(m.P[id])), lvl = opp.reduce((a, b) => a + b, 0) / (opp.length || 1), s = m.ps.pro;
  const v = C.base[mo.on] + (attrAvg(w, ch[1]) - lvl - ch[2]) * C.slope + ((p.form ?? 10) - 10) * 0.012 + (p.morale - 12) * 0.005 - Math.max(0, 80 - (s?.cond ?? 80)) * 0.002 * times(w, 'tired') - (mo.on === 'd' ? 0 : (s?.tries || 0) * C.marked * times(w, 'marked')), up = boosts(w, M, mo, ch).reduce((t, x) => t + x[1], 0);
  if (mo.on === 'x' && mo.free) return clamp(v + up, 0.08, 0.95);
  return clamp(ch[3] === 'try' && v > C.tryKnee ? C.tryKnee + (v - C.tryKnee) * 0.35 + up : v + up, 0.08, 0.93); // stars score often, not every time
}
// What kind of game it is right now, for moments that only suit some games.
function scene(w, M) {
  const m = M.m, P = w.pro, p = me(w), T = m.t[M.side];
  return { m: T.score - m.t[1 - M.side].score, min: m.clock / 60, res: !!M.reserve, fin: !!M.fix.final, wet: !!m.wet, hot: m.sky?.k === 'heat', wind: WX.wind(m, M.side), sun: { day: 'day', dusk: 'dusk' }[WX.light(m)], kick: p.attr.kickGoal, cap: !!P.f.captain && !M.reserve && !M.rep, age: p.age, g: P.tot.g, tries: m.ps.pro.tries, start: M.role !== 'bench', home: M.side === 0, bench: M.role === 'bench', form: p.form ?? 10, chal: T.challenge > 0, ...meaning(w, M) };
}
// What makes this game matter to you: a derby, your old club, your rival, a round number of games.
function meaning(w, M) {
  if (M.reserve || M.rep) return {}; const foe = M.fix.home === M.id ? M.fix.away : M.fix.home;
  return { derby: isDerby(w, M.id, foe), old: (w.pro.rows || []).some(r => r.club === foe), riv: RV.rival(w)?.contract.clubId === foe, mile: (w.pro.tot.g + 1) % 50 === 0 };
}
// Something you have not seen lately: unseen moments first, then the ones seen longest ago. Moments made for this kind of game come up more.
function fresh(w, M, L) {
  const seen = w.pro.recent || (w.pro.recent = []), at = x => seen.indexOf(x.id), unseen = L.filter(x => at(x) < 0), pool = unseen.length ? unseen : [...L].sort((a, b) => at(b) - at(a)).slice(0, Math.max(1, Math.ceil(L.length / 3)));
  const mo = M.r.weighted(pool.map(x => [x, x.id.startsWith('p_') ? 4 : x.when ? 2 : 1])); w.pro.recent = [mo.id, ...seen.filter(id => id !== mo.id)].slice(0, 140); return mo;
}
const last = n => n.split(' ').slice(1).join(' ') || n;
// Puts names to a moment: a teammate, their best player, the two clubs.
function staged(w, M, mo, keep) {
  const f = t => (typeof t === 'string' ? named(t, M.names) : t), done = () => ({ ...mo, t: f(mo.t), ch: mo.ch.map(c => c.map(f)) }); if (keep && M.names && (!M.mate || M.m.t[M.side].on.includes(M.mate))) return done(); // the same people for the whole play
  const m = M.m, O = m.t[1 - M.side], foe = O.on.filter(Boolean).sort((a, b) => rating(m.P[b]) - rating(m.P[a]))[M.r.int(0, 2)] || O.on.find(Boolean), mate = mateOn(M, M.side), names = { mate: last(m.P[mate].name), foe: last(m.P[foe].name), them: O.name, us: m.t[M.side].name, k: M.k || coachName(w), riv: last(RV.rival(w)?.name || ''), n: w.pro.tot.g + 1 };
  M.mate = /\{mate\}/.test(JSON.stringify(mo)) || /^(p|b|h)_/.test(mo.id) ? mate : null; M.names = names; return done();
}
const named = (t, n) => t.replace(/\{(\w+)\}/g, (_, k) => n[k] ?? '');
// Plays on until you are in the thick of it (returns the moment) or it is full-time (returns null).
export function toMoment(w, M) {
  const m = M.m, T = m.t[M.side], pos = me(w).pos[0]; m.tee = M.auto ? null : 'pro'; if (m.kick) return tee(w, M);
  const show = (mo, keep) => { M.facts = null; M.now = staged(w, M, mo, keep); M.spot = spot(M, M.now); return (M.now = tighten(M, M.now)); };
  if (M.next) { let mo = M.next; M.next = null; if (ours(mo) && placed(mo) === null && M.spot != null) { const left = 100 - clamp(M.spot + 25, 5, 92); if (left < FAR && Math.max(...mo.ch.map(c => promised(`${c[5]} ${c[6]}`))) > left + 2) mo = closeIn(M) || mo; } // no room left for a long run: a play on their line instead
    if (!m.done && T.on.includes('pro')) return show({ ...mo, step: M.run }, true); }
  M.run = 0;
  if (!M.auto && !M.pre && m.clock < 60) { M.pre = 1; return show(fresh(w, M, [...PRE, ...PRE_MORE, ...SKY_PRE].filter(x => !x.when || x.when(scene(w, M))).map(x => ({ ...x, plan: 1 })))); }
  while (!m.done) {
    if (m.kick) return tee(w, M);
    if (!M.auto && !M.ht && M.role !== 'bench' && m.clock >= 2400 && m.clock < 3000 && m.half === 2 && (T.on.includes('pro') || T.bench.includes('pro'))) { M.ht = 1; return show(fresh(w, M, [...HALFTIME, ...HALF_MORE].filter(x => !x.when || x.when(scene(w, M))).map(x => ({ ...x, plan: 2 })))); }
    if (M.echo.length && m.phase === 'play' && !m.gp && m.clock < 4740 && T.on.includes('pro')) { // something you did earlier comes back
      const ways = e => (TWISTS[e.id] || [e.id]).map(id => STEP[id]).filter(s => s.on === 'x' || (m.poss === M.side) === (s.on === 'a')), i = M.echo.findIndex(e => m.clock >= e.at && ways(e).length);
      if (i >= 0) { const [e] = M.echo.splice(i, 1); M.names = e.names; M.mate = e.mate; return show({ ...fresh(w, M, ways(e)), back: 1 }, true); }
    }
    if (M.at.length && m.clock >= M.at[0] && m.phase === 'play' && !m.gp && m.clock < 4740 && T.on.includes('pro')) {
      const margin = Math.abs(m.t[0].score - m.t[1].score), late = m.clock > 4380 && margin <= 6, kind = late ? 'late' : M.kinds[0];
      if (late || kind === 'x' || (m.poss === M.side) === (kind === 'a')) {
        const c = scene(w, M), L = MOMENTS.filter(x => x.who.includes(pos) && x.on === kind && !M.used.includes(x.id) && (!x.when || x.when(c)) && (x.id !== 'fieldgoal' || margin <= 1 || (T.score < m.t[1 - M.side].score && margin === 2)));
        const F = L.filter(x => fits(M, x)); if (L.length && !F.length && !late && m.clock - M.at[0] < 300) { step(m); continue; } // nothing suits this spot on the field: play on a little
        const mo = L.length ? staged(w, M, fresh(w, M, F.length ? F : L)) : null; M.at.shift(); M.kinds.shift();
        if (mo) { M.used.push(mo.id); M.facts = null; M.spot = spot(M, mo); return (M.now = tighten(M, mo)); }
      } else if (m.clock - M.at[0] > 420) M.kinds[0] = m.poss === M.side ? 'a' : 'd'; // long enough: take what is in front of you
    }
    if (M.role === 'bench' && !M.in && m.clock >= M.on && m.phase === 'play' && T.bench.includes('pro')) { // the coach sends you on
      M.in = 1; const off = (LEGS[pos] || [7, 9]).map(i => T.on[i]).filter(Boolean).sort((a, b) => m.ps[a].cond - m.ps[b].cond)[0]; if (off) input(m, { type: 'sub', side: M.side, off, on: 'pro' });
    }
    step(m);
  }
  return null;
}
// Your kick for goal. It is yours to aim; anyone who would rather not can leave it to the same chance the match uses.
function tee(w, M) {
  const m = M.m, k = m.kick, K = C.kick, T = m.t[M.side], gapTo = T.score - m.t[1 - M.side].score, tight = m.clock > 4200 && Math.abs(gapTo) <= 6, blow = clamp((dice(w, 'wind').next() * 2 - 1) * K.wind + (M.r.next() - 0.5) * 0.08, -K.wind, K.wind), wind = m.sky?.k === 'wind' ? Math.sign(blow || 1) * Math.max(Math.abs(blow), K.wind * 0.6) : blow; // on a windy day there is always something to aim off
  if (M.auto) { takeKick(m, M.r.chance(k.p)); return toMoment(w, M); }
  M.next = null; M.run = 0; const at = k.kind === 'pen' ? `A penalty goal from ${k.dist} metres` : k.where === 'wide' ? 'The conversion, from the touchline' : k.where === 'mid' ? 'The conversion, from halfway to the touchline' : 'The conversion, from in front';
  return (M.now = { kick: 1, ch: [], k: { ...k, wind, secs: (K.secs + (me(w).attr.comp - 12) * K.comp) * (tight ? K.tight : 1) }, t: `${at}. ${gapTo === -2 ? 'This levels the scores.' : gapTo === -1 ? 'This puts you in front.' : gapTo < 0 ? `You trail by ${-gapTo}.` : gapTo ? `You lead by ${gapTo}.` : 'Scores are level.'}` });
}
// ok: whether you kicked it. Left out, the match decides.
export function kicked(w, M, ok = M.r.chance(M.now.k.p)) {
  const k = M.now.k, m = M.m, sur = me(w).name.split(' ').slice(1).join(' '); M.now = null; M.tee = [(M.tee?.[0] || 0) + ok, (M.tee?.[1] || 0) + 1];
  takeKick(m, ok); if (k.kind === 'conv') Object.assign(m.log.at(-1), { k: 2 }); m.log.at(-1).me = 1; bump(w, { fans: ok ? 0.3 : -0.3 });
  return { free: 1, kick: 1, more: true, ok, pick: 'Kick for goal', txt: ok ? `Over it goes. ${k.kind === 'pen' ? 'Two points' : 'Two more'} for ${sur}.` : 'It slides past the post.', feel: [], min: Math.min(80, Math.floor(m.clock / 60) + 1) };
}
// Where the play is, in metres from your own line, for the little field on screen. The words of a moment win over the clock-by-clock position.
const COUNT = { one: 1, two: 2, three: 3, five: 5, six: 6, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20, 'twenty-five': 25, thirty: 30, 'thirty-five': 35, forty: 40, 'forty-two': 42, fifty: 50, sixty: 60 };
function spot(M, mo) {
  const said = placed(mo); if (said !== null) return said;
  const m = M.m, d = mo.on === 'd'; if (mo.step && M.spot != null && mo.on !== 'x') return clamp(M.spot + (d ? -15 : 25), 5, 92); return m.poss === M.side ? m.x : 100 - m.x;
}
// The place the words give, or null when they give none.
function placed(mo) {
  const d = mo.on === 'd', out = [...mo.t.matchAll(/([\w-]+)(?: metres?)? (?:out\b|to go|to the line|of grass)/gi)].map(q => COUNT[q[1].toLowerCase()]).find(Boolean), own = mo.t.match(/own (thirty-five|thirty|twenty|ten|five)/i);
  if (out) return d ? out : 100 - out; if (own) return COUNT[own[1].toLowerCase()];
  if (/halfway/i.test(mo.t)) return 50; if (/(your|own) (try )?line/i.test(mo.t)) return 6; if (/their (try )?line(?! is)|the line is one|above the line/i.test(mo.t)) return 95;
  return null;
}
// Is there enough field left for what the choices promise? Big metres need thirty, and "forty metres" needs forty.
const promised = t => Math.max(0, ...[...t.matchAll(/([\w-]+?)[ -]metres?\b/gi)].map(q => COUNT[q[1].toLowerCase()] || 0));
const ours = mo => ['a', 'late'].includes(mo.on), FAR = 30, kickOut = ch => /40\/20|for the line/i.test(ch[0]);
const room = mo => Math.max(0, ...mo.ch.map(c => Math.max(c[3] === 'break' && !kickOut(c) ? FAR : 0, promised(`${c[5]} ${c[6]}`))));
const fits = (M, mo) => !ours(mo) || placed(mo) !== null || room(mo) <= 100 - spot(M, mo) + 2;
// Close to the line there are no big metres to make. What would have been a break takes you right up to the line, with another play to come.
function tighten(M, mo) {
  const left = 100 - M.spot; if (!ours(mo) || left >= FAR) return mo; const at = left > 8 ? 'five metres' : 'a metre';
  return { ...mo, ch: mo.ch.map(c => {
    if (kickOut(c)) return c; const by = k => c[1].includes(k);
    if (c[3] === 'break') return [c[0], c[1], c[2], 'near', c[4], by('kickGen') ? `It sits up, and your side falls on it ${at} out.` : by('pass') || by('offl') ? `It goes to hand, and they only just stop it ${at} out.` : by('run') || by('acc') || by('agi') || by('str') || by('ptb') || by('pace') ? `They drag you down ${at} out.` : `Your side gets to ${at} out, with plays left.`, promised(c[6]) > left ? 'They were ready for it.' : c[6], ...c.slice(7)];
    if (promised(c[5]) > left + 2) return [...c.slice(0, 5), 'You get up to their line, and keep the ball.', ...c.slice(6)]; return c;
  }) };
}
const mateOn = (M, side) => { const on = M.m.t[side].on.filter(id => id && id !== 'pro'), wide = [M.m.t[side].on[1], M.m.t[side].on[4], M.m.t[side].on[3], M.m.t[side].on[2]].filter(id => id && id !== 'pro'); return M.r.chance(0.6) && wide.length ? M.r.pick(wide) : M.r.pick(on); };
const closeIn = M => { const L = NEAR.filter(x => !M.used.includes(x.id)); if (!L.length) return null; const mo = M.r.pick(L); M.used.push(mo.id); return mo; };
export function play(w, M, i) {
  if (M.now.kick) return kicked(w, M);
  if (M.now.plan) return settle(w, M, i);
  const m = M.m, mo = M.now, ch = mo.ch[i], pct = chance(w, M, mo, ch), ok = M.r.chance(pct), s = m.ps.pro, T = m.t[M.side], O = m.t[1 - M.side], kind = ok ? ch[3] : ch[4], sur = me(w).name.split(' ').slice(1).join(' ');
  const note = t => m.log.push({ c: m.clock, h: m.half, k: 2, s: M.side, txt: t, sc: [m.t[0].score, m.t[1].score], me: 1 });
  const restart = side => { m.phase = 'kickoff'; m.kickTo = side; m.lastBall = 0; m.clock += 100; };
  const four = (X, id) => { X.score += 4; X.st.tries++; if (id) m.ps[id].tries++; X.st.convAtt++; if (X === T && !M.auto && X.tac.goalKicker === 'pro' && X.on.includes('pro')) { const where = M.r.pick(['centre', 'mid', 'wide']); m.kick = { kind: 'conv', where, p: convP(m, 'pro', where) }; restart(X.i); return false; } const c = M.r.chance(0.74); if (c) { X.score += 2; X.st.conv++; if (m.ps[X.tac.goalKicker]) m.ps[X.tac.goalKicker].goals++; } restart(X.i); return c; };
  const ball = (side, x) => { m.poss = side; m.x = clamp(x, 5, 95); m.tackle = 0; };
  if (mo.on !== 'x' && M.spot != null && (m.poss === M.side) !== (mo.on === 'd')) m.x = clamp(mo.on === 'd' ? 100 - M.spot : M.spot, 1, 99); // the match carries on from where you saw it
  const mine = m.poss === M.side; let extra = '';
  if (kind === 'try') { s.metres += 25; s.lb++; extra = four(T, 'pro') ? ' Converted.' : ''; note(`TRY! ${sur} scores.${extra}`); }
  else if (kind === 'assist') { const x = M.mate && T.on.includes(M.mate) ? M.mate : mateOn(M, M.side); s.ta++; extra = four(T, x) ? ' Converted.' : ''; note(`TRY! ${m.P[x].name.split(' ').slice(1).join(' ')} scores, set up by ${sur}.${extra}`); }
  else if (kind === 'break' && kickOut(ch)) { const f = /40\/20/.test(ch[0]); if (f) T.st.f20++; ball(M.side, f ? 82 : 90); }
  else if (kind === 'near') { s.metres += Math.max(2, Math.min(25, 95 - M.spot)); s.runs++; ball(M.side, 95); }
  else if (kind === 'break') { s.metres += 35; s.lb++; ball(M.side, m.poss === M.side ? m.x + 35 : 60); }
  else if (kind === 'metres') { s.metres += 14; s.runs++; if (m.poss === M.side) m.x = clamp(m.x + 10, 1, 95); else ball(M.side, 25); }
  else if (kind === 'held') { s.runs++; s.metres += 6; if (mine) m.tackle = Math.min(5, m.tackle + 1); }
  else if (kind === 'error') { s.err++; T.st.errors++; if (mine) ball(1 - M.side, 100 - m.x); }
  else if (kind === 'turnover') { if (mine) ball(1 - M.side, 100 - m.x); }
  else if (kind === 'lift') { for (const id of T.on) if (id) m.ps[id].cond = Math.min(100, m.ps[id].cond + 4); }
  else if (kind === 'rest') s.cond = Math.min(100, s.cond + 10);
  else if (kind === 'flat') s.cond = Math.max(20, s.cond - 3);
  else if (kind === 'save') { s.tk += 2; m.x = Math.min(m.x, 85); m.tackle = Math.min(5, m.tackle + 1); }
  if (mo.id === 'challenge' && i === 0 && !ok) T.challenge = 0;
  if (kind === 'steal') { s.tk++; if (!mine) ball(M.side, 100 - m.x); }
  else if (kind === 'concede') { s.mt++; const x = mateOn(M, 1 - M.side); four(O, x); note(`Try to ${O.name}. ${m.P[x].name.split(' ').slice(1).join(' ')} scores.`); }
  else if (kind === 'pressure') { if (m.poss !== M.side) m.x = Math.max(m.x, 84); }
  else if (kind === 'penalty') { s.pen++; T.st.pens++; if (M.r.chance(0.4)) { O.score += 2; O.st.pg++; restart(O.i); extra = ' They take the two points.'; } else if (mine) ball(1 - M.side, 125 - m.x); else m.x = clamp(m.x + 25, 1, 92); }
  else if (kind === 'twopoint') { T.score += 2; T.st.fg++; s.fg++; s.fg2 = (s.fg2 || 0) + 1; restart(T.i); note(`TWO-POINT FIELD GOAL! ${sur} from long range.`); }
  else if (kind === 'fieldgoal') { T.score += 1; T.st.fg++; s.fg++; restart(T.i); note(`FIELD GOAL! ${sur} slots it.`); }
  else if (kind === 'pengoal') { T.score += 2; T.st.pg++; restart(T.i); note(`Penalty goal to ${T.name}.`); }
  if (M.armed) { M.armed = 0; M.sig--; }
  if (!mo.free) M.hot = ok ? Math.max(0, M.hot) + 1 : Math.min(0, M.hot) - 1;
  const x = ch[8] || {}, then = x[ok ? 'ok' : 'no'], late = x[ok ? 'okL' : 'noL']; if (late && !M.echo.some(e => e.id === late[0])) M.echo.push({ id: late[0], at: m.clock + late[1] * 60, names: M.names, mate: M.mate });
  if (++M.run < C.steps) {
    if (kind === 'near') M.next = closeIn(M); else if (then) M.next = STEP[then];
    else if (!mo.free && mo.on !== 'x' && M.r.chance(C.follow[kind] || 0)) { const loose = kind === 'break' && ch[1].some(k => ['pass', 'offl', 'kickGen'].includes(k)), L = FOLLOW[kind].filter(f => !M.used.includes(f.id) && !(kind === 'break' && kickOut(ch)) && !(loose && ['f_clear', 'f_foe'].includes(f.id))); if (L.length) { M.next = M.r.pick(L); M.used.push(M.next.id); } }
  }
  const out = { free: !!mo.free, step: mo.step || 0, more: !!M.next, hot: M.hot, t: mo.t, pick: ch[0], ok, pct, txt: (ok ? ch[5] : ch[6]) + (kind === 'penalty' && extra ? extra : TAILS[kind] && M.names && M.r.chance(0.45) ? ` ${named(M.r.pick(TAILS[kind]), M.names)}` : ''), kind, feel: Object.entries(ch[7]?.[ok ? 0 : 1] || {}).map(([k, v]) => [NAMES[k], v]), min: Math.min(80, Math.floor(m.clock / 60) + 1) };
  if (ch[7]) bump(w, ch[7][ok ? 0 : 1]);
  M.done.push(out); M.now = null; if (mo.free) return out; w.pro.sea.ms[0]++; if (ok) w.pro.sea.ms[1]++; return out;
}
// A choice before kick-off or at half-time: no dice, and it holds until the next one.
function settle(w, M, i) {
  const mo = M.now, [pick, e, txt] = mo.ch[i], s = M.m.ps.pro; M.now = null; M.mods = { n: mo.plan === 1 ? 'Your plan' : 'Half-time call', a: e.a, d: e.d, x: e.x, late: e.late };
  bump(w, Object.fromEntries(Object.entries(e).filter(([k]) => k in w.pro.st))); if (e.legs && s) s.cond = clamp(s.cond + e.legs, 20, 100);
  if (e.more) { const from = Math.max(M.m.clock, M.role === 'bench' && !M.in ? M.on : 0), end = 4600; M.at.push(from + (end - from) * (0.2 + M.r.next() * 0.6)); M.at.sort((a, b) => a - b); M.kinds.push(M.r.chance(0.58) ? 'a' : 'd'); }
  if (e.later) M.echo.push({ id: e.later[0], at: M.m.clock + e.later[1] * 60, names: M.names, mate: M.mate });
  return { plan: 1, more: true, ok: true, pick, txt, feel: [] };
}
// What a cautious, sensible player would do: the choice with the best return for its risk.
const WORTH = { try: 5.4, assist: 5, break: 1.6, near: 1.9, metres: 0.5, held: 0, nothing: 0, error: -1, turnover: -0.8, save: 0.3, steal: 1.6, concede: -5.4, pressure: -0.8, penalty: -1.2, fieldgoal: 3, twopoint: 4, pengoal: 2.4, lift: 0.8, rest: 0.4, flat: -0.2, on: 1.9, loose: -0.6 };
export const auto = (w, M) => M.now.plan || M.now.kick ? 0 : M.now.ch.map((ch, i) => { const p = chance(w, M, M.now, ch); return [i, p * WORTH[ch[3]] + (1 - p) * WORTH[ch[4]]]; }).sort((a, b) => b[1] - a[1])[0][0];
// Plays on for you until the clock reaches a point in the match, then hands back the next moment (or null at full-time).
export function simTo(w, M, clock) { let mo = M.now; while (mo && M.m.clock < clock) { play(w, M, auto(w, M)); mo = toMoment(w, M); } return mo; }
// Season points you can sim to: [id, name, what it means]. Only the ones still ahead of you.
// The shared season has started but your own competition has not, and there is nothing to play this week.
export const waiting = w => w.phase === 'season' && compRound(w, compId(w)) < 1 && !game(w)?.fix;
export function simPoints(w) {
  const P = w.pro, L = [['next', 'To the next choice', 'Stops whenever life asks you something']], cid = compId(w), off = CONFIG.season.offset[cid] || 0, dl = (CONFIG.season.deadline[cid] ?? 17) + off, o = REP.nextOrigin(w, P.g), r = w.round;
  L.push(['one', 'One week', 'Just this game, without playing it'], ['four', 'Four weeks', 'About a month']);
  if (w.phase === 'pre' || waiting(w)) L.push(['round1', 'To your first game', 'Skips to the week you next play']);
  if (w.phase !== 'finals') {
    const sel = w.phase === 'season' ? selection(w).role : ''; if (!['start', 'bench'].includes(sel)) L.push(['picked', 'Until I am picked in first grade', 'Stops before you play']);
    if (me(w).injury || me(w).susp) L.push(['fit', 'Until I can play again', 'Stops the week you are available']);
    if (o && REP.stateOf(w, me(w)) && (w.phase === 'pre' || o.round > r)) L.push(['origin', 'To the next Origin game', `The week of round ${o.round - off > 0 ? o.round - off : o.round}`]);
    if (w.phase === 'pre' || r < dl) L.push(['deadline', 'To the signing deadline', 'The last week you can change clubs']);
    L.push(['finals', 'To the finals', 'Skips the rest of the rounds']);
  }
  L.push(['point', 'To my next ability point', 'Stops when you earn one'], ['end', 'To the end of the season', 'Stops for contracts and the big choices']);
  return L;
}
export function simStop(w, to, n, from) {
  const cid = compId(w), dl = (CONFIG.season.deadline[cid] ?? 17) + (CONFIG.season.offset[cid] || 0);
  if (to === 'one') return n >= 1; if (to === 'four') return n >= 4; if (to === 'point') return Math.floor(w.pro.xp / 100) > from.pt; if (to === 'finals') return w.phase === 'finals';
  if (to === 'round1') return w.phase === 'season' && !waiting(w); if (w.phase !== 'season') return false;
  if (to === 'deadline') return w.round >= dl; if (to === 'origin') return w.round >= from.origin; if (to === 'fit') return available(me(w)); if (to === 'picked') return ['start', 'bench'].includes(selection(w).role) && compRound(w, cid) >= 1; return false;
}
export const simFrom = w => ({ pt: Math.floor(w.pro.xp / 100), origin: REP.nextOrigin(w, w.pro.g)?.round || 99 });
export function runOut(w, M) { M.auto = 1; while (toMoment(w, M)) play(w, M, auto(w, M)); return M; }

// Your big moments move your rating.
function swing(M) { const s = M.m.ps.pro; if (s.rating != null) s.rating = clamp(r10(s.rating + M.done.filter(d => !d.free).reduce((t, d) => t + (d.ok ? 1 : -1) * (d.step ? 0.1 : 0.2), 0)), 3, 10); }
// Full-time: store the result, and what it did for you.
export function endMatch(w, M) {
  if (M.rep) return endRep(w, M);
  const { m, fix, reserve } = M, P = w.pro, p = me(w), s = m.ps.pro, sm = summary(m), was = !!p.injury;
  swing(M);
  applyMatch(w, m, { reserve, cup: !!fix.cup }); const res = [sm.hs, sm.as, sm.gp ? 1 : 0];
  if (fix.cup) heads(w, CP.store(w, fix, res).media); else if (fix.final) w.finals[fix.comp][fix.i].res = res; else if (fix.res) RS.clear(w); else w.fx[fix.comp][fix.round - 1][fix.i][2] = res;
  const us = M.side ? sm.as : sm.hs, them = M.side ? sm.hs : sm.as, won = us > them, lost = us < them, played = s.secs > 0, rt = s.rating ?? null, best = Object.entries(m.ps).filter(([, x]) => x.rating != null).sort((a, b) => b[1].rating - a[1].rating)[0]?.[0] === 'pro', b0 = M.b0;
  if (played) {
    const pts = s.tries * 4 + s.goals * 2 + s.fg + (s.fg2 || 0);
    if (reserve) { P.sea.rg++; P.sea.rt += s.tries; P.sea.rrs = r10(P.sea.rrs + rt); P.tot.rg++; P.tot.rt += s.tries; p.form = r10((p.form ?? 10) * 0.75 + rt * 2 * 0.25); }
    else {
      if (!P.tot.g) { log(w, `First-grade debut for ${clubOf(w).name}, ${won ? 'a win' : lost ? 'a loss' : 'a draw'} against ${w.clubs[fix.home === M.id ? fix.away : fix.home].short}.`); P.debut = w.season; }
      if (!P.tot.t && s.tries) log(w, 'Scored a first try in first grade.');
      if (P.f.captain) { const K = (P.tot.cap ||= { g: 0, w: 0 }); K.g++; if (won) K.w++; if (K.g === 1) log(w, `Led ${clubOf(w).name} out as captain for the first time.`); else if (K.g % 50 === 0) log(w, `Game number ${K.g} as captain.`); }
      P.tot.g++; P.tot.t += s.tries; P.tot.pts += pts; if ([50, 100, 150, 200, 250, 300, 350].includes(P.tot.g)) { log(w, `Played game number ${P.tot.g}.`); P.st.fans = clamp(P.st.fans + 5, 0, 100); }
      if (s.tries >= 3) log(w, `Scored ${s.tries} tries in a game against ${w.clubs[fix.home === M.id ? fix.away : fix.home].short}.`);
    }
    if (!reserve && !fix.final && !fix.cup && w.aw?.y === w.season && !AW.sealed(w, compId(w))) { const L = w.aw.log.at(-1), i = L ? L.indexOf('pro', 1) : -1; if (i > 0) M.votes = 4 - i; }
    P.tot.best = Math.max(P.tot.best, rt);
    bump(w, { coach: clamp((rt - 6.2) * (reserve ? 1.8 : 2.4), -5, 6) + (won ? 0.5 : -0.3), fans: reserve ? 0.2 : clamp((rt - 6) * 1.3, -3, 5) + (best ? 1.5 : 0), mates: won ? 0.8 : -0.4, body: -times(w, 'wear') * (C.wear + Math.max(0, p.age - 27) * 0.12) * (s.secs / 4800) * (['PR', 'SR', 'LK', 'HK'].includes(p.pos[0]) ? 1.25 : 0.9) });
  }
  if (won && played) for (const s of working(w)) if (s.e.won) bump(w, s.e.won);
  const xp = played ? addXp(w, reserve ? 5 + Math.max(0, rt - 5) * 2 : 10 + Math.max(0, rt - 5) * 4 + (best ? 10 : 0) + (fix.final || fix.cup ? 8 : fix.occ && !reserve ? 4 : 0)) : 0;
  if (won && played && !reserve && fix.occ) bump(w, { fans: 1.5 });
  if (!reserve) { const t = SB.met(w, m, won ? true : lost ? false : null); if (t) log(w, t); }
  const opp = w.clubs[fix.home === M.id ? fix.away : fix.home], duel = reserve ? null : RV.met(w, m); if (duel?.ok) { addXp(w, duel.xp); bump(w, { fans: 2 }); }
  if (won && played && (fix.k === 4 || fix.k < 0)) { const t = fix.k < 0 ? `World club champions with ${w.clubs[M.id].name}` : `Won the Challenge Cup with ${w.clubs[M.id].name}`; addXp(w, 30); P.aw.push({ s: w.season, t }); log(w, `${t}.`); bump(w, { fans: 6, mates: 6, fam: 3 }); M.honour = t; }
  M.sum = { page: played && !reserve ? PAPER.page(w, m, M.side, fix.tag || (fix.round ? `Round ${fix.round}` : 'Finals'), PAPER.title(fix)) : null, cup: fix.cup ? { k: fix.k, tag: fix.tag } : null, honour: M.honour || '', calls: M.done.filter(d => !d.free).map(({ pick, ok, kind, min, step }) => ({ pick, ok, kind, min, step })), xp, duel, votes: M.votes || 0, tee: M.tee || null, us, them, won, lost, opp: opp.short, played, rating: rt, best, s: { ...s }, mins: Math.round(s.secs / 60), inj: !was && p.injury ? { ...p.injury } : null, susp: p.susp ? { ...p.susp } : null, st: Object.fromEntries(Object.keys(b0).map(k => [k, r10(P.st[k] - b0[k])])), reserve, final: fix.tag || '' };
  say(w, `${fix.lead ? 'State premiership: ' : reserve ? 'Reserves: ' : fix.cup ? `${fix.tag}: ` : ''}${won ? 'Beat' : lost ? 'Lost to' : 'Drew with'} ${opp.short} ${us}–${them}. ${played ? `You rated ${rt.toFixed(1)}${s.tries ? ` and scored ${s.tries === 1 ? 'a try' : `${s.tries} tries`}` : ''}.` : 'You did not get on.'}`);
  if (M.sum.inj) { say(w, `You are out for ${p.injury.weeks} week${p.injury.weeks === 1 ? '' : 's'} with ${injText(p.injury.type)}.`); if (p.injury.weeks >= 8) log(w, `Out with ${injText(p.injury.type)}, ${p.injury.weeks} weeks.`); }
  if (played && !reserve) { const x = NK.after(w, dice(w, 'nick'), s, M.sum); if (x.fans) bump(w, { fans: x.fans }); if (x.head) heads(w, [x.head]); if (x.mark) log(w, x.mark); if (x.offer) add(w, 'nk_offer', dice(w, 'nick2'), { ...cast(w, dice(w, 'nick2')), nk: x.offer.n, why: x.offer.y }); }
  if (played && !reserve) { const x = RITE.after(w, won, lost), v = cast(w, dice(w, 'rite')); if (x.say) say(w, fill(w, x.say, v)); if (x.ask) add(w, x.ask, dice(w, 'rite'), { ...v, rite: fill(w, RITE.name(w)) }); }
  const mic = played && !reserve && IV.ask(w, M, M.sum); if (mic) P.q.push(mic);
  P.played = 1; if (!reserve) P.lost = lost ? (P.lost || 0) + 1 : 0; return M.sum;
}
// The nearer a feeling is to its limit, the less one more week moves it. The body is plain arithmetic.
export function bump(w, d) { const P = w.pro; for (const [k, v] of Object.entries(d)) if (k in P.st) { const x = P.st[k], far = v > 0 ? x - 50 : 50 - x; P.st[k] = clamp(x + v * (k === 'body' ? 1 : clamp(1 - far / 55, 0.1, 1)), 0, 100); } }

// ---------- training and life between games ----------
export const FOCUS = {
  skill: ['Ball skills', ['pass', 'hand', 'offl', 'ptb']], kick: ['Kicking', ['kickGen', 'kickGoal']], def: ['Defence', ['tack', 'ant', 'work']], gym: ['Power', ['str', 'run', 'jump']],
  speed: ['Speed', ['pace', 'acc', 'agi']], engine: ['Fitness', ['stam', 'natFit', 'work']], video: ['Game sense', ['dec', 'vis', 'ant', 'comp', 'lead']],
};
export const LIFE = {
  rest: ['Rest', 'Fresher legs, less wear', { fit: 4, st: { body: 0.7 } }], extra: ['Extra sessions', 'Improve 30% faster. Coach notices. Tiring', { fit: -4, grow: 1.3, st: { coach: 0.5, body: -0.35 } }],
  family: ['Family', 'A happier home and a clearer head', { mor: 0.2, st: { fam: 2.2 } }], mates: ['Teammates', 'A closer dressing room', { mor: 0.1, st: { mates: 1.6 } }],
  fans: ['Fans and sponsors', 'More fans, and some money', { pay: 1, st: { fans: 1.4 } }],
};
function train(w, role) {
  const P = w.pro, p = me(w), pos = p.pos[0], F = FOCUS[P.plan.focus][1], L = LIFE[P.plan.life][2], cq = UNI.coachOf(w, p.contract.clubId)?.a ?? 12;
  const k = look(C.grow, p.age) / 45 * (1 + (cq - 12) * 0.015) * (L.grow || 1) * times(w, 'grow') * (p.fitness < 70 ? 0.75 : 1) * (p.injury ? 0.2 : 1) * (role === 'start' ? 1.15 : role === 'bench' ? 1.05 : 1);
  for (const a of ATTRS) { if (a === 'injProne') continue; const gap = P.cap[a] - P.at[a]; if (gap > 0) P.at[a] += gap * k * (F.includes(a) ? C.focus * (F.length <= 2 ? 1.25 : 1) : C.rest); }
  if (!p.injury) p.fitness = clamp(Math.round(p.fitness + (L.fit || 0) + sum(w, 'fit')), 40, 100);
  p.morale = r10(clamp(p.morale + (L.mor || 0) + (P.st.fam < 30 ? -0.25 : P.st.fam > 75 ? 0.1 : 0), 1, 20));
  bump(w, { ...L.st }); for (const s of working(w)) if (s.e.st) bump(w, s.e.st);
  bump(w, { fam: -0.45, mates: (50 - P.st.mates) * 0.02, coach: (50 - P.st.coach) * 0.03, fans: (25 - P.st.fans) * 0.012, body: 0.12 });
  if (L.pay) P.cash += Math.round(P.st.fans * 45 * (P.g === 'F' ? 0.6 : 1));
  P.cash += weekPay(w) + sum(w, 'cash') - staffCost(w); if (P.cash < 0 && P.staff.length) { P.staff = []; say(w, 'You could not pay your staff this week, so they have all left.'); }
  SP.week(w);
  if (P.learn && --P.learn.n <= 0) { const q = P.learn.pos; P.learn = null; if (!p.pos.includes(q)) p.pos.push(q); say(w, `You can now play ${CONFIG.positions[q].toLowerCase()} as well.`); log(w, `Learned to play ${CONFIG.positions[q].toLowerCase()}.`); }
  if (P.rel) { P.rel.heat -= 3; if (P.rel.heat <= 0) delete P.rel; }
  sync(w);
}

// ---------- choices ----------
const awayNext = w => { const f = game(w)?.fix; return !!f && !f.neutral && f.away === me(w).contract.clubId; };
const derbyNext = w => { const f = w.phase === 'season' && game(w)?.fix; return !!f && isDerby(w, f.home, f.away); };
export function ctx(w) {
  const P = w.pro, p = me(w);
  return { nk: NK.name(w), away: w.phase === 'season' && !!P.id && awayNext(w), age: p.age, sg: P.tot.g, lost: P.lost || 0, role: P.role, st: P.st, f: P.f, cash: P.cash, rt: rating(p), form: p.form ?? 10, mor: p.morale, nat: p.nat, home: homeNat(P.state), org: !!REP.stateOf(w, p), comp: compId(w), club: clubOf(w)?.id || '', on: w.phase === 'season' && compRound(w, compId(w)) > 2, kick: p.attr.kickGoal, moved: new Set((P.rows || []).map(r => r.club)).size > 1, camp: P.campY === w.season, xs: P.xs, sib: SB.state(w), sibUp: SB.above(w), derby: derbyNext(w), heritage: P.her && REP.playsTests(P.her, P.g) ? REP.teamName(P.her) : '', dadHome: parentInfo(P.dad).home, mumHome: parentInfo(P.mum).home };
}
const firstN = n => n.split(' ')[0];
export function fill(w, t, v = {}) {
  const P = w.pro, c = clubOf(w), who = k => { const a = parentInfo(P.dad).home === k ? P.dad : P.mum; return firstN(a.name); };
  const p = me(w), map = { ...(/\{(sib|kin)\}/.test(t) ? { sib: SB.name(w), kin: SB.word(w) } : {}), nk: NK.name(w), wage: money(p.contract.wage), worth: c ? money(worth(w)) : '', wks: `${p.injury?.weeks || 0} week${p.injury?.weeks === 1 ? '' : 's'}`, c: c?.name || 'the club', k: coachName(w), mum: firstN(P.mum.name), dad: firstN(P.dad.name), age: me(w).age, nation: REP.teamName(homeNat(P.state)), flags: homeNat(P.state) === 'AUS' ? 'You could still play State of Origin, but not Tests for Australia.' : `You would give up Tests for ${REP.teamName(homeNat(P.state))}.`, heritage: P.her ? REP.teamName(P.her) : '', leg: (P.dad.own ? P.dad : P.mum).name, coachp: who('coach'), famousp: who('famous'), pushyp: who('pushy'), awayp: who('away'), ...v };
  return t.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? '').replace(/(^|[.!?] )([a-z])/g, (_, a, b) => a + b.toUpperCase());
}
function cast(w, r) { const L = squadOf(w, me(w).contract.clubId).filter(q => q.id !== 'pro' && q.contract.grade !== 'junior').sort((a, b) => rating(b) - rating(a)); return { mate: r.pick(L.slice(0, 25))?.name || 'A teammate', star: L[0]?.name || 'The captain' }; }
function add(w, id, r, v) { if (!w.pro.q.some(x => x.id === id)) w.pro.q.push({ k: 'event', id, v: v || cast(w, r) }); }
// Before round one there is something most weeks: the first pre-season in order, then a different one each time.
function preseason(w, r, c) {
  const P = w.pro, rookie = P.tot.g + P.tot.rg === 0 && !Object.keys(P.seen).some(k => PRESEASON.some(e => e.id === k && !e.first)), next = rookie && PRESEASON.find(e => e.first && !P.seen[e.id]);
  const L = next ? [next] : PRESEASON.filter(e => e.w && !(w.season - (P.seen[e.id] ?? -9) < 3) && (!e.when || e.when(c)));
  if (!L.length || (!next && !r.chance(C.preEvent))) return false;
  const e = r.weighted(L.map(x => [x, x.w || 1])); add(w, e.id, r); P.seen[e.id] = w.season; return true;
}
function dealEvent(w) {
  const P = w.pro, r = dice(w, 'event'), c = ctx(w);
  const due = P.later.find(x => x.n <= 0); for (const x of P.later) x.n--;
  if (due) { P.later = P.later.filter(x => x !== due); add(w, due.id, r, due.v); return; }
  if (w.phase === 'pre' && preseason(w, r, c)) return;
  if (P.quiet > 0) { P.quiet--; return; }
  if (!r.chance(w.phase === 'pre' ? C.event * 1.2 : C.event)) return;
  const L = EVENTS.filter(e => e.w && !PRESEASON.includes(e) && !(e.once ? P.seen[e.id] : P.seen[e.id] && w.season - P.seen[e.id] < (e.gap || 3)) && (!e.when || e.when(c))); if (!L.length) return;
  const e = r.weighted(L.map(x => [x, x.w * (P.seen[x.id] ? 0.6 : 1)])); add(w, e.id, r); P.seen[e.id] = w.season; P.quiet = 1;
}
export function eventOf(id, w) { const e = EVENTS.find(x => x.id === id) || MOVES.find(x => x.id === id); return e?.build && w ? { ...e, ch: BUILD[e.build](w) } : e; }
const NOT_NOW = ['Leave it for now', { none: 1 }, ''];
const BUILD = {
  rites(w) { const r = rng(`${w.pro.sd || w.seed}|rites|${w.season}`), L = RITE.KEYS.slice().sort(() => r.next() - 0.5).slice(0, 3); return [...L.map(k => [RITES[k][0], { mor: 0.5, do: ['rite', k], h: fill(w, RITES[k][1]) }, 'That must be it. You will be doing that every week from now on.']), ['Nothing. It is not about luck', { coach: 1, do: ['rite', 'off'] }, '{mate} walks away, shaking their head.']]; },
  positions(w) { const p = me(w), all = Object.keys(CONFIG.positions).filter(k => !p.pos.includes(k) && p.pos.some(q => near(q, k) || near(k, q))).map(k => [k, overall(p.attr, k) + (near(p.pos[0], k) ? 0.8 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 4); return [...all.map(([k]) => [CONFIG.positions[k], { do: ['learn', k], h: `You would rate about ${overall(p.attr, k).toFixed(1)} there` }, 'Extra sessions, twice a week. You start again at the bottom.']), NOT_NOW]; },
  goals(w) { return goalsFor(w).map(g => [g.t, { do: ['goal', g], h: g.h }, g.say]); },
  main(w) { const p = me(w); return [...p.pos.slice(1).map(k => [CONFIG.positions[k], { do: ['main', k], h: `You rate ${overall(p.attr, k).toFixed(1)} there, and ${rating(p).toFixed(1)} now` }, '{k} changes one word on the whiteboard, and that is that.']), NOT_NOW]; },
  session(w) { const p = me(w), P = w.pro, pr = CONFIG.posProfile[p.pos[0]]; const L = ATTRS.filter(a => a !== 'injProne' && P.cap[a] - P.at[a] > 0.5).map(a => [a, (P.cap[a] - P.at[a]) * (pr.S.includes(a) ? 2 : pr.W.includes(a) ? 0.5 : 1)]).sort((a, b) => b[1] - a[1]).slice(0, 4); return [...L.map(([a]) => [attrName(a), { cash: -3000, fit: -4, att: { [a]: 0.4 } }, 'Two hours, and four hundred repeats. It starts to feel natural.']), NOT_NOW]; },
};
// ---------- training drills ----------
export const drillOpen = w => w.pro.drillWk !== w.pro.wk && !me(w).injury;
// A run of n in a drill. The first in a week counts; any run can be a record.
export function drilled(w, id, n) {
  const P = w.pro, a = DR.LIST[id].a, was = P.best?.[id] || 0, counts = drillOpen(w), up = counts ? Math.max(0, Math.min(DR.worth(n), P.cap[a] - P.at[a])) : 0; if (n > was) (P.best ||= {})[id] = n;
  if (counts) { P.drillWk = P.wk; P.at[a] += up; me(w).fitness = clamp(me(w).fitness + C.drill.fit, 30, 100); if (n >= 5) bump(w, { coach: 0.4 }); sync(w); }
  return { id, n, was, record: n > was, counts, up, a, full: counts && n > 0 && up === 0 };
}
// ---------- moves you make yourself, one a week ----------
const canMove = w => w.phase === 'pre' || (w.phase === 'season' && w.round <= (CONFIG.season.deadline[compId(w)] ?? 17) + (CONFIG.season.offset[compId(w)] || 0));
// Nobody pays star money for a handful of games: before 20 first-grade games, a rise is limited.
const proven = (w, v) => (w.pro.tot.g < 20 ? Math.min(v, r5(me(w).contract.wage * (1.4 + w.pro.tot.g * 0.12))) : v);
const worth = w => { const p = me(w), fk = fkOfClub(clubOf(w)); return proven(w, r5(Math.max(CONFIG.finance[fk].minWage, marketWage(p, fk) * (1 + Math.max(0, p.pa - rating(p)) * (p.age <= 23 ? 0.05 : 0)) * (1 + (w.pro.st.fans - 50) * 0.0015) * times(w, 'deal')))); };
function moveCtx(w) {
  const P = w.pro, p = me(w), sel = w.phase === 'season' ? selection(w) : null;
  return { ...ctx(w), g: P.tot.g, fans: P.st.fans, loan: !!P.loan, next: !!p.next, pre: w.phase === 'pre', post: w.phase === 'post', season: w.phase === 'season', open: canMove(w), starts: sel?.role === 'start' || sel?.role === 'bench', cap: !!P.f.captain, rel: !!P.rel, wks: p.injury?.weeks || 0, learn: !!P.learn, npos: p.pos.length };
}
// The full list: { id, g, n, d, why } where why says what is stopping you. Moves that make no sense today are left out.
export function moves(w) {
  const P = w.pro, c = moveCtx(w); return MOVES.map(m => { const off = m.off(c); if (off === null) return null; const wait = P.acts[m.id] != null ? P.acts[m.id] + m.cool - P.wk : 0; return { id: m.id, g: m.g, n: m.n, d: m.d, why: off || (P.moved === P.wk ? 'You have made your move this week' : wait > 0 ? (m.cool > 100 ? 'Already done' : `Again in ${wait} week${wait === 1 ? '' : 's'}`) : '') }; }).filter(Boolean);
}
export function startMove(w, id) { const m = moves(w).find(x => x.id === id); if (!m || m.why) return false; w.pro.q.unshift({ k: 'event', id, v: cast(w, dice(w, 'move')) }); return true; }
const DOES = {
  rite(w, [how]) { if (how === 'off') RITE.stop(w); else if (how === 'new') { delete w.pro.rite; w.pro.q.push({ k: 'event', id: 'rite_new', v: cast(w, dice(w, 'rite3')) }); } else if (how === 'keep') { if (w.pro.rite) w.pro.rite.l = 0; } else RITE.start(w, how); return ''; }, // a match-day habit (rite.js)
  nick(w, [how]) { const t = NK.settle(w, how); if (t) log(w, t); return ''; }, // what they call you (nick.js)
  // You push, the club weighs up what you are worth to it, and a big enough push ends in a release.
  release(w, [push_]) {
    const P = w.pro, p = me(w), r = dice(w, 'rel'), sel = ['season'].includes(w.phase) ? selection(w).role : P.lastRole; P.rel = { heat: Math.min(100, (P.rel?.heat || 0) + push_) };
    const left = Math.max(0, p.contract.ends - w.season), score = P.rel.heat + sum(w, 'out') + (sel === 'start' ? -18 : sel === 'bench' ? -6 : 12) + (50 - P.st.coach) * 0.2 - left * 4 + r.int(-8, 14);
    if (score < 66) return score > 46 ? 'The board is wavering. One more push might do it.' : score > 18 ? 'The board says no, and asks you to think about it.' : 'The board says no. You are not going anywhere yet.';
    const L = canMove(w) ? offers(w).filter(o => !o.own).map(o => ({ ...o, wage: proven(w, o.wage), now: true })) : [];
    if (L.length) { P.offers = L; P.q.push({ k: 'contract', now: true }); return 'The board gives in. You are free to talk to other clubs today.'; }
    p.contract.ends = w.season; P.f.goneBy = w.season; delete P.rel; say(w, `${clubOf(w).name} agree to release you at the end of the season.`); return 'The board gives in. No club can sign you today, so you will be free at the end of the season.';
  },
  calm(w) { delete w.pro.rel; return ''; },
  loan(w, [ok]) {
    const P = w.pro, p = me(w), r = dice(w, 'loan'), comp = w.comps.find(c => c.id === compId(w)); if (!r.chance(ok)) return 'The answer is no. They want you close by.';
    const L = comp.clubs.filter(id => id !== p.contract.clubId).map(id => { const q = rivalFor(w, id, p.pos[0]); return [id, rating(p) - (q ? rating(q) : 0) + r.next() * 0.6]; }).sort((a, b) => b[1] - a[1]).slice(0, 3);
    P.offers = L.map(([club]) => ({ club, wage: p.contract.wage, years: 0, loan: true })); P.q.push({ k: 'contract', now: true }); return 'Three clubs would take you until the end of the season.';
  },
  deal(w, [how]) {
    const P = w.pro, p = me(w), r = dice(w, 'deal'), v = worth(w), now = p.contract.wage; if (how !== 'years' && v < now * 1.04) return 'They show you the numbers. You are already paid what you are worth.';
    const odds = clamp(0.4 + (P.st.coach - 50) * 0.012 + ((p.form ?? 10) - 10) * 0.03 + Math.min(0.2, (v / now - 1) * 0.2) + sum(w, 'push') + ({ years: 0.2, threat: 0.05 }[how] || 0), 0.05, 0.92);
    if (!r.chance(odds)) { if (how === 'threat') bump(w, { coach: -5 }); return 'They will not move. The old contract stands.'; }
    const wage = r5(how === 'years' ? Math.max(now, v * 0.85) : how === 'threat' ? v * 1.08 : v); p.contract.wage = wage; p.contract.grade = 'top30'; p.contract.ends += how === 'years' ? 2 : 1; delete P.f.market; log(w, `Signed a new deal with ${clubOf(w).name}.`); return `They agree. You are on ${money(wage)} a season until ${p.contract.ends}.`;
  },
  goal(w, [g]) { const { t, h, say: s, ...x } = g; w.pro.goal = { ...x, t, y: w.season }; return ''; },
  chance(w) { w.pro.f.chance = w.season; return ''; },
  sib(w, [where]) { return SB.answer(w, where); },
  learn(w, [pos]) { w.pro.learn = { pos, n: 10 }; return ''; },
  main(w, [pos]) { const p = me(w); p.pos = [pos, ...p.pos.filter(x => x !== pos)]; log(w, `Became a ${CONFIG.positions[pos].toLowerCase()}.`); return ''; },
  fit(w) { me(w).injury = null; return ''; },
};
export const effectName = k => NAMES[k];
const NAMES = { coach: 'Coach', mates: 'Teammates', fans: 'Fans', fam: 'Family', body: 'Body', fit: 'Fitness', mor: 'Morale', form: 'Form', cash: 'Money' };
export const attrName = a => { for (const g of Object.values(CONFIG.groups)) if (g[a]) return g[a]; return a; };
// Everything an effect does, as [text, 1 good | -1 bad | 0 neither], in the numbers it uses.
export function chipsOf(e) {
  const out = [], put = (n, v, sfx = '', good = 1) => { if (v) out.push([`${n} ${v > 0 ? '+' : '−'}${Math.abs(v)}${sfx}`, Math.sign(v) * good]); };
  for (const k of ['coach', 'mates', 'fans', 'fam', 'body']) put(NAMES[k], e[k]); put('Fitness', e.fit, '%'); put('Morale', e.mor); put('Form', e.form);
  if (e.cash) out.push([`${e.cash > 0 ? '+' : '−'}${exact(Math.abs(e.cash))}`, Math.sign(e.cash)]);
  for (const [a, d] of Object.entries(e.att || {})) put(attrName(a), d, '', a === 'injProne' ? -1 : 1); for (const [a, d] of Object.entries(e.cap || {})) put(`${attrName(a)} ceiling`, d, '', a === 'injProne' ? -1 : 1);
  if (e.heal) out.push([e.heal > 0 ? 'Back a week sooner' : 'Out a week longer', e.heal]); if (e.miss) out.push([`Miss ${e.miss} game${e.miss > 1 ? 's' : ''}`, -1]); if (e.inj) out.push([`Injured ${e.inj[1]} weeks`, -1]); if (e.sus) out.push([`Banned ${e.sus} week${e.sus > 1 ? 's' : ''}`, -1]);
  if (e.boast) out.push(['Remembered after your next game', 0]); if (e.flag === 'captain') out.push(['You are captain', 1]); if (e.next || e.later) out.push([e.next ? 'Leads to another choice' : 'Comes back later', 0]); return out;
}
const lost = e => ({ ...Object.fromEntries(Object.entries(e).filter(([k]) => ['flag', 'later', 'cash'].includes(k) && !(k in e.bad))), ...e.bad }); // what still happens when a gamble fails
const oddsOf = (w, e) => (e.need ? clamp(0.55 + (me(w).attr[e.need[0]] - e.need[1]) * 0.12, 0.08, 0.95) : e.p ?? 1);
// What a choice will do, before you make it: { pct (null when it is certain), ok: chips, no: chips, note, skill }
export function preview(w, e) {
  const gamble = !!e.bad && oddsOf(w, e) < 1, note = e.h ? e.h.split('. ').filter(s => !/^(A risk|(Coach|Fans|Teammates|Body|Money|Family|Games)(, \w+)*)\.?$/i.test(s)).join('. ') : '';
  return { pct: gamble ? Math.round(oddsOf(w, e) * 100) : null, ok: chipsOf(e), no: gamble ? chipsOf(lost(e)) : [], note: fill(w, note), skill: e.need ? attrName(e.need[0]) : '', none: !!e.none };
}
export function choose(w, i) {
  const P = w.pro, x = P.q[0], e = eventOf(x.id, w); if (e.ch[i][1].none) { P.q.shift(); return null; }
  const [, eff, good, badT] = e.ch[i], r = dice(w, 'pick');
  const odds = oddsOf(w, eff), ok = r.chance(odds), use = ok || !eff.bad ? eff : lost(eff);
  P.q.shift(); P.seen[e.id] = w.season; if (e.g) { P.acts[e.id] = P.wk; P.moved = P.wk; }
  const said = fill(w, ok ? good : badT || good, x.v), ch = effect(w, use, x.v), note = P.note || ''; delete P.note; if (e.id === 'farewell' && i === 0) P.f.playOn = w.season;
  return { t: e.t, pick: e.ch[i][0], txt: note ? `${said} ${note}` : said, ch, ok };
}
// Something small that happens outside the story queue, with the same odds and numbers preview() shows.
export function give(w, e, key) { const ok = !e.bad || dice(w, key).chance(oddsOf(w, e)); return { ok, ch: effect(w, ok ? e : lost(e), {}) }; }
function effect(w, e, v) {
  const P = w.pro, p = me(w), out = [], add_ = (k, d, sfx = '') => { if (Math.abs(d) >= 0.05) out.push([k, d, sfx]); };
  for (const k of ['coach', 'mates', 'fans', 'fam', 'body']) if (e[k]) { bump(w, { [k]: e[k] }); add_(NAMES[k], e[k]); }
  if (e.fit) { p.fitness = clamp(p.fitness + e.fit, 30, 100); add_('Fitness', e.fit, '%'); }
  if (e.mor) { p.morale = r10(clamp(p.morale + e.mor, 1, 20)); add_('Morale', e.mor); }
  if (e.form) { p.form = r10(clamp((p.form ?? 10) + e.form, 4, 20)); add_('Form', e.form); }
  if (e.cash) { P.cash += e.cash; out.push(['Money', e.cash, '$']); }
  for (const [a, d] of Object.entries(e.cap || {})) { P.cap[a] = clamp(P.cap[a] + d, 1, 20); out.push([`${attrName(a)} ceiling`, d, '']); }
  for (const [a, d] of Object.entries(e.att || {})) { P.at[a] = clamp(P.at[a] + d, 1, 20); if (P.at[a] > P.cap[a]) P.cap[a] = P.at[a]; out.push([attrName(a), d, '']); }
  if (e.flag) P.f[e.flag] = w.season; if (e.unflag) delete P.f[e.unflag];
  if (e.later) P.later.push({ id: e.later[0], n: e.later[1], v });
  if (e.next) { P.q.unshift({ k: 'event', id: e.next, v }); P.seen[e.next] = w.season; }
  if (e.miss) { P.miss += e.miss; out.push(['Games missed', e.miss, 'n']); }
  if (e.inj) { p.injury = { type: e.inj[0], weeks: e.inj[1] }; out.push([`Out injured, weeks`, e.inj[1], 'n']); }
  if (e.sus) { p.susp = { weeks: e.sus + 1 }; out.push(['Suspended, weeks', e.sus, 'n']); }
  if (e.heal && p.injury) { p.injury.weeks = Math.max(1, p.injury.weeks - e.heal); out.push(['Weeks out', -e.heal, 'n']); }
  if (e.nat && P.her) p.nat = P.her;
  if (e.log) log(w, fill(w, e.log, v)); sync(w); if (e.do) { P.note = DOES[e.do[0]](w, e.do.slice(1)); sync(w); } return out;
}
export const answerAfter = IV.answer;

// ---------- the week ----------
// Finishes the week after your game (or without one). Returns { news } and may put choices in w.pro.q.
export const endWeek = w => indexed(w, () => endWeekNow(w));
const without = (w, fn) => { const p = w.players.pro; delete w.players.pro; reindex(w); try { return fn(); } finally { w.players.pro = p; reindex(w); } };
// Your own game is already played, so the other games must not pick you.
function offField(w, fn) { const p = me(w), was = p.susp; p.susp = was || { weeks: 1 }; try { return fn(); } finally { p.susp = was; } }
function endWeekNow(w) {
  const P = w.pro, p = me(w), pre = w.phase === 'pre', role = P.played ? P.role : 'out';
  if (P.miss > 0 && !pre) P.miss--;
  if (pre) {
    weekTick(w); train(w, 'start'); bump(w, { body: 3 });
    if (w.week > CONFIG.season.preWeeks) { w.phase = 'season'; w.round = 1; }
  } else if (w.phase === 'season' || w.phase === 'finals') {
    const fin = w.phase === 'finals', results = offField(w, () => (fin ? simFinalsWeek(w, false) : simRound(w, false))); heads(w, cupHeads(w));
    if (!fin) { heads(w, UNI.worldWeek(w, results, { ladder, strength: CR.strength }).media); const o0 = capsOf(w), og = w.rep.origin[w.pro.g].length, rp = REP.repWeek(w); heads(w, rp.media); repNews(w, o0); benched(w, o0, og); }
    if (!fin) { const x = KS.week(w, results, p.contract.clubId); if (x) { say(w, x.t); if (x.won > 0) bump(w, { fans: 1, mates: 1 }); } }
    if (!fin) { AW.week(w); const x = TP.week(w, compId(w), p.contract.clubId); if (x) { TP.say(x).forEach(t => say(w, t)); if (x.end && x.at === 1) { P.cash += 500; bump(w, { mates: 4 }); } } }
    weekTick(w); train(w, role);
    if (!fin && w.round % CONFIG.dev.tickEvery === 0) without(w, () => inSeasonDev(w));
    if (!fin) heads(w, sameGame(w, without(w, () => marketWeek(w)).media));
    if (fin) { w.fweek++; if (w.fweek > 4) seasonOver(w); else for (const c of w.comps) buildFinals(w, c.id); }
    else { w.round++; if (w.round > lastRound(w)) { startFinals(w); if (AW.nightReady(w) && AW.countTo(w, 99).slice(0, 10).some(x => x.p.id === 'pro')) P.q.push({ k: 'night' }); say(w, inFinals(w, p.contract.clubId) ? `${clubOf(w).name} finish ${ord(posIn(w, p.contract.clubId))} and make the finals.` : `${clubOf(w).name} finish ${ord(posIn(w, p.contract.clubId))} and miss the finals.`); } }
  }
  if (P.kn !== coachName(w) && clubOf(w)) { const old = P.kn; P.kn = coachName(w); P.st.coach = 45; delete P.f.captain; if (UNI.coachOf(w, p.contract.clubId)) { say(w, `${P.kn} replaces ${old} as coach.`); P.q.push({ k: 'event', id: 'newcoach', v: { ...cast(w, dice(w, 'nc')), k: P.kn } }); } }
  if (!pre && w.phase === 'season') { const t = RV.check(w); if (t) say(w, t); }
  { const f = !pre && game(w)?.fix, x = SB.week(w, f ? (f.home === p.contract.clubId ? f.away : f.home) : null); if (x?.say) { say(w, x.say); } if (x?.event) { add(w, x.event, dice(w, x.event)); P.seen[x.event] = w.season; } }
  if (RH.tick(w)) add(w, 'rh_back', dice(w, 'back'));
  P.lastRole = P.role; P.played = 0; P.role = null; P.wk++; delete P.f.chance;
  if (P.f.vow && w.phase === 'season' && !p.next && !p.injury && compRound(w, compId(w)) >= 1) { P.f.chance = w.season; if (!--P.f.vow) delete P.f.vow; } // the coach keeps a promise made when you signed
  if (w.phase === 'pre' || (w.phase === 'season' && compRound(w, compId(w)) >= 1) || (w.phase === 'finals' && inFinals(w, p.contract.clubId))) dealEvent(w);
  if (!pre && MILES.includes(P.tot.g + 1) && !P.seen[`mile_${P.tot.g + 1}`]) { const g = game(w), id = `mile_${P.tot.g + 1}`; if (g?.fix && !g.reserve && ['start', 'bench'].includes(g.sel?.role)) { add(w, id, dice(w, id)); P.seen[id] = w.season; } }
  if (w.phase === 'season' && !p.injury && !P.q.some(x => x.k === 'event') && game(w)?.bye && !game(w).fix) { // a week off, starting with the stories you have not had for longest
    const r = dice(w, 'bye'), old = Math.min(...BYE_EVENTS.map(x => P.seen[x.id] || 0)), e = r.pick(BYE_EVENTS.filter(x => (P.seen[x.id] || 0) === old)); add(w, e.id, r); P.seen[e.id] = w.season;
  }
  if (w.phase === 'season') {
    const o = REP.nextOrigin(w, P.g); if (o && o.round === w.round && available(p) && REP.stateOf(w, p) && REP.likelySide(w, P.g, REP.stateOf(w, p)).includes('pro') && P.campY !== w.season) { P.campY = w.season; if (w.season - (P.seen.camp || 0) >= 3) { P.seen.camp = w.season; add(w, 'camp', dice(w, 'camp')); } }
    if (compRound(w, compId(w)) === Math.max(3, Math.round((CONFIG.season.rounds[compId(w)] || 20) * 0.4)) && p.contract.ends <= w.season && !p.next) { P.offers = offers(w); if (P.offers.length) P.q.push({ k: 'contract' }); }
  }
}
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
const capsOf = w => ({ ...(w.rep?.caps?.pro || { o: 0, t: 0 }) });
// Picked for Origin but never sent on: say so, or the missing cap looks like a mistake.
function benched(w, was, n) {
  const G = w.rep.origin[w.pro.g], g = G.length > n && G.at(-1), st = REP.stateOf(w, me(w)); if (!g || !g.sheets[st]?.includes('pro')) return;
  if (capsOf(w).o > was.o) return;
  const q = g.h === st; say(w, `Origin: ${REP.teamName(st)} ${(q ? g.hs : g.as) > (q ? g.as : g.hs) ? 'win' : g.hs === g.as ? 'draw' : 'lose'} ${q ? g.hs : g.as}–${q ? g.as : g.hs}. You were on the bench and did not get on, so it does not count as an Origin game.`);
}
function repNews(w, was, told) {
  const now = capsOf(w), P = w.pro, p = me(w); if (now.o > was.o) { const st = REP.teamName(REP.stateOf(w, p)), g = w.rep.origin[P.g].at(-1), q = g.h === REP.stateOf(w, p); const us = q ? g.hs : g.as, th = q ? g.as : g.hs; if (!told) say(w, `Origin: ${st} ${us > th ? 'win' : us < th ? 'lose' : 'draw'} ${us}–${th}, with you in the side${g.motm === 'pro' ? '. You were the best player on the field' : ''}.`); if (!was.o) log(w, `Origin debut for ${st}.`); if (g.motm === 'pro') log(w, `Best on ground in Origin for ${st}.`); bump(w, { fans: 4, fam: 3 }); }
  if (now.t > was.t) { const n = REP.teamName(p.nat); if (!told) say(w, `You play ${now.t - was.t} Test${now.t - was.t === 1 ? '' : 's'} for ${n}.`); if (!was.t) log(w, `Test debut for ${n}.`); bump(w, { fans: 4, fam: 4 }); }
  addXp(w, (now.o - was.o + now.t - was.t) * 15); P.caps = now;
  const og = w.rep.origin[P.g], st = REP.stateOf(w, p), n = REP.originSeries(og);
  if (og.length === 3 && P.ogHon !== w.season && og.some(g => g.pro === 'on') && n[st] > n[st === 'QLD' ? 'NSW' : 'QLD']) { P.ogHon = w.season; repHonour(w, `Won State of Origin with ${REP.teamName(st)}`, 'Origin 3'); }
  for (const v of w.rep.intl) if (v.winner === p.nat && !v.seen && v.games.some(g => g.pro === 'on')) { v.seen = 1; repHonour(w, `Won the ${v.name} with ${REP.teamName(p.nat)}`, v.games.at(-1).label); }
}

function repHonour(w, t, at) { const P = w.pro; addXp(w, 30); P.aw.push({ s: w.season, t }); log(w, `${t}.`); say(w, `${t}!`); bump(w, { fans: 5, fam: 3 }); P.repHon = { y: w.season, at, t }; }

// ---------- a goal for the season ----------
// Three to choose from each pre-season: safe, solid and bold. You tell the coach, so missing a safe one costs you more than missing a bold one.
const GOAL_KEYS = { g: 'games', t: 'tries', tk: 'tackles', m: 'metres', v: 'medal votes' };
function goalsFor(w) {
  const p = me(w), k = p.pos[0], L = w.pro.rows?.[0] || {}, G = C.goal, women = w.pro.g === 'F' ? 0.42 : 1, full = Math.max(0.75, Math.min(1.35, rating(p) / 14));
  const games = Math.round(clamp((L.g || 0) + 6, 6, 22) * women), key = G.per[k][0], per = L.g >= 8 && L.per?.[key] ? (L.per[key] + G.per[k][1] * full) / 2 : G.per[k][1] * full, need = v => Math.max(2, Math.round(v));
  const big = key === 't' ? need(per * games * 0.95) : Math.max(20, Math.round(per * games * 0.9 / 10) * 10), votes = Math.max(3, Math.round(games * G.votes[k] * Math.max(0.4, 1 + (rating(p) - 14) * 0.22)));
  const mk = (tier, key, n, say) => ({ tier, key, n, t: `${key === 'g' ? `Play ${n} first-grade games` : key === 'v' ? `Win ${n} medal votes` : key === 't' ? `Score ${n} tries` : key === 'tk' ? `Make ${n} tackles` : `Run ${n.toLocaleString('en-AU')} metres`}`, h: `${G.xp[tier]} experience if you get there${tier === 0 ? '. The coach will expect it' : tier === 2 ? '. Few would hold a miss against you' : ''}`, say });
  return [mk(0, 'g', Math.max(3, Math.round(games * 0.85)), 'You tell the coach you will be there every week. {k} writes it down.'), mk(1, key, big, 'You say the number out loud. {k} raises an eyebrow, then nods.'), mk(2, 'v', votes, 'You write it on a card and tape it inside your locker.')];
}
export function goalNow(w) { // the goal and how it is going, votes hidden once the count is sealed
  const g = w.pro.goal; if (!g || g.y !== w.season) return null; const ss = me(w).ss?.y === w.season ? me(w).ss : null, got = Math.round(ss?.[g.key] || 0);
  const hide = g.key === 'v' && AW.hidden(w, compId(w)), seen = hide ? AW.standing(w, compId(w)).find(x => x[0].id === 'pro')?.[1] : got;
  return { ...g, got, hide, seen, word: GOAL_KEYS[g.key], done: !hide && got >= g.n };
}
function settleGoal(w) {
  const g = w.pro.goal; if (!g || g.y !== w.season) return null; const x = goalNow(w), ok = x.got >= g.n, G = C.goal, xp = ok ? addXp(w, G.xp[g.tier]) : 0;
  bump(w, ok ? { coach: 3 + g.tier * 2, fans: g.tier * 3 } : { coach: -G.miss[g.tier] }); say(w, ok ? `Season goal met: ${g.t.toLowerCase()}.` : `Season goal missed: ${g.t.toLowerCase()}. You got to ${x.got.toLocaleString('en-AU')}.`);
  return { t: g.t, got: x.got, n: g.n, ok, xp, coach: ok ? 3 + g.tier * 2 : -G.miss[g.tier] };
}

// ---------- the end of a season ----------
function seasonOver(w) {
  const P = w.pro, p = me(w), id = p.contract.clubId, rs = reserveClub(w); w.phase = 'post';
  const hon = []; for (const c of w.comps) { const gf = (w.finals?.[c.id] || []).find(t => t.tag === 'Grand final' && t.res); if (!gf) continue; const a = CR.seasonAwards(w, c.id); a.premiers = premiers(w, c.id); a.runnerUp = gf.res[0] > gf.res[1] ? gf.a : gf.h; a.gf = gf.res; hon.push(a); }
  w.honours = [...hon, ...(w.honours || [])].slice(0, 60);
  const mine = hon.find(h => h.comp === compId(w)), ss = p.ss?.y === w.season ? p.ss : null, won = [], cn = w.comps.find(c => c.id === compId(w)), nm = cn?.short || cn?.name;
  const give = t => { addXp(w, 30); won.push(t); P.aw.push({ s: w.season, t }); log(w, `${t}.`); };
  if (mine) {
    if (mine.premiers === id && ss?.g) { P.titles++; give(`${nm} premiers with ${w.clubs[id].name}`); bump(w, { fans: 8, mates: 8, fam: 4 }); }
    if (mine.poy?.id === 'pro') { give(`${nm} player of the year${mine.poy.votes ? `, on ${mine.poy.votes} votes` : ''}`); bump(w, { fans: 10 }); }
    if (mine.rookie?.id === 'pro' && w.season === P.debut) give(`${nm} rookie of the year`);
    if (mine.tries?.id === 'pro' && ss?.t >= 5) give(`${nm} top try-scorer`);
    if (mine.points?.id === 'pro') give(`${nm} top points-scorer`);
  }
  if (rs && P.sea.rg >= 5 && hon.some(h => h.premiers === rs.id)) give(`${w.comps.find(c => c.id === rs.comp).short} premiers with ${rs.name}`);
  if (ss?.g >= 10) { const best = squadOf(w, id).filter(q => q.ss?.y === w.season && q.ss.g >= 8).sort((a, b) => b.ss.rs / b.ss.g - a.ss.rs / a.ss.g)[0]; if (best?.id === 'pro') give(`${w.clubs[id].name} player of the year`); }
  const goal = settleGoal(w), riv = RV.season(w); if (riv?.ok) { addXp(w, riv.xp); log(w, `Had a better season than ${riv.name}.`); }
  P.review = { goal, riv, s: w.season, age: p.age, club: id, g: ss?.g || 0, t: ss?.t || 0, pts: ss?.pts || 0, per: ss?.g ? { t: ss.t / ss.g, tk: ss.tk / ss.g, m: ss.m / ss.g } : null, votes: ss?.v || 0, avg: ss?.g ? r10(ss.rs / ss.g) : null, rg: P.sea.rg, rt: P.sea.rt, ravg: P.sea.rg ? r10(P.sea.rrs / P.sea.rg) : null, from: P.sea.rt0 ?? null, to: rating(p), pos: posIn(w, id), won, prem: mine ? mine.premiers : null, ms: P.sea.ms, up: gains(w, 'season').d };
  P.q = P.q.filter(x => x.k === 'event'); if (mine?.premiers === id && ss?.g) P.q.push({ k: 'champs' }); if (tour(w)) P.q.push({ k: 'rep' }); P.q.push({ k: 'review' }); if (!P.f.last) P.q.push({ k: 'event', id: ['summer', 'summer_b', 'summer_c'][w.season % 3], v: cast(w, dice(w, 'summer')) });
  if (p.age >= 30 && !P.f.last) P.q.push({ k: 'event', id: 'farewell', v: cast(w, dice(w, 'fw')) });
  if (!P.f.last && ((p.contract.ends <= w.season && !p.next) || P.f.market)) { P.offers = offers(w); P.q.push({ k: 'contract', last: true }); }
}
// Can the career go on? A final season, a worn-out body, old age or a silent phone can each end it.
export function mustRetire(w) { const P = w.pro, p = me(w); if (w.phase !== 'post') return ''; if (P.f.last && !P.q.length) return 'The final season is over.'; if (p.age >= 38) return 'The body has made the decision for you.'; if (P.st.body <= 8 && p.age >= 28) return 'The doctors will not clear you to play again.'; if (p.contract.ends <= w.season && !p.next && P.offers && !P.offers.length) return 'The phone has stopped ringing.'; return ''; }

export const newSeason = w => indexed(w, () => newSeasonNow(w));
function newSeasonNow(w) {
  { const c0 = capsOf(w); heads(w, REP.intlWindow(w).media); if (capsOf(w).t > c0.t) repNews(w, c0); } // any Tests still to come play themselves
  const P = w.pro, p = me(w), ss = p.ss?.y === w.season ? p.ss : null, r = dice(w, 'summer'), from = p.contract.clubId;
  p.history.push({ season: w.season, clubId: from, ca: rating(p), g: ss?.g || 0, t: ss?.t || 0, pts: ss?.pts || 0 }); (P.rows || (P.rows = [])).unshift({ ...P.review, riv: undefined, wage: p.contract.wage }); P.wk += 6;
  if (P.loan) { p.contract.clubId = P.loan.from; if (!p.next) say(w, `Your loan is over, and you are back at ${w.clubs[P.loan.from].name}.`); P.loan = null; }
  const moved = [...promotion(w).media, ...without(w, () => { const y = advanceYear(w), u = UNI.newSeason(w); return [...(y.media || []), ...u.media]; })];
  p.ss = null; p.form = 10; p.fitness = 92; p.injury = p.injury?.weeks > 8 ? { ...p.injury, weeks: p.injury.weeks - 8 } : null; if (p.susp) { p.susp.weeks -= 8; if (p.susp.weeks <= 0) p.susp = null; }
  if (p.next) { Object.assign(p.contract, { clubId: p.next.clubId, wage: p.next.wage, ends: w.season - 1 + p.next.years, grade: 'top30' }); p.next = null; }
  if (p.age < 22) { p.weightKg += r.int(1, 3); }
  if (p.age > 29) { // the body goes first, and looking after it slows that down
    const loss = look(CONFIG.dev.declinePhys, p.age), wear = 1.35 - P.st.body * 0.007;
    for (const a of PHYS) { const d = loss * (0.5 + r.next()) * wear; P.at[a] = clamp(P.at[a] - d, 1, 20); P.cap[a] = clamp(P.cap[a] - d * 0.9, 1, 20); }
    for (const a of MENT) P.cap[a] = clamp(P.cap[a] + 0.15, 1, 20);
  }
  p.age++; bump(w, { body: 14 - Math.max(0, p.age - 28), fam: 6 }); P.miss = 0; P.review = null; P.offers = null; P.sea = freshSeason(); P.sea.rt0 = rating(p); delete P.f.playOn;
  if (p.contract.clubId !== from) arrive(w); sync(w); P.sea.at = shownNow(w); P.kn = coachName(w); if (P.f.last) P.lastY = w.season;
  for (const t of sameGame(w, moved)) P.media.unshift({ s: w.season, r: 'Pre-season', t }); P.media.length = Math.min(P.media.length, 40); reindex(w);
  say(w, `Pre-season ${w.season}. You are ${p.age}, rated ${rating(p).toFixed(1)}.`); delete P.goal; if (!P.f.last || P.lastY === w.season) add(w, 'goal', r);
}

// ---------- how you are remembered ----------
export function legacy(w) {
  const P = w.pro, p = me(w), v = Math.round(P.tot.g * 0.5 + P.tot.t * 0.6 + P.caps.o * 5 + P.caps.t * 3 + P.titles * 25 + P.aw.filter(a => /player of the year/.test(a.t)).length * 18 + P.aw.length * 4 + (P.f.captain ? 10 : 0) + P.st.fans * 0.2);
  const tier = v >= 500 && P.caps.o + P.caps.t >= 8 ? 'Immortal' : v >= 340 ? 'Hall of famer' : v >= 210 ? 'Club legend' : v >= 120 ? 'First-grade regular' : v >= 50 ? 'Honest toiler' : 'What might have been';
  return { v, tier };
}
export const NEXT = { coaching: 'You move into coaching, starting with the under-16s.', media: 'You join the commentary team and never stop talking.', trade: 'You build houses, and one very good table.' };
// What the people around you say at the end: [name, who they are, the words].
function farewells(w, L) {
  const P = w.pro, r = dice(w, 'said'), good = L.v >= 210 ? 'good' : 'ok', out = [], sq = clubOf(w) ? squadOf(w, clubOf(w).id).filter(q => q.id !== 'pro' && q.id !== P.sib?.id && q.contract.grade !== 'junior').sort((a, b) => rating(b) - rating(a)).slice(0, 15) : [];
  if (sq.length) { const q = r.pick(sq); out.push([q.name, 'teammate', r.pick(SAID.mate)]); }
  const riv = RV.rival(w); if (riv) out.push([riv.name, 'rival', r.pick(SAID.riv)]);
  if (P.sib?.id) out.push([P.sib.name, SB.word(w), r.pick(SAID.sib)]);
  if (clubOf(w) && P.kn) out.push([P.kn, 'coach', r.pick(SAID.coach[good])]);
  out.push([w.uni?.cast?.fans?.[0] || 'Somebody in the front row', 'supporter', r.pick(SAID.fan[good])], [P.mum.name, 'your mum', r.pick(SAID.mum)]);
  return out;
}
export function retire(w, why) {
  const P = w.pro, p = me(w), L = legacy(w), pos = p.pos[0]; if (P.stage === 'done') return P.end;
  const said = farewells(w, L); log(w, 'Retired.'); P.stage = 'done'; P.q = [];
  const top = Object.entries(P.cap).filter(([a]) => a !== 'injProne').sort((a, b) => b[1] - a[1]).slice(0, 4), low = Object.entries(P.cap).filter(([a]) => a !== 'injProne').sort((a, b) => a[1] - b[1])[0];
  P.end = { ...L, why, said, name: p.name, g: P.g, nat: p.nat, pos, games: P.tot.g, tries: P.tot.t, titles: P.titles, o: P.caps.o, t: P.caps.t, season: w.season, line: `${L.tier}. ${P.tot.g} games and ${P.tot.t} tries as a ${CONFIG.positions[pos].toLowerCase()}.`, worth: SP.worth(w), own: (P.own || []).map(o => SP.nameOf(w, o.id)), up: { ...Object.fromEntries(top.map(([a], i) => [a, [4, 3, 3, 2][i]])), [low[0]]: -2 }, body: [clamp(Math.round((P.body0[0] - CONFIG.body[P.g][pos][0]) / 2), -4, 8), 2], next: NEXT[['coaching', 'media', 'trade'].find(k => P.f[k])] || 'You sleep in on a Monday for the first time in your life.' };
  return P.end;
}
