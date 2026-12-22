// One-more-turn hooks. Read-only summaries over existing state, plus a few small counters kept in w.pl.hk.
import { CONFIG } from './config.js?v=20261222121259';
import { rng } from './rng.js?v=20261222121259';
import { coachOf } from './universe.js?v=20261222121259';
import { compRound, ladderOf } from './season.js?v=20261222121259';
import { squadOf, rating } from './club.js?v=20261222121259';
import * as REP from './rep.js?v=20261222121259';
import * as MK from './market.js?v=20261222121259';
import { ensurePl } from './pers.js?v=20261222121259';
import * as CR from './career.js?v=20261222121259';
import { px } from './pers.js?v=20261222121259';

// Local and historic rivalries by club id. The women's sides share them.
export const DERBIES = ['SYD SOU', 'SYD STI', 'SYD CBY', 'SOU CBY', 'SOU STI', 'PAR PEN', 'PAR CBY', 'PAR MAN', 'CRO STI', 'MAN MEL', 'MEL CAN', 'BRI NQL', 'BRI GLD', 'BRI DOL', 'NQL CHF', 'PTH CHF', 'PAR WST',
  'WIG STH', 'WIG WAR', 'WIG LEI', 'WAR STH', 'HFC HKR', 'LDS BRA', 'LDS CAS', 'CAS WAK', 'HUD BRA', 'CAT TOU',
  'BAT DEW', 'OLD ROC', 'WHI WOR', 'BAR WOR', 'HAL KEI', 'SAL SWI', 'WID SWI', 'DON SHE'].map(x => x.split(' '));
const MILESTONES = [50, 100, 150, 200];
// Short-term objectives: [kind, target, games, text, who]. won = wins, big = one win by 13+, tight = one game conceding n or fewer, pts = points in total, away = an away win.
// who = which squads get asked: 0 the weakest third of the competition, 1 the middle, 2 the strongest.
const OBJECTIVES = [['won', 2, 3, 'Win two of the next three games', '12'], ['won', 3, 4, 'Win three of the next four games', '2'], ['won', 2, 2, 'Win your next two games', '2'], ['big', 1, 3, 'Win one of the next three by 13 or more', '12'],
  ['tight', 1, 3, 'Hold a side to 12 points or fewer in the next three games', '12'], ['pts', 70, 3, 'Score 70 points across the next three games', '12'], ['away', 1, 4, 'Win away from home in the next four games', '01'], ['won', 1, 1, 'Win this week', '12'],
  ['won', 1, 3, 'Win one of the next three games', '0'], ['won', 1, 2, 'Win one of the next two games', '01'], ['pts', 50, 3, 'Score 50 points across the next three games', '0'], ['low', 1, 3, 'Hold a side to 18 points or fewer in the next three games', '0']];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hkOf = w => { const pl = ensurePl(w); return pl.hk || (pl.hk = {}); };
const short = (w, id) => w.clubs[id]?.short || '';

export function isDerby(w, a, b) {
  const [x, y] = [a, b].map(id => (w.clubs[id]?.gender === 'F' ? id.replace(/W$/, '') : id));
  return DERBIES.some(([p, q]) => (p === x && q === y) || (p === y && q === x));
}

// Tag for the next fixture: a derby, or a revenge game after a loss to them in this save. Null if neither.
export function fixtureTag(w, f) {
  if (!f || f.bye || f.final || !w.userClub) return null;
  const opp = f.home === w.userClub ? f.away : f.home;
  if (isDerby(w, w.userClub, opp)) return { tag: 'Derby', note: `${w.clubs[opp].name} are the old enemy.` };
  const rc = coachOf(w, opp); if ((w.uni?.riv?.[opp] || 0) >= 2 || (rc && rc.rel <= -3)) return { tag: 'Grudge match', note: rc && rc.rel <= -3 ? `There is no love lost with ${rc.n}.` : `They have ended a season of yours.` };
  const r = (w.reports || []).find(x => (x.home === opp && x.away === w.userClub) || (x.home === w.userClub && x.away === opp));
  if (!r) return null;
  const mine = r.home === w.userClub ? r.hs : r.as, theirs = r.home === w.userClub ? r.as : r.hs;
  return theirs > mine ? { tag: 'Revenge', note: `They beat you ${theirs}–${mine} in ${r.label}.` } : null;
}

