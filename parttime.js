// Part-time football: day jobs that get in the way, and paying to train full-time. Championship clubs only. Rules only, no DOM.
// State: w.pl.time = { lvl: 0 to 2, was: what it was last season }.
import { CONFIG } from './config.js?v=20261224185409';
import { rng } from './rng.js?v=20261224185409';
import { squadOf, rating, money } from './club.js?v=20261224185409';
import { pers, mood, ensurePl } from './pers.js?v=20261224185409';
import * as CR from './career.js?v=20261224185409';
import * as LD from './leaders.js?v=20261224185409';
import { JOBS, CLASHES, LEVELS } from './data/dayjobs.js?v=20261224185409';

const C = CONFIG.partTime;
export const applies = w => !!w.userClub && w.clubs[w.userClub].comp === 'CH';
export const level = w => (applies(w) ? ensurePl(w).time?.lvl || 0 : 0);
const seniors = w => squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior');
export const jobOf = (w, p) => rng(`${w.seed}|job|${p.id}`).pick(JOBS);
const top = w => new Set(seniors(w).sort((a, b) => rating(b) - rating(a)).slice(0, C.few).map(p => p.id));
export const fullTimer = (w, p) => level(w) === 2 || (level(w) === 1 && top(w).has(p.id));

// ---------- how the club trains ----------
export const cost = k => C.cost[k];
export const canSwitch = w => applies(w) && w.phase === 'pre';
// What each way of training does: the screen shows this, and the functions below use it.
export const chips = k => [[C.fit[k] ? `Fitness +${C.fit[k]} a week` : 'No change to fitness', C.fit[k] ? 1 : 0], ...(C.grow[k] ? [[`Improve ${Math.round(C.grow[k] * 100)}% faster`, 1]] : []), [k === 2 ? 'No trouble with work' : k ? 'Less trouble with work' : 'Work gets in the way', k ? 1 : -1]];
export const fitness = (w, p) => (level(w) && (!p || fullTimer(w, p)) ? C.fit[level(w)] : 0);
export const growth = (w, p) => (level(w) && fullTimer(w, p) ? 1 + C.grow[level(w)] : 1);
export function setLevel(w, k) { if (canSwitch(w) && LEVELS[k]) { const j = (ensurePl(w).time ||= { lvl: 0, was: 0 }); j.lvl = k; } }
// Paid when the season starts, every year, for as long as the bank can stand it. Returns news.
export function kickOff(w) {
  const j = w.pl?.time; if (!applies(w) || !j) return []; const news = [], n = LEVELS[j.lvl].n.toLowerCase();
  if (j.lvl && w.fin.bal < cost(j.lvl)) { news.push(`The bank cannot cover ${n} training this year, so the squad is part-time.`); j.lvl = 0; }
  else if (j.lvl) { CR.payout(w, cost(j.lvl)); news.push(`The squad trains ${j.lvl === 2 ? 'full-time' : 'half and half'} this year, for ${money(cost(j.lvl))}.`); }
  if (j.lvl > j.was) for (const p of seniors(w)) if (fullTimer(w, p)) { const settled = p.age >= 29 && pers(p).amb < 11; mood(w, p, settled ? -0.8 : 1, settled ? 'Had to give up a good job' : 'Full-time at last'); }
  if (j.lvl < j.was) for (const p of seniors(w)) mood(w, p, -1, 'Back to part-time');
  j.was = j.lvl; return news;
}

// ---------- when work gets in the way ----------
const he = p => (p.gender === 'F' ? 'she' : 'he'), him = p => (p.gender === 'F' ? 'her' : 'him'), his = p => (p.gender === 'F' ? 'her' : 'his'), up = s => s[0].toUpperCase() + s.slice(1);
const put = (w, p, t) => { const job = jobOf(w, p), v = { p: p.name, s: p.name.split(' ').slice(1).join(' '), he: he(p), him: him(p), his: his(p), He: up(he(p)), His: up(his(p)), job: `${/^[aeiou]/.test(job) ? 'an' : 'a'} ${job}` }; return t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ''); };
const signed = v => `${v > 0 ? '+' : '−'}${Math.abs(v)}`;
function hint(e, p) {
  const s = p.name.split(' ').slice(1).join(' '), L = [];
  if (e.cost) L.push(`Costs ${money(C.day)}`); if (e.self) L.push(`${s}'s morale ${signed(e.self)}`); if (e.fit) L.push(`${s}'s fitness ${signed(e.fit)}`); if (e.all) L.push(`Everyone's morale ${signed(e.all)}`); if (e.fitAll) L.push(`Everyone's fitness ${signed(e.fitAll)}`);
  if (e.fans) L.push(`Fans ${signed(e.fans)}`); if (e.board) L.push(`Board ${signed(e.board)}`); if (e.trust) L.push(`Dressing room ${signed(e.trust)}`); return L.join('. ');
}
const full = (e, p) => (e.odds ? `${Math.round(e.odds * 100)}% it works. ${hint(e, p)}. If not: ${hint(e.bad, p)}.` : `${hint(e, p)}.`);
// A decision for the inbox, or null. people.js deals it with the others.
export function clash(w, r) {
  if (!applies(w) || level(w) === 2) return null; const day = new Set(w.clubs[w.userClub].sheet || []), ps = seniors(w).filter(p => day.has(p.id) && !p.injury && !fullTimer(w, p)); if (!ps.length) return null;
  const pl = ensurePl(w), met = pl.clash || [], L = CLASHES.filter(c => !met.includes(c.id)).map(c => [c, c.what ? ps.filter(p => c.what.includes(jobOf(w, p))) : ps]).filter(([, q]) => q.length); if (!L.length) return null;
  const [c, who] = r.pick(L), p = r.pick(who); pl.clash = [c.id, ...met].slice(0, C.rest);
  return { pid: p.id, c: c.id, title: put(w, p, c.t), text: put(w, p, c.x), choices: c.ch.map(([l, e]) => [put(w, p, l), full(e, p)]), def: c.ch.length - 1 };
}
export function settle(w, ev, idx, r) {
  const p = w.players[ev.pid], c = CLASHES.find(x => x.id === ev.c), a = c?.ch[idx]; if (!a) return 'It sorted itself out.';
  const ok = !a[1].odds || r.chance(a[1].odds), e = ok ? a[1] : a[1].bad, fit = (q, d) => { q.fitness = Math.max(40, Math.min(100, (q.fitness ?? 95) + d)); };
  if (e.cost) CR.payout(w, C.day); if (e.self) mood(w, p, e.self, 'Work and football'); if (e.fit) fit(p, e.fit);
  for (const q of seniors(w)) { if (e.all) mood(w, q, e.all, 'Good week around the club'); if (e.fitAll) fit(q, e.fitAll); }
  if (e.fans && w.uni) w.uni.fans = Math.max(0, Math.min(100, (w.uni.fans ?? 55) + e.fans)); if (e.board && w.board) w.board.conf = Math.max(0, Math.min(100, w.board.conf + e.board)); if (e.trust) LD.trust(w, e.trust);
  return put(w, p, ok ? a[2] : e.x);
}
