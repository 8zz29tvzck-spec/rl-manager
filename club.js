// Club logic: wages and salary cap, contract talks, condition (fitness, morale, injuries), team sheets.
import { line, BACK } from './data/voices.js?v=20261224235522';
import { past } from './universe.js?v=20261224235522';
import { CONFIG } from './config.js?v=20261224235522';
import * as STAFF from './staff.js?v=20261224235522';
import * as PTM from './parttime.js?v=20261224235522';
import { rng } from './rng.js?v=20261224235522';
import { rateAt } from './gen.js?v=20261224235522';
import { pers, noteMood } from './pers.js?v=20261224235522';
import * as CO from './coach.js?v=20261224235522';

const F = CONFIG.finance;
const lookup = (t, x) => { let v = t[0][1]; for (const [a, y] of t) if (x >= a) v = y; return v; };
export const rating = p => rateAt(p, p.pos[0]);
// Finding a squad means scanning every player. indexed() keeps a by-club list while a block of work runs in which nobody
// changes club (call reindex() after a move), which makes a simulated week about twice as fast.
let IDX = null;
const build = w => { const by = {}; for (const p of Object.values(w.players)) (by[p.contract.clubId] || (by[p.contract.clubId] = [])).push(p); return { w, by }; };
export function indexed(w, fn) { if (IDX) return fn(); IDX = build(w); try { return fn(); } finally { IDX = null; } }
export const reindex = w => { if (IDX) IDX = build(w); };
// Change a player's contract, or add a new player, and keep a running index right. Much quicker than reindex() when many move at once.
export function shift(w, p, change) {
  const from = p.contract.clubId; Object.assign(p.contract, change); const to = p.contract.clubId; if (IDX?.w !== w || from === to) return;
  const L = IDX.by[from], i = L ? L.indexOf(p) : -1; if (i >= 0) L.splice(i, 1); (IDX.by[to] || (IDX.by[to] = [])).push(p); IDX.m = null;
}
export function enlist(w, p) { w.players[p.id] = p; if (IDX?.w === w) { const c = p.contract.clubId; (IDX.by[c] || (IDX.by[c] = [])).push(p); IDX.m = null; } }
// Remember a slow answer while an index is running. Cleared by reindex(), so call that after ratings change too.
export function memo(w, key, fn) { if (IDX?.w !== w) return fn(); const m = IDX.m || (IDX.m = {}); return key in m ? m[key] : (m[key] = fn()); }
export const squadOf = (w, id) => (IDX?.w === w ? (IDX.by[id] || []).slice() : Object.values(w.players).filter(p => p.contract.clubId === id));
export const counts = p => p.contract.grade === 'top30'; // counts towards the cap
// The world the module-level helpers look players up in (set when a world is built or loaded).
let WREF = null;
export const bindWorld = w => { WREF = w; };
// Finance key of a club or a player's club: M (NRL), F (NRLW), SL, CH, QC. Free agents use their gender's top league.
export const fkOfClub = c => c?.fk || c?.gender || 'M';
export const fkOf = p => { const c = WREF?.clubs[p.contract.clubId]; return c ? fkOfClub(c) : p.gender; };
// Money is stored in A$ and shown in the user's currency.
let CUR = ['$', 1];
export const setCurrency = fk => { CUR = CONFIG.currency[fk] || ['$', 1]; };
export const money = v => { const x = v * CUR[1], s = x < 0 ? '-' : ''; const a = Math.abs(x); return a < 995 ? `${a < 5 ? '' : s}${CUR[0]}${Math.round(a / 10) * 10}` : a >= 1e6 ? `${s}${CUR[0]}${(a / 1e6).toFixed(2)}m` : `${s}${CUR[0]}${Math.round(a / 1e3)}k`; };
// The same, to the last few coins: for a pro's weekly money and price tags.
export const exact = v => { const x = Math.abs(v) * CUR[1], k = CUR[1] === 1 ? 1 : x >= 2000 ? 100 : 10; return `${v < 0 ? '-' : ''}${CUR[0]}${(Math.round(x / k) * k).toLocaleString('en-AU')}`; };
export const toA = v => v / CUR[1]; // a shown amount back to A$
export const curStep = () => (CUR[1] < 1 ? 5000 / CUR[1] : 5000);

