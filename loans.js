// Loans: a player who cannot get a game with you goes to a club where they will play. No DOM here.
// State: p.loan = { from, grade, n: weeks away, short: wage you still pay, t: tries when last reported }.
// The contract stays the player's own; only the club and the list on it change, and both go back when the loan ends.
import { CONFIG } from './config.js?v=20261224133729';
import { squadOf, rating, capInfo, reindex, dayIds, daySize, pickFrom } from './club.js?v=20261224133729';
import { windowOpen } from './market.js?v=20261224133729';
import { compRound } from './season.js?v=20261224133729';
import { mood } from './pers.js?v=20261224133729';
import * as LE from './leaders.js?v=20261224133729';

const L = CONFIG.loan;
const isUK = c => c.comp === 'SL' || c.comp === 'CH';
const round = v => Math.round(v / 1000) * 1000;
// In England a loan is a month with a recall after that. In the NRL and NRLW it runs to the end of the regular season.
export const month = w => isUK(w.clubs[w.userClub]);
export const out = w => Object.values(w.players).filter(p => p.loan?.from === w.userClub);
export const canRecall = (w, p) => month(w) && p.loan.n >= L.weeks;

// Why a player cannot go right now, or '' if they can.
export function blocked(w, p) {
  if (w.phase !== 'season' && w.phase !== 'pre') return 'Loans open again when the new season starts.';
  if (!windowOpen(w)) return 'The deadline has passed, so nobody can go out on loan this season.';
  if (p.injury || p.susp) return 'Nobody takes a player on loan who cannot play yet.';
  if (p.age < 18) return 'Too young to go out on loan.';
  if (p.next) return `${p.name} has already agreed terms for next season.`;
  if (p.contract.ends <= w.season) return 'This is the last year of the contract. Sort out a new one first.';
  if ((p.tags || []).includes('OVS')) return 'Has already agreed to a move overseas.';
  if (LE.ids(w).includes(p.id)) return 'You cannot send one of your leaders away. Change the leadership group first.';
  if (out(w).length >= L.most) return `You already have ${L.most} players out on loan.`;
  if (squadOf(w, w.userClub).filter(q => q.contract.grade !== 'junior').length <= L.keep && p.contract.grade !== 'junior') return 'Your squad is too thin to lend anyone.';
  return '';
}
// Clubs that would play them, best chance of a game first: { c, start, pay: wage they cover }.
export function clubs(w, p) {
  const me = w.clubs[w.userClub], kind = Object.fromEntries(w.comps.map(c => [c.id, c.kind])), res = [];
  for (const c of Object.values(w.clubs)) {
    if (c.id === me.id || c.parent || c.joins || c.gender !== p.gender || !c.comp || kind[c.comp] === 'reserve' || isUK(c) !== isUK(me)) continue;
    const at = pickFrom([...squadOf(w, c.id).filter(q => !q.injury || q.injury.weeks <= 2), p]).indexOf(p.id); // their best side, with this player in it
    if (at < 0 || at >= daySize(c)) continue;
    const start = at < 13;
    res.push({ c, start, pay: round(Math.min(p.contract.wage || 0, Math.max(0, capInfo(w, c.id).room))), lvl: (c.level || 0) * 3 + (c.rep || 0) });
  }
  return res.sort((a, b) => b.start - a.start || (b.c.comp === me.comp) - (a.c.comp === me.comp) || b.lvl - a.lvl).slice(0, L.offers);
}
export function send(w, p, to) {
  const o = blocked(w, p) ? null : clubs(w, p).find(x => x.c.id === to); if (!o) return null;
  const k = p.contract, first = dayIds(w).includes(p.id), top = k.grade === 'top30';
  p.loan = { from: k.clubId, grade: k.grade, n: 0, short: top ? (k.wage || 0) - o.pay : 0, t: p.ss?.y === w.season ? p.ss.t : 0 };
  const s = w.clubs[k.clubId].sheet, i = s ? s.indexOf(p.id) : -1; if (i >= 0) s[i] = null;
  k.clubId = to; k.grade = 'dev'; reindex(w);
  if (w.mk) { w.mk.block = (w.mk.block || []).filter(x => x !== p.id); if (w.mk.tr) w.mk.tr = w.mk.tr.filter(x => !x.get.includes(p.id) && !x.give.includes(p.id)); }
  mood(w, p, first ? -1 : 0.6, first ? 'Sent out on loan' : 'A chance to play');
  return o;
}
export function back(w, p) {
  const s = w.clubs[p.contract.clubId]?.sheet, i = s ? s.indexOf(p.id) : -1; if (i >= 0) s[i] = null;
  p.contract.clubId = p.loan.from; p.contract.grade = p.loan.grade; delete p.loan; reindex(w);
}
export const allBack = w => { const l = Object.values(w.players).filter(p => p.loan); l.forEach(p => back(w, p)); return l; };
// Once a week. Reports the tries scored by your players elsewhere.
export function week(w) {
  const tries = [], free = [], names = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]);
  for (const p of out(w)) {
    const o = p.loan, t = p.ss?.y === w.season ? p.ss.t : 0, at = w.clubs[p.contract.clubId].short; o.n++;
    if (t > o.t) tries.push(`${p.name} scored ${t - o.t === 1 ? 'a try' : `${t - o.t} tries`} for ${at}`);
    o.t = t;
    if (month(w) && o.n === L.weeks) free.push(p.name);
  }
  const news = tries.length ? [`On loan: ${names(tries)}.`] : [];
  if (free.length) news.push(`${names(free)} can now be recalled from loan, or can stay until the regular season ends.`);
  return news;
}
// Young players in your squad who are not getting any football.
export function idle(w) {
  if (blockedAll(w)) return [];
  const r = compRound(w, w.clubs[w.userClub].comp), day = new Set(dayIds(w));
  return squadOf(w, w.userClub).filter(p => p.age >= 18 && p.age <= CONFIG.dev.gameAge && !day.has(p.id) && (p.ss?.y === w.season ? p.ss.g : 0) <= r * 0.25 && !blocked(w, p)).sort((a, b) => rating(b) - rating(a)).slice(0, 8);
}
const blockedAll = w => (w.phase !== 'season' && w.phase !== 'pre') || !windowOpen(w) || out(w).length >= L.most;
