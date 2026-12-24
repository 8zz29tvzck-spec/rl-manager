// The season loop: one call per week. Used by the app and by the test scripts.
import * as AC from './academy.js?v=20261224235221';
import * as PTM from './parttime.js?v=20261224235221';
import * as SW from './switch.js?v=20261224235221';
import * as LAST from './lastday.js?v=20261224235221';
import * as CN from './clubnight.js?v=20261224235221';
import * as CH from './challenge.js?v=20261224235221';
import * as WORKS from './works.js?v=20261224235221';
import * as UNI from './universe.js?v=20261224235221';
import * as VO from './voices.js?v=20261224235221';
import * as STORY from './stories.js?v=20261224235221';
import { CONFIG } from './config.js?v=20261224235221';
import { rng } from './rng.js?v=20261224235221';
import { weekTick, autoPick, squadOf, rating, indexed, reindex } from './club.js?v=20261224235221';
import { simMatch, summary } from './engine.js?v=20261224235221';
import { simCup, cupHeads, simRound, simFinalsWeek, startFinals, buildFinals, userFixture, applyMatch, sideOf, matchSeed, compRound, premiers, inFinals, ladder, ladderOf, posIn } from './season.js?v=20261224235221';
import { advanceYear } from './world.js?v=20261224235221';
import * as SC from './scout.js?v=20261224235221';
import * as HK from './hooks.js?v=20261224235221';
import * as KS from './keepsake.js?v=20261224235221';
import * as TP from './tips.js?v=20261224235221';
import * as LN from './loans.js?v=20261224235221';
import { inSeasonDev } from './dev.js?v=20261224235221';
import { marketWeek } from './market.js?v=20261224235221';
import { madMonday } from './scandals.js?v=20261224235221';
import * as DL from './deals.js?v=20261224235221';
import { firstCoach } from './jobs.js?v=20261224235221';
import * as CR from './career.js?v=20261224235221';
import * as RJ from './repjob.js?v=20261224235221';
import * as GR from './grading.js?v=20261224235221';
import * as REP from './rep.js?v=20261224235221';
import * as MG from './mentors.js?v=20261224235221';
import * as PT from './positions.js?v=20261224235221';
import * as PLAN from './plan.js?v=20261224235221';
import * as AW from './awards.js?v=20261224235221';
import * as BK from './records.js?v=20261224235221';
import * as PE from './people.js?v=20261224235221';
import * as CO from './coach.js?v=20261224235221';
import * as CP from './cup.js?v=20261224235221';
import * as TG from './targets.js?v=20261224235221';

const SEA = CONFIG.season;
export const lastRound = w => Math.max(...w.comps.map(c => (SEA.offset[c.id] || 0) + SEA.rounds[c.id]));
const userComp = w => w.clubs[w.userClub].comp;

// Pre-season week (no games unless a trial).
export const preWeek = (w) => indexed(w, () => preWeekNow(w));
function preWeekNow(w) {
  const news = [...weekTick(w), ...PT.week(w), ...MG.week(w), ...SC.scoutWeek(w)];
  if (w.userClub) { news.push(...LN.week(w)); PLAN.quietWeek(w); news.push(...PE.eventWeek(w, true), ...STORY.week(w)); reindex(w); const d = DL.week(w); news.push(...d.news); d.media.forEach(h => CR.headline(w, h, 'transfer')); } // pre-season sessions
  CR.financeWeek(w); if (w.userClub) news.push(...WORKS.week(w));
  return news;
}

