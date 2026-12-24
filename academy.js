// The academy: what your youth coach thinks of each junior, what they work on, who trains with the first team, and the under-19s' games.
// Rules only, no DOM. State: w.pl.acad = { y, up: ids training with the first team, foc: { id: focus }, log: [{ y, r, t }] }.
import { CONFIG, ATTRS } from './config.js?v=20261224182656';
import { rng } from './rng.js?v=20261224182656';
import { squadOf, rating } from './club.js?v=20261224182656';
import { pers, mood, ensurePl } from './pers.js?v=20261224182656';
import { posWeights } from './gen.js?v=20261224182656';

const C = CONFIG.academy, G = CONFIG.groups, clamp = v => Math.max(1, Math.min(20, v));
export const state = w => { const pl = ensurePl(w), a = pl.acad ||= { up: [], foc: {}, log: [] }; return a; };
export const juniors = w => squadOf(w, w.userClub).filter(p => p.contract.grade === 'junior').sort((a, b) => b.age - a.age || rating(b) - rating(a));
export const isUp = (w, p) => !!w.pl?.acad?.up.includes(p.id);
export const FOCUS = { all: ['Everything', null], skill: ['Skills', 'Technical'], body: ['Body', 'Physical'], mind: ['Mind', 'Mental'] };
export const focusOf = (w, p) => w.pl?.acad?.foc[p.id] || 'all';
export function setFocus(w, id, k) { const a = state(w); if (!FOCUS[k]) return; if (k === 'all') delete a.foc[id]; else a.foc[id] = k; }
// Up to two at a time. It speeds them up, and now and then it is too much for them.
export function setUp(w, id) {
  const a = state(w), have = new Set(juniors(w).map(p => p.id)); a.up = a.up.filter(x => have.has(x));
  if (a.up.includes(id)) { a.up = a.up.filter(x => x !== id); return 'Back with the juniors.'; }
  if (a.up.length >= C.most) return `Only ${C.most} at a time. Send one back first.`;
  if (!have.has(id)) return ''; a.up.push(id); if ((a.told ||= {})[id] !== w.season) { a.told[id] = w.season; mood(w, w.players[id], 1, 'Training with the first team'); } return `${w.players[id].name} trains with the first team from Monday.`;
}
// How much faster a junior grows (staff.js multiplies this with the coaches and buildings).
export const boost = (w, p) => (p.contract?.grade === 'junior' && isUp(w, p) ? 1 + C.up : 1);
export const risk = p => Math.max(0.03, Math.min(0.3, C.risk + (11 - pers(p).pro) * 0.015 + (17 - p.age) * 0.04)); // chance at each development step that it is too much

// ---------- the youth coach's view ----------
const LIKE = {
  pass: ['throws a lovely ball', 'both sides, too'], hand: ['catches everything', ''], kickGen: ['kicks it a mile', ''], kickGoal: ['stays back to kick goals until the lights go off', ''], tack: ['tackles anything', 'including the bags'], run: ['runs hard and straight', ''], offl: ['always gets an arm free', ''], ptb: ['has the quickest play-the-ball here', ''],
  dec: ['picks the right option', ''], vis: ['sees things early', ''], ant: ['reads what is coming', ''], comp: ['does not get rattled', ''], lead: ['is the one the others listen to', ''], work: ['never stops', ''], team: ['does the jobs nobody wants', ''],
  pace: ['is seriously quick', ''], acc: ['is gone in two steps', ''], str: ['is strong already', ''], stam: ['runs all day', ''], agi: ['is hard to get hold of', ''], jump: ['gets up for the high ball', ''], natFit: ['is always the fittest in the group', ''],
};
const FIX = { pass: 'the passing', hand: 'the hands', kickGen: 'the kicking', tack: 'the tackling', run: 'running harder', offl: 'the offload', ptb: 'the play-the-ball', dec: 'the decisions', vis: 'looking up', ant: 'reading the play', comp: 'staying calm', work: 'the effort', team: 'talking more', pace: 'speed', acc: 'getting off the mark', str: 'strength', stam: 'the engine', agi: 'footwork', jump: 'the high ball', natFit: 'fitness' };
const ALIKE = [['stam', 'work', 'natFit'], ['pace', 'acc'], ['vis', 'ant', 'dec'], ['tack', 'work']]; // too close to praise one and fix the other
export function view(w, p) {
  const W = posWeights[p.pos[0]], L = ATTRS.filter(a => LIKE[a]), most = Math.max(...L.map(a => W[a])), own = L.reduce((s, a) => s + p.attr[a], 0) / L.length;
  const best = L.slice().sort((a, b) => (p.attr[b] - own) * (0.6 + W[b] / most) - (p.attr[a] - own) * (0.6 + W[a] / most))[0], bad = L.filter(a => FIX[a] && W[a] >= most * 0.45 && a !== best && !ALIKE.some(L => L.includes(a) && L.includes(best))).sort((a, b) => p.attr[a] - p.attr[b])[0], v = pers(p);
  const who = v.pro >= 15 ? 'First in, last out.' : v.pro <= 7 ? 'Needs to be told what time training is.' : v.tmp <= 7 ? 'Has a temper.' : v.amb >= 15 ? 'Wants it now.' : v.loy >= 15 ? 'Loves this club.' : '';
  return { best, bad, t: `${p.name.split(' ')[0]} ${LIKE[best][0]}${LIKE[best][1] ? `, ${LIKE[best][1]}` : ''}. ${bad ? `We are working on ${FIX[bad]}. ` : ''}${who}`.trim() };
}

