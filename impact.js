// What an event did: a picture of your club before and after, compared player by player. No DOM here.
// The last few are kept in w.pl.imp: { t: title, when, c: [board, fans, money, leaders' trust], pr: [new promises], r: [[id, morale before, after, fitness change, rating change, note, reasons]] }.
import { squadOf, rating } from './club.js?v=20261224233406';
import { ensurePl } from './pers.js?v=20261224233406';

const r1 = v => Math.round(v * 10) / 10, KEEP = 8;
const promises = w => (ensurePl(w).promises || []).map(x => x.id);
// Why morale moved, from the notes kept on each player: { 'label|game': amount }
const whys = (w, id) => Object.fromEntries((ensurePl(w).px[id]?.mr || []).map(([l, v, g]) => [`${l}|${g}`, v]));
function newWhys(b, a) {
  const by = {}; for (const k in a) { const d = a[k] - (b[k] || 0), l = k.slice(0, k.lastIndexOf('|')); if (r1(d)) by[l] = (by[l] || 0) + d; }
  return Object.entries(by).map(([l, v]) => [l, r1(v)]).filter(x => x[1]).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 3);
}
export function snap(w) {
  const m = {};
  for (const p of squadOf(w, w.userClub)) m[p.id] = [p.morale, p.fitness ?? 0, p.injury?.weeks || 0, p.susp?.weeks || 0, rating(p), whys(w, p.id)];
  return { m, c: [w.board?.conf ?? 0, w.uni?.fans ?? 55, w.fin?.bal ?? 0, w.pl?.lg?.trust ?? 0], pr: promises(w), has: [!!w.board, !!w.uni, !!w.fin, !!w.pl?.lg] };
}
export function record(w, title, when, b) {
  const a = snap(w), r = [];
  for (const id of new Set([...Object.keys(b.m), ...Object.keys(a.m)])) {
    const x = b.m[id], y = a.m[id], p = w.players[id]; if (!p) continue;
    if (!x || !y) { const q = x || y; r.push([id, r1(q[0]), r1(q[0]), 0, 0, x ? 'Left the club' : 'Joined the club']); continue; }
    const dm = r1(y[0] - x[0]), df = Math.round(y[1] - x[1]), dr = r1(y[4] - x[4]);
    const note = y[2] > x[2] ? `Injured, ${y[2]} week${y[2] === 1 ? '' : 's'}` : x[2] && !y[2] ? 'Cleared to play' : y[3] > x[3] ? `Suspended, ${y[3]} week${y[3] === 1 ? '' : 's'}` : x[3] && !y[3] ? 'Ban lifted' : '';
    if (dm || df || dr || note) r.push([id, r1(x[0]), r1(y[0]), df, dr, note, dm ? newWhys(x[5], y[5]) : []]);
  }
  const c = a.c.map((v, i) => (b.has[i] && a.has[i] ? (i === 2 ? Math.round(v - b.c[i]) : r1(v - b.c[i])) : 0)), pr = a.pr.filter(id => !b.pr.includes(id));
  if (!r.length && !c.some(Boolean) && !pr.length) return null;
  r.sort((x, y) => !!y[5] - !!x[5] || Math.abs(y[2] - y[1]) - Math.abs(x[2] - x[1]) || Math.abs(y[3]) - Math.abs(x[3]));
  const e = { t: title, when, c, pr, r, at: [r1(a.c[0]), r1(a.c[1])] }, pl = ensurePl(w);
  pl.imp = [e, ...(pl.imp || [])].slice(0, KEEP); return e;
}
// Run something and note what it changed: [its result, the record or null].
export function track(w, title, when, fn) { const b = snap(w), out = fn(); return [out, record(w, title, when, b)]; }
export const recent = w => ensurePl(w).imp || [];
