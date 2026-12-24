// The transfer market with people in it: agents, bidding races, the opening day when rivals may talk to
// off-contract players (1 November in Australia, 1 December in the UK), early releases, swaps and deadline day.
// No DOM here. State lives in w.mk. Everything is seeded, so the same choices give the same market.
import { line as word, MOVE } from './data/voices.js?v=20261224235522';
import * as CH from './challenge.js?v=20261224235522';
import { allBack } from './loans.js?v=20261224235522';
import { CONFIG } from './config.js?v=20261224235522';
import { rng } from './rng.js?v=20261224235522';
import { rating, squadOf, capInfo, capNext, capNextAll, asking, money, marketWage, fkOfClub, reindex, memo } from './club.js?v=20261224235522';
import { signers, fitsMove, needs, offContract, windowOpen, deadline, lastRound, canApproach } from './market.js?v=20261224235522';
import { pers, px, mood } from './pers.js?v=20261224235522';
import { nameFor } from './gen.js?v=20261224235522';
import { coming, signedFor } from './expansion.js?v=20261224235522';
import * as CR from './career.js?v=20261224235522';
import * as UNI from './universe.js?v=20261224235522';
import * as LE from './leaders.js?v=20261224235522';

const MK = CONFIG.market, F = CONFIG.finance;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r5 = v => Math.round(v / 5000) * 5000;
const he = p => (p.gender === 'F' ? 'she' : 'he'), him = p => (p.gender === 'F' ? 'her' : 'him'), his = p => (p.gender === 'F' ? 'her' : 'his');
const cap1 = s => s[0].toUpperCase() + s.slice(1);
const minWage = c => F[fkOfClub(c)].minWage;
const isUK = c => c.comp === 'SL' || c.comp === 'CH';
const real = p => !(p.tags || []).includes('OVS');

// ---------- dates ----------
// Contract years turn over on 1 November in the NRL and NRLW. In the UK, final-year players can talk from 1 December.
export const openDay = w => (isUK(w.clubs[w.userClub]) ? '1 December' : '1 November');
export const deadlineDay = w => ({ NRL: '30 June', SL: 'the end of August', CH: 'late August' })[w.clubs[w.userClub].comp] || 'the signing deadline';
export const weeksToDeadline = w => (w.phase === 'season' ? deadline(w) - w.round : null);

// ---------- agents ----------
// ask: how hard they push the price. leak: how often they talk. open: how often they insist on hearing other clubs.
export const AGENTS = {
  shark: ['The shark', 'Every deal is an auction. Money first, second and third.', { ask: 1.07, leak: 0.5, open: 0.6, money: 0.6 }],
  family: ['Family friend', 'Has known most of the clients since under 12s. Likes stability.', { ask: 0.98, leak: 0.1, open: 0.15, home: 0.5 }],
  builder: ['Career builder', 'Asks about the role before the wage.', { ask: 1, leak: 0.2, open: 0.3, role: 0.6 }],
  winner: ['Ring chaser', 'Only wants clients in clubs that can win something.', { ask: 1.02, leak: 0.25, open: 0.35, win: 0.6 }],
  showman: ['Showman', 'Half the business is done through the back page.', { ask: 1.05, leak: 0.8, open: 0.55, money: 0.3 }],
  quiet: ['Straight shooter', 'Says a number, means it, shakes on it.', { ask: 1, leak: 0.05, open: 0.08 }],
};
export const PITCH = {
  money: ['The money', 'Lead with the number.'], win: ['Winning', 'Sell what this club can win.'],
  role: ['The role', 'Sell the jersey and the minutes.'], home: ['Security', 'Sell a settled life and a club that looks after people.'],
};
export function ensure(w) {
  if (w.mk) return w.mk;
  const r = rng(`${w.seed}|agents`), used = new Set();
  const mk = nat => { const g = r.chance(0.25) ? 'F' : 'M'; let n; do n = nameFor(r, nat, g); while (used.has(n)); used.add(n); return { n, g, rel: 0 }; };
  const kinds = Object.keys(AGENTS), list = [];
  for (const nat of ['AUS', 'AUS', 'ENG']) for (const k of kinds.slice().sort(() => r.next() - 0.5)) list.push({ ...mk(nat === 'AUS' && r.chance(0.25) ? 'NZL' : nat), k, uk: nat === 'ENG' ? 1 : 0 });
  w.mk = { ag: list, wars: [], tr: [], dead: [], block: [], log: [], t: 0, id: 0, seen: [] };
  // offers already on the table when this arrived carry on as races
  for (const p of Object.values(w.players)) if (p.offer && !real(p)) p.offer = null; // already going overseas
    else if (p.offer && p.contract.clubId === w.userClub) startWar(w, p, { first: [p.offer.clubId, p.offer.wage, p.offer.years], n: Math.max(1, p.offer.until - w.round) });
  return w.mk;
}
// A player keeps the same agent all career, whichever club they join.
export function agentOf(w, p) {
  const list = ensure(w).ag, r = rng(`${w.seed}|agent|${p.id}`), uk = ['ENG', 'WAL', 'SCO', 'IRE', 'FRA'].includes(p.nat) ? 1 : 0;
  const pool = list.map((a, i) => i).filter(i => !!list[i].uk === !!uk);
  return list[r.pick(pool)];
}
export const kindOf = a => AGENTS[a.k];
const rel = (a, d) => { a.rel = clamp(Math.round((a.rel + d) * 10) / 10, -5, 5); };
export const relWord = a => (a.rel >= 3 ? 'Picks up on the first ring' : a.rel >= 1 ? 'Warm' : a.rel > -1 ? 'Neutral' : a.rel > -3 ? 'Cool' : 'Will not return your calls');
export const clients = (w, a, clubId = w.userClub) => squadOf(w, clubId).filter(p => p.contract.grade !== 'junior' && agentOf(w, p) === a);

