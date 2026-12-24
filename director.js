// The director of football: runs contract talks for you, inside limits you set.
// No DOM here. State lives in w.pl.dg.con: { sign, push, keep, chase, go: {pid: season}, mine: {pid: season}, no: {pid: [season, kind]},
// ok: {pid: [season, wage]}, ask: [{ pid, wage, years, pitch, kind, own }], told: [pids], last }.
// Offers go through the same bid() and offer() you use, so the player, the agent and the cap treat both of you alike.
import { CONFIG } from './config.js?v=20261224185034';
import { rng } from './rng.js?v=20261224185034';
import { ensurePl, px } from './pers.js?v=20261224185034';
import { rating, squadOf, capInfo, capNext, asking, marketWage, money, offer, indexed, fkOfClub } from './club.js?v=20261224185034';
import { offContract, needs, lastRound, windowOpen, faAsk, signFree } from './market.js?v=20261224185034';
import * as DL from './deals.js?v=20261224185034';
import * as STAFF from './staff.js?v=20261224185034';

// Each setting: [value, button label, what it means]
export const SIGN = [['all', 'Every offer', 'You approve each offer before it goes out.'], ['big', 'Big deals', 'You approve deals worth 5% of the cap or more. The rest go ahead.'], ['none', 'Nothing', 'Every offer inside your limits goes ahead.']];
export const PUSH = [['low', 'Hold firm', 'Stops at the asking price.', 1], ['mid', 'Compete', 'Goes up to 10% over the asking price.', 1.1], ['high', 'Win it', 'Goes up to 25% over the asking price.', 1.25]];
export const KEEP = [[0, 'None', 'May use all of next season\'s cap room.'], [0.05, '5%', 'Leaves 5% of next season\'s cap for you.'], [0.1, '10%', 'Leaves 10% of next season\'s cap for you.']];
export const CHASE = [['', 'Named only', 'Goes after rival players only when you name one.'], ['short', 'My shortlist', 'Also goes after shortlisted players who are off contract and would make your best 24.'], ['fill', 'Weak spots', 'Also looks for players who would lift your weakest positions, and signs free agents when your list runs short.']];
const BIG = 0.05, NEW_A_WEEK = 3;
const dgOf = w => { const pl = ensurePl(w); return pl.dg || (pl.dg = { on: {}, log: [], new: 0 }); };
export function ensure(w) {
  const g = dgOf(w);
  return g.con || (g.con = { sign: 'big', push: 'mid', keep: 0, chase: 'fill', go: {}, mine: {}, no: {}, ok: {}, ask: [], told: [], last: '' });
}
export const who = w => STAFF.head(w, 'dof');
export const isOn = w => !!dgOf(w).on.con && !!who(w);
const keyOf = (w, free) => `${w.season}|${w.phase}|${w.mk.t}|${free ? 1 : 0}`;
// Switched on: work starts next week, so there is time to set the limits. After the season there is no next week, so it starts now.
export function switched(w) { const c = ensure(w); c.last = w.phase === 'post' || !w.mk ? '' : keyOf(w, false); }
export const waiting = w => isOn(w) && !!w.mk && w.phase !== 'post' && ensure(w).begun !== w.season;
export function setBrief(w, k, v) { const c = ensure(w); c[k] = k === 'keep' ? +v : v; if (w.phase === 'post') c.last = ''; if (k === 'sign') c.ask = c.ask.filter(a => a.kind === 'over'); }
export const bigWage = w => CONFIG.finance[fkOfClub(w.clubs[w.userClub])].cap * BIG;
const isOwn = (w, p) => p.contract.clubId === w.userClub;
const named = (w, p) => ensure(w).go[p.id] === w.season;
// Is the director running the talks with this player?
export function handles(w, p) {
  const c = ensure(w); if (!who(w) || c.mine[p.id] === w.season) return false;
  if (named(w, p)) return true;
  return isOn(w) && (isOwn(w, p) || (c.chase && (w.short || []).includes(p.id)) || (c.chase === 'fill' && hunt(w).includes(p.id)));
}
// Hand one player over, or take one back. Taking back leaves any offer on the table as yours.
export function give(w, p) { const c = ensure(w); c.go[p.id] = w.season; delete c.mine[p.id]; delete c.no[p.id]; c.now = p.id; }
export function take(w, p) { const c = ensure(w); c.mine[p.id] = w.season; delete c.go[p.id]; c.ask = c.ask.filter(a => a.pid !== p.id); }