// Short lines for the coming weeks: milestones, injuries, offers, the transfer deadline, Origin.
export function comingUp(w) {
  const out = [], c = w.clubs[w.userClub];
  if (!c || (w.phase !== 'season' && w.phase !== 'finals')) return out;
  const sq = squadOf(w, w.userClub), off = CONFIG.season.offset[c.comp] || 0, cr = compRound(w, c.comp);
  for (const p of sq) { const total = careerGames(w, p) + 1; if (MILESTONES.includes(total) && p.contract.grade !== 'junior') out.push(`${p.name} is set to play ${p.gender === 'F' ? 'her' : 'his'} ${total}th game for ${c.short}.`); }
  for (const p of sq) if (p.injury && p.injury.weeks === 1) out.push(`${p.name} is due back next week.`);
  for (const x of w.mk?.wars || []) if (x.n === 1 && (x.club === w.userClub || x.me)) out.push(`${w.players[x.pid].name} decides on a new club next week.`);
  if (w.phase === 'season') { const dl = MK.deadline(w) - w.round; if (dl >= 1 && dl <= 3) out.push(`Transfer deadline in ${dl} week${dl > 1 ? 's' : ''}.`); }
  const n = REP.nextOrigin(w, c.gender);
  if (n && n.round > w.round && n.round <= w.round + 3) { const k = n.round - w.round; out.push(k === 1 ? `Origin game ${n.i + 1} is next week at ${n.venue}.` : `Origin game ${n.i + 1} is in ${k} weeks at ${n.venue}.`); }
  return out.slice(0, 5);
}

