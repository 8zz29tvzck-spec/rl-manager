// Hidden personality: four traits per player, 1 to 20, seeded from the player so they never change.
// Professionalism, temperament (high = level-headed), ambition and loyalty.
import { past } from './universe.js?v=20261224135110';
import { rng } from './rng.js?v=20261224135110';
import * as CO from './coach.js?v=20261224135110';

const cache = new Map();
// A mentor can shift it over time (mentors.js): that change is kept on the player as p.pm.
export function pers(p) {
  const v = born(p), m = p.pm; if (!m) return v;
  const out = { ...v }; for (const k in m) out[k] = Math.max(1, Math.min(20, Math.round((v[k] + m[k]) * 10) / 10));
  return out;
}
function born(p) {
  const key = `${p.id}|${p.name}`;
  let v = cache.get(key); if (v) return v;
  const r = rng(`pers|${key}`), n = (m, sd) => Math.max(1, Math.min(20, Math.round(r.normal(m, sd))));
  v = {
    pro: n(11.5, 3.6),
    tmp: n(11.5, 3.8),
    amb: n(11 + Math.max(0, (p.pa || 12) - 12) * 0.5, 3.6),
    loy: n(10.5 + Math.max(0, p.age - 25) * 0.25, 3.8),
  };
  cache.set(key, v); return v;
}
export const TRAITS = {
  pro: ['Casual', 'Professional'], tmp: ['Hot-headed', 'Level-headed'], amb: ['Content', 'Ambitious'], loy: ['Mercenary', 'Loyal'],
};
// The words that stand out (a trait in the middle isn't worth a word).
export function traitWords(p) {
  const v = pers(p), out = [];
  for (const k of ['pro', 'tmp', 'amb', 'loy']) { if (v[k] >= 14) out.push(TRAITS[k][1]); else if (v[k] <= 8) out.push(TRAITS[k][0]); }
  return out;
}
// How the starting 13 take a half-time talk: hot heads feed off a rev-up, level heads settle for a calm word, pros like praise.
export function squadTalkScale(w, kind) {
  const c = w.clubs[w.userClub]; const ids = (c?.sheet || []).slice(0, 13).filter(Boolean);
  const ps = ids.map(id => w.players[id]).filter(Boolean); if (!ps.length) return 1;
  const avg = k => ps.reduce((s, p) => s + pers(p)[k], 0) / ps.length;
  const x = kind === 'fire' ? (12 - avg('tmp')) : kind === 'calm' ? (avg('tmp') - 12) : (avg('pro') - 12);
  return Math.max(0.8, Math.min(1.2, 1 + x * 0.04));
}

// ---------- club-life state (everything saves as w.pl) ----------
export function ensurePl(w) {
  const pl = w.pl = w.pl || {};
  pl.train = pl.train || { focus: 'balanced', int: 'normal' };
  pl.fam = pl.fam || { sig: '', v: 1 };
  pl.mod = pl.mod || 0; pl.gp = pl.gp || 0;
  pl.px = pl.px || {}; pl.promises = pl.promises || []; pl.events = pl.events || []; pl.done = pl.done || []; pl.eid = pl.eid || 0; pl.cd = pl.cd || {};
  return pl;
}
export const px = (w, p) => { const pl = ensurePl(w); return pl.px[p.id] || (pl.px[p.id] = { mr: [] }); };
// Record why a player's mood moved. Only your own club's players are tracked.
export function noteMood(w, p, label, v) {
  if (!w.userClub || p.contract.clubId !== w.userClub || !v) return;
  const x = px(w, p), gp = ensurePl(w).gp;
  const last = x.mr[x.mr.length - 1];
  if (last && last[0] === label && last[2] === gp) last[1] = Math.round((last[1] + v) * 10) / 10; else x.mr.push([label, Math.round(v * 10) / 10, gp]);
  if (x.mr.length > 14) x.mr.splice(0, x.mr.length - 14);
}
// Change morale and say why.
export function mood(w, p, v, label) {
  if (v < 0 && p.contract.clubId === w.userClub) v *= (1 + 0.25 * past(w, 'firebrand')) * (1 - CO.has(w, 'calm'));
  p.morale = Math.max(1, Math.min(20, Math.round((p.morale + v) * 10) / 10));
  noteMood(w, p, label, v);
}
// The causes of the last few games' mood swings, biggest first.
export function reasons(w, p) {
  const gp = ensurePl(w).gp, by = {};
  for (const [l, v, g] of px(w, p).mr) if (g >= gp - 6) by[l] = (by[l] || 0) + v;
  return Object.entries(by).map(([l, v]) => [l, Math.round(v * 10) / 10]).filter(([, v]) => Math.abs(v) >= 0.2).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 5);
}
