// Championship clubs: small decisions about a small club. Rules only, no DOM. State: w.pl.town = [ids met lately].
import { squadOf, money } from './club.js?v=20261224183736';
import { CONFIG } from './config.js?v=20261224183736';
import { mood, ensurePl } from './pers.js?v=20261224183736';
import * as CR from './career.js?v=20261224183736';
import * as GR from './grading.js?v=20261224183736';
import { TOWN } from './data/town.js?v=20261224183736';

const KEEP = 6, PILLAR = { fan: 'fans', fin: 'money', sta: 'stadium', com: 'community' };
const unit = w => { const c = w.clubs[w.userClub]; return (CONFIG.money[c.fk || c.gender] || CONFIG.money[c.gender]).unit; };
const cash = (w, v) => Math.round(Math.abs(v) * unit(w) / 1000) * 1000;
const signed = v => `${v > 0 ? '+' : '−'}${Math.abs(v)}`;
const words = (w, e) => [e.fans && `fans ${signed(e.fans)}`, e.all && `everyone's morale ${signed(e.all)}`, e.board && `board ${signed(e.board)}`, e.cash && `${e.cash > 0 ? 'brings in' : 'costs'} ${money(cash(w, e.cash))}`, e.gr && `grading ${signed(e.gr[1])} for ${PILLAR[e.gr[0]]}`].filter(Boolean).join(', ');
const cap = s => s && s[0].toUpperCase() + s.slice(1);
const about = (w, e) => (e.p ? `${Math.round(e.p * 100)}% it works: ${words(w, e)}. If not: ${words(w, e.bad)}.` : `${cap(words(w, e)) || 'Nothing changes'}.`);
export function offer(w, r) {
  const c = w.clubs[w.userClub]; if (c?.comp !== 'CH') return null; const pl = ensurePl(w), met = pl.town || [], e = r.pick(TOWN.filter(x => !met.includes(x.id)));
  pl.town = [e.id, ...met].slice(0, KEEP); const p = r.pick(squadOf(w, c.id).filter(q => q.contract.grade !== 'junior')), put = t => t.replace(/\{g\}/g, c.ground).replace(/\{c\}/g, c.name).replace(/\{p\}/g, p.name);
  return { tid: e.id, who: p.name, title: e.t, text: put(e.x), choices: e.ch.map(([l, x]) => [put(l), about(w, x)]), def: e.ch.length - 1 };
}
export function settle(w, ev, idx, r) {
  const x = TOWN.find(q => q.id === ev.tid)?.ch[idx], c = w.clubs[w.userClub]; if (!x) return 'It sorts itself out.';
  const ok = !x[1].p || r.chance(x[1].p), e = ok ? x[1] : x[1].bad;
  if (e.fans && w.uni) w.uni.fans = Math.max(0, Math.min(100, (w.uni.fans ?? 55) + e.fans)); if (e.board && w.board) w.board.conf = Math.max(0, Math.min(100, w.board.conf + e.board));
  if (e.cash) { if (e.cash > 0) CR.income(w, cash(w, e.cash)); else CR.payout(w, cash(w, e.cash)); } if (e.gr) GR.lift(w, ...e.gr);
  if (e.all) for (const p of squadOf(w, w.userClub)) if (p.contract.grade !== 'junior') mood(w, p, e.all, ev.title);
  return (ok ? x[2] : x[3]).replace(/\{g\}/g, c.ground).replace(/\{c\}/g, c.name).replace(/\{p\}/g, ev.who);
}