// ---------- what a player wants ----------
// Four pulls that add up to 1: money, winning, role and home.
export function wants(w, p) {
  const P = pers(p), k = kindOf(agentOf(w, p))[2];
  const v = { money: 1 + (12 - P.loy) * 0.05 + (k.money || 0), win: 0.45 + (P.amb - 10) * 0.07 + (k.win || 0), role: 0.4 + (p.age <= 24 ? 0.35 : 0) + (rating(p) < 13 ? 0.2 : 0) + (k.role || 0), home: 0.3 + (P.loy - 10) * 0.06 + (p.age >= 30 ? 0.4 : 0) + (k.home || 0) };
  let s = 0; for (const x in v) { v[x] = Math.max(0.05, v[x]); s += v[x]; }
  for (const x in v) v[x] /= s;
  return v;
}
export const topWants = (w, p) => Object.entries(wants(w, p)).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
const standing = (w, id) => memo(w, `st${id}`, () => { if (w.clubs[id].joins) return MK.newClub.stand; const comp = w.comps.find(c => c.id === w.clubs[id].comp); const all = comp.clubs.map(x => CR.strength(w, x)).sort((a, b) => b - a), me = CR.strength(w, id); return 1 - all.findIndex(x => x <= me) / Math.max(1, all.length - 1); }); // 1 = strongest squad in the league
const depthAt = (w, id, p) => squadOf(w, id).filter(q => q.id !== p.id && q.contract.grade === 'top30' && q.pos.some(x => p.pos.includes(x)) && rating(q) > rating(p)).length;
export const spots = p => (['WG', 'CE', 'SR'].includes(p.pos[0]) ? 2 : p.pos[0] === 'PR' ? 4 : 1);
// Would they start there? 1 = walks in, 0 = stuck behind others.
const roleAt = (w, id, p) => clamp(1 - depthAt(w, id, p) / (spots(p) + 1), 0, 1);
// How good an offer looks to the player, in per cent of market wage.
export function appeal(w, p, id, b) {
  const W = wants(w, p), mw = marketWage(p, fkOfClub(w.clubs[id])), cur = w.clubs[p.contract.clubId], c = w.clubs[id];
  let v = 100 * (0.55 + W.money) * b.wage / mw / (MK.taxFree[id] || 1);
  v += W.win * 34 * (standing(w, id) - 0.5) + (c.rep - (cur?.rep ?? 12)) * 0.6 + ((c.level || 0) - (cur?.level || 0)) * 4;
  v += W.role * 30 * (roleAt(w, id, p) - 0.5);
  if (id === p.contract.clubId) v += 4 + W.home * 30 + (p.morale - 12) * 0.9;
  if (p.age >= 29) v += (b.years - 1) * 2.5 * (0.6 + W.home); else if (p.age <= 23) v -= Math.max(0, b.years - 3) * 1.5;
  if (id === w.userClub) {
    const a = agentOf(w, p);
    v += a.rel * 1.2 + Math.min(3, clients(w, a).length) * 0.7;
    if (b.pitch) v += (W[b.pitch] - 0.25) * 26; // the right pitch is worth a few per cent, the wrong one costs
    if (px(w, p).nore === w.season) v -= 25;
    v += LE.pull(w, p);
  }
  return v;
}

// ---------- races ----------
// { id, pid, club, t, n: weeks left, b: { clubId: { wage, years } }, out: [], me: { wage, years, pitch, t }, h: [lines] }
export const warOf = (w, pid) => ensure(w).wars.find(x => x.pid === pid) || null;
const line = (x, t) => { x.h.unshift(t); if (x.h.length > 6) x.h.length = 6; };
// The most a club would pay, fixed for the length of the race.
const ceiling = (w, x, p, id) => { const r = rng(`${w.seed}|race|${x.id}|${id}`), c = w.clubs[id], s = w.uni?.sits?.[id]; return r5(marketWage(p, fkOfClub(c)) * (0.98 + r.next() * 0.3 + (s === 'money' ? 0.12 : s === 'crisis' ? -0.1 : 0) + (id === p.contract.clubId ? 0.05 : 0) + (rating(p) >= 16 ? 0.06 : 0))); };
function startWar(w, p, { first = null, me = null, n = 0, caps = null, r = rng(`${w.seed}|open|${p.id}|${w.season}|${w.mk.t}`) } = {}) {
  const M = w.mk, x = { id: ++M.id, pid: p.id, club: p.contract.clubId, t: M.t, n: n || r.int(2, 4), b: {}, out: [], h: [] };
  caps = caps || capNextAll(w);
  const from = w.clubs[x.club], ok = c => c.id !== w.userClub && c.id !== x.club && caps[c.id].room > marketWage(p, fkOfClub(c)) * 0.95 && caps[c.id].topCount < caps[c.id].topMax;
  const near = signers(w, p.gender).filter(c => ok(c) && (c.comp === from.comp || (r.chance(0.12) && fitsMove(w, p, c))) && needs(w, c.id, p));
  const want = rating(p) >= 15 ? 4 : rating(p) >= 13 ? 3 : 2;
  const pull = near.map(c => [c.id, appeal(w, p, c.id, { wage: marketWage(p, fkOfClub(c)), years: 3 }) + r.next() * 25]).sort((a, b) => b[1] - a[1]).slice(0, r.int(1, want));
  const yrs = asking(p).years;
  if (first) x.b[first[0]] = { wage: first[1], years: first[2] };
  for (const [id] of pull) if (!x.b[id]) x.b[id] = { wage: Math.min(ceiling(w, x, p, id), r5(marketWage(p, fkOfClub(w.clubs[id])) * (0.9 + r.next() * 0.14))), years: yrs };
  if (x.club !== w.userClub && r.chance(0.8) && caps[x.club].room > marketWage(p) * 0.9) x.b[x.club] = { wage: r5(marketWage(p) * (0.9 + r.next() * 0.1)), years: yrs };
  if (me) x.me = me;
  if (!Object.keys(x.b).length && !me) return null;
  M.wars.push(x); mirror(w, x);
  return x;
}
// Your own players show the best rival number as p.offer, which the rest of the game already understands.
function mirror(w, x) {
  const p = w.players[x.pid]; if (x.club !== w.userClub) return;
  const top = Object.entries(x.b).sort((a, b) => b[1].wage - a[1].wage)[0];
  p.offer = top ? { clubId: top[0], wage: top[1].wage, years: top[1].years, until: w.round + x.n } : null;
}
export const ranked = (w, x) => { const p = w.players[x.pid]; const all = Object.entries(x.b).map(([id, b]) => [id, b, appeal(w, p, id, b)]); if (x.me) all.push([w.userClub, x.me, appeal(w, p, w.userClub, x.me)]); return all.sort((a, b) => b[2] - a[2]); };
// How the agent describes your position. A cool agent keeps it vague.
export function whereYouStand(w, x) {
  const a = agentOf(w, w.players[x.pid]), L = ranked(w, x), i = L.findIndex(y => y[0] === w.userClub);
  if (i < 0) return ['none', 'You have not made an offer.'];
  if (a.rel <= -3) return ['?', `${UNI.surname(a.n)} will only say that you are "in the conversation".`];
  if (L.length === 1) return ['lead', 'You are the only club at the table.'];
  const gap = i ? L[0][2] - L[i][2] : L[0][2] - L[1][2];
  if (!i) return ['lead', gap > 8 ? 'You are well in front.' : 'You are in front, but it is close.'];
  return ['behind', gap > 15 ? 'You are a long way back.' : gap > 6 ? 'You are behind, but not out of it.' : 'There is almost nothing in it. A small lift could do it.'];
}
export const shownWage = (w, x, b) => { const a = agentOf(w, w.players[x.pid]); return a.rel >= 2 || kindOf(a)[2].leak >= 0.8 || x.club === w.userClub ? money(b.wage) : a.rel > -2 ? `about ${money(Math.round(b.wage / 50000) * 50000 || 50000)}` : 'undisclosed'; };
export const canRace = (w, p) => (p.contract.clubId === w.userClub ? offContract(w, p) && !p.next && p.contract.grade !== 'cup' : canApproach(w, p)) && real(p);
// Women's players cannot negotiate with other clubs during the finals without their club's say-so.
export const blackout = (w, p) => p.gender === 'F' && w.phase === 'finals' && p.contract.clubId !== w.userClub;
const committed = (w, not) => w.mk.wars.reduce((s, x) => s + (x.me && x.pid !== not ? x.me.wage : 0), 0);
export function bidRoom(w, pid) { const c = capNext(w, w.userClub); return { room: c.room - committed(w, pid), list: c.topMax - c.topCount - w.mk.wars.filter(x => x.me && x.pid !== pid).length }; }

