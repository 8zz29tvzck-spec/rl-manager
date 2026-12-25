// Your job: club money, the board's confidence in you, the media, and end-of-season honours.
import * as SAY from './data/voices.js?v=20261225001303';
import { winner } from './awards.js?v=20261225001303';
import { chairX, past } from './universe.js?v=20261225001303';
import { CONFIG } from './config.js?v=20261225001303';
import * as STAFF from './staff.js?v=20261225001303';
import { rng } from './rng.js?v=20261225001303';
import { rating, squadOf, capInfo, money } from './club.js?v=20261225001303';
import { ladder, ladderOf, posIn } from './season.js?v=20261225001303';
import * as VN from './venue.js?v=20261225001303';
import { wealth, history } from './clubprofile.js?v=20261225001303';

import * as WORKS from './works.js?v=20261225001303';
import * as CO from './coach.js?v=20261225001303';

const MO = CONFIG.money, BD = CONFIG.board;
const lerp = (a, b, x) => a + (b - a) * Math.max(0, Math.min(1, x));
const repX = c => ((c.rep || 12) - 10) / 10; // 0 for the smallest club, 1 for the biggest
export const strength = (w, id) => { const t = squadOf(w, id).map(rating).sort((a, b) => b - a).slice(0, 17); return t.reduce((a, b) => a + b, 0) / (t.length || 1); };
export const squadRank = (w, id) => { const g = w.clubs[id].group, comp = w.comps.find(c => c.id === w.clubs[id].comp); return comp.clubs.filter(x => !g || w.clubs[x].group === g).map(x => [x, strength(w, x)]).sort((a, b) => b[1] - a[1]).findIndex(x => x[0] === id) + 1; };
const posOf = (...a) => posIn(...a);
const fkC = c => c.fk || c.gender;

// ---------- money ----------
// A season's budget lines for a club (A$). Income is spread across the year; gate money comes per home game.
export function budget(w, id) {
  const c = w.clubs[id], m = MO[fkC(c)] || MO[c.gender], x = repX(c);
  const scouts = id === w.userClub ? (w.scouts || []).reduce((s, sc) => s + sc.wage, 0) : 0;
  const mine = id === w.userClub, sponsor = Math.round(lerp(m.sponsor[0], m.sponsor[1], x) * wealth(id) * history(id)), merch = Math.round(lerp(m.merch[0], m.merch[1], x) * wealth(id) * history(id));
  const crowd = Math.round(lerp(m.crowd[0], m.crowd[1], x) * history(id));
  // Bigger clubs cost more to run: match days, marketing and staff all grow with the income they bring in.
  const run = m.run ? Math.round(m.run * (sponsor + merch + crowd * m.ticket * CONFIG.works.homeGames[fkC(c)])) : 0;
  return {
    grant: m.grant, sponsor, merch, crowd: Math.round(crowd * (mine ? WORKS.crowds(w) : 1)), ticket: m.ticket,
    staff: (Array.isArray(m.staff) ? Math.round(lerp(m.staff[0], m.staff[1], x)) : m.staff) + run + (mine ? STAFF.wages(w) + WORKS.upkeep(w) : 0), scouts,
  };
}
export function ensureCareer(w) {
  if (!w.userClub) return;
  const c = w.clubs[w.userClub], m = MO[fkC(c)] || MO[c.gender];
  if (!w.fin || w.fin.club !== c.id) w.fin = { club: c.id, bal: Math.round(lerp(m.start[0], m.start[1], repX(c)) * wealth(c.id) / 1e4) * 1e4, y: blankYear(w), hist: [] };
  if (!w.board || w.board.club !== c.id) newBoard(w);
  w.media = w.media || []; w.honours = w.honours || [];
}
const blankYear = w => ({ season: w.season, grant: 0, sponsor: 0, merch: 0, gate: 0, prize: 0, wages: 0, staff: 0, scouts: 0, payouts: 0, projects: 0, owners: 0, rescue: 0, fees: 0 });
export const INCOME = ['grant', 'sponsor', 'merch', 'gate', 'prize', 'rescue'], COSTS = ['wages', 'staff', 'scouts', 'payouts', 'projects', 'owners'];
const book = (w, k, v) => { w.fin.y[k] = (w.fin.y[k] || 0) + v; w.fin.bal += (COSTS.includes(k) ? -v : v); };
export function financeWeek(w, { homeGame = false, attendance = 0 } = {}) {
  ensureCareer(w);
  const id = w.userClub, b = budget(w, id), weeks = CONFIG.season.weeks || 37;
  const wages = squadOf(w, id).reduce((s, p) => s + (p.contract.wage || 0), 0) + (id === w.userClub ? Object.values(w.players).reduce((s, p) => s + (p.loan?.from === id ? p.loan.short : 0), 0) : 0);
  book(w, 'grant', b.grant / weeks); book(w, 'sponsor', b.sponsor / weeks * (1 + CO.has(w, 'sponsor'))); book(w, 'merch', b.merch / weeks);
  book(w, 'wages', wages / weeks); book(w, 'staff', b.staff / weeks); book(w, 'scouts', b.scouts / weeks);
  if (homeGame) book(w, 'gate', attendance * b.ticket * (1 + CO.has(w, 'gate')));
  w.fin.bal = Math.round(w.fin.bal);
}
export const gate = (w, n) => { const v = Math.round(n * budget(w, w.userClub).ticket * (1 + CO.has(w, 'gate'))); ensureCareer(w); book(w, 'gate', v); return v; };
export const spend = (w, v, key) => { ensureCareer(w); book(w, key, v); };
export const payout = (w, v) => { ensureCareer(w); book(w, 'payouts', v); };
export const prize = (w, v) => { ensureCareer(w); book(w, 'prize', v); };
export const finalsPrize = w => { const c = w.clubs[w.userClub]; return (MO[fkC(c)] || MO[c.gender]).prize.finals; };
export const income = (w, v, key = 'sponsor') => { ensureCareer(w); book(w, key, v); };
// Crowd for a home game: reputation, form and the opponent.
export function attendance(w, homeId, awayId, final) {
  const b = budget(w, homeId), r = rng(`${w.seed}|crowd|${w.season}|${w.round}|${w.fweek || 0}|${homeId}`);
  const pos = posOf(w, homeId), n = ladderOf(w, homeId).length;
  let x = b.crowd * (1.12 - 0.24 * (pos - 1) / (n - 1)) * (0.9 + r.next() * 0.2) * (1 + repX(w.clubs[awayId]) * 0.15) * (homeId === w.userClub ? 0.88 + (w.uni?.fans ?? 55) * 0.0022 : 1);
  if (final) x *= 1.8;
  x *= VN.crowd(w, homeId, awayId);
  return Math.round(x / 10) * 10;
}

