// The next generation: a retired pro's child grows up while the same world plays on without them, and starts a career in it at 18.
// Rules only, no DOM. proapp.js runs the years one at a time, so the screen can show them going by.
import * as KS from './keepsake.js?v=20261224232258';
import { CONFIG } from './config.js?v=20261224232258';
import { rng } from './rng.js?v=20261224232258';
import { indexed, reindex, weekTick } from './club.js?v=20261224232258';
import { simRound, simFinalsWeek, startFinals, buildFinals, premiers, cupHeads, ladder } from './season.js?v=20261224232258';
import { advanceYear } from './world.js?v=20261224232258';
import { inSeasonDev } from './dev.js?v=20261224232258';
import { marketWeek } from './market.js?v=20261224232258';
import { promotion, lastRound } from './loop.js?v=20261224232258';
import * as REP from './rep.js?v=20261224232258';
import * as UNI from './universe.js?v=20261224232258';
import * as CR from './career.js?v=20261224232258';
import * as AW from './awards.js?v=20261224232258';

const MOST = 12, HAD_AT = 22; // the longest wait, in seasons; and how old you were if the child never came up during your career
// When the child is ready: { y: their first season, wait: seasons that go by without you, born }.
export function heir(w) {
  const P = w.pro, age = w.players.pro?.age ?? 34, born = P.f.child || w.season - Math.max(0, age - HAD_AT), y = Math.min(w.season + 1 + MOST, Math.max(w.season + 1, born + 18));
  return { y, wait: y - w.season - 1, born, known: !!P.f.child };
}
// What happens at home, by the age of the child: [youngest, oldest, line].
const LIFE = [
  [0, 2, '{k} learns to walk, and then to tackle. You blame yourself.'], [0, 3, '{k} will only sleep with a ball in the cot. You check it for air at three in the morning.'], [1, 4, '{k}\'s first word is "forward". You do not say who it was about.'],
  [3, 6, '{k} puts on your old jersey. It is a dress, and a tent, and a cape.'], [4, 7, 'You coach the under-6s. Nobody passes. Nobody is sad about it.'], [5, 9, '{k} asks if you were any good. You say you were all right. You leave the trophy cabinet light on.'],
  [6, 10, '{k} breaks a window with a drop kick. You measure the distance before you say anything.'], [7, 11, 'You take up golf. It takes you up a hill, mostly.'], [8, 12, 'You are recognised in a hardware shop. They think you are somebody else.'],
  [9, 13, '{k} is picked for the district side. You stand behind a tree so that you do not coach.'], [10, 14, 'You join a panel show. You last a season. The jokes were about your knees.'], [11, 14, '{k} beats you to the letterbox for the first time. You ask for a second go.'],
  [12, 15, 'An old teammate opens a pub. Your photo is next to the toilets.'], [13, 16, '{k} is taller than you now, and mentions it at dinner.'], [14, 17, 'A scout rings the house. For once, it is not for you.'], [15, 18, '{k} throws a pass in the park that makes you put your coffee down.'], [16, 18, '{k} asks you for advice, once, quietly, in the car. You drive around the block twice.'],
];
// Your old player steps out of the world. What they did stays in the record books, under their own name.
export function handOver(w) {
  const P = w.pro, d = { y: heir(w), end: P.end, g: P.g, state: P.state, town: P.town, first: P.first, last: P.last }, old = `was${w.season}`;
  delete w.players.pro; delete w.pro; for (const c of Object.values(w.clubs)) if (c.sheet?.includes('pro')) c.sheet = null;
  for (const k of ['honours', 'bk', 'rep', 'aw', 'cup', 'finals']) if (w[k]) w[k] = JSON.parse(JSON.stringify(w[k]).replaceAll('"pro"', `"${old}"`));
  reindex(w); return d;
}
// The off-season, up to the first week of the next pre-season.
export const summer = w => indexed(w, () => { REP.intlWindow(w); promotion(w); advanceYear(w); UNI.newSeason(w); reindex(w); });
// One whole season with nobody watching. Give it a chance to breathe between steps: it returns after a few rounds, and says if the season is done.
export const play = (w, rounds) => indexed(w, () => {
  if (w.phase === 'pre') { w.phase = 'season'; w.round = 1; }
  while (rounds-- > 0 && w.phase === 'season') {
    const res = simRound(w, false); cupHeads(w); AW.week(w); UNI.worldWeek(w, res, { ladder, strength: CR.strength }); KS.week(w, res); REP.repWeek(w); weekTick(w);
    if (w.round % CONFIG.dev.tickEvery === 0) inSeasonDev(w); marketWeek(w); w.round++; if (w.round > lastRound(w)) startFinals(w);
  }
  while (rounds-- > 0 && w.phase === 'finals') { simFinalsWeek(w, false); weekTick(w); w.fweek++; if (w.fweek > 4) close(w); else for (const c of w.comps) buildFinals(w, c.id); }
  return w.phase === 'post';
});
function close(w) {
  w.phase = 'post'; const hon = [];
  for (const c of w.comps) { const gf = (w.finals?.[c.id] || []).find(t => t.tag === 'Grand final' && t.res); if (!gf) continue; const a = CR.seasonAwards(w, c.id); a.premiers = premiers(w, c.id); a.runnerUp = gf.res[0] > gf.res[1] ? gf.a : gf.h; a.gf = gf.res; hon.push(a); }
  w.honours = [...hon, ...(w.honours || [])].slice(0, 60);
}
// A line for the year that has just gone: who won, and what happened at home. told: the lines already used.
export function year(w, g, kid, born, told) {
  const comp = g === 'F' ? 'NRLW' : 'NRL', h = (w.honours || []).find(x => x.season === w.season && x.comp === comp), age = w.season - born, L = LIFE.filter(([a, b, t]) => age >= a && age <= b && !told.includes(t)), x = L.length ? rng(`${w.seed}|heir|${w.season}`).pick(L)[2] : '';
  told.push(x); return { y: w.season, won: h?.premiers ? `${w.clubs[h.premiers].name} win the ${comp}.` : '', home: x.replace('{k}', kid) };
}
