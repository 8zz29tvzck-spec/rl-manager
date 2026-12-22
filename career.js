// Your job: club money, the board's confidence in you, the media, and end-of-season honours.
import { chairX, past } from './universe.js?v=20261222061357';
import { CONFIG } from './config.js?v=20261222061357';
import * as STAFF from './staff.js?v=20261222061357';
import { rng } from './rng.js?v=20261222061357';
import { rating, squadOf, capInfo, money } from './club.js?v=20261222061357';
import { ladder, ladderOf, posIn } from './season.js?v=20261222061357';
import { wealth, history } from './clubprofile.js?v=20261222061357';
import { noteMood, ensurePl } from './pers.js?v=20261222061357';

import * as WORKS from './works.js?v=20261222061357';

const MO = CONFIG.money, BD = CONFIG.board;
const lerp = (a, b, x) => a + (b - a) * Math.max(0, Math.min(1, x));
const repX = c => ((c.rep || 12) - 10) / 10; // 0 for the smallest club, 1 for the biggest
export const strength = (w, id) => { const t = squadOf(w, id).map(rating).sort((a, b) => b - a).slice(0, 17); return t.reduce((a, b) => a + b, 0) / (t.length || 1); };
export const squadRank = (w, id) => { const g = w.clubs[id].group, comp = w.comps.find(c => c.id === w.clubs[id].comp); return comp.clubs.filter(x => !g || w.clubs[x].group === g).map(x => [x, strength(w, x)]).sort((a, b) => b[1] - a[1]).findIndex(x => x[0] === id) + 1; };
const posOf = posIn;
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
  const wages = squadOf(w, id).reduce((s, p) => s + (p.contract.wage || 0), 0);
  book(w, 'grant', b.grant / weeks); book(w, 'sponsor', b.sponsor / weeks); book(w, 'merch', b.merch / weeks);
  book(w, 'wages', wages / weeks); book(w, 'staff', b.staff / weeks); book(w, 'scouts', b.scouts / weeks);
  if (homeGame) book(w, 'gate', attendance * b.ticket);
  w.fin.bal = Math.round(w.fin.bal);
}
export const spend = (w, v, key) => { ensureCareer(w); book(w, key, v); };
export const payout = (w, v) => { ensureCareer(w); book(w, 'payouts', v); };
export const prize = (w, v) => { ensureCareer(w); book(w, 'prize', v); };
export const income = (w, v, key = 'sponsor') => { ensureCareer(w); book(w, key, v); };
// Crowd for a home game: reputation, form and the opponent.
export function attendance(w, homeId, awayId, final) {
  const b = budget(w, homeId), r = rng(`${w.seed}|crowd|${w.season}|${w.round}|${w.fweek || 0}|${homeId}`);
  const pos = posOf(w, homeId), n = ladderOf(w, homeId).length;
  let x = b.crowd * (1.12 - 0.24 * (pos - 1) / (n - 1)) * (0.9 + r.next() * 0.2) * (1 + repX(w.clubs[awayId]) * 0.15) * (homeId === w.userClub ? 0.88 + (w.uni?.fans ?? 55) * 0.0022 : 1);
  if (final) x *= 1.8;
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
  if (old?.fin) {
    const now = pos;
    pos = Math.round(now * BD.squadWeight + place(old.fin) * (1 - BD.squadWeight));
    if (pos !== now) why = `your squad ranking and last season's finish of ${ord(old.fin)}`;
  }
  if (old && old.fin && old.season < w.season && pos > old.target + BD.maxEase) { pos = old.target + BD.maxEase; why = `last season's goal. They will only ease it by ${BD.maxEase} places a year`; }
  if (w.uni?.deal?.k === 'finals' && pos > cut) { pos = cut; why = 'your promise to make the finals'; }
  pos = Math.min(n - 1, pos);
  w.board = { club: id, season: w.season, conf: old ? Math.round((old.conf + BD.start) / 2) : BD.start, target: pos, goal: goalText(w, id, pos, n), rank, why, miss: old?.miss || 0, trend: [] };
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
    d *= d < 0 ? chairX(w, 'loss') * (1 + 0.15 * past(w, 'legend') - 0.2 * past(w, 'bush')) : chairX(w, 'win');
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
  if (big && Math.abs(big.hs - big.as) >= 24) { const [wn, ls] = big.hs > big.as ? [big.h, big.a] : [big.a, big.h]; headline(w, r.pick([`${w.clubs[wn].short} run riot against ${w.clubs[ls].short}`, `${w.clubs[ls].short} humbled in ${Math.max(big.hs, big.as)}-${Math.min(big.hs, big.as)} thumping`, `Statement win for ${w.clubs[wn].short}`])); }
  const close = mine.find(x => Math.abs(x.hs - x.as) <= 2 && x !== big);
  if (close) headline(w, `Thriller: ${w.clubs[close.h].short} ${close.hs}, ${w.clubs[close.a].short} ${close.as}`);
  const best = mine.filter(x => x.motm).sort((a, b) => b.mr - a.mr)[0];
  if (best && w.players[best.motm]) headline(w, `Player of the round: ${w.players[best.motm].name} (${w.clubs[w.players[best.motm].contract.clubId]?.short || ''})`, 'award');
  if (w.phase === 'season') {
    const L = ladderOf(w, w.userClub);
    if (L[0].p >= 5 && r.chance(0.35)) headline(w, `${w.clubs[L[0].id].short} set the pace on ${L[0].pts} points`);
    const last = L.at(-1); if (last.p >= 8 && r.chance(0.2)) headline(w, `Pressure mounts at ${w.clubs[last.id].short} after ${last.l} losses`);
  }
}