export const startSeason = (w) => indexed(w, () => startSeasonNow(w));
function startSeasonNow(w) {
  w.phase = 'season'; w.round = 1; w.trials = [];
  CR.ensureCareer(w); const paid = PTM.kickOff(w);
  const out = { news: [...paid, ...weekTick(w), ...PT.week(w), ...MG.week(w), ...SC.scoutWeek(w)], media: [] };
  CR.financeWeek(w); if (w.userClub) out.news.push(...WORKS.week(w));
  // NRLW starts mid-year: the NRL rounds before it are played out first.
  while (compRound(w, userComp(w)) < 1) { const r = week(w, null); out.news.push(...r.news); }
  CR.headline(w, `Round ${compRound(w, userComp(w))} is here: the ${w.season} ${userComp(w)} season starts`);
  TG.offer(w, compRound(w, userComp(w)));
  return out;
}

// Finish the current week. res: your match ({for, against, opp, home, final}) or null for a bye or a week off.
// Returns { news, results, sacked, ended }.
export const week = (w, res) => indexed(w, () => weekNow(w, res));
function weekNow(w, res) {
  if (res?.cup) return cupNight(w, res);
  const news = [], fin = w.phase === 'finals';
  news.push(...TG.week(w, res));
  if (res && typeof res.for === 'number') CO.game(w, res, CR.squadRank(w, res.opp) - CR.squadRank(w, w.userClub));
  const results = indexed(w, () => (fin ? simFinalsWeek(w) : simRound(w)));
  cupHeads(w).forEach(h => CR.headline(w, h, 'award'));
  if (res?.summary) results.push(res.summary);
  if (res && typeof res.for === 'number') news.push(...VO.afterGame(w, res));
  { const ww = indexed(w, () => UNI.worldWeek(w, results, { ladder, strength: CR.strength })); news.push(...ww.news); ww.media.forEach(h => CR.headline(w, h)); }
  if (!fin) { const x = KS.week(w, results, w.userClub); if (x) { news.push(x.t); if (w.uni && x.won) w.uni.fans = Math.max(0, Math.min(100, (w.uni.fans ?? 55) + (x.won > 0 ? 1 : -1))); } }
  // your reserve side (NSW Cup or Queensland Cup affiliate)
  const rs = Object.values(w.clubs).find(c => c.parent === w.userClub);
  const rr = rs && results.find(x => x.h === rs.id || x.a === rs.id);
  if (rr) {
    const us = rr.h === rs.id, f = us ? rr.hs : rr.as, a = us ? rr.as : rr.hs, opp = w.clubs[us ? rr.a : rr.h];
    news.push(`Reserves (${w.comps.find(c => c.id === rs.comp).short}): ${rs.name} ${f > a ? 'beat' : f < a ? 'lost to' : 'drew with'} ${opp.name} ${f}–${a}.${rr.motm && w.players[rr.motm]?.contract.clubId === w.userClub ? ` Best on ground: ${w.players[rr.motm].name}.` : ''}`);
  }
  if (!fin && w.phase === 'season') { const rp = REP.repWeek(w); news.push(...rp.news); rp.media.forEach(h => CR.headline(w, h, 'rep')); }
  if (!fin) { const x = TP.week(w, userComp(w), w.userClub); if (x) { news.push(...TP.say(x)); if (x.end && x.at === 1 && w.uni) w.uni.fans = Math.min(100, (w.uni.fans ?? 55) + 3); } }
  if (!fin) { const t = AW.week(w), mine = (t?.L || []).map(([id]) => w.players[id]).filter(p => p?.contract.clubId === w.userClub).map(p => p.name); if (mine.length) news.push(`Team of the round: ${mine.length > 1 ? `${mine.slice(0, -1).join(', ')} and ${mine.at(-1)}` : mine[0]}.`); }
  { const b = BK.week(w); news.push(...b.news); b.media.forEach(h => CR.headline(w, h, 'award')); }
  news.push(...weekTick(w), ...PT.week(w), ...MG.week(w), ...SC.scoutWeek(w), ...HK.dripWeek(w));
  HK.chainWeek(w); news.push(...LN.week(w));
  if (!fin && w.phase === 'season' && w.round % CONFIG.dev.tickEvery === 0) news.push(...inSeasonDev(w), ...AC.step(w), ...SW.step(w));
  if (!fin) news.push(...AC.week(w));
  if (!fin && w.phase === 'season' && w.userClub) news.push(...PE.eventWeek(w));
  if (!fin && w.phase === 'season') { const m = indexed(w, () => marketWeek(w)); news.push(...m.news); m.media.forEach(h => CR.headline(w, h, 'transfer')); }
  if (w.userClub) { reindex(w); const d = DL.week(w); news.push(...d.news); d.media.forEach(h => CR.headline(w, h, 'transfer')); }
  CR.financeWeek(w, res && res.home ? { homeGame: true, attendance: res.att || CR.attendance(w, w.userClub, res.opp, res.final) * (res.occ?.crowd || 1) } : {});
  if (w.userClub) news.push(...WORKS.week(w));
  const userActive = compRound(w, userComp(w)) >= 1 || fin;
  const sacked = userActive && (res || w.phase === 'season') ? CR.boardWeek(w, res) : false;
  CR.roundMedia(w, results);
  let ended = false;
  if (fin) {
    w.fweek++;
    if (w.fweek > 4) ended = true; else for (const c of w.comps) buildFinals(w, c.id);
  } else {
    w.round++;
    if (w.round > lastRound(w)) {
      startFinals(w);
      { const l = LN.allBack(w); if (l.length) { news.push(`${l.map(p => p.name).join(', ')} ${l.length > 1 ? 'are' : 'is'} back from loan.`); reindex(w); } }
      const pos = posIn(w, w.userClub);
      news.push(inFinals(w, w.userClub) ? `The regular season is over. You finished ${ord(pos)} and you're in the finals.` : `The regular season is over. You finished ${ord(pos)}, outside the finals.`);
      CR.headline(w, `${w.clubs[ladderOf(w, w.userClub)[0].id].short} ${w.clubs[w.userClub].group ? 'top the conference' : 'claim the minor premiership'}`, 'award');
    }
  }
  if (!ended && w.phase === 'season' && compRound(w, userComp(w)) >= 1) news.push(...STORY.week(w));
  if (!ended) followNext(w);
  if (ended) news.push(...endSeason(w));
  return { news, results, sacked, ended };
}

