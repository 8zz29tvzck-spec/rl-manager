// Ways out of salary cap trouble, worked out from the squad and applied in one go.
// Every plan is built from moves the coach could make by hand: a sale to a rival (deals.js), a longer deal on less money,
// or an early release. A plan only counts if it clears this season's cap and next season's.
import { CONFIG } from './config.js?v=20261223235323';
import * as DL from './deals.js?v=20261223235323';
import * as LE from './leaders.js?v=20261223235323';
import * as CR from './career.js?v=20261223235323';
import { rating, squadOf, capInfo, capNext, capNextAll, asking, offer, release, counts, indexed, reindex } from './club.js?v=20261223235323';

const C = CONFIG.capfix;
const r5 = v => Math.round(v / 5000) * 5000;
const sum = (L, f) => L.reduce((s, x) => s + f(x), 0);
export const releaseCost = (w, p) => Math.round(p.contract.wage * Math.max(1, p.contract.ends - w.season + 1) * 0.5);

// How far over, this season and next. Once the season is done only the next one matters.
export function short(w) {
  const now = w.phase === 'post' ? 0 : Math.max(0, -capInfo(w, w.userClub).room), next = Math.max(0, -capNext(w, w.userClub).room);
  return { now, next, any: now > 0 || next > 0 };
}

// ---------- single moves ----------
// What losing a player costs you, in A$ of worth. Leaders and thin positions hurt more.
function pain(w, p, now) {
  const cover = squadOf(w, w.userClub).filter(q => q !== p && counts(q) && q.pos.includes(p.pos[0]) && rating(q) >= rating(p) - 3).length;
  return Math.max(10000, DL.worth(w, p, w.userClub, now)) * (cover < DL.spots(p) ? C.thin : 1) * (LE.ids(w).includes(p.id) ? C.leader : 1);
}
function sales(w, p, now, need, clubs) {
  if (!DL.tradeable(w, p) || p.next?.clubId === w.userClub || (!now && p.contract.ends <= w.season)) return [];
  const out = [], runsOn = p.contract.ends > w.season && !p.next;
  for (const c of clubs) for (const eat of C.eat) {
    const wage = p.contract.wage * (1 - eat); if (c.room < wage || c.full) continue;
    const d = { ...DL.blankDeal(c.id, [], [p.id]), eat, when: now ? 'now' : 'end' };
    if (!eat) d.cash = -Math.max(0, Math.floor(DL.worth(w, p, c.id, now) * C.fee / 10000) * 10000);
    if (DL.assess(w, d).gap > 0) { d.cash = 0; if (DL.assess(w, d).gap > 0) continue; }
    if (DL.problems(w, d).out.length) continue;
    const saved = p.contract.wage - r5(p.contract.wage * eat);
    out.push({ k: 'sell', pid: p.id, club: c.id, d, cash: -d.cash, now: now ? saved : 0, next: runsOn ? saved : 0, pain: pain(w, p, now) * (now ? 1 : 0.8) });
    break; // paying more of the wage to the same club never helps
  }
  return out.sort((a, b) => b.next + b.now + b.cash * 0.5 - (a.next + a.now + a.cash * 0.5)).slice(0, 3);
}
function moves(w, need, keep) {
  const me = w.userClub, now = need.now > 0 && DL.canNow(w), caps = capNextAll(w), comp = w.comps.find(c => c.id === w.clubs[me].comp), out = [];
  const clubs = comp.clubs.filter(id => id !== me).map(id => { const c = now ? capInfo(w, id) : caps[id]; return { id, room: c.room, full: c.topCount >= c.topMax }; });
  for (const p of squadOf(w, me)) {
    if (!counts(p) || keep.has(p.id)) continue;
    out.push(...sales(w, p, now, need, clubs));
    const runsOn = p.contract.ends > w.season && !p.next, ovs = (p.tags || []).includes('OVS');
    if (runsOn && !ovs) {
      const a = asking(p), cut = p.contract.wage - a.wage;
      if (cut >= C.minCut) out.push({ k: 'recut', pid: p.id, wage: a.wage, years: Math.max(1, a.years - 1), cash: 0, now: cut, next: cut, pain: cut * 0.15 });
    }
    if (p.next?.clubId !== me) out.push({ k: 'release', pid: p.id, cash: -releaseCost(w, p), now: p.contract.wage, next: runsOn ? p.contract.wage : 0, pain: pain(w, p, true) });
  }
  return out.filter(m => (need.now && m.now) || (need.next && m.next));
}