// Market value of a player per season.
export function marketWage(p, key = fkOf(p)) {
  // a player moved to a new main position this season is still priced on the better of the two
  const f = F[key] || F[p.gender], mv = p.lt?.m, ca = mv && WREF && mv[0] === WREF.season ? Math.max(rating(p), rateAt(p, mv[1])) : rating(p);
  const x = Math.max(0, (ca - 9) / 10);
  let base = f.minWage + (f.starWage - f.minWage) * x ** 1.3;
  if (key === 'CH') { const S = F.SL, U = F.stepUp; base = Math.max(base, (S.minWage + (S.starWage - S.minWage) * x ** 1.3) * U.max * Math.max(0, Math.min(1, (ca - U.from) / (U.to - U.from)))); } // good enough for Super League, so they expect most of a Super League wage
  return Math.round(base * (F.premiumPos[p.pos[0]] || 1) * lookup(F.ageAsk, p.age) / 5000) * 5000;
}

// Starting wages: market rates, scaled so each club sits just under its cap.
export function assignWages(w, only) {
  const r = rng(w.seed + '|wages');
  for (const club of Object.values(w.clubs)) {
    if (club.parent || (only && !only.has(club.id))) continue;
    const f = F[fkOfClub(club)], sq = squadOf(w, club.id);
    for (const p of sq) p.contract.wage = p.contract.grade === 'top30' ? marketWage(p) * (0.85 + r.next() * 0.3) : p.contract.grade === 'cup' ? f.minWage : f.devWage;
    const top = sq.filter(counts), tot = top.reduce((s, p) => s + p.contract.wage, 0);
    const target = f.cap * (f.capFill[0] + r.next() * (f.capFill[1] - f.capFill[0]));
    for (const p of top) p.contract.wage = Math.max(f.minWage, Math.round(p.contract.wage * target / tot / 1000) * 1000);
  }
}

// Wages a club still pays for players it has traded away (deals.js) count on its cap until the old deal runs out.
export const deadCap = (w, id, season) => (w.mk?.dead || []).reduce((s, d) => s + (d.c === id && d.ends >= season && (d.from || 0) <= season ? d.amt : 0), 0);
// Owners who cleared your debt keep the wage bill down for a season (works.js).
const squeeze = (w, id, y) => (id === w.userClub && w.fin?.club === id && w.fin.squeeze?.s === y ? w.fin.squeeze.v : 0);
// Wages you still pay for a player who is out on loan (loans.js).
const lent = (w, id) => (id !== w.userClub ? 0 : Object.values(w.players).reduce((s, p) => s + (p.loan?.from === id ? p.loan.short : 0), 0));
const homeOf = p => p.loan?.from || p.contract.clubId, listOf = p => p.loan?.grade || p.contract.grade; // next year they are yours again
export function capInfo(w, clubId) {
  const club = w.clubs[clubId], f = F[fkOfClub(club)], sq = squadOf(w, clubId);
  const top = sq.filter(counts);
  const spend = top.reduce((s, p) => s + p.contract.wage, 0) + deadCap(w, clubId, w.season) + lent(w, clubId);
  const lim = f.cap - squeeze(w, clubId, w.season);
  return { cap: lim, spend, room: lim - spend, topCount: top.length, topMax: CONFIG.squad[fkOfClub(club)].top, squad: sq };
}

// Top-list spend and size for next season: deals that run on, plus agreed signings, minus agreed departures.
export function capNext(w, clubId) {
  const club = w.clubs[clubId], f = F[fkOfClub(club)];
  let spend = deadCap(w, clubId, w.season + 1), n = 0;
  for (const p of Object.values(w.players)) {
    const stays = homeOf(p) === clubId && p.contract.ends > w.season && !p.next;
    const joins = p.next?.clubId === clubId;
    if (!stays && !joins) continue;
    const grade = joins ? p.next.grade : listOf(p), wage = joins ? p.next.wage : p.contract.wage;
    if (grade === 'top30') { spend += wage; n++; }
  }
  const lim = f.cap - squeeze(w, clubId, w.season + 1);
  return { cap: lim, spend, room: lim - spend, topCount: n, topMax: CONFIG.squad[fkOfClub(club)].top };
}