// Your cup game is midweek: the money, the mood and the next draw, and the league game is still to come.
function cupNight(w, res) {
  const { k } = res.cup, C = CONFIG.cup, id = w.userClub, won = res.for > res.against, x = k < 0 ? C.wcc : null, news = [], B = w.board, opp = w.clubs[res.opp];
  simCup(w); cupHeads(w).forEach(h => CR.headline(w, h, 'award'));
  const gate = res.home && !res.cup.neutral ? CR.gate(w, CR.attendance(w, id, res.opp, k >= 2)) : 0, pz = won ? (x ? x.prize : C.prize[k]) : k === 4 ? C.out.final : 0;
  if (pz) CR.prize(w, pz); if (gate + pz) news.push(`${res.cup.tag}: ${[gate && `${CR.money(gate)} through the gate`, pz && `${CR.money(pz)} in prize money`].filter(Boolean).join(' and ')}.`);
  if (B) { const gap = (w.clubs[id].comp === 'SL') - (opp.comp === 'SL'), d = won ? (x ? x.board : C.board[k]) + (gap < 0 ? 2 : 0) : k === 4 || x ? 0 : gap > 0 ? -4 : -1; B.conf = Math.max(0, Math.min(100, Math.round((B.conf + d) * 10) / 10)); }
  if (w.uni) w.uni.fans = Math.max(0, Math.min(100, (w.uni.fans ?? 55) + (won ? (x ? x.fans : C.fans[k]) : -0.5)));
  CO.game(w, { ...res, final: false }, CR.squadRank(w, res.opp) - CR.squadRank(w, id)); if (won && (x ? x.xp : C.xp[k])) CO.earn(w, [[k === 4 ? 'Won the Challenge Cup' : x ? 'Won the World Club Challenge' : 'Cup run', x ? x.xp : C.xp[k]]]);
  news.push(...VO.afterGame(w, res)); followNext(w);
  return { news, results: [], sacked: false, ended: false, cup: true };
}

