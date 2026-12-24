// Bets between coaches: now and then the coach you play next wants something on the game. Rules only, no DOM.
// State: w.pl.bet = { id: stake, opp: club, n: coach }; w.pl.bets = { w, l } so far.
import { squadOf, money } from './club.js?v=20261224232616';
import { userFixture } from './season.js?v=20261224232616';
import { mood, ensurePl } from './pers.js?v=20261224232616';
import * as CR from './career.js?v=20261224232616';
import * as UNI from './universe.js?v=20261224232616';
import { OPEN, STAKES } from './data/bets.js?v=20261224232616';

const put = (t, w, opp, n) => t.replace(/\{(\w+)\}/g, (_, k) => ({ n, c: w.clubs[opp].name, o: w.clubs[opp].short }[k] ?? ''));
const signed = v => `${v > 0 ? '+' : '−'}${Math.abs(v)}`;
const words = e => [e.fans && `fans ${signed(e.fans)}`, e.all && `everyone's morale ${signed(e.all)}`, e.board && `board ${signed(e.board)}`, e.cash && `costs you ${money(e.cash)}`, e.rel && 'the two of you get on better'].filter(Boolean).join(', ');
const stake = s => `${s.t}. Win: ${words(s.win)}. Lose: ${words(s.lose)}.`;
// Decisions are dealt at the end of a week, before the round moves on, so the next game is one round ahead.
function ahead(w) { w.round++; try { return userFixture(w); } finally { w.round--; } }
// A decision for the inbox, or null. people.js deals it with the others.
export function offer(w, r) {
  const pl = ensurePl(w), f = w.phase === 'season' ? ahead(w) : null; if (!f || f.bye || f.cup || pl.bet) return null;
  const opp = f.home === w.userClub ? f.away : f.home, c = UNI.coachOf(w, opp); if (!c || !OPEN[c.tm] || w.clubs[opp].comp !== w.clubs[w.userClub].comp) return null;
  const met = pl.betIds || [], L = STAKES.filter(s => !met.includes(s.id)), a = r.pick(L), b = r.pick(L.filter(s => s !== a)); pl.betIds = [a.id, b.id, ...met].slice(0, 3);
  return { opp, n: c.n, st: [a.id, b.id], title: `${c.n} wants a bet`, text: `${put(r.pick(OPEN[c.tm]), w, opp, c.n)} You play ${w.clubs[opp].short} next.`, choices: [['You are on', stake(a)], ['Yes, but on my terms', stake(b)], ['Say you do not bet', 'Nothing happens. You will hear about it, though.']], def: 2 };
}
export function settle(w, ev, idx) {
  if (idx === 2) return `You tell ${ev.n} that you do not bet. "No," comes the answer. "I would not either, with that side."`;
  const pl = ensurePl(w), f = userFixture(w); if (!f || f.bye || ![f.home, f.away].includes(ev.opp)) return 'You ring back too late. The game has been and gone.';
  pl.bet = { id: ev.st[idx], opp: ev.opp, n: ev.n }; return `Shaken on. ${STAKES.find(s => s.id === pl.bet.id).t}.`;
}
// After your match, m the finished game from people.js: { opp, us, them }. Returns news.
export function played(w, { opp, us, them }) {
  const pl = ensurePl(w), b = pl.bet; if (!b || b.opp !== opp) return []; delete pl.bet; const s = STAKES.find(x => x.id === b.id); if (!s) return [];
  if (us === them) return [`A draw, so nobody wins the bet with ${b.n}. You both claim it.`];
  const won = us > them, e = won ? s.win : s.lose, B = (pl.bets ||= { w: 0, l: 0 }), c = UNI.coachOf(w, opp); B[won ? 'w' : 'l']++;
  if (e.fans && w.uni) w.uni.fans = Math.max(0, Math.min(100, (w.uni.fans ?? 55) + e.fans)); if (e.board && w.board) w.board.conf = Math.max(0, Math.min(100, w.board.conf + e.board)); if (e.cash) CR.payout(w, e.cash);
  if (e.all) for (const p of squadOf(w, w.userClub)) if (p.contract.grade !== 'junior') mood(w, p, e.all, won ? 'The coach won a bet' : 'The coach lost a bet'); if (e.rel && c) c.rel = Math.min(10, (c.rel || 0) + e.rel);
  const t = put(won ? s.w : s.l, w, opp, b.n); UNI.note(w, 'fun', t); CR.headline(w, won ? `${b.n} pays up after losing bet` : `${w.clubs[w.userClub].short} coach pays up after losing bet`, 'press'); return [t];
}