const promised = (w, p) => (ensurePl(w).promises || []).some(x => x.pid === p.id && x.kind === 'resign');
const late = w => w.phase === 'finals' || w.phase === 'post' || (w.phase === 'season' && w.round >= lastRound() - 4);
// Best 24 or so, a little younger than today. The same rule rival clubs use, plus youngsters with room to grow.
const worthTo = p => rating(p) + (p.age <= 23 ? Math.max(0, (p.pa || 0) - rating(p)) * 0.35 : p.age >= 31 ? -(p.age - 30) * 0.35 : 0);
function ranks(w) {
  const L = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior' && p.contract.grade !== 'cup' && !(p.next && p.next.clubId !== w.userClub));
  return new Map(L.sort((a, b) => worthTo(b) - worthTo(a)).map((p, i) => [p.id, i]));
}
function wanted(w, p, R) {
  if (named(w, p) || promised(w, p)) return true;
  if (!isOwn(w, p)) return needs(w, w.userClub, p);
  const i = R.get(p.id) ?? 99;
  return (i < 24 && p.age <= 33) || (i < 14 && p.age <= 35) || (late(w) && i < 28 && p.age <= 33);
}
// ---------- looking for players ----------
// How a player reads to the director: a sharp one is close, a poor one can be a point out either way.
const eye = (w, p) => { const by = who(w); return worthTo(p) + rng(`${w.seed}|eye|${by?.id}|${p.id}`).normal(0, (20 - (by?.a || 10)) * 0.05); };
// What a new player at this position has to beat next season: the last of the ones you need there.
function bar(w, pos) {
  const L = squadOf(w, w.userClub).filter(p => p.pos[0] === pos && p.contract.grade !== 'junior' && p.contract.ends > w.season && !(p.next && p.next.clubId !== w.userClub));
  for (const p of Object.values(w.players)) if (p.next?.clubId === w.userClub && p.pos[0] === pos && !L.includes(p)) L.push(p);
  return L.map(worthTo).sort((a, b) => b - a)[NEED[pos] - 1] ?? 7;
}
const NEED = { FB: 1, WG: 2, CE: 2, FE: 1, HB: 1, HK: 1, PR: 3, SR: 2, LK: 1 }, HUNT = 4;
// Up to four rival players at a time who would improve the weakest positions. Picked once, then followed until they sign somewhere.
const hunt = w => ensure(w).hunt?.[0] === w.season ? ensure(w).hunt[1] : [];
function lookFor(w) {
  const c = ensure(w); if (c.chase !== 'fill' || !isOn(w)) { delete c.hunt; return; }
  const live = id => { const p = w.players[id]; return p && !isOwn(w, p) && !p.next && offContract(w, p) && c.no[id]?.[0] !== w.season; };
  const L = hunt(w).filter(live), nx = capNext(w, w.userClub), room = nx.room - c.keep * nx.cap; c.hunt = [w.season, L];
  if (L.length >= HUNT || nx.topMax - nx.topCount < 3) return;
  const bars = {}, taken = L.map(id => w.players[id].pos[0]);
  const all = Object.values(w.players).filter(p => !isOwn(w, p) && live(p.id) && DL.canRace(w, p) && p.age <= 31 && DL.askFor(w, p).wage < room * 0.5)
    .map(p => [p, eye(w, p) - (bars[p.pos[0]] ??= bar(w, p.pos[0]))]).filter(x => x[1] > 0.6).sort((a, b) => b[1] - a[1]);
  for (const [p] of all) { if (L.length >= HUNT) break; if (taken.includes(p.pos[0])) continue; L.push(p.id); taken.push(p.pos[0]); }
}
// Free agents: when the list is short, or one would start for you. Cheap, short deals, one a week.
function pickUp(w, free) {
  const c = ensure(w); if (c.chase !== 'fill' || !isOn(w) || w.phase === 'post' || !windowOpen(w)) return;
  const now = capInfo(w, w.userClub), n = now.topCount, short = n < now.topMax - 3; if (n >= now.topMax) return;
  const mine = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior' && p.contract.grade !== 'cup'), last = (pos, k) => mine.filter(p => p.pos[0] === pos).map(worthTo).sort((a, b) => b - a)[k - 1] ?? 6;
  const L = Object.values(w.players).filter(p => p.contract.clubId === 'FA' && p.gender === w.clubs[w.userClub].gender && p.age <= 33 && c.no[p.id]?.[0] !== w.season)
    .map(p => { const v = eye(w, p), k = NEED[p.pos[0]], start = v - last(p.pos[0], k), cover = v - last(p.pos[0], k + 1); return [p, start > 0.4 ? start + 3 : short ? cover : -9, faAsk(w, p)]; })
    .filter(([, v, a]) => v > 0.2 && a.wage <= now.room - c.keep * now.cap).sort((a, b) => b[1] - a[1]);
  const [p, , a] = L[0] || []; if (!p) return;
  if (!free && c.sign === 'all') { request(w, { pid: p.id, wage: a.wage, years: a.years, kind: 'free', own: false }); return; }
  takeOn(w, p, a);
}
function takeOn(w, p, a) { const r = signFree(w, p, a.wage, a.years); clear(w, p); if (r.ok) note(w, `Signed free agent ${p.name} until ${p.contract.ends} on ${money(p.contract.wage)} a season.`); return r; }