// Scouts on next-opponent duty follow the fixture list.
function followNext(w) { const f = userFixture(w); PLAN.followNext(w, f && !f.bye ? (f.home === w.userClub ? f.away : f.home) : null); }

// Grand final done: honours, prize money, the board's verdict.
export function endSeason(w) {
  const news = [], comp = userComp(w);
  HK.bankSeason(w); BK.bank(w);
  w.phase = 'post';
  HK.chainWeek(w, true);
  const hon = [];
  for (const c of w.comps) {
    const gf = (w.finals?.[c.id] || []).find(t => t.tag === 'Grand final' && t.res); if (!gf) continue;
    const a = CR.seasonAwards(w, c.id); a.premiers = premiers(w, c.id);
    a.runnerUp = gf.res[0] > gf.res[1] ? gf.a : gf.h; a.gf = gf.res;
    hon.push(a);
    const mine = c.id === comp || w.clubs[a.premiers].parent === w.userClub;
    if (mine || c.kind === 'senior') CR.headline(w, `${w.clubs[a.premiers].name} are the ${w.season} ${c.short || c.id} ${c.id === 'SL' || c.id === 'CH' ? 'champions' : 'premiers'}`, 'award');
    if (a.coy && c.id === comp) { CR.headline(w, `${a.coy.n} of ${w.clubs[a.coy.club].short} is the ${w.season} ${c.short || c.id} coach of the year`, 'award'); if (a.coy.you) { CO.earn(w, [['Coach of the year', CONFIG.coach.xp.coy]]); UNI.note(w, 'title', `Named ${w.season} ${c.short || c.id} coach of the year.`); news.push(`You are the ${c.short || c.id} coach of the year.`); } }
    if (a.poy && c.id === comp) CR.headline(w, AW.nightReady(w) ? `The ${c.short || c.id} medal votes are in, and still sealed` : `${a.poy.name} named ${c.short || c.id} player of the year`, 'award');
  }
  const rs = Object.values(w.clubs).find(x => x.parent === w.userClub);
  if (rs && hon.some(h => h.premiers === rs.id)) news.push(`Your reserves, ${rs.name}, won the grand final.`);
  w.honours = [...hon, ...(w.honours || [])].slice(0, 60);
  const uc = w.clubs[w.userClub], mine = hon.find(h => h.comp === comp), P = (CONFIG.money[uc.fk] || CONFIG.money[uc.gender]).prize;
  const won = mine.premiers === w.userClub, ru = mine.runnerUp === w.userClub, made = inFinals(w, w.userClub);
  let pz = 0; if (won) pz += P.premiers; else if (ru) pz += P.runnerUp; else if (made) pz += P.finals; if (mine.minor === w.userClub) pz += P.minor;
  if (pz) { CR.prize(w, pz); news.push(`Prize money: ${CR.money(pz)}.`); }
  const rev = CR.boardReview(w, { premiers: won, finalsReached: made });
  w.board.review = rev;
  CO.season(w, { won, made, minor: mine.minor === w.userClub, goal: posIn(w, w.userClub) <= w.board.target });
  news.push(won ? `Premiers! ${w.clubs[w.userClub].name} win the ${w.season} grand final.` : `${w.clubs[mine.premiers].name} are the ${w.season} premiers.`);
  news.push(`Board review: ${rev.text}`);
  news.push(...VO.endSeason(w));
  { const mm = w.userClub && madMonday(w); if (mm) news.push('A decision is waiting: Mad Monday.'); }
  if (rev.sacked) w.sacked = { season: w.season, why: rev.text };
  const iw = RJ.tour(w); news.push(...iw.news); iw.media.forEach(h => CR.headline(w, h, 'rep'));
  return news;
}