// Career to date in this save for the squad: games and tries, best first.
export function records(w) {
  const sq = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'cup');
  const tries = p => (p.career?.t || 0) + (p.ss?.y === w.season && !p.ss.banked ? p.ss.t : 0);
  const top = f => sq.map(p => ({ name: p.name, v: f(p) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 5);
  return { games: top(p => careerGames(w, p)), tries: top(tries) };
}

// Games for the club so far in this save: banked seasons plus this season.
export const careerGames = (w, p) => (p.career?.g || 0) + (p.ss?.y === w.season && !p.ss.banked ? p.ss.g : 0);

// Bank each player's season games once, at season end, so milestones keep counting.
export function bankSeason(w) {
  for (const p of Object.values(w.players)) {
    const s = p.ss;
    if (s && s.y === w.season && !s.banked) { s.banked = true; p.career = { g: (p.career?.g || 0) + s.g, t: (p.career?.t || 0) + s.t, pts: (p.career?.pts || 0) + s.pts }; }
  }
}

// Margin line for a result card, from the stored result only.
export function marginLine(w, r) {
  const mine = r.home === w.userClub ? [r.hs, r.as] : [r.as, r.hs], m = Math.abs(mine[0] - mine[1]);
  return `${r.gp ? 'Golden point. ' : ''}${m === 0 ? 'A draw.' : `Margin of ${m} point${m > 1 ? 's' : ''}.`}`;
}

// A finals-race line for the next fixture, in the last four rounds only.
export function stakes(w, pos, comp) {
  if (w.phase !== 'season' || !pos) return '';
  const cut = CONFIG.season.finals[comp], left = CONFIG.season.rounds[comp] - compRound(w, comp);
  if (!cut || left > 4) return '';
  if (pos === cut + 1) return 'A win puts you in the finals places.';
  if (pos === cut) return 'A loss could cost you a finals spot.';
  if (pos > cut + 1 && pos <= cut + 3) return 'Finals are still in reach.';
  return '';
}

// Scouting drip: a watched or shortlisted player's report firms up in three steps (40, 70, 100).
export function dripWeek(w) {
  const news = [], hk = hkOf(w), drip = hk.drip || (hk.drip = {});
  if (!w.userClub) return news;
  for (const id of new Set([...(w.watch || []), ...(w.short || [])])) {
    const p = w.players[id]; if (!p || p.contract.clubId === w.userClub) continue;
    const k = w.know?.[id]?.[0] || 0, last = drip[id] || 0, hit = [40, 70, 100].filter(t => last < t && k >= t).pop();
    if (!hit) continue;
    drip[id] = hit;
    const pros = p.pa >= 16;
    if (hit === 40) news.push(`Scouts have a clearer read on ${p.name}'s potential.`);
    else if (hit === 70) news.push(`Scout note on ${p.name}: ${pros ? 'could be special. Worth a full report.' : 'solid, but not a standout.'}`);
    else news.push(`Full report on ${p.name} is in: ${pros ? 'a real prospect' : 'an average prospect'}.`);
  }
  return news;
}

// Short-term objectives: one at a time, judged on your next games, +3 board confidence when met.
// res: your result this week, null when you did not play.
export function objWeek(w, res) {
  const news = [], hk = hkOf(w);
  if (!w.userClub || w.phase !== 'season') return news;
  if (hk.obj && res && typeof res.for === 'number') {
    const o = hk.obj, m = res.for - res.against; o.n++;
    o.got += { won: m > 0, big: m >= 13, tight: res.against <= 12, low: res.against <= 18, pts: res.for, away: m > 0 && !res.home }[o.k || 'won'] * 1;
    const left = o.of - o.n, dead = o.k !== 'pts' && o.got + left < o.need, bd = d => { if (w.board) w.board.conf = clamp(w.board.conf + d, 0, 100); };
    if (o.got >= o.need) { bd(CONFIG.board.objective); news.push(`Objective met: ${o.text}. The board is pleased.`); hk.obj = null; hk.objMet = (hk.objMet || 0) + 1; }
    else if (left <= 0 || dead) { bd(-CONFIG.board.objMiss); news.push(`Objective missed: ${o.text}. The board expected better.`); hk.obj = null; }
  }
  if (!hk.obj) {
    const c = w.clubs[w.userClub].comp, left = CONFIG.season.rounds[c] - compRound(w, c), r = rng(`${w.seed}|obj|${hk.objN || 0}`);
    const n = ladderOf(w, w.userClub).length, tier = 2 - Math.min(2, Math.floor((CR.squadRank(w, w.userClub) - 1) / n * 3));
    const [k, need, of, text] = r.pick(OBJECTIVES.filter(o => o[3] !== hk.objLast && o[4].includes(tier)));
    if (left >= of) { hk.objN = (hk.objN || 0) + 1; hk.objLast = text; hk.obj = { k, need, of, text, n: 0, got: 0 }; }
  }
  return news;
}
export function objectiveText(w) {
  const o = hkOf(w).obj;
  return o ? `${o.text}. ${o.got} of ${o.need} so far, with ${o.of - o.n} game${o.of - o.n === 1 ? '' : 's'} to go. Worth ${CONFIG.board.objective} board confidence, or minus ${CONFIG.board.objMiss} if you miss it.` : '';
}

// Legacy goals, shown on the Honours page. Each one reads from the save's own state.
export function legacy(w) {
  const uc = w.clubs[w.userClub], comp = uc.comp, mine = Object.values(w.players).filter(p => p.academyGrad && p.contract.clubId === w.userClub);
  const sq = squadOf(w, w.userClub), best = Math.max(0, ...sq.map(p => careerGames(w, p)));
  return [
    { t: 'Win the premiership with your club', done: (w.honours || []).some(h => h.comp === comp && h.premiers === w.userClub) },
    { t: 'Bring three academy juniors into the top squad', done: mine.length >= 3, prog: `${Math.min(mine.length, 3)} of 3` },
    { t: 'Develop an academy junior to a rating of 15', done: mine.some(p => rating(p) >= 15) },
    { t: 'Have a player reach 100 games for the club', done: best >= 100, prog: `${Math.min(best, 100)} of 100` },
  ];
}

// Next-season preview on the season-over Home.
export function preview(w) {
  const sq = squadOf(w, w.userClub);
  return [
    `${sq.filter(p => p.contract.grade === 'junior').length} juniors in your academy.`,
    `${sq.filter(p => p.contract.ends <= w.season).length} players are out of contract and need a decision.`,
    `Pre-season starts with ${CONFIG.season.preWeeks} weeks of trials and training.`,
  ];
}

export const simStops = w => ({ derby: false, back: false, scout: false, youth: false, milestone: false, ...(hkOf(w).s2 || {}) });
export function toggleStop(w, k) { const h = hkOf(w), s = simStops(w); h.s2 = { ...s, [k]: !s[k] }; }

// Chained story: a broken promise makes the press, and three rounds later the player may go public.
export function queueChain(w, p) { const hk = hkOf(w); (hk.chain || (hk.chain = [])).push({ pid: p.id, at: w.round + 3 }); }
// all: the season is over, so nothing carries into the next one.
export function chainWeek(w, all = false) {
  const hk = hkOf(w); if (!hk.chain?.length) return;
  const due = hk.chain.filter(c => all || w.round >= c.at); hk.chain = hk.chain.filter(c => !all && w.round < c.at);
  for (const c of due) {
    const p = w.players[c.pid];
    if (!p || p.contract.clubId !== w.userClub) continue;
    if (w.phase === 'season' || w.phase === 'finals' || w.phase === 'post') CR.headline(w, `${p.name} says ${p.gender === 'F' ? 'her' : 'his'} coach broke a promise and wants a clear answer`, 'press');
    px(w, p).unhappy = true;
  }
}
