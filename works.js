// What the money is for: building projects, the owners' share of a surplus, and help for a club in debt.
// State sits in w.fin: lv (level of each project), on (what is being built), squeeze (season with a lower cap).
import { CONFIG } from './config.js?v=20261224001957';
import { rng } from './rng.js?v=20261224001957';
import { squadOf, rating, money, indexed } from './club.js?v=20261224001957';
import * as CR from './career.js?v=20261224001957';
import * as DL from './deals.js?v=20261224001957';
import { ensurePl } from './pers.js?v=20261224001957';
import { note } from './universe.js?v=20261224001957';

const WK = CONFIG.works;
const block = w => { const c = w.clubs[w.userClub]; return CONFIG.money[c.fk || c.gender] || CONFIG.money[c.gender]; };
const pct = v => `${Math.round(v * 100)}%`;
export const KEYS = Object.keys(WK.list);
export const level = (w, k) => (w.fin && w.fin.club === w.userClub && w.fin.lv?.[k]) || 0;
export const building = w => (w.fin && w.fin.club === w.userClub && w.fin.on) || null;

// ---------- what they do ----------
export const fitness = w => WK.effect.fit * level(w, 'train');               // fitness points a week
export const injuries = w => 1 - WK.effect.inj * level(w, 'train');          // multiplies training injuries
export const develop = (w, junior) => 1 + (junior ? WK.effect.junior * level(w, 'acad') : WK.effect.young * level(w, 'train'));
export const finds = w => WK.effect.finds * level(w, 'acad');                // added to the academy head's eye for talent
export const crowds = w => (1 + WK.effect.crowd * level(w, 'stand')) * (building(w)?.k === 'stand' ? WK.effect.site : 1);
export const upkeep = w => Math.round((level(w, 'train') + level(w, 'acad')) * WK.upkeep * block(w).unit);
export function effectText(w, k, n) {
  const E = WK.effect;
  return k === 'train' ? `+${(E.fit * n).toFixed(1)} fitness a week, ${pct(E.inj * n)} fewer training injuries, and first-graders aged 24 or under develop ${pct(E.young * n)} faster`
    : k === 'acad' ? `Juniors develop ${pct(E.junior * n)} faster, and your scouts find better local kids`
      : `Home crowds up ${pct(E.crowd * n)}, worth about ${money(yearly(w) * E.crowd * n)} a season`;
}
const yearly = w => { const c = w.clubs[w.userClub], b = CR.budget(w, w.userClub); return b.crowd / crowds(w) * b.ticket * (CONFIG.works.homeGames[c.fk || c.gender] || 12); };

// ---------- building ----------
// Stadium work is priced on your own gate, so it pays for itself in about the same time at any club.
export function cost(w, k) {
  const n = level(w, k), p = WK.list[k]; if (n >= WK.levels) return 0;
  const v = k === 'stand' ? yearly(w) * p.cost[n] : p.cost[n] * block(w).unit;
  const step = v > 2e6 ? 1e5 : v > 2e5 ? 1e4 : 1e3;
  return Math.round(v / step) * step;
}
export const deposit = (w, k) => Math.round(cost(w, k) * WK.deposit);
export function blocked(w, k) {
  if (level(w, k) >= WK.levels) return 'Fully built.';
  if (building(w)) return 'One project at a time.';
  if (w.fin.bal < deposit(w, k)) return `You need ${money(deposit(w, k))} in the bank to start.`;
  return '';
}
export function start(w, k) {
  const why = blocked(w, k); if (why) return { ok: false, msg: why };
  const total = cost(w, k), first = deposit(w, k), p = WK.list[k];
  w.fin.on = { k, left: p.weeks, weeks: p.weeks, total, per: Math.round((total - first) / p.weeks) };
  CR.spend(w, first, 'projects');
  note(w, 'story', `Work starts on the ${p.n.toLowerCase()}.`);
  CR.headline(w, `${w.clubs[w.userClub].short} start work on their ${p.n.toLowerCase()}`);
  return { ok: true, msg: `Work starts on the ${p.n.toLowerCase()}. It takes ${p.weeks} weeks.` };
}
// Once a week, after the week's money is booked.
export function week(w) {
  const news = []; if (!w.userClub || !w.fin) return news;
  const on = building(w);
  if (on) {
    CR.spend(w, on.per, 'projects'); on.left--;
    if (on.left <= 0) {
      const p = WK.list[on.k]; w.fin.lv = { ...w.fin.lv, [on.k]: level(w, on.k) + 1 }; w.fin.on = null;
      if (w.uni) w.uni.fans = Math.min(100, (w.uni.fans ?? 55) + (on.k === 'stand' ? 4 : 1));
      news.push(`The ${p.n.toLowerCase()} is finished. ${effectText(w, on.k, level(w, on.k))}.`);
      CR.headline(w, `${w.clubs[w.userClub].short} open their new ${p.n.toLowerCase()}`);
      note(w, 'story', `The ${p.n.toLowerCase()} opens.`);
    }
  }
  const ev = rescue(w); if (ev) news.push(`A decision is waiting: ${ev.title}.`);
  return news;
}

