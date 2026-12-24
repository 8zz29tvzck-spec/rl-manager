// The record book: club and league marks set in this career, the people who set them, and the players you honour. No DOM here.
// State: w.bk = { c: { clubId: { p, T, P, greats } }, l: { comp: { T, P } }, hit }. Kept apart from the players, so a record outlives the career that set it.
import { CONFIG } from './config.js?v=20261224235059';
import { squadOf, rating } from './club.js?v=20261224235059';
import { ensurePl } from './pers.js?v=20261224235059';

const R = CONFIG.records;
// Real league records for a season, so there is something to chase from day one. Checked on Wikipedia, 24 December 2026.
export const REAL = {
  NRL: { T: [38, 'Dave Brown', '', 1935], P: [342, 'Hazem El Masri', '', 2004] },
  SL: { T: [40, 'Denny Solomona', '', 2016], P: [434, 'Pat Richards', '', 2010] },
};
const KEY = { T: ['t', 'tries'], P: ['pts', 'points'] };
const book = w => w.bk || (w.bk = { c: {}, l: {}, hit: {} });
const page = (w, id) => book(w).c[id] || (book(w).c[id] = { p: {}, T: null, P: null, greats: [] });
export const league = (w, comp) => { const L = book(w).l[comp] || {}; return { T: L.T || REAL[comp]?.T || null, P: L.P || REAL[comp]?.P || null }; };
export const clubBook = w => page(w, w.userClub);
const now = (w, p) => (p.ss?.y === w.season ? p.ss : null);

// Games, tries and points for one club in this career.
export function forClub(w, p, id) {
  const o = { g: 0, t: 0, pts: 0 }, add = h => { o.g += h.g || 0; o.t += h.t || 0; o.pts += h.pts || 0; };
  p.history.filter(h => h.clubId === id).forEach(add); if (p.contract.clubId === id && now(w, p)) add(p.ss); return o;
}
// Career lists for your club: the current squad plus everyone who has moved on.
export function allTime(w, key, n = 5) {
  const id = w.userClub, B = page(w, id), L = squadOf(w, id).map(p => ({ id: p.id, name: p.name, here: true, ...forClub(w, p, id) })), seen = new Set(L.map(x => x.id));
  for (const [pid, [name, g, t, pts, last]] of Object.entries(B.p)) if (!seen.has(pid)) L.push({ id: pid, name, g, t, pts, last });
  return L.filter(x => x[key] > 0).sort((a, b) => b[key] - a[key]).slice(0, n);
}
const best = (L, k) => L.reduce((b, p) => (p.ss[k] > (b?.ss[k] || 0) ? p : b), null);