// Your offer, for a rival's player or one of your own whose deal is ending. Returns { ok, done, msg }.
export function bid(w, p, wage, years, pitch) {
  const M = ensure(w), a = agentOf(w, p), k = kindOf(a)[2], mine = p.contract.clubId === w.userClub, c = w.clubs[w.userClub];
  let x = warOf(w, p.id);
  const bar = CH.barred(w, p); if (bar) return { ok: false, msg: bar };
  if (!canRace(w, p)) return { ok: false, msg: 'They cannot talk to you right now.' };
  if (blackout(w, p)) return { ok: false, msg: 'NRLW players cannot talk to other clubs during the finals. Try again after the grand final.' };
  if (x?.me?.t === M.t) return { ok: false, msg: `Your offer is in. ${UNI.surname(a.n)} will come back to you next week.` };
  if (wage < minWage(c)) return { ok: false, msg: `The minimum wage is ${money(minWage(c))}.` };
  const br = bidRoom(w, p.id);
  if (br.room < wage) return { ok: false, msg: `With your other offers counted, that puts you ${money(wage - br.room)} over next season's cap.` };
  if (br.list < 1) return { ok: false, msg: 'Your top squad list for next season is full once your other offers are counted.' };
  const ask = askFor(w, p), first = p.name.split(' ')[0];
  if (wage < ask.wage * 0.82) { rel(a, -0.7); return { ok: false, msg: `${a.n} laughs and hangs up. "Ring me when you are serious." ${first} is worth more like ${money(ask.wage)}.` }; }
  const me = { wage, years, pitch, t: M.t }, r = rng(`${w.seed}|bid|${p.id}|${M.t}`);
  if (!x) {
    // no race yet: a strong first offer can end it on the spot
    const v = appeal(w, p, w.userClub, me), par = appeal(w, p, p.contract.clubId, { wage: marketWage(p), years: ask.years }) - (mine ? 14 : 0);
    const over = wage >= ask.wage * 1.08, shop = !over && rating(p) >= 12.5 && r.chance(clamp(k.open - a.rel * 0.08, 0.02, 0.8));
    if (v >= par && wage >= ask.wage * (1 - F.acceptSlack) && Math.abs(years - ask.years) <= 1 && !shop) return agree(w, p, me, mine ? null : 'first');
    x = startWar(w, p, { me, r });
    line(x, `You offer ${money(wage)} for ${years} year${years > 1 ? 's' : ''}.`);
    const n = Object.keys(x.b).length;
    return { ok: true, msg: `${a.n}: ${shop ? `"We like it. But ${he(p)} owes it to ${him(p)}self to hear from others first."` : `"It is on the table. ${cap1(he(p))} wants to think it over."`}${n ? ` ${n} other club${n > 1 ? 's are' : ' is'} interested.` : ''} Expect an answer in ${x.n} week${x.n > 1 ? 's' : ''}.` };
  }
  const old = x.me; x.me = me; line(x, `You ${old ? 'change your offer to' : 'join in at'} ${money(wage)} for ${years} year${years > 1 ? 's' : ''}.`);
  return { ok: true, msg: `Offer lodged. ${whereYouStand(w, x)[1]}` };
}
export function askFor(w, p) {
  const k = kindOf(agentOf(w, p))[2], c = w.clubs[w.userClub], a = p.contract.clubId === w.userClub ? asking({ ...p, offer: null }) : asking(p, { w, c });
  return { wage: r5(Math.max(minWage(c), a.wage * k.ask * (1 - agentOf(w, p).rel * 0.008))), years: a.years };
}
function agree(w, p, b, how) {
  const mine = p.contract.clubId === w.userClub, a = agentOf(w, p), c = w.clubs[w.userClub];
  p.next = { clubId: c.id, wage: b.wage, years: b.years, grade: 'top30' }; p.offer = null;
  w.mk.wars = w.mk.wars.filter(x => x.pid !== p.id); rel(a, 0.8);
  if (mine) { mood(w, p, 2, 'New contract'); if (rating(p) >= 14) CR.headline(w, `${p.name} re-signs with ${c.short} until ${w.season + b.years}`, 'transfer'); }
  else CR.headline(w, `${p.name} to join ${c.short} from ${w.season + 1}`, 'transfer');
  const lt = mine ? '' : LE.react(w, { in: [p.id] });
  return { ok: true, done: true, msg: mine ? `${p.name} re-signs until ${w.season + b.years} on ${money(b.wage)} a season.` : `${p.name} agrees to join ${c.name} in ${w.season + 1} on ${money(b.wage)} a season for ${b.years} year${b.years > 1 ? 's' : ''}.${how === 'first' ? ` ${a.n}: "No need to shop this one around."` : ''}${lt ? ` ${lt}` : ''}` };
}
export function withdraw(w, p) {
  const x = warOf(w, p.id); if (!x?.me) return;
  const lead = ranked(w, x)[0][0] === w.userClub; delete x.me; rel(agentOf(w, p), lead ? -1.5 : -0.3); line(x, 'You pull out.');
  if (!Object.keys(x.b).length) w.mk.wars = w.mk.wars.filter(y => y !== x);
}