// ---------- board ----------
const TARGETS = [[2, 1], [5, 4], [9, 8], [13, 10], [99, 14]]; // [squad rank up to, ladder place expected], for a 17-club league
const cutOf = (w, id) => (w.clubs[id].group ? 4 : CONFIG.season.finals[w.clubs[id].comp]);
function goalText(w, id, pos, n) {
  const c = w.clubs[id], g = c.group ? ' in your conference' : '';
  if (pos === 1) return c.fk === 'SL' ? 'Win the Grand Final' : c.fk === 'CH' ? 'Win the Championship' : 'Win the premiership';
  if (pos >= n - 1) return `Stay off the bottom${g}`;
  return pos < cutOf(w, id) ? `Finish in the top ${pos}${g}` : pos === cutOf(w, id) ? 'Make the finals' : `Finish ${ord(pos)} or better${g}`;
}
// The board weighs your squad against where you finished last year and what you promised, and it can only
// lower its sights a little each year. A squad that falls away is your problem, not an excuse.
export function newBoard(w) {
  const id = w.userClub, rank = squadRank(w, id), n = ladderOf(w, id).length, cut = cutOf(w, id);
  const scale = n / 17, old = w.board?.club === id ? w.board : null; // NRLW has 12 clubs
  const place = r => Math.min(n - 1, Math.max(1, Math.round(TARGETS.find(([maxRank]) => r <= Math.round(maxRank * scale))[1] * scale)));
  let pos = place(rank), why = 'your squad ranking';
  const other = old?.comp && old.comp !== w.clubs[id].comp, up = other && w.clubs[id].comp === 'SL'; // promoted or relegated: last year's ladder says nothing about this one
  if (up && pos < Math.round(n * BD.newcomer)) { pos = Math.round(n * BD.newcomer); why = 'this being your first season in Super League'; }
  if (old?.fin && !other) {
    const now = pos;
    pos = Math.round(now * BD.squadWeight + place(old.fin) * (1 - BD.squadWeight));
    if (pos !== now) why = `your squad ranking and last season's finish of ${ord(old.fin)}`;
  }
  if (old && old.fin && !other && old.season < w.season && pos > old.target + BD.maxEase) { pos = old.target + BD.maxEase; why = `last season's goal. They will only ease it by ${BD.maxEase} places a year`; }
  if (w.uni?.deal?.k === 'finals' && pos > cut) { pos = cut; why = 'your promise to make the finals'; }
  pos = Math.min(n - 1, pos);
  w.board = { club: id, comp: w.clubs[id].comp, season: w.season, conf: old ? Math.round((old.conf + BD.start) / 2) : BD.start, target: pos, goal: goalText(w, id, pos, n), rank, why, miss: old?.miss || 0, trend: [] };
}
export const boardMood = c => c >= 75 ? 'Delighted' : c >= 58 ? 'Pleased' : c >= 42 ? 'Content' : c >= 28 ? 'Concerned' : 'Losing patience';
// After each round you play (or sit out on a bye).
export function boardWeek(w, res) {
  ensureCareer(w);
  const B = w.board, id = w.userClub;
  let d = 0;
  if (res) {
    const fav = strength(w, id) - strength(w, res.opp); // positive: we were favourites
    if (res.for > res.against) d += BD.win + (fav < -0.3 ? BD.upset : 0);
    else if (res.for < res.against) d += BD.loss - (fav > 0.3 ? BD.upset * 0.6 : 0);
    d *= d < 0 ? chairX(w, 'loss') * (1 + 0.15 * past(w, 'legend') - 0.2 * past(w, 'bush')) * (1 - CO.has(w, 'board')) : chairX(w, 'win');
    if (res.final) d *= 2;
  }
  const played = ladderOf(w, id).find(r => r.id === id).p;
  if (played >= 4 && w.phase === 'season') d += (B.target - posOf(w, id)) * BD.ladderPull / 4;
  if (w.fin.bal < 0) d += BD.debt * chairX(w, 'debt');
  B.conf = Math.max(0, Math.min(100, Math.round((B.conf + d) * 10) / 10));
  B.trend.push(Math.round(B.conf)); if (B.trend.length > 40) B.trend.shift();
  return played >= BD.afterRound && B.conf < BD.sackMid;
}
// Season review once the grand final is done. Returns {text, delta, sacked}.
export function boardReview(w, { premiers, finalsReached }) {
  const B = w.board, id = w.userClub, pos = posOf(w, id);
  let delta = (B.target - pos) * BD.review / 2;
  if (premiers) delta += 25; else if (finalsReached && B.target > (w.clubs[id].group ? 4 : CONFIG.season.finals[w.clubs[id].comp])) delta += 6;
  if (w.fin.bal < 0) delta -= 6;
  const met = premiers || pos <= B.target, again = !met && B.miss > 0;
  if (again) delta -= BD.again;
  B.fin = pos; B.miss = met ? 0 : (B.miss || 0) + 1;
  B.conf = Math.max(0, Math.min(100, Math.round(B.conf + delta)));
  const text = premiers ? 'Premiers. The board is thrilled and your job is as safe as it gets.'
    : met ? `The board asked you to ${B.goal.toLowerCase()} and you finished ${ord(pos)}. They're happy with the progress.`
    : `The board asked you to ${B.goal.toLowerCase()}. Finishing ${ord(pos)} fell short.${again ? ` That is ${B.miss} years in a row, and they are losing faith.` : ''}`;
  return { text, delta: Math.round(delta), sacked: B.conf < BD.sackEnd, met };
}
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
// Clubs that would hire you after a sacking: the weaker half of your competition, not your old club.
export function jobOffers(w) {
  const id = w.userClub, comp = w.comps.find(c => c.id === w.clubs[id].comp);
  return comp.clubs.filter(x => x !== id && !w.clubs[x].parent).map(x => [x, strength(w, x)]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => x[0]);
}