// Your players whose deals end this season and who have nothing signed.
const open = w => squadOf(w, w.userClub).filter(p => DL.canRace(w, p) && px(w, p).nore !== w.season);
const targets = w => Object.values(w.players).filter(p => !isOwn(w, p) && handles(w, p) && DL.canRace(w, p));
export function work(w) {
  return indexed(w, () => {
    const R = ranks(w), own = open(w).filter(p => handles(w, p)), T = targets(w), c = ensure(w), said = p => c.no[p.id]?.[0] === w.season && c.no[p.id][1] === 'open';
    const sort = L => L.sort((a, b) => (named(w, b) || promised(w, b)) - (named(w, a) || promised(w, a)) || worthTo(b) - worthTo(a));
    return { keep: sort(own.filter(p => !said(p) && wanted(w, p, R))), pass: sort(own.filter(p => said(p) || !wanted(w, p, R))), chase: sort(T.filter(p => !said(p) && wanted(w, p, R))) };
  });
}
export const limitOf = (w, p) => { const c = ensure(w), lim = Math.round(DL.askFor(w, p).wage * PUSH.find(x => x[0] === c.push)[3] / 5000) * 5000, ok = c.ok[p.id]; return ok?.[0] === w.season ? Math.max(lim, ok[1]) : lim; };

function note(w, t) { const g = dgOf(w), by = who(w); g.log.unshift({ t, by: by.name, role: STAFF.ROLES.dof[1] }); g.log.length = Math.min(g.log.length, 12); g.new = Math.min(12, (g.new || 0) + 1); }
const r5up = v => Math.ceil(v / 5000) * 5000;
const yrs = n => `${n} year${n === 1 ? '' : 's'}`;
const signOff = (w, p, wage) => { const c = ensure(w), ok = c.ok[p.id]; if (ok?.[0] === w.season && (c.sign !== 'all' || wage <= ok[1])) return false; return c.sign === 'all' || (c.sign === 'big' && wage >= bigWage(w)); };
function request(w, a) { const c = ensure(w), old = c.ask.find(x => x.pid === a.pid); if (old) Object.assign(old, a); else c.ask.push(a); }
const clear = (w, p) => { const c = ensure(w); c.ask = c.ask.filter(a => a.pid !== p.id); };

// One offer, as the director would pitch it. A sharper director opens nearer the price that works and sells the right thing.
function terms(w, p, x) {
  const by = who(w), a = by.a, ask = DL.askFor(w, p), r = rng(`${w.seed}|dof|${by.id}|${p.id}|${w.season}`), wk = rng(`${w.seed}|dofw|${by.id}|${p.id}|${w.mk.t}`);
  const best = Object.entries(DL.wants(w, p)).sort((m, n) => n[1] - m[1])[0][0];
  const pitch = r.chance(0.3 + a * 0.035) ? best : r.pick(Object.keys(DL.PITCH));
  const fat = 1 + (20 - a) * 0.004 * r.next(); // money left on the table
  if (!x?.me) return { wage: r5up(ask.wage * fat), years: ask.years, pitch };
  const L = DL.ranked(w, x), i = L.findIndex(y => y[0] === w.userClub);
  if (i <= 0) return null; // in front: say nothing
  const guess = 1 + (20 - a) * 0.02 * (wk.next() - 0.5); // how well they read the gap
  return { wage: r5up(x.me.wage * (1 + ((L[0][2] - L[i][2]) / 100 + 0.02) * guess)), years: ask.years, pitch: x.me.pitch || pitch };
}
function send(w, p, t) {
  const first = !DL.warOf(w, p.id)?.me, r = DL.bid(w, p, t.wage, t.years, t.pitch);
  if (r.done) { clear(w, p); note(w, `${isOwn(w, p) ? 'Re-signed' : 'Signed'} ${p.name} for ${yrs(t.years)} on ${money(t.wage)} a season.`); }
  else if (r.ok && first) note(w, `Opened talks with ${p.name} at ${money(t.wage)} a season for ${yrs(t.years)}.`);
  return r;
}
// Room the director may still use, after what is on the table and what you want left alone.
const spare = (w, p) => { const b = DL.bidRoom(w, p.id); return { room: b.room - ensure(w).keep * capNext(w, w.userClub).cap, list: b.list }; };

