// Small decisions: life at a Championship club, and life at the bigger clubs, away trips and weeks without a game for everybody. Rules only, no DOM. State: w.pl.town, w.pl.home, w.pl.trips and w.pl.byes = [ids met lately].
import { squadOf, money } from './club.js?v=20261224235522';
import { CONFIG } from './config.js?v=20261224235522';
import { mood, ensurePl } from './pers.js?v=20261224235522';
import * as CR from './career.js?v=20261224235522';
import * as GR from './grading.js?v=20261224235522';
import { userFixture } from './season.js?v=20261224235522';
import { TOWN } from './data/town.js?v=20261224235522';
import { HOME } from './data/home.js?v=20261224235522';
import { TRIPS, NEAR, SEA } from './data/trips.js?v=20261224235522';
import { BYES } from './data/byes.js?v=20261224235522';

const KEEP = 6, KEEPS_HOME = 4, PILLAR = { fan: 'fans', fin: 'money', sta: 'stadium', com: 'community' };
const unit = w => { const c = w.clubs[w.userClub]; return (CONFIG.money[c.fk || c.gender] || CONFIG.money[c.gender]).unit; };
const cash = (w, v) => Math.round(Math.abs(v) * unit(w) / 1000) * 1000;
const signed = v => `${v > 0 ? '+' : '−'}${Math.abs(v)}`;
const words = (w, e) => [e.fans && `fans ${signed(e.fans)}`, e.all && `everyone's morale ${signed(e.all)}`, e.board && `board ${signed(e.board)}`, e.cash && `${e.cash > 0 ? 'brings in' : 'costs'} ${money(cash(w, e.cash))}`, e.legs && `fitness ${signed(e.legs)}`, e.gr && `grading ${signed(e.gr[1])} for ${PILLAR[e.gr[0]]}`].filter(Boolean).join(', ');
const cap = s => s && s[0].toUpperCase() + s.slice(1);
const about = (w, e) => (e.p ? `${Math.round(e.p * 100)}% it works: ${words(w, e) || 'nothing changes'}. If not: ${words(w, e.bad)}.` : `${cap(words(w, e)) || 'Nothing changes'}.`);
// key: where the ones already met are kept. o: the home club, on an away trip.
function deal(w, r, key, list, o) {
  const c = w.clubs[w.userClub], pl = ensurePl(w), met = pl[key] || [], e = r.pick(list.filter(x => !met.includes(x.id))); if (!e) return null;
  pl[key] = [e.id, ...met].slice(0, key === 'home' ? KEEPS_HOME : KEEP); const p = r.pick(squadOf(w, c.id).filter(q => q.contract.grade !== 'junior')), put = t => t.replace(/\{g\}/g, c.ground).replace(/\{c\}/g, c.name).replace(/\{o\}/g, o?.name).replace(/\{p\}/g, p.name);
  return { opp: o?.id, tid: e.id, who: p.name, title: e.t, text: `${o ? `This week you are away to ${o.name}. ` : ''}${put(e.x)}`, choices: e.ch.map(([l, x]) => [put(l), about(w, x)]), def: e.ch.length - 1 };
}
export const offer = (w, r) => {
  const c = w.clubs[w.userClub]?.comp; if (c === 'CH') return deal(w, r, 'town', TOWN); if (!['NRL', 'NRLW', 'SL'].includes(c)) return null;
  const L = HOME.filter(x => !x.of || x.of.includes(plain(w.userClub))), own = L.filter(x => x.of && !(w.pl.home || []).includes(x.id)); return deal(w, r, 'home', own.length ? own : L);
};
// Decisions are dealt before the round moves on, so the trip is to the game after the one just played.
function next(w) { w.round++; try { return userFixture(w); } finally { w.round--; } }
const plain = id => (id.length === 4 && id.endsWith('W') ? id.slice(0, 3) : id);
export function trip(w, r) {
  if (w.phase !== 'season') return null; const f = next(w); if (!f || f.bye || f.cup || f.away !== w.userClub) return null;
  const o = w.clubs[f.home], me = plain(w.userClub), it = plain(o.id), land = ['SL', 'CH'].includes(w.clubs[w.userClub].comp) ? 'UK' : 'AU';
  const near = NEAR.some(l => l.includes(me) && l.includes(it)), sea = SEA.includes(me) || SEA.includes(it);
  const L = TRIPS.filter(t => (!t.from || t.from === land) && (!t.to || (t.to.includes(it) && !SEA.includes(me))) && !(t.stay && near) && !(t.road && sea));
  const own = L.filter(t => t.to); return deal(w, r, 'trips', own.length && r.chance(0.8) ? own : L, o);
}
// A week with no game. off: the round it is, because the choice is gone once that week is over.
export function bye(w, r) {
  if (w.phase !== 'season' || !next(w)?.bye) return null;
  const land = ['SL', 'CH'].includes(w.clubs[w.userClub].comp) ? 'UK' : 'AU', e = deal(w, r, 'byes', BYES.filter(x => !x.from || x.from === land)); if (e) e.off = w.round + 1; return e;
}
export function settle(w, ev, idx, r) {
  const x = [...TOWN, ...HOME, ...TRIPS, ...BYES].find(q => q.id === ev.tid)?.ch[idx], c = w.clubs[w.userClub]; if (!x) return 'It sorts itself out.';
  if (ev.opp) { const f = userFixture(w); if (!f || f.home !== ev.opp) return 'You think about it for too long. The trip has been and gone, and everybody got home.'; }
  if (ev.off && w.round !== ev.off) return 'You never did decide. Everybody went home and had a perfectly nice week off.';
  const ok = !x[1].p || r.chance(x[1].p), e = ok ? x[1] : x[1].bad;
  if (e.fans && w.uni) w.uni.fans = Math.max(0, Math.min(100, (w.uni.fans ?? 55) + e.fans)); if (e.board && w.board) w.board.conf = Math.max(0, Math.min(100, w.board.conf + e.board));
  if (e.cash) { if (e.cash > 0) CR.income(w, cash(w, e.cash)); else CR.payout(w, cash(w, e.cash)); } if (e.gr) GR.lift(w, ...e.gr);
  if (e.all) for (const p of squadOf(w, w.userClub)) if (p.contract.grade !== 'junior') mood(w, p, e.all, ev.title);
  if (e.legs) for (const p of squadOf(w, w.userClub)) if (p.contract.grade !== 'junior') p.fitness = Math.max(40, Math.min(100, p.fitness + e.legs));
  return (ok ? x[2] : x[3]).replace(/\{g\}/g, c.ground).replace(/\{c\}/g, c.name).replace(/\{o\}/g, w.clubs[ev.opp]?.name).replace(/\{p\}/g, ev.who);
}
