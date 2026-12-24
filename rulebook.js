// The laws of the game can change between seasons, for every league at once. A coach gets a vote; in Be a pro it just happens to you. Rules only, no DOM.
// State: w.uni.rl = { on: [ids in force], next: [id, 1 in or 0 out] agreed for next season, y: season of the last vote, h: [[season, text]] }.
// engine.js reads effects() once, when a match is made, so a change can never land in the middle of one.
import { rng } from './rng.js?v=20261224232341';
import { squadOf } from './club.js?v=20261224232341';

// k: what it does to a match. ic interchanges more or fewer, bin seconds in the bin, six times as many set restarts, nogp no golden point, nofg no two-point field goals. g: rules in one group replace each other.
// a: the skill it favours, and what to call the squads that have it.
export const RULES = {
  ic6: { g: 'ic', n: 'Two fewer interchanges', x: 'Big players stay on for longer, and get tired. More gaps late in each half.', k: { ic: -2 }, a: ['stam', 'fittest'] },
  ic10: { g: 'ic', n: 'Two more interchanges', x: 'Fresh legs all day. Good news for heavy packs, bad news for halves who hunt tired ones.', k: { ic: 2 }, a: ['str', 'strongest'] },
  bin5: { g: 'bin', n: 'Five minutes in the bin', x: 'The sin bin is cut in half. Some people would call it a nice sit down.', k: { bin: 300 }, a: ['tack', 'best tackling'] },
  bin15: { g: 'bin', n: 'Fifteen minutes in the bin', x: 'One cheap shot could cost you a game.', k: { bin: 900 }, a: ['comp', 'calmest'] },
  six: { g: 'six', n: 'A stricter ruck', x: 'Referees will call "six again" more often. Slow tackles get punished, and the game speeds up.', k: { six: 1.6 }, a: ['ptb', 'quickest at the play-the-ball'] },
  slow: { g: 'six', n: 'A slower ruck', x: 'Referees will let more go on the ground. Set restarts become rare.', k: { six: 0.45 }, a: ['tack', 'best tackling'] },
  nogp: { g: 'gp', n: 'No golden point', x: 'A drawn game is a draw. Finals still play on until somebody wins.', k: { nogp: 1 } },
  nofg: { g: 'fg', n: 'No two-point field goals', x: 'One point from anywhere. Long shots at the end are no longer worth twice as much.', k: { nofg: 1 } },
};
const M = { undecided: 3, lean: 0.62, pro: 0.35, gap: 2 };
export const state = w => (w.uni ? (w.uni.rl ||= { on: [], next: null, y: 0, h: [] }) : { on: [], h: [] });
export const effects = w => Object.assign({}, ...(w.uni?.rl?.on || []).map(id => RULES[id].k));
// What could be on the table: a new rule, or dropping one that is in force.
const pool = w => { const on = state(w).on; return [...Object.keys(RULES).filter(id => !on.includes(id)).map(id => [id, 1]), ...on.map(id => [id, 0]), ...on.map(id => [id, 0])]; };
export const title = ([id, up]) => (up ? RULES[id].n : `Drop the rule: ${RULES[id].n[0].toLowerCase() + RULES[id].n.slice(1)}`);

const nth = n => n + (n > 3 && n < 21 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
// Where your squad stands at the skill a rule favours.
function standing(w, id) {
  const [a, word] = RULES[id].a || []; if (!a) return ''; const c = w.clubs[w.userClub], comp = w.comps.find(x => x.id === c.comp).clubs;
  const best = k => { const L = squadOf(w, k).filter(p => p.contract.grade !== 'junior').map(p => p.attr[a]).sort((x, y) => y - x).slice(0, 17); return L.reduce((s, v) => s + v, 0) / (L.length || 1); };
  const mine = best(c.id), n = 1 + comp.filter(k => k !== c.id && best(k) > mine).length; return ` Your squad is ${n === 1 ? 'the' : `the ${nth(n)}`} ${word} in the league.`;
}
// A vote for the inbox, at most every other season.
export function offer(w, r) {
  const s = state(w); if (!w.uni || w.phase !== 'season' || s.next || w.season - s.y < M.gap) return null;
  const c = w.clubs[w.userClub], n = w.comps.find(x => x.id === c.comp).clubs.length - 1 - M.undecided, [id, up] = r.pick(pool(w)), yes = Math.max(1, Math.min(n - 1, Math.round(n / 2) + r.int(-2, 2)));
  s.y = w.season;
  return { rule: [id, up], yes, no: n - yes, title: 'A vote on the rules', text: `The league wants to change the game from next season: "${title([id, up])}". ${RULES[id].x}${up ? standing(w, id) : ' That would all go back to how it was.'} So far ${yes} clubs are for it and ${n - yes} against. ${M.undecided} are waiting to see what you do.`,
    choices: [['Vote for it', 'The clubs that have not decided lean your way.'], ['Vote against it', 'The clubs that have not decided lean your way.'], ['Stay out of it', 'You keep your vote, and they toss a coin. Board +1.']], def: 2 };
}
export function settle(w, ev, i, r) {
  const s = state(w), lean = i === 0 ? M.lean : i === 1 ? 1 - M.lean : 0.5; let yes = ev.yes + (i === 0 ? 1 : 0), no = ev.no + (i === 1 ? 1 : 0);
  for (let k = 0; k < M.undecided; k++) if (r.chance(lean)) yes++; else no++;
  const pass = yes > no; if (pass) s.next = ev.rule; if (i === 2 && w.board) w.board.conf = Math.min(100, w.board.conf + 1);
  return `${pass ? 'It passes' : 'It fails'}, ${yes}–${no}. ${pass ? `From next season: ${title(ev.rule)[0].toLowerCase() + title(ev.rule).slice(1)}.` : 'The rules stay as they are.'}`;
}
// Between seasons: what was agreed comes in. With nobody in the coach's chair the clubs vote among themselves. Returns a headline or nothing.
export function summer(w) {
  const s = state(w); if (!w.uni) return ''; const r = rng(`${w.seed}|rules|${w.season}`);
  if (!w.userClub && !s.next && w.season - s.y >= M.gap && r.chance(M.pro)) { s.next = r.pick(pool(w)); s.y = w.season; }
  if (!s.next) return ''; const [id, up] = s.next, now = s.on.filter(x => x !== id && !(up && RULES[x].g === RULES[id].g)); s.on = up ? [...now, id] : now; s.next = null;
  const t = up ? `New rule this season: ${RULES[id].n[0].toLowerCase() + RULES[id].n.slice(1)}` : `The old rule is back: no more "${RULES[id].n[0].toLowerCase() + RULES[id].n.slice(1)}"`; s.h = [[w.season, up ? RULES[id].n : `Dropped: ${RULES[id].n[0].toLowerCase() + RULES[id].n.slice(1)}`], ...s.h].slice(0, 20); return t;
}