// Records falling as the season goes. Each one is news once.
export function week(w) {
  const news = [], media = [], B = book(w), id = w.userClub, comp = w.clubs[id]?.comp; if (!id || (w.phase !== 'season' && w.phase !== 'finals')) return { news, media };
  if (B.hit.y !== w.season) B.hit = { y: w.season };
  const first = k => (B.hit[k] ? false : (B.hit[k] = 1)), sq = squadOf(w, id).filter(p => now(w, p)), all = Object.values(w.players).filter(p => now(w, p)?.g && w.clubs[p.contract.clubId]?.comp === comp);
  for (const k of ['T', 'P']) {
    const [f, word] = KEY[k], c = page(w, id)[k], l = league(w, comp)[k], mine = best(sq, f), top = best(all, f);
    if (c && mine && mine.ss[f] > c[0] && first(k)) news.push(`${mine.name} breaks the club record for ${word} in a season under you: ${mine.ss[f]}, past ${c[1]}'s ${c[0]} in ${c[3]}.`);
    if (l && top && top.ss[f] > l[0] && first('l' + k)) { const t = `${top.name} (${w.clubs[top.contract.clubId].short}) breaks the ${w.comps.find(x => x.id === comp).short || comp} record for ${word} in a season, past ${l[1]}'s ${l[0]} from ${l[3]}`; media.push(t); if (top.contract.clubId === id) news.push(`${t}.`); }
  }
  return { news, media };
}
// Season over: write the marks in.
export function bank(w) {
  const B = book(w), id = w.userClub;
  for (const c of w.comps) {
    if (c.kind && c.kind !== 'senior') continue;
    const L = Object.values(w.players).filter(p => now(w, p)?.g && w.clubs[p.contract.clubId]?.comp === c.id);
    for (const k of ['T', 'P']) { const p = best(L, KEY[k][0]), was = league(w, c.id)[k]; if (p && p.ss[KEY[k][0]] > (was?.[0] || 0)) (B.l[c.id] || (B.l[c.id] = {}))[k] = [p.ss[KEY[k][0]], p.name, p.contract.clubId, w.season]; }
  }
  if (!id) return;
  const pg = page(w, id), sq = squadOf(w, id).filter(p => now(w, p)?.g);
  for (const k of ['T', 'P']) { const p = best(sq, KEY[k][0]); if (p && p.ss[KEY[k][0]] > (pg[k]?.[0] || 0)) pg[k] = [p.ss[KEY[k][0]], p.name, id, w.season]; }
  for (const p of sq) { const x = forClub(w, p, id); pg.p[p.id] = [p.name, x.g, x.t, x.pts, w.season]; }
  const L = Object.entries(pg.p); if (L.length > R.keep) pg.p = Object.fromEntries(L.sort((a, b) => b[1][1] + b[1][2] - a[1][1] - a[1][2]).slice(0, R.keep));
}
// Records within reach, for the week ahead.
export function chases(w) {
  const id = w.userClub, out = []; if (!id || w.phase !== 'season') return out;
  const comp = w.clubs[id].comp, pg = page(w, id), l = league(w, comp), sq = squadOf(w, id).filter(p => now(w, p)?.g);
  for (const k of ['T', 'P']) {
    const [f, word] = KEY[k], near = R.near[k], p = best(sq, f); if (!p) continue; const v = p.ss[f];
    const say = (r, what) => { const d = r[0] - v; if (d >= 0 && d < near) out.push(`${p.name} ${d ? `needs ${d} more ${d === 1 && k === 'T' ? 'try' : word} to equal` : 'has equalled'} ${what} (${r[0]}, ${r[1]}, ${r[3]}).`); return d >= 0 && d < near; };
    if (!(l[k] && say(l[k], `the league record for a season`)) && pg[k]) say(pg[k], `the club's best season under you`);
  }
  return out;
}

// ---------- a send-off for a retiring player ----------
export function farewell(w, retired) {
  const id = w.userClub, pl = ensurePl(w), news = []; if (!id) return news;
  const L = (retired || []).map(x => w.players[x.id]).filter(p => p && p.history.at(-1)?.clubId === id).map(p => ({ p, ...forClub(w, p, id) })).filter(x => x.g >= R.great[0] || (x.g >= R.great[1] && rating(x.p) >= R.great[2])).sort((a, b) => b.g + b.t - a.g - a.t);
  L.slice(1).forEach(x => news.push(`${x.p.name} retires at ${x.p.age - 1} after ${x.g} games for you.`));
  const x = L[0]; if (!x) return news;
  const { p } = x, she = p.gender === 'F', his = she ? 'her' : 'his';
  pl.events.push({ id: ++pl.eid, kind: 'great', gid: p.id, made: pl.gp, by: pl.gp + 1, title: `${p.name} has retired`, def: 2, lead: p.attr.lead, sex: p.gender, rec: { n: p.name, pos: p.pos[0], g: x.g, t: x.t, pts: x.pts, y: w.season - 1 },
    text: `${p.name} rang this morning. The boots are hung up, after ${x.g} games and ${x.t} ${x.t === 1 ? 'try' : 'tries'} for you. How do you want to mark ${his} career?`,
    choices: [['Name ' + (she ? 'her' : 'him') + ' a club great', 'A testimonial night. It costs the club money, but fans and players love it, and the name stays in the record book.'], [`Offer ${she ? 'her' : 'him'} a job with the juniors`, 'Your youth coach gets a hand, so juniors develop a little faster.'], ['A handshake and a card', 'Nothing spent. The board likes that you have moved on.'], [`Teach ${she ? 'her' : 'him'} to coach`, `${she ? 'She' : 'He'} sits next to you for two seasons, then takes the first club that asks. It could be a rival, and they will play the way you do.`]] });
  news.push(`${p.name} has retired. A decision is waiting.`);
  return news;
}
export const honour = (w, rec) => { page(w, w.userClub).greats.unshift(rec); };