// One week of every race. Rivals lift, drop out, or wait. When time is up the player picks.
function raceWeek(w, news, media) {
  const M = w.mk;
  for (const x of M.wars.slice()) {
    const p = w.players[x.pid], r = rng(`${w.seed}|raceweek|${x.id}|${M.t}`);
    if (!p || p.next || p.contract.clubId !== x.club || !offContract(w, p)) { M.wars = M.wars.filter(y => y !== x); if (p) p.offer = null; continue; }
    if (p.gender === 'F' && w.phase === 'finals') { mirror(w, x); continue; } // no talks during the NRLW finals
    const mine = x.club === w.userClub, care = mine || x.me || (w.short || []).includes(p.id), a = agentOf(w, p), k = kindOf(a)[2];
    let moved = false;
    for (const id of Object.keys(x.b).sort(() => r.next() - 0.5)) {
      const L = ranked(w, x), i = L.findIndex(y => y[0] === id), b = x.b[id], top = ceiling(w, x, p, id);
      if (!i) continue;
      const gap = L[0][2] - L[i][2], need = b.wage * (1 + gap / 110 + 0.015);
      if (need <= top && r.chance(0.75)) { const to = Math.min(top, r5(need * (1 + r.next() * 0.03))); if (to > b.wage) { b.wage = to; moved = true; line(x, `${w.clubs[id].short} lift to ${mine || a.rel > -2 ? money(to) : 'a new number'}.`); } }
      else if (need > top && r.chance(0.6)) { delete x.b[id]; x.out.push(id); line(x, `${w.clubs[id].short} are out.`); }
    }
    x.n--;
    if (moved && x.n <= 0 && r.chance(k.open * 0.5) && x.t > M.t - 7) { x.n = 1; line(x, `${UNI.surname(a.n)} wants one more week.`); }
    if (care && r.chance(k.leak * 0.4) && x.n > 0) media.push(`${w.clubs[ranked(w, x)[0]?.[0]]?.short || 'Nobody'} lead the race for ${p.name}, says a source close to ${UNI.surname(a.n)}`);
    if (x.n > 0) { mirror(w, x); if (care && moved && x.me) { const s = whereYouStand(w, x); news.push(`${p.name}: ${s[1]} ${x.n} week${x.n > 1 ? 's' : ''} to go.`); } continue; }
    settle(w, x, p, news, media, care);
  }
}
function settle(w, x, p, news, media, care) {
  const mine = x.club === w.userClub, a = agentOf(w, p), caps = capNextAll(w);
  M_remove(w, x); p.offer = null;
  for (const [id, b] of ranked(w, x)) {
    const c = w.clubs[id], rm = caps[id];
    if (rm.room < b.wage || rm.topCount >= rm.topMax) { if (id === w.userClub) { rel(a, -2); news.push(`${p.name} said yes, but you no longer have the cap room or a place on next season's list. ${a.n} is furious.`); } continue; }
    p.next = { clubId: id, wage: b.wage, years: b.years, grade: 'top30' };
    if (id === w.userClub) {
      rel(a, 0.8);
      if (mine) { mood(w, p, 2, 'New contract'); news.push(`${p.name} turned the others down and stays until ${w.season + b.years} on ${money(b.wage)}.`); media.push(`${p.name} stays at ${c.short}`); }
      else { news.push(`You won the race for ${p.name}. ${cap1(he(p))} joins in ${w.season + 1} on ${money(b.wage)} for ${b.years} year${b.years > 1 ? 's' : ''}.`); media.push(`${c.short} land ${p.name}`); }
      UNI.note(w, 'deal', mine ? `${p.name} turned down ${Object.keys(x.b).length + x.out.length || 'other'} rival club${Object.keys(x.b).length + x.out.length === 1 ? '' : 's'} to stay.` : `Beat ${Object.keys(x.b).map(i => w.clubs[i].short).slice(0, 2).join(' and ') || 'the field'} to ${p.name}.`);
    } else if (id === x.club) { if (care) news.push(`${p.name} is staying at ${c.name}.`); if (rating(p) >= 13.5) media.push(`${p.name} re-signs with ${c.short} after a tug of war`); }
    else {
      const why = topWants(w, p)[0], bit = { money: 'The money talked.', win: 'Winning came first.', role: `${cap1(he(p))} wanted a bigger role.`, home: `${cap1(he(p))} wanted security.` }[why];
      if (mine) { news.push(`${p.name} has accepted ${c.name}'s offer of ${money(b.wage)} and leaves at the end of the season. ${bit}`); if (rating(p) >= 14) UNI.note(w, 'deal', `Lost ${p.name} to ${c.name}.`); }
      else if (care) news.push(`${p.name} picks ${c.name}${x.me ? ' over you' : ''}. ${bit}`);
      if (mine || rating(p) >= 13) media.push(word(MOVE, p.id + w.season, { p: p.name, c: c.short, y: w.season + 1 }));
    }
    return;
  }
  if (mine) news.push(`Every rival has dropped out of the race for ${p.name}. ${cap1(he(p))} still has no deal for next season.`);
}
const M_remove = (w, x) => { w.mk.wars = w.mk.wars.filter(y => y !== x); };

// New races: rivals come for your off-contract players, and stars around the league go to auction.
function spawn(w, news, media) {
  const M = w.mk, r = rng(`${w.seed}|spawn|${w.season}|${M.t}`), uc = w.clubs[w.userClub];
  if (w.phase === 'season' && w.round >= lastRound() - 1) return;
  let caps = null; const C = () => (caps = caps || capNextAll(w));
  for (const p of squadOf(w, uc.id)) {
    if (p.next || warOf(w, p.id) || !offContract(w, p) || !real(p) || p.contract.grade !== 'top30' || rating(p) < MK.rivalMinCa) continue;
    if (!r.chance(MK.rivalChance * (1 + 0.4 * UNI.past(w, 'dealer')) * (rating(p) - MK.rivalMinCa + 2) / 4 * (0.7 + kindOf(agentOf(w, p))[2].open))) continue;
    const x = startWar(w, p, { caps: C(), r: r.fork(p.id) }); if (!x) continue;
    const ids = Object.keys(x.b), best = Math.max(...ids.map(i => x.b[i].wage)), a = agentOf(w, p);
    news.push(`${ids.map(i => w.clubs[i].short).join(' and ')} ${ids.length > 1 ? 'are bidding' : 'have made a move'} for ${p.name}, up to ${money(best)} a season. ${a.n} wants it settled in ${x.n} week${x.n > 1 ? 's' : ''}.`);
    media.push(`${w.clubs[ids[0]].short} make a play for ${UNI.own(uc.short)} ${p.name}`);
  }
  if (M.wars.length < MK.raceMax && r.chance(0.5)) {
    const pool = w.comps.find(c => c.id === uc.comp).clubs.filter(id => id !== uc.id).flatMap(id => squadOf(w, id)).filter(p => offContract(w, p) && !p.next && real(p) && !warOf(w, p.id) && rating(p) >= 13);
    if (pool.length) { const p = r.pick(pool), x = startWar(w, p, { caps: C(), r: r.fork(p.id) }); if (x && (w.short || []).includes(p.id)) news.push(`${p.name}, on your shortlist, is being courted by ${Object.keys(x.b).filter(i => i !== x.club).map(i => w.clubs[i].short).join(' and ') || 'nobody but the current club'}.`); }
  }
}
// Opening day: every deal in its final year is now fair game.
// Clubs never let a whole squad run into its last year at once. Leaves about ten a club, the rest get longer deals.
// At the start of a career this also spreads out squad-list contracts that are only known to run past this season.
function tieDown(w, ends, clubs, r, first) {
  const out = [];
  for (const id of clubs) {
    const L = squadOf(w, id).filter(p => p.contract.ends === ends && p.contract.grade === 'top30' && !p.next && real(p));
    let over = L.length - r.int(8, 11);
    const est = first ? L.filter(p => !p.contract.sure) : L; // confirmed end years stay as they are
    while (over-- > 0 && est.length) { const p = r.weighted(est.map(p => [p, (rating(p) >= 14 ? 1.5 : 1) * (p.age >= 32 ? 0.5 : 1)])); est.splice(est.indexOf(p), 1); p.contract.ends += r.weighted([[1, 5], [2, 4], [3, p.age <= 27 ? 2 : 0]]); out.push(p); }
  }
  return out.sort((a, b) => rating(b) - rating(a));
}
export function openMarket(w, first) {
  const M = ensure(w), uc = w.clubs[w.userClub], r = rng(`${w.seed}|openday|${w.season}`), caps = capNextAll(w), news = [], media = [];
  M.dead = M.dead.filter(d => d.ends >= w.season); M.tr = []; M.block = M.block.filter(id => w.players[id]?.contract.clubId === uc.id); M.wars = M.wars.filter(x => { const p = w.players[x.pid]; if (p) p.offer = null; return false; });
  const comp = w.comps.find(c => c.id === uc.comp), senior = Object.values(w.clubs).filter(c => !c.parent).map(c => c.id);
  if (first) tieDown(w, w.season + 1, senior, r.fork('spread'), true);
  else { const T = tieDown(w, w.season, senior.filter(id => id !== uc.id), r.fork('tie')).filter(p => w.clubs[p.contract.clubId].comp === comp.id); if (T.length) news.push(`Rival clubs rushed to beat the date. ${T.slice(0, 3).map(p => `${p.name} (${w.clubs[p.contract.clubId].short}, to ${p.contract.ends})`).join(', ')}${T.length > 3 ? ` and ${T.length - 3} others` : ''} signed longer deals.`); }
  const free = comp.clubs.flatMap(id => squadOf(w, id)).filter(p => offContract(w, p) && real(p) && p.contract.grade === 'top30').sort((a, b) => rating(b) - rating(a));
  // some clubs tied up their own before the date
  for (const p of free) if (p.contract.clubId !== uc.id && !p.next && r.chance(rating(p) >= 15 ? 0.3 : 0.2)) { const a = asking(p); if (caps[p.contract.clubId].room >= a.wage) { p.next = { clubId: p.contract.clubId, wage: a.wage, years: a.years, grade: 'top30' }; caps[p.contract.clubId].room -= a.wage; } }
  let n = 0; for (const p of free) { if (n >= MK.raceStars) break; if (p.next || (p.contract.clubId === uc.id && !r.chance(0.5 + UNI.past(w, 'dealer') * 0.2))) continue; if (startWar(w, p, { caps, r: r.fork(p.id), n: r.int(2, 5) })) n++; }
  const mine = free.filter(p => p.contract.clubId === uc.id && !p.next);
  news.push(`${first ? `The market has been open since ${openDay(w)}` : openDay(w)}: ${free.length} ${comp.short || comp.id} players ${first ? 'are in' : 'enter'} the last year of their deals and can talk to other clubs. ${mine.length ? `${mine.length} of them are yours.` : 'None of them are yours.'}`);
  if (!first) media.push(`${openDay(w)}: the market opens, and ${free.find(p => !p.next)?.name || 'nobody'} heads the list`);
  for (const c of coming(w)) if (c.joins === w.season + 1 && c.comp === uc.comp) news.push(`${c.name} join the ${comp.short || comp.id} in ${c.joins}. They have ${signedFor(w, c.id).length} players signed and will bid for more all year. See Transfers.`);
  M.open = w.season;
  return { news, media };
}
export function openList(w) {
  const uc = w.clubs[w.userClub], comp = w.comps.find(c => c.id === uc.comp);
  const all = comp.clubs.flatMap(id => squadOf(w, id)).filter(p => offContract(w, p) && !p.next && real(p) && p.contract.grade === 'top30').sort((a, b) => rating(b) - rating(a));
  return { mine: all.filter(p => p.contract.clubId === uc.id), theirs: all.filter(p => p.contract.clubId !== uc.id) };
}
// Your players who reach their final year on the next opening day. Until then only you can talk to them.
export const lastChance = w => squadOf(w, w.userClub).filter(p => p.contract.ends === w.season + 1 && p.contract.grade === 'top30' && !p.next && real(p) && rating(p) >= 12).sort((a, b) => rating(b) - rating(a));