// ---------- plans ----------
const fits = (L, m) => L.every(x => x.pid !== m.pid && (x.k !== 'sell' || m.k !== 'sell' || x.club !== m.club));
const clears = (L, need) => sum(L, m => m.now) >= need.now && sum(L, m => m.next) >= need.next;
const useful = (m, need) => Math.min(m.now, need.now) + Math.min(m.next, need.next);
// The best set of up to three moves by score, or a longer list built one at a time when three will not do it.
function best(all, need, score, max, ok) {
  const L = all.filter(m => ok([m])).sort((a, b) => score([a]) / useful(a, need) - score([b]) / useful(b, need)).slice(0, C.pool);
  let top = null, val = Infinity;
  const go = (set, from) => {
    if (set.length && clears(set, need)) { const s = score(set) + set.length * C.fuss; if (s < val) { val = s; top = set; } return; }
    if (set.length >= Math.min(max, 3)) return;
    for (let i = from; i < L.length; i++) if (fits(set, L[i])) { const n = [...set, L[i]]; if (ok(n)) go(n, i + 1); }
  };
  go([], 0);
  if (top || max <= 3) return top;
  const set = [];
  for (const m of L) { if (clears(set, need) || set.length >= max) break; if (fits(set, m) && ok([...set, m])) set.push(m); }
  return set.length ? set : null;
}
const outs = L => L.filter(m => m.k !== 'recut');
const top17 = (w, gone) => { const L = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior' && !gone.has(p.id)).map(rating).sort((a, b) => b - a).slice(0, 17); return sum(L, x => x) / (L.length || 1); };

// Up to three different ways out, best first. keep: ids of players who must stay.
export function plans(w, keep = []) {
  return indexed(w, () => {
    const need = short(w); if (!need.any) return { need, list: [] };
    const all = moves(w, need, new Set(keep)), bank = w.fin?.bal || 0, seniors = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior').length;
    const ok = L => seniors - outs(L).length >= 19 && (sum(L, m => m.cash) >= 0 || bank + sum(L, m => m.cash) >= 0);
    const pain = L => sum(L, m => m.pain), cash = L => sum(L, m => m.cash);
    const tries = [
      ['stay', 'Keep everyone', all.filter(m => m.k === 'recut'), pain, C.max],
      ['squad', 'Protect the squad', all, L => pain(L) - cash(L) * 0.25, C.max],
      ['one', 'One move', all.filter(m => m.k !== 'recut'), L => pain(L) - cash(L) * 0.25, 1],
      ['bank', 'Look after the bank', all.filter(m => m.k !== 'release'), L => pain(L) * 0.4 - cash(L), C.max],
    ];
    const seen = new Set(), list = []; let part = null;
    for (const [k, name, pool, score, max] of tries) {
      const L = best(pool, need, score, max, ok); if (!L) continue;
      const done = clears(L, need), key = L.map(m => m.k + m.pid + (m.club || '')).sort().join(); if (seen.has(key)) continue; seen.add(key);
      const gone = new Set(outs(L).map(m => m.pid));
      const plan = { k, name, moves: L, done, cash: cash(L), was: top17(w, new Set()), is: top17(w, gone), now: capInfo(w, w.userClub).room + sum(L, m => m.now), next: capNext(w, w.userClub).room + sum(L, m => m.next) };
      if (done) list.push(plan); else if (!part || useful({ now: sum(L, m => m.now), next: sum(L, m => m.next) }, need) > part.u) part = { ...plan, name: 'A start', u: useful({ now: sum(L, m => m.now), next: sum(L, m => m.next) }, need) };
    }
    return { need, list: list.length ? list.slice(0, 3) : part ? [part] : [] };
  });
}

// Carries a plan out. Each move is checked again first, so nothing happens that the rules would refuse.
export function apply(w, plan) {
  const said = [], failed = [];
  for (const m of plan.moves) {
    const p = w.players[m.pid];
    if (m.k === 'sell') {
      const pr = DL.problems(w, m.d); if (pr.out.length || DL.assess(w, m.d).gap > 0) { failed.push(pr.out[0] || `The deal for ${p.name} fell through.`); continue; }
      DL.execute(w, m.d, pr.cons); said.push(`${p.name} ${m.d.when === 'now' ? 'has joined' : `will join`} ${w.clubs[m.club].name}${m.d.when === 'now' ? '' : ` in ${w.season + 1}`}.`);
    } else if (m.k === 'recut') {
      const r = offer(w, p, m.wage, m.years); (r.ok ? said : failed).push(r.msg);
    } else { letGo(w, p); said.push(`${p.name} has been released.`); }
    reindex(w);
  }
  return { said, failed };
}
// Early release: the payout leaves the bank and the wage leaves the cap.
export function letGo(w, p) {
  const sheet = w.clubs[w.userClub].sheet, i = sheet ? sheet.indexOf(p.id) : -1, pay = release(w, p);
  if (i >= 0) sheet[i] = null;
  p.next = null; p.offer = null; CR.payout(w, pay);
  return pay;
}