// Off-season into the next pre-season.
export function newSeason(w) {
  LAST.note(w); // the best players you have coached, for the day you retire
  const chal = CH.check(w); // before the season is put away
  const rest = REP.intlWindow(w); rest.media.forEach(h => CR.headline(w, h, 'rep')); // Tests you coach and have not played yet
  CN.close(w); // the club's own awards, if you never got to them
  const races = DL.closeRaces(w);
  if (w.pl?.hk?.chain) w.pl.hk.chain = []; // older saves could carry last season's grievances over
  const moves = promotion(w);
  const yr = advanceYear(w);
  PE.newSeason(w); STORY.newSeason(w);
  const bye = BK.farewell(w, yr.retired);
  const un = UNI.newSeason(w); un.news.push(...PE.findReport(w));
  yr.news = [...rest.news, ...moves.news, ...(yr.news || []), ...un.news]; yr.media = [...moves.media, ...(yr.media || []), ...un.media];
  SC.ensureScouting(w);
  yr.news.unshift(...CR.closeYear(w));
  CR.newBoard(w);
  const last = [];
  for (const id of yr.joined) { firstCoach(w, id); last.push(...yr.intro, `${w.clubs[id].name} want you as their first coach. The offer stands until the season starts. See Coaching jobs.`); }
  const op = indexed(w, () => DL.openMarket(w));
  yr.news = [...(chal ? [chal] : []), ...op.news, ...races.news, ...yr.news, ...last, ...bye]; // the newest line shows on top
  yr.media = [...yr.media, ...races.media, ...op.media];
  autoPick(w, w.userClub);
  (yr.media || []).forEach(h => CR.headline(w, h, 'transfer'));
  return yr;
}

// Super League places go on gradings: the Championship winners come up if they grade above the
// lowest-graded Super League club, which goes down. The scores are in grading.js.
export function promotion(w) {
  const news = [], media = [];
  const SL = w.comps.find(c => c.id === 'SL'), CH = w.comps.find(c => c.id === 'CH');
  if (!SL || !CH) return { news, media };
  const champ = (w.honours || []).find(h => h.season === w.season && h.comp === 'CH')?.premiers; if (!champ) return { news, media };
  const T = GR.table(w), at = id => T.find(x => x.id === id).v, low = GR.lowest(w).id, tag = id => `grade ${GR.grade(at(id))}, ${at(id).toFixed(2)}`;
  if (GR.inUK(w)) news.push(`The club gradings are out: ${w.clubs[w.userClub].name} are ${tag(w.userClub)} of 20.`);
  GR.close(w, T);
  const up = w.clubs[champ], down = w.clubs[low];
  if (at(champ) <= at(low)) { if (w.userClub === champ) news.push(`You won the Championship, and stay in it. Your ${at(champ).toFixed(2)} did not beat ${down.name} on ${at(low).toFixed(2)}. See Club grading.`); media.push(`${up.short} win the Championship but miss out on a Super League place in the gradings`); return { news, media }; }
  SL.clubs[SL.clubs.indexOf(low)] = champ; CH.clubs[CH.clubs.indexOf(champ)] = low;
  GR.moved(w, champ, low);
  const g = up.group;
  Object.assign(up, { comp: 'SL', fk: 'SL', level: -2, rep: up.rep + 1 }); delete up.group;
  Object.assign(down, { comp: 'CH', fk: 'CH', level: -3.4, group: g, rep: Math.max(8, down.rep - 1) });
  { // relegation clauses: wages come down to fit the new cap, and some of the best walk away
    const F = CONFIG.finance, r = rng(`${w.seed}|drop|${w.season}`), sq = squadOf(w, low).filter(p => p.contract.grade === 'top30'), gone = [];
    for (const p of sq) if (!p.next && p.contract.ends > w.season && rating(p) >= F.drop.leave && r.chance(F.drop.chance)) { p.contract.ends = w.season; gone.push(p.name); }
    const wage = p => (p.next?.clubId === low ? p.next.wage : p.contract.wage), coming = Object.values(w.players).filter(p => p.next?.clubId === low && p.contract.clubId !== low), stay = [...sq, ...coming].filter(p => (p.next ? p.next.clubId === low : p.contract.ends > w.season)), k = Math.min(1, F.CH.cap * F.drop.fill / Math.max(1, stay.reduce((t, p) => t + wage(p), 0)));
    const cut = v => Math.max(F.CH.minWage, Math.round(v * k / 1000) * 1000); if (k < 1) for (const p of stay) { if (p.contract.clubId === low) p.contract.wage = cut(p.contract.wage); if (p.next?.clubId === low) p.next.wage = cut(p.next.wage); }
    if (low === w.userClub) news.push(`Every contract has a relegation clause. ${k < 1 ? `Wages are cut by ${Math.round((1 - k) * 100)}% to fit the Championship cap.` : 'Your wages already fit the Championship cap.'}${gone.length ? ` ${gone.slice(0, 5).join(', ')}${gone.length > 5 ? ` and ${gone.length - 5} more` : ''} used theirs to leave.` : ''}`);
  }
  media.push(`${up.name} promoted to Super League; ${down.name} drop to the Championship`);
  if (w.userClub === up.id) news.push(`Promoted! ${up.name} will play in Super League next season.`);
  if (w.userClub === down.id) news.push(`Relegated. ${down.name} drop to the Championship after the gradings.`);
  return { news, media };
}