// ---------- early releases and swaps ----------
// What a player is worth to a club in A$, on and off the field, for the time left on the deal.
export function worth(w, p, clubId, now = true) {
  const c = w.clubs[clubId], f = F[fkOfClub(c)], mw = marketWage(p, fkOfClub(c)), holder = p.contract.clubId === clubId;
  const over = Math.max(0, rating(p) - (f.minWage > 60000 ? 9.5 : 8)); // talent is scarce: value climbs faster than wages
  let v = Math.pow(over, 1.9) / Math.pow(7, 1.9) * f.starWage * 0.9;
  if (p.age <= 23) v += Math.max(0, (p.pa || 0) - rating(p)) * f.starWage * 0.035; else if (p.age >= 31) v *= clamp(1 - (p.age - 30) * 0.13, 0.25, 1);
  const yrs = Math.max(0, p.contract.ends - w.season) + (now ? 0.6 : 0);
  if (p.next && p.next.clubId !== clubId) v *= now ? 0.22 : 0; else if (p.next) v *= now ? 0.4 : 0.05; // already going, or already coming
  else v *= clamp(0.45 + yrs * 0.22, 0.4, 1.1);
  v -= clamp(p.contract.wage - mw, -mw * 0.5, mw) * Math.min(yrs, 3) * 0.45; // a bad contract drags the value down
  const d = depthAt(w, clubId, p) - spots(p);
  v *= holder ? (d >= 1 ? 0.75 : 1) : (d >= 1 ? 0.55 : d <= -1 && rating(p) > 12 ? 1.12 : 1);
  if (p.injury) v *= p.injury.weeks > 12 ? 0.55 : p.injury.weeks > 4 ? 0.8 : 1;
  return Math.round(v);
}
export const cashX = c => (isUK(c) ? 1 : 0.55); // fees are normal in the UK; under the NRL cap a club would rather have a player
// d: { from: rival club, get: [their players], give: [your players], cash: you pay (negative: they pay), keep: share of incoming wages they keep paying, eat: share of outgoing wages you keep paying, when: 'now' | 'end' }
export const blankDeal = (from, get = [], give = []) => ({ from, get, give, cash: 0, keep: 0, eat: 0, when: 'now' });
export const canNow = w => windowOpen(w) && w.phase !== 'post';
export function tradeable(w, p) { return !!w.clubs[p.contract.clubId] && !w.clubs[p.contract.clubId].parent && p.contract.grade !== 'junior' && !p.loan && real(p); }
const newWage = (p, share) => Math.max(0, r5(p.contract.wage * (1 - share)));
// Does the player agree to go? Some need a rise, some will not move at any price.
export function consent(w, p, to, d) {
  const cur = p.contract.clubId; if (p.next?.clubId === to) return { ok: true, wage: p.contract.wage };
  const P = pers(p), r = rng(`${w.seed}|consent|${p.id}|${to}|${w.season}`);
  const gap = appeal(w, p, to, { wage: p.contract.wage || minWage(w.clubs[to]), years: 2 }) - appeal(w, p, cur, { wage: p.contract.wage || 1, years: 2 }) + (px(w, p).unhappy ? 12 : 0) + r.int(-4, 6) + (cur === w.userClub ? 12 : 8);
  if (gap < -34 || (P.loy >= 17 && gap < -8)) return { ok: false, why: `${p.name} does not want to go to ${w.clubs[to].short}. ${P.loy >= 17 ? cap1(his(p)) + ' life is at ' + w.clubs[cur].short + '.' : 'No number changes that.'}` };
  return { ok: true, wage: r5(p.contract.wage * (1 + Math.max(0, -gap - 4) / 100)) };
}
// How the rival club sees it: { ok, gap (A$ short), ... }
export function assess(w, d) {
  const c = w.clubs[d.from], X = cashX(c), now = d.when === 'now', me = w.userClub;
  const get = d.get.map(id => w.players[id]), give = d.give.map(id => w.players[id]);
  let lose = 0, gain = 0;
  const top = squadOf(w, d.from).filter(p => p.contract.grade === 'top30').sort((a, b) => rating(b) - rating(a)).slice(0, 5);
  for (const p of get) {
    const early = p.next?.clubId === me;
    let v = Math.max(0, worth(w, p, d.from, now)) * (early ? 1.15 : top.includes(p) ? 1.45 : 1.12) * (p.morale < 8 ? 0.85 : 1);
    v -= clamp(p.contract.wage - marketWage(p, fkOfClub(c)), 0, 5e5) * 0.2 + p.contract.wage * (1 - d.keep) * (capInfo(w, d.from).room < 0 ? 0.3 : 0.06); // cap relief
    lose += v + p.contract.wage * d.keep * Math.max(1, p.contract.ends - w.season + (now ? 0.6 : 0)) * 0.8;
  }
  for (const p of give) gain += worth(w, p, d.from, now) + p.contract.wage * d.eat * Math.max(1, p.contract.ends - w.season) * 0.7;
  gain += d.cash * X;
  const rel0 = UNI.coachOf(w, d.from)?.rel || 0;
  return { gap: Math.round(lose * (1 - rel0 * 0.015) - gain), lose, gain };
}
// The board signs off on a set amount of transfer fees each year, whatever is in the bank.
export const feeLimit = w => { const c = w.clubs[w.userClub]; return (CONFIG.money[c.fk || c.gender] || CONFIG.money[c.gender]).fees; };
export const feesLeft = w => Math.max(0, feeLimit(w) - (w.fin?.y.fees || 0));
// Everything that must be true before anyone shakes hands. Returns problems in plain words.
export function problems(w, d) {
  const out = [], me = w.userClub, now = d.when === 'now', get = d.get.map(id => w.players[id]), give = d.give.map(id => w.players[id]);
  if (!get.length && !give.length) out.push('Choose at least one player.');
  if (now && !canNow(w)) out.push(w.phase === 'post' ? 'The season is over. Agree it for next season instead.' : `Players cannot change clubs until the season ends. The deadline was ${deadlineDay(w)}.`);
  const bar = get.map(p => CH.barred(w, p)).find(Boolean); if (bar) out.push(bar);
  const cons = {};
  for (const p of get) {
    if (p.next && p.next.clubId === p.contract.clubId) out.push(`${p.name} has just re-signed with ${w.clubs[d.from].short} and is not for sale.`);
    if (p.contract.clubId !== d.from) out.push(`${p.name} is no longer at ${w.clubs[d.from].short}.`);
    if (!now && p.contract.ends <= w.season) out.push(`${p.name} is off contract at season's end, so there is nothing to release ${him(p)} from. Make ${him(p)} an offer instead.`);
    if (p.next && p.next.clubId !== me && p.next.clubId !== p.contract.clubId) out.push(`${p.name} has signed with ${w.clubs[p.next.clubId].short} for next season.`);
    const k = cons[p.id] = consent(w, p, me, d); if (!k.ok) out.push(k.why);
  }
  for (const p of give) {
    if (p.contract.clubId !== me) out.push(`${p.name} is not yours to trade.`);
    if (p.next?.clubId === me) out.push(`${p.name} has just re-signed. You cannot trade ${him(p)} before the new deal starts.`);
    if (p.next && p.next.clubId !== d.from && p.next.clubId !== me) out.push(`${p.name} has already signed with ${w.clubs[p.next.clubId].short}.`);
    if (!now && p.contract.ends <= w.season) out.push(`${p.name} is off contract at season's end, so ${w.clubs[d.from].short} would not pay for ${him(p)}.`);
    const k = cons[p.id] = consent(w, p, d.from, d); if (!k.ok) out.push(k.why);
  }
  const inW = get.reduce((s, p) => s + Math.max(minWage(w.clubs[me]), r5((cons[p.id].wage || 0) - p.contract.wage * d.keep)), 0), eat = give.reduce((s, p) => s + p.contract.wage * d.eat, 0), outW = give.filter(p => p.contract.grade === 'top30').reduce((s, p) => s + p.contract.wage, 0);
  const cap = now ? capInfo(w, me) : capNext(w, me), after = cap.room - inW - eat + outW, list = cap.topCount + get.length - give.filter(p => p.contract.grade === 'top30').length;
  // a deal that eases the cap is fine even while you are over it
  if (after < 0 && after < cap.room && get.length) out.push(`That puts you ${money(-after)} over the cap.`);
  if (now && get.length) { // wages that run on count next season too
    const on = p => p.contract.ends > w.season && !p.next, nx = capNext(w, me).room;
    const then = nx - get.filter(on).reduce((s, p) => s + Math.max(minWage(w.clubs[me]), r5((cons[p.id].wage || 0) - p.contract.wage * d.keep)), 0) + give.filter(p => on(p) && p.contract.grade === 'top30').reduce((s, p) => s + p.contract.wage * (1 - d.eat), 0);
    if (then < 0 && then < nx) out.push(`That puts you ${money(-then)} over next season's cap.`);
  }
  if (list > cap.topMax) out.push(`Your top ${cap.topMax} list is full.`);
  if (d.cash > feesLeft(w)) out.push(`The board allows ${money(feeLimit(w))} a year in transfer fees, and you have ${money(feesLeft(w))} left.`);
  if (d.cash > 0 && (w.fin?.bal || 0) < d.cash) out.push(`You only have ${money(Math.max(0, w.fin?.bal || 0))} in the bank.`);
  if (now && squadOf(w, me).filter(p => p.contract.grade !== 'junior').length - give.length + get.length < 19) out.push('That leaves you too short of senior players.');
  // the other club's books
  const oc = now ? capInfo(w, d.from) : capNext(w, d.from), room = oc.room + get.reduce((s, p) => s + p.contract.wage * (1 - d.keep), 0) - give.reduce((s, p) => s + Math.max(minWage(w.clubs[d.from]), (cons[p.id].wage || 0) - p.contract.wage * d.eat), 0);
  if (room < 0 && give.length) out.push(`${w.clubs[d.from].short} would be ${money(-room)} over their cap. Pay part of the wages or ask for less.`);
  if (oc.topCount - get.length + give.length > oc.topMax) out.push(`${w.clubs[d.from].short} have no space on their list.`);
  return { out: [...new Set(out)], after, cons, inW };
}
// Put a deal to them. Returns { ok, done, msg, counter? }.
export function propose(w, d) {
  const M = ensure(w), pr = problems(w, d), c = w.clubs[d.from], g = assess(w, d), coach = UNI.coachOf(w, d.from)?.n || `${UNI.own(c.short)} recruitment manager`;
  if (pr.out.length) return { ok: false, msg: pr.out[0] };
  M.no = M.no || {}; const key = `${d.from}|${d.get.join()}`, tries = M.no[key]?.[0] === M.t ? M.no[key][1] : 0;
  if (tries >= 3) return { ok: false, msg: `${coach} has stopped taking your calls about this for now. Try again next week.` };
  if (g.gap <= 0) { execute(w, d, pr.cons); return { ok: true, done: true, msg: doneText(w, d) }; }
  M.no[key] = [M.t, tries + 1];
  const X = cashX(c), cash = Math.ceil(g.gap / X / 25000) * 25000, scale = Math.max(150000, g.lose);
  if (g.gap > scale * 0.75) return { ok: false, msg: `${coach} is not interested. "You are a long way off."${tries === 2 ? ' That was your last try this week.' : ''}` };
  // name the thing that would do it: a player first, then money
  const have = new Set(d.give), alt = squadOf(w, w.userClub).filter(p => tradeable(w, p) && !have.has(p.id) && !p.next && p.contract.ends > w.season && !p.injury).map(p => [p, worth(w, p, d.from, d.when === 'now') - g.gap]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).slice(0, 12).find(x => !problems(w, { ...d, give: [...d.give, x[0].id] }).out.length);
  if (alt && (!isUK(c) || cash > Math.min(feesLeft(w), w.fin?.bal || 0))) return { ok: false, counter: { ...d, give: [...d.give, alt[0].id] }, msg: `${coach}: "Closer. Put ${alt[0].name} in and we have a deal."` };
  if (d.cash + cash <= Math.min(feesLeft(w), Math.max(0, w.fin?.bal || 0))) return { ok: false, counter: { ...d, cash: d.cash + cash }, msg: `${coach}: "Closer. Another ${money(cash)} and ${d.get.length === 1 ? `${he(w.players[d.get[0]])} is` : 'it is'} yours."` };
  return { ok: false, msg: `${coach}: "Closer, but not there yet."` };
}
const names = (w, ids) => ids.map(id => w.players[id].name).join(' and ');
export function doneText(w, d) {
  const c = w.clubs[d.from], when = d.when === 'now' ? 'straight away' : `for ${w.season + 1}`;
  return `Done. ${d.get.length ? `${names(w, d.get)} join${d.get.length > 1 ? '' : 's'} you ${when}` : ''}${d.get.length && d.give.length ? `, with ${names(w, d.give)} going to ${c.short}` : d.give.length ? `${names(w, d.give)} go${d.give.length > 1 ? '' : 'es'} to ${c.short} ${when}` : ''}.${d.cash > 0 ? ` You pay ${money(d.cash)}.` : d.cash < 0 ? ` They pay ${money(-d.cash)}.` : ''}${d.said ? ` ${d.said}` : ''}`;
}
function move(w, p, to, wage, now) {
  const from = p.contract.clubId;
  if (now) {
    const stay = p.next?.clubId === to ? p.next : null;
    Object.assign(p.contract, { clubId: to, wage, grade: 'top30' }); p.next = stay; p.offer = null; p.morale = clamp(Math.max(p.morale, 11.5) + 0.5, 1, 20); reindex(w);
    const s = w.clubs[from].sheet, i = s ? s.indexOf(p.id) : -1; if (i >= 0) s[i] = null;
  } else p.next = { clubId: to, wage, years: Math.max(1, p.contract.ends - w.season), grade: 'top30' };
  w.mk.wars = w.mk.wars.filter(x => x.pid !== p.id); w.mk.block = w.mk.block.filter(x => x !== p.id);
  if (w.mk.tr) w.mk.tr = w.mk.tr.filter(o => !o.get.includes(p.id) && !o.give.includes(p.id));
}
export function execute(w, d, cons) {
  const me = w.userClub, now = d.when === 'now', c = w.clubs[d.from], M = ensure(w);
  const key = squadOf(w, me).slice().sort((a, b) => rating(b) - rating(a)).slice(0, 4).map(p => p.id);
  const heard = LE.react(w, { in: d.get, out: d.give }); // before anyone moves, while the group is still whole
  const pay = (club, p, share) => { if (share > 0) M.dead.push({ c: club, amt: r5(p.contract.wage * share), ends: p.contract.ends, n: p.name, from: now ? w.season : w.season + 1 }); };
  for (const id of d.get) { const p = w.players[id], base = cons?.[id]?.wage ?? p.contract.wage, wage = Math.max(minWage(w.clubs[me]), r5(base - p.contract.wage * d.keep)); pay(d.from, p, d.keep); move(w, p, me, wage, now); }
  for (const id of d.give) { const p = w.players[id], base = cons?.[id]?.wage ?? p.contract.wage, wage = Math.max(minWage(c), r5(base - p.contract.wage * d.eat)); pay(me, p, d.eat); move(w, p, d.from, wage, now); }
  if (d.cash > 0) { CR.payout(w, d.cash); w.fin.y.fees = (w.fin.y.fees || 0) + d.cash; } else if (d.cash < 0) CR.income(w, -d.cash);
  const txt = d.get.length && d.give.length ? `${names(w, d.get)} in, ${names(w, d.give)} out, with ${c.short}` : d.get.length ? `${names(w, d.get)} released early by ${c.short}` : `${names(w, d.give)} released to ${c.short}`;
  UNI.note(w, 'deal', `Trade: ${txt}.`); CR.headline(w, d.get.length && d.give.length ? `Swap deal: ${names(w, d.give)} to ${c.short}, ${names(w, d.get)} to ${w.clubs[me].short}` : `${names(w, [...d.get, ...d.give])} granted an early release`, 'transfer');
  const lost = d.give.filter(id => key.includes(id));
  d.said = heard;
  if (lost.length) { if (w.uni) w.uni.fans = clamp((w.uni.fans ?? 55) - 5 * lost.length, 0, 100); for (const p of squadOf(w, me)) if (p.contract.grade !== 'junior' && pers(p).loy >= 13) mood(w, p, -0.5, `${names(w, lost)} traded away`); }
  log(w, txt);
}
const log = (w, t) => { const M = w.mk; M.log.unshift({ s: w.season, r: w.phase === 'season' ? `Week ${w.round}` : w.phase === 'pre' ? 'Pre-season' : 'Off-season', t }); if (M.log.length > 40) M.log.length = 40; };

