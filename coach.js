// You as a coach: experience from every game, and a skill to choose at each level. It goes with you from club to club.
// State: w.uni.co = { xp, lv, own, last }. No DOM and no game imports here, so any module can ask has().
import { CONFIG } from './config.js?v=20261224030244';
import { rng } from './rng.js?v=20261224030244';

const C = CONFIG.coach;
export const GROUPS = { field: 'On the field', people: 'People', club: 'The club' };
// id: [group, name, what it does]. The sizes are in CONFIG.coach.skill, and each one is used by the system it changes.
export const SKILLS = {
  quick: ['field', 'Quick study', 'New tactics and set plays bed in faster'],
  film: ['field', 'Film room', 'Your counters to an opponent work better'],
  speech: ['field', 'Big speech', 'Half-time talks land harder'],
  fresh: ['field', 'Fresh legs', 'Players recover more fitness each week'],
  utility: ['field', 'Jack of all trades', 'Players learn a second position faster'],
  heal: ['field', 'Careful hands', 'Injured players are back sooner'],
  youth: ['people', 'Youth whisperer', 'Players 24 and under improve faster'],
  late: ['people', 'Late bloomers', 'Players 25 and over keep improving faster until their peak'],
  calm: ['people', 'Steady hand', 'Bad moments cost less morale'],
  loyal: ['people', 'Worth staying for', 'Your players ask for less to re-sign'],
  trust: ['people', 'Players\' coach', 'Your leaders come to trust you sooner'],
  draw: ['people', 'Big name', 'Players at other clubs ask for less to join you'],
  board: ['club', 'Boardroom manner', 'Defeats cost less with the board'],
  fans: ['club', 'Crowd favourite', 'Good results win the fans over faster'],
  gate: ['club', 'Full house', 'Home games take more at the gate'],
  sponsor: ['club', 'Handshakes', 'Sponsors pay more'],
  eye: ['club', 'Good eye', 'Scouts learn about players faster'],
  goal: ['club', 'Goal driven', 'Targets earn more experience'],
};
const pct = v => `${Math.round(v * 100)}%`;
export const text = id => `${SKILLS[id][2]}${C.skill[id] < 1 ? ` (${pct(C.skill[id])})` : ` (+${C.skill[id]} points)`}.`;

const fresh = () => ({ xp: 0, lv: 0, own: [], last: null });
// A career begun before this existed starts with credit for the games already won.
export function state(w) {
  if (!w.uni) return fresh();
  if (!w.uni.co) { const co = w.uni.co = fresh(), T = w.uni.tot || { g: 0, w: 0 }; add(co, Math.min(C.credit, T.w * C.xp.win / 2)); }
  return w.uni.co;
}
// How much a skill is worth right now: its size if you have it, 0 if not.
export const has = (w, id) => (w?.userClub && w.uni?.co?.own.includes(id) ? C.skill[id] : 0);

export const need = lv => C.level[0] + C.level[1] * lv;
export const top = Object.keys(SKILLS).length;
function add(co, v) { co.xp += Math.round(v); while (co.lv < top && co.xp >= need(co.lv)) { co.xp -= need(co.lv); co.lv++; } }
export const due = w => Math.min(top, state(w).lv) - state(w).own.length;

// Adds experience and remembers what this week earned: last = { at, L: [[why, xp]], from, to }
const stamp = w => `${w.season}|${w.phase}|${w.round}|${w.fweek || 0}`;
export function earn(w, L) {
  const co = state(w), from = co.lv; L = L.filter(x => x[1] > 0); if (!L.length) return;
  L.forEach(x => add(co, x[1]));
  co.last = co.last?.at === stamp(w) ? { at: co.last.at, L: [...co.last.L, ...L], from: co.last.from, to: co.lv } : { at: stamp(w), L, from, to: co.lv };
}
// res: your result this week. fav: how many places stronger your squad is ranked than theirs.
export function game(w, res, fav) {
  if (!w.userClub || typeof res?.for !== 'number') return;
  const m = res.for - res.against, X = C.xp;
  earn(w, [[m > 0 ? 'Win' : m ? 'Lessons from a loss' : 'Draw', m > 0 ? X.win : m ? X.loss : X.draw], ['Beat a stronger squad', m > 0 && fav <= -4 ? X.upset : 0], ['Finals win', m > 0 && res.final ? X.final : 0]]);
}
export function season(w, { won, minor, made, goal }) {
  if (!w.userClub) return;
  const X = C.xp; earn(w, [['Premiers', won ? X.title : 0], ['Minor premiers', minor ? X.minor : 0], ['Made the finals', made ? X.made : 0], ['Met the board\'s goal', goal ? X.goal : 0]]);
}

// Three to choose from, one from each group while there are any left. The same three until you choose.
export function offer(w) {
  const co = state(w), r = rng(`${w.seed}|skill|${co.own.length}`), left = Object.keys(SKILLS).filter(k => !co.own.includes(k));
  const out = Object.keys(GROUPS).map(g => left.filter(k => SKILLS[k][0] === g)).filter(L => L.length).map(L => r.pick(L));
  while (out.length < Math.min(3, left.length)) out.push(r.pick(left.filter(k => !out.includes(k))));
  return out;
}
export function learn(w, id) { if (due(w) < 1 || !offer(w).includes(id)) return false; state(w).own.push(id); return true; }