// ---------- media ----------
export function headline(w, h, kind = 'news') {
  w.media = w.media || [];
  w.media.unshift({ s: w.season, r: w.phase === 'finals' ? `Finals week ${w.fweek}` : w.phase === 'season' ? `Round ${w.round}` : w.phase === 'pre' ? 'Pre-season' : 'Grand final', h, k: kind });
  if (w.media.length > 40) w.media.length = 40;
}
// Headlines for a finished round. results: [{comp,h,a,hs,as,motm,mr}] including your match.
export function roundMedia(w, results) {
  const r = rng(`${w.seed}|media|${w.season}|${w.round}|${w.fweek || 0}`);
  const comp = w.clubs[w.userClub].comp, mine = results.filter(x => x.comp === comp && !x.reserve);
  if (!mine.length) return;
  const big = mine.slice().sort((a, b) => Math.abs(b.hs - b.as) - Math.abs(a.hs - a.as))[0];
  if (big && Math.abs(big.hs - big.as) >= 24) { const [wn, ls] = big.hs > big.as ? [big.h, big.a] : [big.a, big.h]; headline(w, SAY.line(SAY.BIG, r.next(), { a: w.clubs[wn].short, b: w.clubs[ls].short, x: Math.max(big.hs, big.as), y: Math.min(big.hs, big.as) })); }
  const close = mine.find(x => Math.abs(x.hs - x.as) <= 2 && x !== big);
  if (close) headline(w, SAY.line(close.hs === close.as ? SAY.LEVEL : SAY.TIGHT, r.next(), { h: w.clubs[close.h].short, x: close.hs, g: w.clubs[close.a].short, y: close.as }));
  const best = mine.filter(x => x.motm).sort((a, b) => b.mr - a.mr)[0];
  if (best && w.players[best.motm]) headline(w, `Player of the round: ${w.players[best.motm].name} (${w.clubs[w.players[best.motm].contract.clubId]?.short || ''})`, 'award');
  if (w.phase === 'season') {
    const L = ladderOf(w, w.userClub);
    if (L[0].p >= 5 && r.chance(0.35)) headline(w, SAY.line(SAY.TOP, r.next(), { c: w.clubs[L[0].id].short, p: L[0].pts }));
    const last = L.at(-1); if (last.p >= 8 && r.chance(0.2)) headline(w, SAY.line(SAY.LAST, r.next(), { c: w.clubs[last.id].short, l: last.l }));
  }
}

