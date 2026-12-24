// NRLW: where to play a home game. Before the men, on a hill in the suburbs, or out in the country. Rules and words, no DOM.
// State: w.pl.venue = { id, opp, done }. career.js reads crowd() for the gate, which is counted after the match, so a finished one stays until the next.
import { userFixture } from './season.js?v=20261224232258';
import { squadOf } from './club.js?v=20261224232258';
import { mood, ensurePl } from './pers.js?v=20261224232258';

const WAYS = [
  { id: 'big', n: 'Play before the men', d: 'A big ground and a big crowd, some of it for you.', crowd: 1.7, win: { fans: 6 }, lose: { fans: 1 },
    w: ['The ground fills up at half-time, and stays on its feet. The men have to warm up in the tunnel because nobody will sit down.', 'Thousands come early for a good seat and leave with a favourite player.'],
    l: ['A big crowd sees you lose, and buys the jerseys anyway.', 'You lose in front of the biggest crowd of your season. At least they know where you play now.'] },
  { id: 'hill', n: 'A small ground with a hill', d: 'Fewer people. All of them loud.', crowd: 0.8, win: { fans: 3, all: 0.5 }, lose: { all: 0.2 },
    w: ['Children roll down the hill for eighty minutes. The players sign everything, including a dog.', 'You can hear every word from the hill. Most of them are kind. All of them are loud.'],
    l: ['You lose, and the hill sings anyway.', 'The hill has plenty of advice for you on the way out.'] },
  { id: 'bush', n: 'Take it to the country', d: 'A long bus ride, a school visit and a barbecue.', crowd: 1.2, win: { fans: 5, all: 0.2 }, lose: { fans: 3, all: -0.1 },
    w: ['The whole town comes, and then the whole town comes to the barbecue.', 'The mayor gives you a key to the town. It opens the bowls club.'],
    l: ['You lose. The town gives you a cake with the score on it.', 'The bus breaks down on the way home, next to a very good bakery.'] },
];
const signed = v => `${v > 0 ? '+' : '−'}${Math.abs(v)}`, words = e => [e.fans && `fans ${signed(e.fans)}`, e.all && `everyone's morale ${signed(e.all)}`].filter(Boolean).join(', ') || 'nothing';
const line = x => `${x.d} Crowd about ${Math.round(Math.abs(x.crowd - 1) * 100)}% ${x.crowd > 1 ? 'bigger' : 'smaller'}. Win: ${words(x.win)}. Lose: ${words(x.lose)}.`;
// Decisions are dealt before the round moves on, so the next game is one round ahead.
function next(w) { w.round++; try { return userFixture(w); } finally { w.round--; } }
export function offer(w, r) {
  if (w.clubs[w.userClub]?.gender !== 'F' || w.phase !== 'season' || (w.pl?.venue && !w.pl.venue.done)) return null;
  const f = next(w); if (!f || f.bye || f.cup || f.final || f.home !== w.userClub) return null; const o = w.clubs[f.away].name;
  return { opp: f.away, title: 'Where do you want to play?', text: r.pick([`Next week you are at home to ${o}, and the club is open to ideas.`, `The ground is double-booked for your home game against ${o}. There is also a wedding. You get to choose.`]), choices: [...WAYS.map(x => [x.n, line(x)]), ['Stay at home', 'The usual ground, the usual crowd.']], def: WAYS.length };
}
export function settle(w, ev, idx) {
  const x = WAYS[idx], f = userFixture(w); if (!x) return 'You stay where you are. The person who looks after the grass is very pleased.';
  if (!f || f.away !== ev.opp || f.home !== w.userClub) return 'You are too late. The game has been played.';
  ensurePl(w).venue = { id: x.id, opp: ev.opp }; return `Done. ${x.n === WAYS[0].n ? 'You are on first' : x.id === 'hill' ? 'Bring a picnic rug' : 'The bus leaves at six'}.`;
}
const now = w => WAYS.find(x => x.id === w.pl?.venue?.id);
export const crowd = (w, home, away) => (home === w.userClub && w.pl?.venue?.opp === away ? now(w)?.crowd || 1 : 1);
// After your match (the facts from people.js). Returns news.
export function played(w, { opp, home, us, them }) {
  const pl = ensurePl(w), V = pl.venue, x = now(w); if (!V || V.done) return []; if (!x || !home || V.opp !== opp) { delete pl.venue; return []; } V.done = 1;
  const won = us > them, e = won ? x.win : x.lose, L = won ? x.w : x.l; if (e.fans && w.uni) w.uni.fans = Math.max(0, Math.min(100, (w.uni.fans ?? 55) + e.fans));
  if (e.all) for (const p of squadOf(w, w.userClub)) if (p.contract.grade !== 'junior') mood(w, p, e.all, x.n);
  return [L[pl.gp % L.length]];
}