// capNext for every club in one pass, for the weekly market.
export function capNextAll(w) {
  const out = {};
  for (const c of Object.values(w.clubs)) { const cap = F[fkOfClub(c)].cap; out[c.id] = { cap, spend: 0, room: cap, topCount: 0, topMax: CONFIG.squad[fkOfClub(c)].top }; }
  for (const d of w.mk?.dead || []) if (d.ends > w.season && out[d.c]) { out[d.c].spend += d.amt; out[d.c].room -= d.amt; }
  const add = (id, wage) => { const o = out[id]; if (o) { o.spend += wage; o.room -= wage; o.topCount++; } };
  for (const p of Object.values(w.players)) {
    if (p.next) { if (p.next.grade === 'top30') add(p.next.clubId, p.next.wage); } else if (p.contract.ends > w.season && listOf(p) === 'top30') add(homeOf(p), p.contract.wage);
  }
  return out;
}

// What the player wants for a new deal starting next season. toClub: another club approaching them.
export function asking(p, toClub) {
  const m = Math.max(0, CONFIG.morale.base - p.morale) * F.moraleAsk;
  let mult = (1 + m) * (1 - (pers(p).loy - 10) * 0.005); // loyal players ask a little less
  if (!toClub && WREF && p.contract.clubId === WREF.userClub) mult *= 1 - 0.04 * past(WREF, 'dealer') - CO.has(WREF, 'loyal');
  if (toClub && toClub.c.id === WREF?.userClub) mult *= 1 - CO.has(WREF, 'draw');
  if (!toClub && WREF?.pl?.px?.[p.id]?.bk >= WREF.season - 2 && p.contract.clubId === WREF.userClub) mult *= 0.95; // you fought a charge for them
  if (toClub) {
    const from = toClub.w.clubs[p.contract.clubId];
    mult *= 1 + CONFIG.market.moveAsk - CONFIG.market.repPull * ((toClub.c.rep || 12) - (from?.rep || 12));
  }
  mult *= CONFIG.market.taxFree[toClub ? toClub.c.id : p.contract.clubId] || 1;
  const key = toClub ? fkOfClub(toClub.c) : fkOf(p);
  let wage = Math.round(marketWage(p, key) * mult / 5000) * 5000;
  if (p.offer && !toClub) wage = Math.max(wage, Math.round(p.offer.wage / 5000) * 5000); // to keep them you must match the rival bid
  const years = p.age >= 32 ? 1 : p.age >= 29 ? 2 : p.age <= 22 ? 3 : 3;
  return { wage: Math.max((F[key] || F[p.gender]).minWage, wage), years };
}

// Returns {ok, msg}. Mutates the contract on success. opt (haggle.js): ask = the wage they want on these terms, dry = only say whether it would work.
export function offer(w, p, wage, years, opt = {}) {
  const a = { ...asking(p), ...(opt.ask ? { wage: opt.ask } : {}) }, f = F[fkOf(p)];
  if (wage < f.minWage) return { ok: false, msg: `The minimum wage is ${money(f.minWage)}.` };
  const renewal = p.contract.ends <= w.season;
  if (renewal) { // the new deal starts next season, so it has to fit next season's cap
    const cap = capNext(w, p.contract.clubId);
    if (cap.room - wage < 0) return { ok: false, msg: `That puts you ${money(wage - cap.room)} over next season's cap.` };
    if (cap.topCount >= cap.topMax) return { ok: false, msg: `Your top ${cap.topMax} list for next season is full.` };
  } else {
    const cap = capInfo(w, p.contract.clubId);
    const extra = wage - (counts(p) ? p.contract.wage : 0);
    if (extra > 0 && cap.room - extra < 0) return { ok: false, msg: `That puts you ${money(extra - cap.room)} over the cap.` };
    const nx = capNext(w, p.contract.clubId); // the new wage runs on, so next season has to hold it too
    if (extra > 0 && nx.room - extra < 0) return { ok: false, msg: `That puts you ${money(extra - nx.room)} over next season's cap.` };
  }
  const slack = p.morale >= CONFIG.morale.base ? F.acceptSlack : 0;
  if (Math.abs(years - a.years) > 1) return { ok: false, msg: `They want a ${a.years}-year deal, give or take a year.` };
  if (wage < a.wage * (1 - slack)) return { ok: false, low: true, msg: `${p.name.split(' ')[0]}'s manager says no. They want about ${money(a.wage)} a season.` };
  if (opt.dry) return { ok: true };
  if (renewal) p.next = { clubId: p.contract.clubId, wage, years, grade: 'top30' }; // starts next season
  else { p.contract.wage = wage; p.contract.ends = p.contract.ends + years; if (p.contract.grade !== 'top30') p.contract.grade = 'top30'; }
  p.morale = Math.min(20, p.morale + 2); noteMood(w, p, 'New contract', 2);
  if (p.offer) { p.offer = null; }
  return { ok: true, msg: `${p.name} signs on through ${renewal ? w.season + years : p.contract.ends} at ${money(wage)} a season.` };
}