// ---------- offers that come to you ----------
const WHY = {
  need: (c, p) => `They are short of a ${CONFIG.positions[p.pos[0]].toLowerCase()} and see ${p.name} as the answer.`, cap: c => `They need cap room and are prepared to lose a good player to get it.`,
  youth: c => 'They are rebuilding and want youth.', now: c => 'They think they can win it this year and will pay for help.', early: (c, p) => `${p.name} joins them next season anyway. They would like ${him(p)} now.`, block: (c, p) => `They heard ${p.name} was available.`,
};
// Builds a fair swap or fee for one of your players. Returns a deal seen from your side, or null.
export function offerFor(w, r, p, clubs, why) {
  const now = canNow(w); if (!now && p.contract.ends <= w.season) return null;
  for (const c of clubs.slice().sort(() => r.next() - 0.5).slice(0, 5)) {
    const early = p.next?.clubId === c.id, v = Math.max(20000, worth(w, p, c.id, now));
    const d = { ...blankDeal(c.id, [], [p.id]), when: now ? 'now' : 'end' };
    if (!early) {
      const mine = worth(w, p, w.userClub, now);
      const cand = squadOf(w, c.id).filter(q => tradeable(w, q) && !q.next && !q.injury && q.contract.ends > w.season - (now ? 1 : 0) && worth(w, q, c.id, now) <= v * 1.02 && worth(w, q, c.id, now) >= v * 0.35).sort((a, b) => worth(w, b, w.userClub, now) - worth(w, a, w.userClub, now)).slice(0, 4);
      if (cand.length && r.chance(isUK(c) ? 0.45 : 0.85)) d.get = [r.pick(cand).id];
      const left = v - (d.get.length ? worth(w, w.players[d.get[0]], c.id, now) : 0);
      if (left > 40000) d.cash = -Math.round(left * (isUK(c) ? 0.8 : 0.5) / 10000) * 10000;
      if (!d.get.length && -d.cash < mine * 0.35) continue;
    } else d.cash = -Math.max(20000, Math.round(v * 0.9 / 10000) * 10000);
    const pr = problems(w, d); if (pr.out.length) continue;
    return { ...d, id: ++w.mk.id, n: 2, why: WHY[early ? 'early' : why](c, p), pid: p.id };
  }
  return null;
}
function tradeWeek(w, news, media) {
  const M = w.mk, r = rng(`${w.seed}|trade|${w.season}|${M.t}`), uc = w.clubs[w.userClub], left = weeksToDeadline(w), late = left != null && left >= 0 && left <= 1;
  for (const o of M.tr) o.n--;
  M.tr = M.tr.filter(o => { if (o.n > 0 && !problems(w, o).out.length) return true; return false; });
  if (!canNow(w)) return;
  const rivals = signers(w, uc.gender).filter(c => c.id !== uc.id && c.comp === uc.comp && !c.joins), sq = squadOf(w, uc.id).filter(p => tradeable(w, p));
  const add = o => { if (!o || M.tr.length >= 3) return; M.tr.push(o); const c = w.clubs[o.from]; news.push(`${c.name} want ${w.players[o.pid].name}. ${o.get.length ? `They offer ${names(w, o.get)}${o.cash < 0 ? ` and ${money(-o.cash)}` : ''}.` : `They offer ${money(-o.cash)}.`}`); };
  M.block = M.block.filter(id => w.players[id]?.contract.clubId === uc.id); // someone on the list may have been released since
  for (const id of M.block) { const p = w.players[id]; if (p && r.chance(MK.blockIn) && !M.tr.some(o => o.pid === id)) add(offerFor(w, r.fork(id), p, rivals, 'block')); }
  if (r.chance(late ? MK.tradeInDeadline : MK.tradeIn)) {
    const going = sq.filter(p => p.next && p.next.clubId !== uc.id && w.clubs[p.next.clubId]?.comp === uc.comp);
    const p = going.length && r.chance(0.4) ? r.pick(going) : r.weighted(sq.filter(q => !q.next && rating(q) >= 11.5 && !q.injury).map(q => [q, 1 + Math.max(0, rating(q) - 12) * 0.5 + (px(w, q).unhappy ? 3 : 0)]).concat([[null, 0.01]]));
    if (p) add(offerFor(w, r, p, p.next ? [w.clubs[p.next.clubId]] : rivals.filter(c => needs(w, c.id, p)), r.pick(['need', 'cap', 'youth', 'now'])));
  }
  // the others deal with each other too
  const n = late ? r.int(1, 3) : r.chance(MK.aiTrade) ? 1 : 0;
  for (let i = 0; i < n; i++) aiSwap(w, r.fork('ai' + i), rivals, news, media);
  if (left === 1) news.push(`One week to the deadline. After ${deadlineDay(w)}, nobody can change clubs until the season is over.`);
  if (left === 0) { news.push(`Deadline week. ${cap1(deadlineDay(w))} is the last day to move a player.`); media.push('Deadline day: phones on, planes booked, managers not sleeping'); }
}
function aiSwap(w, r, clubs, news, media) {
  for (let i = 0; i < 6; i++) {
    const a = r.pick(clubs), b = r.pick(clubs); if (a === b) continue;
    const pick = (c, o) => squadOf(w, c.id).filter(p => p.contract.grade === 'top30' && !p.next && !p.injury && real(p) && !warOf(w, p.id) && rating(p) >= 11 && rating(p) <= 15.5 && needs(w, o.id, p));
    const A = pick(a, b), B = pick(b, a); if (!A.length || !B.length) continue;
    const p = r.pick(A), q = B.map(x => [x, Math.abs(worth(w, x, a.id) - worth(w, p, a.id))]).sort((x, y) => x[1] - y[1])[0][0];
    if (Math.abs(worth(w, q, a.id) - worth(w, p, a.id)) > 160000 || p.pos[0] === q.pos[0]) continue;
    const ca = capInfo(w, a.id), cb = capInfo(w, b.id), dw = q.contract.wage - p.contract.wage; if (ca.room - dw < 0 || cb.room + dw < 0) continue;
    const wp = p.contract.wage, wq = q.contract.wage; move(w, p, b.id, wp, true); move(w, q, a.id, wq, true);
    media.push(`Swap: ${p.name} to ${b.short}, ${q.name} to ${a.short}`); log(w, `${p.name} to ${b.short}, ${q.name} to ${a.short}`);
    for (const x of [p, q]) if ((w.short || []).includes(x.id)) news.push(`${x.name}, on your shortlist, has been traded to ${w.clubs[x.contract.clubId].name}.`);
    return;
  }
}
export function answerTrade(w, id, yes) {
  const M = ensure(w), o = M.tr.find(x => x.id === id); if (!o) return { ok: false, msg: 'That offer has gone.' };
  if (!yes) { M.tr = M.tr.filter(x => x !== o); return { ok: true, msg: 'You said no.' }; }
  const pr = problems(w, o); if (pr.out.length) return { ok: false, msg: pr.out[0] };
  M.tr = M.tr.filter(x => x !== o); execute(w, o, pr.cons); return { ok: true, done: true, msg: doneText(w, o) };
}
export const listed = (w, p) => ensure(w).block.includes(p.id);
export function toggleBlock(w, p) { const M = ensure(w); if (listed(w, p)) M.block = M.block.filter(x => x !== p.id); else { M.block.push(p.id); mood(w, p, pers(p).amb >= 13 ? -0.6 : -1.5, 'Put up for trade'); } return listed(w, p); }