// ---------- each development step, after dev.js has done its part ----------
// The focus moves growth around: a little more where you point, a little less elsewhere. Returns news.
export function step(w) {
  const news = [], a = w.pl?.acad; if (!w.userClub || !a) return news;
  const J = juniors(w), r = rng(`${w.seed}|academy|${w.season}|${w.round}`); a.up = a.up.filter(id => J.some(p => p.id === id));
  for (const o of [a.foc, a.told || {}]) for (const id of Object.keys(o)) if (!J.some(p => p.id === id)) delete o[id];
  for (const p of J) {
    const g = FOCUS[focusOf(w, p)][1]; if (g) { const mine = Object.keys(G[g]).filter(k => k !== 'injProne'), rest = ATTRS.filter(k => k !== 'injProne' && !mine.includes(k)); for (const k of mine) p.attr[k] = Math.round(clamp(p.attr[k] + C.shift) * 10) / 10; for (const k of rest) if (r.chance(C.shift * 10 * mine.length / rest.length)) p.attr[k] = Math.round(clamp(p.attr[k] - 0.1) * 10) / 10; }
    if (isUp(w, p) && r.chance(risk(p))) { a.up = a.up.filter(id => id !== p.id); p.injury = { type: 'Overtraining', weeks: r.int(2, 4) }; mood(w, p, -1.5, 'Too much, too soon'); news.push(`${p.name} is worn out from training with the first team, and goes back to the juniors for a rest.`); }
  }
  return news;
}
// ---------- the under-19s ----------
const PLAYS = ['set up two and never stopped talking', 'made nineteen tackles and missed none', 'ran sixty metres and then was sick behind the posts', 'was the best on the ground by a street', 'played the last twenty minutes with one boot', 'saved a certain try, twice'];
const POOR = ['was well held', 'dropped three and wanted to go home', 'was taken off to calm down', 'learned a lot, says the youth coach'];
export function week(w) {
  if (!w.userClub || w.phase !== 'season' || w.round % C.every !== 0) return [];
  const J = juniors(w).filter(p => !p.injury); if (J.length < 2) return [];
  const a = state(w), r = rng(`${w.seed}|under19|${w.season}|${w.round}`), g = w.clubs[w.userClub].comp, L = w.comps.find(c => c.id === g).clubs.filter(id => id !== w.userClub), opp = w.clubs[r.pick(L)];
  const lift = J.reduce((s, p) => s + rating(p), 0) / J.length - 7.5, us = Math.max(0, Math.round((18 + lift * 2 + r.normal(0, 9)) / 2) * 2), them = Math.max(0, Math.round((18 + r.normal(0, 9)) / 2) * 2);
  const S = J.map(p => [p, rating(p) + r.normal(0, 1.8)]).sort((x, y) => y[1] - x[1]), star = S[0][0], low = S.at(-1)[0], tries = us >= 12 && ['FB', 'WG', 'CE', 'SR', 'FE'].includes(star.pos[0]) ? r.int(1, 2) : 0;
  const t = `Under-19s ${us > them ? 'beat' : us < them ? 'lost to' : 'drew with'} ${opp.short} ${Math.max(us, them)}–${Math.min(us, them)}. ${star.name} ${tries ? `scored ${tries === 1 ? 'one' : 'two'} and ` : ''}${us - them > 0 && us - them <= 6 && r.chance(0.3) ? 'kicked the winner off the wrong foot' : r.pick(PLAYS)}.${r.chance(0.5) ? ` ${low.name} ${r.pick(POOR)}.` : ''}`;
  mood(w, star, 0.5, 'Starred for the under-19s'); a.log.unshift({ y: w.season, r: w.round, t }); a.log.splice(12); return [t];
}