export function release(w, p) {
  const yrs = Math.max(1, p.contract.ends - w.season + 1);
  const payout = Math.round(p.contract.wage * yrs * 0.5);
  p.contract = { clubId: 'FA', ends: w.season, grade: 'top30', wage: 0 }; reindex(w);
  return payout;
}

// ---------- Condition ----------
export function injure(r, p) {
  const [name, lo, hi] = r.weighted(CONFIG.injuries.map(x => [x, x[3]]));
  p.injury = { type: name, weeks: r.int(lo, hi) };
  p.fitness = Math.min(p.fitness, 70);
}

export function initCondition(w, only) {
  const r = rng(w.seed + '|condition');
  for (const p of Object.values(w.players)) {
    if (only && !only.has(p.id)) continue;
    p.morale = Math.round(10 + r.next() * 6);
    p.fitness = Math.round(88 + r.next() * 12);
    p.injury = null; p.susp = null;
    // No random starting injuries: a new game only starts with injuries that are confirmed for that year (set in the data).
  }
}

export function weekTick(w) {
  if (w.uni) w.uni.wx = 1; // wind and heat from the next match on (weather.js)
  const r = rng(`${w.seed}|week|${w.season}|${w.week}`);
  const news = [];
  const me = w.userClub, hc = me ? STAFF.healChance(w) : 0, fb = me ? STAFF.fitBonus(w) : 0, tm = me ? STAFF.trainInjMult(w) : 1, ml = me ? STAFF.moraleLift(w) : 0;
  const tr = w.pl?.train, im = tr ? CONFIG.life.focus[tr.focus][2].inj * CONFIG.life.intensity[tr.int][2].inj : 1; // this week's training load
  for (const p of Object.values(w.players)) {
    const club = w.clubs[p.contract.clubId]; if (!club) continue;
    if (p.injury) {
      if (club.id === me && p.injury.weeks > 1 && r.chance(hc)) p.injury.weeks--; // medical staff
      if (--p.injury.weeks <= 0) { if (club.id === w.userClub) news.push(line(BACK, `${p.id}|${w.season}|${w.week}`, { p: p.name, i: injText(p.injury.type, 'the') })); p.injury = null; }
    } else if (r.chance(CONFIG.trainingInjury * p.attr.injProne / 6 * (club.id === w.userClub ? im * tm : 1))) {
      injure(r, p);
      if (club.id === w.userClub) news.push(`${p.name} picked up ${injText(p.injury.type)} at training. Out for ${p.injury.weeks} week${p.injury.weeks > 1 ? 's' : ''}.`);
    }
    if (p.susp && --p.susp.weeks <= 0) p.susp = null;
    if (!p.injury) p.fitness = Math.min(100, Math.round(p.fitness + CONFIG.fitnessRecover * p.attr.natFit / 12 + (club.id === me ? fb + PTM.fitness(w, p) : 0)));
    p.morale = Math.max(1, Math.min(20, p.morale + (CONFIG.morale.base - p.morale) * CONFIG.morale.drift * r.next()));
    if (club.id === me && ml) p.morale = Math.max(1, Math.min(20, p.morale + (p.morale < CONFIG.morale.base ? ml : ml > 0 ? 0 : ml)));
    p.morale = Math.round(p.morale * 10) / 10;
  }
  w.week += 1;
  return news;
}