// ---------- agents who like you ring first ----------
function tip(w, news) {
  const M = w.mk, r = rng(`${w.seed}|tip|${M.t}`), a = r.pick(M.ag); if (a.rel < 2 || !r.chance(0.35)) return;
  const { theirs } = openList(w), p = theirs.filter(x => agentOf(w, x) === a && !warOf(w, x.id) && rating(x) >= 12.5)[0];
  if (p) news.push(`${a.n} rings you first: ${p.name} would leave ${w.clubs[p.contract.clubId].short} for the right offer, and nobody else knows yet.`);
}

// ---------- each week ----------
export function week(w) {
  const news = [], media = [], M = ensure(w); M.t++; M.no = {};
  raceWeek(w, news, media); if (w.phase !== 'finals') { spawn(w, news, media); tip(w, news); }
  tradeWeek(w, news, media);
  return { news, media };
}
// Off-season: any race still open is settled before deals end.
export function closeRaces(w) {
  const news = [], media = []; if (!w.mk) return { news, media };
  for (const x of w.mk.wars.slice()) { const p = w.players[x.pid]; if (p && !p.next && p.contract.clubId === x.club && offContract(w, p)) settle(w, x, p, news, media, x.club === w.userClub || x.me); else M_remove(w, x); }
  return { news, media };
}
// You changed clubs: your offers stay behind.
export function changedClub(w) { allBack(w); const M = ensure(w); for (const x of M.wars) { delete x.me; if (w.players[x.pid]) w.players[x.pid].offer = null; } M.wars = M.wars.filter(x => Object.keys(x.b).filter(id => id !== w.userClub).length); for (const x of M.wars) { delete x.b[w.userClub]; mirror(w, x); } M.tr = []; M.block = []; }
export { startWar };