// ---------- the owners' share ----------
export const reserve = w => block(w).reserve;
export const share = w => Math.max(0, Math.round((w.fin.bal - reserve(w)) * WK.share / 1e4) * 1e4);
export function takeShare(w) {
  const v = share(w); if (!v) return [];
  CR.spend(w, v, 'owners');
  if (w.board) w.board.conf = Math.min(100, w.board.conf + 1.5);
  return [`The owners take ${money(v)} of the surplus. ${money(w.fin.bal)} stays in the bank.`];
}

// ---------- help for a club in debt ----------
// One player a rival would take as a clean sale: useful, but outside your best five.
function forSale(w) {
  const now = DL.canNow(w), sq = squadOf(w, w.userClub).filter(p => p.contract.grade === 'top30' && DL.tradeable(w, p) && !p.next && !p.injury && p.contract.ends > w.season - (now ? 1 : 0)).sort((a, b) => rating(b) - rating(a));
  const clubs = w.comps.find(c => c.id === w.clubs[w.userClub].comp).clubs.filter(id => id !== w.userClub && !w.clubs[id].parent);
  for (const p of sq.slice(5, 14)) { const c = buyer(w, p, clubs, now); if (c) return { p, c }; }
  return null;
}
const sale = (id, c, now) => ({ ...DL.blankDeal(c, [], [id]), when: now ? 'now' : 'end' });
const buyer = (w, p, clubs, now) => clubs.find(c => !DL.problems(w, sale(p.id, c, now)).out.length);
function rescue(w) {
  if (w.fin.bal > -block(w).debt || w.fin.helped === w.season || w.phase === 'post') return null;
  const pl = ensurePl(w); if (pl.events.length >= 3) return null;
  w.fin.helped = w.season;
  const debt = money(-w.fin.bal), s = indexed(w, () => forSale(w)), cut = money(squeezeOf(w));
  const choices = [['Accept a lower wage bill', `The owners clear the debt. Your salary cap is ${cut} lower for all of ${w.season + 1}.`], ['Turn them down', 'You keep your squad and your cap. The debt stays, and the board likes you a lot less.']];
  if (s) choices.unshift([`Sell ${s.p.name}`, `${s.p.name} goes to ${w.clubs[s.c].name} ${DL.canNow(w) ? 'straight away' : `for ${w.season + 1}`}. The owners clear the debt.`]);
  const ev = { title: 'The owners offer a way out of debt', text: `The club owes ${debt}. The owners will clear it, but they want something back.`, choices, def: s ? 1 : 0, sell: s?.p.id || null, to: s?.c || null };
  ev.id = ++pl.eid; ev.kind = 'rescue'; ev.made = pl.gp; ev.by = pl.gp + 2; pl.events.push(ev);
  return ev;
}
const squeezeOf = w => { const c = w.clubs[w.userClub], cap = CONFIG.finance[c.fk || c.gender].cap; return Math.round(cap * WK.squeeze / 1e4) * 1e4; };
export function answer(w, ev, idx, bd) {
  const pick = ev.sell ? idx : idx + 1, was = Math.max(0, -w.fin.bal), clear = () => { if (w.fin.bal < 0) CR.income(w, -w.fin.bal, 'rescue'); };
  const cut = () => { clear(); w.fin.squeeze = { s: w.season + 1, v: squeezeOf(w) }; return `The owners clear ${money(was)} of debt. Your salary cap is ${money(w.fin.squeeze.v)} lower for ${w.season + 1}.`; };
  if (pick === 0) {
    const p = w.players[ev.sell], now = DL.canNow(w);
    const to = p?.contract.clubId === w.userClub && !p.next ? indexed(w, () => buyer(w, p, [ev.to, ...w.comps.find(c => c.id === w.clubs[w.userClub].comp).clubs.filter(id => id !== w.userClub && !w.clubs[id].parent)], now)) : null;
    if (!to) return `The sale falls through, so the owners fall back on the wage bill. ${cut()}`;
    const d = sale(p.id, to, now); indexed(w, () => DL.execute(w, d, DL.problems(w, d).cons)); clear();
    return `${p.name} is sold to ${w.clubs[to].name}. The owners clear ${money(was)} of debt.`;
  }
  if (pick === 1) return cut();
  bd(-10); return `You turn the owners down. The debt stays at ${money(was)}, and they will remember it.`;
}