function talk(w, p, held, free) {
  const c = ensure(w), x = DL.warOf(w, p.id), t = terms(w, p, x), own = isOwn(w, p);
  if (!t) { clear(w, p); return 0; }
  const cap = limitOf(w, p), s = spare(w, p), can = Math.floor((s.room - held) / 5000) * 5000, ask = DL.askFor(w, p).wage;
  if (s.list < 1) return 0;
  const said = c.no[p.id]?.[0] === w.season;
  if (t.wage > cap) {
    // past the limit: your call. Until you answer, their own best offer stands.
    if (!said && !free && t.wage <= can && t.wage <= ask * 1.6) request(w, { ...t, pid: p.id, kind: 'over', own, lim: cap }); else clear(w, p);
    if (!x?.me || x.me.wage >= cap) return 0;
    t.wage = cap;
  } else if (c.ask.find(a => a.pid === p.id)?.kind === 'over') clear(w, p);
  if (t.wage > can) { if (can < (x?.me ? x.me.wage + 5000 : ask * 0.96)) return 0; t.wage = can; }
  if (x?.me && t.wage <= x.me.wage) return 0;
  if (!free && signOff(w, p, t.wage)) {
    const queue = c.ask.filter(a => a.kind === 'open' && a.pid !== p.id).length; // a few at a time, so your inbox does not fill up
    if (!said && (x || named(w, p) || queue < NEW_A_WEEK)) request(w, { ...t, pid: p.id, kind: x?.me ? 'raise' : 'open', own });
    return 0;
  }
  if (c.ask.find(a => a.pid === p.id)?.kind !== 'over') clear(w, p);
  return send(w, p, t).ok ? 1 : 0;
}
// Good players with a year still to run can be tied down before rivals may call. This changes their wage straight away.
function extend(w, free, held) {
  const c = ensure(w); if (!isOn(w) || !(w.phase === 'post' || w.phase === 'finals' || (w.phase === 'season' && w.round >= 18))) return;
  const R = ranks(w);
  for (const p of DL.lastChance(w).filter(p => handles(w, p) && p.age <= 31 && (R.get(p.id) ?? 99) < 12 && c.no[p.id]?.[0] !== w.season).slice(0, 3)) {
    const a = asking(p), now = capInfo(w, w.userClub).room, nx = DL.bidRoom(w, p.id).room - held - c.keep * capNext(w, w.userClub).cap, extra = a.wage - p.contract.wage;
    if (extra > now || extra > nx || a.wage > marketWage(p) * PUSH.find(x => x[0] === c.push)[3]) continue;
    if (!free && signOff(w, p, a.wage)) { request(w, { pid: p.id, wage: a.wage, years: a.years, kind: 'extend', own: true }); continue; }
    doExtend(w, p, a);
  }
}
function doExtend(w, p, a) { const r = offer(w, p, a.wage, a.years); if (r.ok) { clear(w, p); note(w, `Extended ${p.name} to ${p.contract.ends} on ${money(a.wage)} a season.`); } return r; }