// ---------- honours ----------
// Coach of the year: a high finish counts, and so does finishing above what the squad looked worth.
function bestCoach(w, compId, L) {
  if (w.comps.find(c => c.id === compId).kind !== 'senior' || !w.uni?.coaches) return null; const A = CONFIG.awards.coach, S = L.map(r => [r.id, strength(w, r.id)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const top = L.map((r, i) => ({ id: r.id, i, v: (S.indexOf(r.id) - i) / L.length * A.above + (r.p ? r.w / r.p : 0) * A.wins + (i ? 0 : A.first) })).sort((a, b) => b.v - a.v)[0], you = top.id === w.userClub, n = you ? w.uni.you?.n || 'Coach' : w.uni.coaches[top.id]?.n;
  return n ? { n, club: top.id, you, pos: top.i + 1, rank: S.indexOf(top.id) + 1 } : null;
}
export function seasonAwards(w, compId) {
  const ps = Object.values(w.players).filter(p => p.ss?.y === w.season && w.clubs[p.contract.clubId]?.comp === compId);
  const n = w.comps.find(c => c.id === compId).clubs.length, minG = compId === 'NRLW' ? 6 : compId === 'CH' ? 8 : 12;
  const avg = p => p.ss.rs / p.ss.g;
  const best = (list, f) => list.slice().sort((a, b) => f(b) - f(a))[0] || null;
  const W1 = winner(w, compId), poy = W1 ? W1.p : best(ps.filter(p => p.ss.g >= minG), avg); // votes decide it; seasons begun before votes existed go on average rating
  const rookie = best(ps.filter(p => p.ss.g >= Math.round(minG * 0.6) && p.age <= 21), avg);
  const tries = best(ps, p => p.ss.t + p.ss.g * 0.001), points = best(ps, p => p.ss.pts + p.ss.g * 0.001);
  const L = ladder(w, compId);
  const rec = p => p ? { id: p.id, name: p.name, club: p.contract.clubId, v: 0 } : null;
  return {
    season: w.season, comp: compId, coy: bestCoach(w, compId, L), minor: L[0].id, spoon: L[n - 1].id,
    poy: poy && { ...rec(poy), v: Math.round(avg(poy) * 100) / 100, ...(W1 ? { votes: W1.v } : {}) }, rookie: rookie && { ...rec(rookie), v: Math.round(avg(rookie) * 100) / 100 },
    tries: tries && { ...rec(tries), v: tries.ss.t }, points: points && { ...rec(points), v: points.ss.pts },
  };
}
export function closeYear(w) {
  ensureCareer(w);
  const news = WORKS.takeShare(w);
  w.fin.hist.unshift({ ...w.fin.y, bal: w.fin.bal }); w.fin.hist.length = Math.min(w.fin.hist.length, 6);
  w.fin.y = blankYear(w);
  return news;
}
export { money };