// An injury inside a sentence: "an ankle sprain", "a knee injury (MCL)", "concussion".
export function injText(type, the = '') {
  const t = { 'Knee (MCL)': 'knee injury (MCL)', Shoulder: 'shoulder injury', 'ACL rupture': 'ACL rupture' }[type] || type.toLowerCase();
  if (the) return `${the} ${t}`;
  return t === 'concussion' ? t : `${/^[aeiou]/i.test(t) ? 'an' : 'a'} ${t}`;
}
export const available = p => !p.injury && !p.susp;
export function moraleLabel(m) { return m >= 16 ? 'Superb' : m >= 13 ? 'Good' : m >= 10 ? 'Okay' : m >= 6 ? 'Low' : 'Very low'; }

// ---------- Team sheet ----------
// Slots 1-13 by jersey, then the bench (four or six, depending on the league), then reserves up to 19.
export const SLOTS = ['FB', 'WG', 'CE', 'CE', 'WG', 'FE', 'HB', 'PR', 'HK', 'PR', 'SR', 'SR', 'LK', 'INT', 'INT', 'INT', 'INT', 'RES', 'RES'];
const ADJ = { FB: ['WG', 'CE', 'FE'], WG: ['FB', 'CE'], CE: ['WG', 'FB', 'SR'], FE: ['HB', 'FB', 'CE'], HB: ['FE', 'HK'], HK: ['HB', 'LK'], PR: ['LK', 'SR'], SR: ['LK', 'PR', 'CE'], LK: ['SR', 'PR', 'HK'] };
export const near = (a, b) => !!ADJ[a]?.includes(b);
// Rating points lost out of position. It fades as a player learns the job (positions.js).
export const strange = (p, pos) => (p.pos.includes(pos) ? 0 : (p.pos.some(q => near(q, pos)) ? 1.5 : 3.5) * (1 - (p.lt?.f[pos] || 0)));
export function suit(p, pos) {
  if (pos === 'INT' || pos === 'RES') return Math.max(...Object.keys(ADJ).map(q => suit(p, q))) - 0.3;
  return Math.round((rateAt(p, pos) - strange(p, pos)) * 10) / 10;
}
// The bench rule a club plays under, how many it names on the day, and who they are.
export const benchOf = c => (c.parent ? CONFIG.match.bench.std : CONFIG.match.bench[c.fk || c.gender] || CONFIG.match.bench.std);
export const daySize = c => 13 + benchOf(c).named;
export const dayIds = (w, id = w.userClub) => (w.clubs[id].sheet || []).slice(0, daySize(w.clubs[id]));
// How well a player suits sheet slot i. Bench slots cover different jobs: a dummy half, three forwards, a back, a forward.
const COVER = { 13: ['HK', 'HB', 'LK'], 14: ['PR', 'SR', 'LK'], 15: ['PR', 'SR', 'LK'], 16: ['PR', 'SR', 'LK'], 17: ['CE', 'WG', 'FB'], 18: ['PR', 'SR'] };
export const slotFit = (p, i) => (i < 13 ? suit(p, SLOTS[i]) : Math.max(...COVER[i].map(q => suit(p, q))) - 0.3);
// A coach only turns to a prop at halfback when nobody else is left: a job far from a player's own costs extra when a side is picked.
export const farOff = (p, i) => (i < 13 && strange(p, SLOTS[i]) > 1.5 ? 3 : 0);
const ORDER = [6, 0, 8, 5, 7, 9, 12, 10, 11, 2, 3, 1, 4]; // pick spine first
// A reserve side (NSW Cup, Q Cup affiliate) picks from its NRL parent's players outside the parent's match-day side.
function reservePool(w, c) {
  const par = w.clubs[c.parent]; if (!par.sheet) autoPick(w, par.id);
  const top = new Set(dayIds(w, par.id));
  const sq = squadOf(w, par.id).filter(p => available(p) && !top.has(p.id));
  const seniors = sq.filter(p => p.contract.grade !== 'junior');
  if (seniors.length >= 17) return seniors;
  if (sq.length >= 17) return sq;
  return fillPool(sq, squadOf(w, par.id)); // a thin week: borrow from first grade rather than field a short side
}
// never field a short side: top up with whoever is left (available first)
const fillPool = (pool, all, n = 17) => { const have = new Set(pool.map(p => p.id)); const rest = all.filter(p => !have.has(p.id)).sort((a, b) => available(b) - available(a)); return pool.concat(rest.slice(0, Math.max(0, n - pool.length))); };
// The strongest 19 from a pool, slot by slot (spine first). Also used for State of Origin and Test sides.
// bonus(p) shifts a player's value, for example to rest tired legs.
export function pickFrom(pool, bonus = () => 0) {
  const used = new Set(), sheet = Array(19).fill(null);
  const take = (i, fn) => { let best = null, bv = -Infinity; for (const p of pool) { if (used.has(p.id)) continue; const v = fn(p) + bonus(p); if (v > bv) { bv = v; best = p; } } if (best) { sheet[i] = best.id; used.add(best.id); } };
  const memo = new Map(), fit = (p, pos) => { let t = memo.get(p.id); if (!t) memo.set(p.id, t = {}); return t[pos] ?? (t[pos] = suit(p, pos)); }; // each job is only worked out once
  for (const i of ORDER) take(i, p => fit(p, SLOTS[i]) - farOff(p, i));
  for (let i = 13; i < 19; i++) take(i, p => { let v = -Infinity; for (const q of COVER[i]) v = Math.max(v, fit(p, q)); return v - 0.3; });
  return sheet;
}
// Tired players are worth less on the day. Rival coaches weigh that up; "Pick freshest" goes further and rests people.
const tired = k => p => -k * (100 - (p.fitness ?? 95));
export function autoPick(w, clubId, fresh = false) {
  const c = w.clubs[clubId];
  let pool = c.parent ? reservePool(w, c) : squadOf(w, clubId).filter(available);
  if (pool.length < daySize(c) && !c.parent) pool = fillPool(pool, squadOf(w, clubId), daySize(c));
  const k = fresh ? CONFIG.rotate.fresh : clubId === w.userClub ? 0 : CONFIG.rotate.rival;
  const gone = clubId === w.userClub ? null : new Set((w.pl?.gone || []).map(e => e.id)), t = tired(k); // a rival is keen to blood the junior you turned down
  const sheet = k ? pickFrom(pool, gone?.size ? p => t(p) + (gone.has(p.id) && p.age >= 18 ? 1.5 : 0) : t) : pickFrom(pool);
  w.clubs[clubId].sheet = sheet;
  return sheet;
}
// Replace only the players who can't play, and leave the rest of your side alone.
// Returns [{ i, out, in }]; with dry set, nothing changes and you get the plan.
export function patchSheet(w, clubId, dry = false) {
  const c = w.clubs[clubId], n = daySize(c), sh = (c.sheet || Array(19).fill(null)).slice(), swaps = [], value = tired(CONFIG.rotate.rival);
  const fine = id => { const p = w.players[id]; return p && p.contract.clubId === clubId && available(p); };
  const sq = squadOf(w, clubId).filter(available);
  for (let i = 0; i < 19; i++) {
    if (fine(sh[i])) continue;
    const used = new Set(sh.filter((id, j) => j !== i && (j < n || i >= n) && fine(id)));
    const free = sq.filter(p => !used.has(p.id)), seniors = free.filter(p => p.contract.grade !== 'junior');
    const best = (seniors.length ? seniors : free).map(p => [p, slotFit(p, i) - farOff(p, i) + value(p)]).sort((a, b) => b[1] - a[1])[0]?.[0];
    const j = best ? sh.indexOf(best.id) : -1, out = sh[i];
    if (j >= 0) sh[j] = null; // moved up from the reserves, which are filled last
    sh[i] = best?.id || null;
    if (best) swaps.push({ i, out: w.players[out] ? out : null, in: best.id });
  }
  if (!dry) c.sheet = sh;
  return swaps;
}
export function sheetIssues(w, clubId) {
  const sheet = w.clubs[clubId].sheet || [], n = daySize(w.clubs[clubId]);
  const out = [];
  sheet.forEach((id, i) => {
    const p = w.players[id];
    if (!p) { if (i < n) out.push(`No player named at ${i + 1}.`); return; }
    if (p.contract.clubId !== clubId) out.push(`${p.name} is no longer at the club.`);
    else if (p.injury) out.push(`${p.name} (${i + 1}) is injured.`);
    else if (p.susp) out.push(`${p.name} (${i + 1}) is suspended.`);
  });
  return out;
}