const stale = (w, a) => { const p = w.players[a.pid]; if (a.kind === 'free') return !p || p.contract.clubId !== 'FA' || !windowOpen(w) || w.phase === 'post'; return !p || p.next || !handles(w, p) || (a.kind === 'extend' ? !isOwn(w, p) || p.contract.ends !== w.season + 1 : !DL.canRace(w, p)); };
const active = w => isOn(w) || Object.values(ensure(w).go).includes(w.season);
// Once a week. free: nobody is there to sign off (a whole season simmed in one go), so the director decides alone.
export function run(w, free = false) {
  const c = ensure(w); if (!who(w) || !w.mk || !active(w)) { c.ask = []; return; }
  const key = keyOf(w, free), named1 = c.now && w.players[c.now]; delete c.now;
  if (named1 && handles(w, named1) && DL.canRace(w, named1) && !DL.blackout(w, named1)) indexed(w, () => talk(w, named1, 0, free)); // handed over just now: start today
  if (c.last === key) { if (c.ask.length) c.ask = c.ask.filter(a => !stale(w, a)); return; }
  c.last = key; if (isOn(w)) c.begun = w.season;
  indexed(w, () => {
    for (const k of ['go', 'mine', 'no', 'ok']) for (const id of Object.keys(c[k])) if ((Array.isArray(c[k][id]) ? c[k][id][0] : c[k][id]) < w.season) delete c[k][id];
    c.ask = c.ask.filter(a => !stale(w, a));
    lookFor(w); pickUp(w, free);
    const { keep, pass, chase } = work(w), wait = w.phase === 'pre' || w.phase === 'season';
    let fresh = 0, held = 0;
    // Anyone you named comes first, then your own best players. Money the next ones will need is held back from the rest.
    const all = [...keep, ...chase];
    for (const p of [...all.filter(p => named(w, p)), ...all.filter(p => !named(w, p))]) {
      if (DL.blackout(w, p)) continue;
      const x = DL.warOf(w, p.id);
      if (!x?.me && !x && fresh >= NEW_A_WEEK && wait && !named(w, p)) { held += DL.askFor(w, p).wage; continue; }
      const did = talk(w, p, held, free);
      if (did && !x?.me) fresh++; else if (!did && !p.next && !x?.me) held += DL.askFor(w, p).wage;
    }
    extend(w, free, held);
    // say once who is not in the plans, while you can still disagree
    if (isOn(w) && late(w) && w.phase !== 'post') {
      const L = pass.filter(p => c.no[p.id]?.[0] !== w.season && !c.told.includes(`${p.id}|${w.season}`));
      if (L.length) { c.told = L.map(p => `${p.id}|${w.season}`).concat(c.told).slice(0, 40); note(w, `Not planning new deals for ${L.slice(0, 4).map(p => p.name).join(', ')}${L.length > 4 ? ` and ${L.length - 4} more` : ''}. Name anyone you want kept.`); }
    }
  });
}
// Your answer to a request. Yes sends the offer on the spot.
export function answer(w, pid, yes) {
  const c = ensure(w), a = c.ask.find(x => x.pid === pid), p = w.players[pid]; if (!a || stale(w, a)) { c.ask = c.ask.filter(x => x !== a); return { ok: false, msg: 'That one has already been settled.' }; }
  c.ask = c.ask.filter(x => x !== a);
  if (!yes) { c.no[pid] = [w.season, a.kind === 'open' ? 'open' : a.kind]; return { ok: true, msg: a.kind === 'open' ? `No offer goes to ${p.name}.` : a.kind === 'extend' ? `${p.name} stays on the current deal.` : `The offer to ${p.name} stays where it is.` }; }
  if (a.kind === 'free') return takeOn(w, p, faAsk(w, p));
  c.ok[pid] = [w.season, a.wage];
  return indexed(w, () => {
    const x = DL.warOf(w, pid);
    if (a.kind !== 'extend' && x?.me?.t === w.mk.t) return { ok: true, msg: `Approved up to ${money(a.wage)}. The new offer goes in next week.` };
    return a.kind === 'extend' ? doExtend(w, p, a) : send(w, p, a);
  });
}
// Where one player stands, in a few words.
export function status(w, p, group) {
  const c = ensure(w), x = DL.warOf(w, p.id);
  if (c.ask.some(a => a.pid === p.id)) return ['warn', 'Waiting for your sign-off'];
  if (x?.me) { const s = DL.whereYouStand(w, x); return [s[0] === 'lead' ? 'good' : 'warn', `Offered ${money(x.me.wage)}. ${s[1]}`]; }
  if (group === 'pass') return ['', c.no[p.id]?.[0] === w.season ? 'You said no to a deal' : 'Not in the plans'];
  if (DL.bidRoom(w, p.id).room - c.keep * capNext(w, w.userClub).cap < DL.askFor(w, p).wage * 0.96) return ['bad', 'No cap room for this one yet'];
  return ['', `Next in line. Wants about ${money(DL.askFor(w, p).wage)}`];
}