// Plays your fixture without the live screen (tests and quick results share the engine's seed).
export const quickUser = (w) => indexed(w, () => quickUserNow(w));
function quickUserNow(w) {
  const f = userFixture(w); if (!f || f.bye) return null;
  PLAN.kickoff(w, f.home === w.userClub ? f.away : f.home, false);
  const m = simMatch(w, { home: sideOf(w, f.home), away: sideOf(w, f.away), seed: matchSeed(w, f), kind: f.final || f.cup ? 'final' : 'round', neutral: !!f.neutral });
  return recordUser(w, f, m);
}
// Store your result and apply what the match did to players. Returns the res object week() wants.
export const recordUser = (w, f, m) => indexed(w, () => recordUserNow(w, f, m));
function recordUserNow(w, f, m) {
  const s = summary(m);
  PLAN.ensure(w).rev = { opp: f.home === w.userClub ? f.away : f.home, us: f.home === w.userClub ? s.hs : s.as, them: f.home === w.userClub ? s.as : s.hs, L: PLAN.review(w, m) };
  const news = applyMatch(w, m, { cup: !!f.cup });
  news.push(...PE.afterMatch(w, m));
  if (f.cup) CP.store(w, f, [s.hs, s.as, s.gp ? 1 : 0]).media.forEach(h => CR.headline(w, h, 'award'));
  else if (f.final) w.finals[f.comp][f.i].res = [s.hs, s.as, s.gp ? 1 : 0];
  else w.fx[f.comp][f.round - 1][f.i][2] = [s.hs, s.as, s.gp ? 1 : 0];
  const home = f.home === w.userClub;
  const ratings = Object.fromEntries(Object.entries(m.ps).filter(([, x]) => x.side === (home ? 0 : 1) && x.secs).map(([id, x]) => [id, x.rating ?? 6]));
  return { for: home ? s.hs : s.as, against: home ? s.as : s.hs, opp: home ? f.away : f.home, home, final: !!f.final, news, ratings, ...(f.occ ? { occ: f.occ } : {}), ...(f.cup ? { cup: { k: f.k, tag: f.tag, neutral: !!f.neutral } } : {}),
    summary: { comp: f.comp, h: f.home, a: f.away, hs: s.hs, as: s.as, motm: s.motm, mr: s.motm ? m.ps[s.motm].rating : 0 } };
}
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
