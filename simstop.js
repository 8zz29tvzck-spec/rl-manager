// What makes Sim ahead stop, and what happens without you. No DOM here.
// You choose how much is worth a stop (w.pl.hk.m). Anything else stays in the inbox and takes its default after two games, as always.
import { ensurePl } from './pers.js?v=20261222111710';
import { squadOf } from './club.js?v=20261222111710';
import * as PE from './people.js?v=20261222111710';
import * as DOF from './director.js?v=20261222111710';

export const MODES = [
  ['big', 'Big calls', 'Stops when a rival comes for one of your best six players, one of them needs a contract sign-off, the club is in debt trouble, or you get a job offer.'],
  ['all', 'Everything', 'Stops for every new decision, bid, trade offer and sign-off. Expect that most weeks.'],
  ['none', 'Nothing', 'Plays straight through to where you asked. Only the sack stops it.'],
];
const hk = w => { const pl = ensurePl(w); return pl.hk || (pl.hk = {}); };
export const mode = w => hk(w).m || 'big';
export const setMode = (w, m) => { hk(w).m = m; };

const bids = w => squadOf(w, w.userClub).filter(p => p.offer && !DOF.handles(w, p));
// Everything already on your desk when the sim starts. Only new things can stop it.
export function mark(w) {
  return { ev: new Set(PE.pending(w).map(e => e.id)), bid: new Set(bids(w).map(p => p.id)), tr: new Set((w.mk?.tr || []).map(o => o.id)), ask: new Set(DOF.ensure(w).ask.map(a => a.pid)), done: ensurePl(w).done[0] || null, out: [] };
}
// Call once a week. Returns the reason to stop, or ''.
export function check(w, k, { job, hidden = () => false } = {}) {
  const m = mode(w), done = ensurePl(w).done, roles = PE.roleMap(w), key = id => m === 'all' || roles[id] === 'key', short = id => w.clubs[id].name;
  const at = k.done ? done.indexOf(k.done) : done.length; k.out.push(...done.slice(0, at < 0 ? done.length : at).reverse()); k.done = done[0] || null; // decisions settled since last week
  const ev = PE.pending(w).filter(e => !k.ev.has(e.id)), bid = bids(w).filter(p => !k.bid.has(p.id)), tr = (w.mk?.tr || []).filter(o => !k.tr.has(o.id)), ask = DOF.ensure(w).ask.filter(a => !k.ask.has(a.pid));
  ev.forEach(e => k.ev.add(e.id)); bid.forEach(p => k.bid.add(p.id)); tr.forEach(o => k.tr.add(o.id)); ask.forEach(a => k.ask.add(a.pid));
  if (m === 'none') return '';
  if (job) return 'A club has offered you a job.';
  const e = ev.find(x => (m === 'all' ? !hidden(x) : x.kind === 'rescue' || (x.kind === 'approach' && key(x.pid)))); if (e) return `A decision is waiting: ${e.title}${/[.?!]$/.test(e.title) ? '' : '.'}`;
  const b = bid.find(p => key(p.id)); if (b) return `${short(b.offer.clubId)} are bidding for ${b.name}.`;
  const t = tr.find(o => key(o.pid)); if (t) return `${short(t.from)} want to trade for ${w.players[t.pid].name}.`;
  const a = ask.find(x => key(x.pid)); if (a) return `${DOF.who(w).name} needs your sign-off on a contract for ${w.players[a.pid].name}.`;
  return '';
}
