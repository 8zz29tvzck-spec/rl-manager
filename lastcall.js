// Deadline day: the phone rings five times before the window shuts, and you deal with one call at a time. Rules only, no DOM.
// State: w.mk.dd = { y, h: call number, call: the deal on the line, log: [[hour, text]], hag: 1 once you have pushed, said, seen: words and players already used }.
import { rng } from './rng.js?v=20261224231954';
import { squadOf, rating, money } from './club.js?v=20261224231954';
import { signers, needs } from './market.js?v=20261224231954';
import * as DL from './deals.js?v=20261224231954';
import * as UNI from './universe.js?v=20261224231954';

export const HOURS = ['9 am', '11 am', '1 pm', '3 pm', '4.45 pm'];
const ODD = ['The phone rings. It is your mum. She has seen a rumour, and would like to know if you are eating properly.', 'The phone rings. Somebody wants to sell you a printer.', 'The phone rings. It is the journalist who sits outside. They ask if you would like a sandwich.', 'A player rings to ask if they are being traded. You were ringing about their parking.', 'A helicopter flies over. Three people report that it is a prop from New Zealand. It is a helicopter.', 'The fax machine wakes up. Nobody knew that you still had one.'];
export const today = w => !!w.userClub && DL.weeksToDeadline(w) === 0 && DL.canNow(w);
const state = w => { const M = DL.ensure(w); return M.dd?.y === w.season && M.dd.c === w.userClub ? M.dd : null; };
export const open = w => today(w) && !state(w)?.over;
export const day = w => state(w);
const dice = (w, k) => rng(`${w.seed}|lastcall|${w.season}|${w.userClub}|${k}`);
const rivals = w => { const c = w.clubs[w.userClub]; return signers(w, c.gender).filter(x => x.id !== c.id && x.comp === c.comp && !x.joins); };
// Your side's weakest first-choice player at a position, to compare a newcomer with.
export function starter(w, pos) { const L = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior' && p.pos[0] === pos).sort((a, b) => rating(b) - rating(a)); return L[Math.min(L.length, DL.spots({ pos: [pos] })) - 1] || null; }
// Somebody else's player who would make you better, at a price they would shake on.
function coming(w, r) {
  for (const c of rivals(w).sort(() => r.next() - 0.5).slice(0, 8)) {
    const L = squadOf(w, c.id).filter(p => DL.tradeable(w, p) && !state(w).seen.includes(p.id) && !p.next && !p.injury && rating(p) >= (starter(w, p.pos[0]) ? rating(starter(w, p.pos[0])) : 8) - 0.3).sort((a, b) => rating(a) - rating(b)).slice(0, 6);
    for (const p of L.sort(() => r.next() - 0.5)) {
      for (const keep of [0, 0.5]) { // the second time round, they pay half the wage as well
        const d = { ...DL.blankDeal(c.id, [p.id]), keep }, g = DL.assess(w, d); d.cash = Math.max(0, Math.ceil(g.gap / DL.cashX(c) * (0.8 + r.next() * 0.3) / 10000) * 10000);
        if (!DL.problems(w, d).out.length) return { ...d, why: r.pick([`They need the cap room by five o'clock.`, `They have fallen out with the coach, and nobody will say about what.`, `They have found somebody younger.`]) };
      }
    }
  }
  return null;
}
function going(w, r) {
  const L = squadOf(w, w.userClub).filter(p => DL.tradeable(w, p) && !state(w).seen.includes(p.id) && !p.next && !p.injury && rating(p) >= 9.5).sort(() => r.next() - 0.5).slice(0, 6);
  for (const p of L) { const d = DL.offerFor(w, r, p, rivals(w).filter(c => needs(w, c.id, p)), r.pick(['need', 'now', 'youth'])); if (d && (d.cash < 0 || rating(w.players[d.get[0]]) >= rating(p) - 1.5)) return d; }
  return null;
}
function ring(w) {
  const S = state(w), r = dice(w, `call${S.h}`), first = r.chance(0.55); delete S.hag;
  const d = (first ? coming(w, r) : going(w, r)) || (first ? going(w, r) : coming(w, r)); S.call = d ? { ...d, coach: UNI.coachOf(w, d.from)?.n || w.clubs[d.from].name } : null; S.odd = !d || r.chance(0.5) ? r.pick(ODD.filter(x => !S.said.includes(x))) : null; if (S.odd) S.said.push(S.odd); if (d) S.seen.push(...d.get, ...d.give);
}
export function begin(w) { const M = DL.ensure(w); if (!state(w)) { M.dd = { y: w.season, c: w.userClub, h: 0, log: [], said: [], seen: [] }; ring(w); } return M.dd; }
const names = (w, ids) => ids.map(id => w.players[id].name).join(' and ');
function next(w, text) { const S = state(w); S.log.push([HOURS[S.h], text]); if (++S.h >= HOURS.length) { S.over = 1; S.call = null; S.odd = null; } else ring(w); }
export const blocked = w => { const S = state(w); return S?.call ? DL.problems(w, S.call).out[0] || '' : ''; };
export function yes(w) {
  const S = state(w), d = S?.call; if (!d) return; const pr = DL.problems(w, d); if (pr.out.length) { next(w, `${pr.out[0]} The deal fell through.`); return; }
  DL.execute(w, d, pr.cons); next(w, DL.doneText(w, d));
}
export function no(w) {
  const S = state(w), d = S?.call; if (!d) { next(w, 'Nothing worth writing down.'); return; }
  next(w, d.get.length && !d.give.length ? `You passed on ${names(w, d.get)}.` : `${names(w, d.give)} stayed.`);
}
// Ask for a better price, once a call. They improve it, or they hang up.
export const canPush = w => { const S = state(w); return !!S?.call && !S.hag && Math.abs(S.call.cash) >= 20000; };
export function push(w) {
  const S = state(w), d = S?.call; if (!canPush(w)) return ''; const r = dice(w, `push${S.h}`); S.hag = 1;
  if (r.chance(0.55)) { const v = Math.max(10000, Math.round(Math.abs(d.cash) * 0.2 / 10000) * 10000); d.cash = d.cash > 0 ? Math.max(0, d.cash - v) : d.cash - v; return `"Fine," says ${d.coach}. ${d.cash > 0 ? `${money(d.cash)}, and that is the end of it.` : d.cash < 0 ? `They will pay ${money(-d.cash)}.` : 'Nothing to pay.'}`; }
  const who = names(w, d.get.length && !d.give.length ? d.get : d.give), t = `${d.coach} hung up. ${who} ${d.give.length ? 'stayed' : 'went back to training'}.`; next(w, t); return t;
}