// ---------- press conference ----------
// One question after your match, three ways to answer. Effects are shown before you pick.
// Say the same thing week after week and people stop listening: each repeat counts for less.
const toneOf = w => { const pl = ensurePl(w); return pl.tone || (pl.tone = { k: '', n: 0 }); };
export const wornBy = (w, choice) => { const t = toneOf(w); return BD.wear[Math.min(BD.wear.length - 1, t.k === choice ? t.n : 0)]; };
// Was the match before this one also a narrow loss?
function narrowBefore(w) {
  const id = w.userClub, mine = (w.fx?.[w.clubs[id].comp] || []).flatMap(rd => rd.filter(g => g[2] && g[1] !== 'BYE' && (g[0] === id || g[1] === id)));
  const g = mine.at(w.phase === 'finals' ? -1 : -2); if (!g) return false;
  const m = g[0] === id ? g[2][0] - g[2][1] : g[2][1] - g[2][0];
  return m < 0 && m > -13;
}
export function pressQuestion(w, res) {
  const r = rng(`${w.seed}|press|${w.season}|${w.round}|${w.fweek || 0}`);
  const m = res.for - res.against, opp = w.clubs[res.opp].short;
  const q = m >= 13 ? r.pick([`That was a dominant display against ${opp}. Is this side a genuine contender?`, `A big win. Who stood out for you today?`])
    : m > 0 ? r.pick([`A tight one against ${opp}. What got you over the line?`, `Not your prettiest win. Are you happy with that?`])
    : m === 0 ? `A draw with ${opp}. A point gained or a point lost?`
    : m > -13 ? r.pick([`So close against ${opp}. Where did it slip away?`, narrowBefore(w) ? 'Another narrow loss. Is the pressure building?' : 'A narrow loss. What was the difference in the end?'])
    : r.pick([`That was a hiding from ${opp}. What went wrong?`, `Fans are frustrated after that result. What do you say to them?`]);
  const a = m > 0 ? [
    ['praise', 'Credit to the players. They did everything we asked.', 'Squad morale up a little.'],
    ['demand', 'We can be a lot better. I want more next week.', 'Board likes the ambition. Players who struggled lose a little morale.'],
    ['calm', 'One week at a time. We move on to the next one.', 'No effect.'],
  ] : [
    ['praise', 'I back this group. The effort was there.', 'Squad morale up a little. Board confidence dips slightly.'],
    ['demand', 'That\'s not good enough. Changes are coming.', 'Board likes the accountability. Players who struggled lose morale.'],
    ['blame', 'I\'ll take that one. It\'s on me.', 'Board confidence up slightly. No effect on morale.'],
  ];
  for (const x of a) { const f = wornBy(w, x[0]); if (x[0] !== 'calm' && f < 1) x[2] += f ? ' You have said it before, so it counts for less.' : ' You keep saying it, so it no longer helps.'; }
  return { q, a, won: m > 0 };
}
export function pressAnswer(w, choice, ctx) {
  const B = w.board, ids = ctx.ids || [], f = wornBy(w, choice), t = toneOf(w); // f: what the good side is still worth
  Object.assign(t, t.k === choice ? { n: t.n + 1 } : { k: choice, n: 1 });
  const ps = ids.map(id => w.players[id]).filter(Boolean);
  const bump = (p, v) => { p.morale = Math.max(1, Math.min(20, Math.round((p.morale + v) * 10) / 10)); noteMood(w, p, 'Press conference', v); };
  if (choice === 'praise') { if (f) ps.forEach(p => bump(p, 0.6 * f)); if (!ctx.won) B.conf = Math.max(0, B.conf - 1); }
  if (choice === 'demand') { ps.filter(p => (ctx.ratings?.[p.id] ?? 6) < 6.5).forEach(p => bump(p, -0.6)); B.conf = Math.min(100, B.conf + 1.5 * f); }
  if (choice === 'blame') B.conf = Math.min(100, B.conf + f);
}

// ---------- honours ----------
export function seasonAwards(w, compId) {
  const ps = Object.values(w.players).filter(p => p.ss?.y === w.season && w.clubs[p.contract.clubId]?.comp === compId);
  const n = w.comps.find(c => c.id === compId).clubs.length, minG = compId === 'NRLW' ? 6 : compId === 'CH' ? 8 : 12;
  const avg = p => p.ss.rs / p.ss.g;
  const best = (list, f) => list.slice().sort((a, b) => f(b) - f(a))[0] || null;
  const poy = best(ps.filter(p => p.ss.g >= minG), avg);
  const rookie = best(ps.filter(p => p.ss.g >= Math.round(minG * 0.6) && p.age <= 21), avg);
  const tries = best(ps, p => p.ss.t + p.ss.g * 0.001), points = best(ps, p => p.ss.pts + p.ss.g * 0.001);
  const L = ladder(w, compId);
  const rec = p => p ? { id: p.id, name: p.name, club: p.contract.clubId, v: 0 } : null;
  return {
    season: w.season, comp: compId, minor: L[0].id, spoon: L[n - 1].id,
    poy: poy && { ...rec(poy), v: Math.round(avg(poy) * 100) / 100 }, rookie: rookie && { ...rec(rookie), v: Math.round(avg(rookie) * 100) / 100 },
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
