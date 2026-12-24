// Coaching a state or a country as well as a club. One such job at a time.
// State: w.rep.job = { kind: 'o' Origin or 't' Tests, code, g, since, last: series in a row not won, rec: { w, l, d }, ser: [won, lost], sheet, tac, hist }
//        w.rep.offer = { kind, code, g, y, until: the week it lapses }
import { CONFIG } from './config.js?v=20261224173409';
import { rng } from './rng.js?v=20261224173409';
import * as REP from './rep.js?v=20261224173409';
import * as JOBS from './jobs.js?v=20261224173409';
import * as CO from './coach.js?v=20261224173409';
import * as UNI from './universe.js?v=20261224173409';
import { available, slotFit, rating, SLOTS } from './club.js?v=20261224173409';

const C = CONFIG.repjob, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const job = w => w.rep?.job || null;
export const title = j => (j.kind === 'o' ? `${REP.teamName(j.code)}${j.g === 'F' ? ' women' : ''}` : REP.teamName(j.code));
const wk = w => (w.phase === 'pre' ? 0 : w.phase === 'season' ? w.round : w.phase === 'finals' ? 99 : 100);
const comp = w => w.clubs[w.userClub]?.comp;

// How likely they are to ring you: your standing as a coach against what the job calls for.
export const chance = (w, code, g) => clamp(C.base + (JOBS.reputation(w).score - C.need[g][code]) / C.per, 0, C.max);
const open = w => { const c = comp(w), g = w.clubs[w.userClub].gender, o = c === CONFIG.rep.origin[g]?.comp; return { o: o ? ['QLD', 'NSW'] : [], t: Object.keys(C.need[g]).filter(k => !['QLD', 'NSW'].includes(k) && (o ? k !== 'ENG' : k === 'ENG')) }; };

// Once a week. States pick a coach in the pre-season, and countries late in the season.
export function weekly(w) {
  REP.ensureRep(w); const R = w.rep, news = []; if (R.offer && (R.offer.y !== w.season || wk(w) > R.offer.until)) { news.push(`${title(R.offer)} have gone with another coach.`); delete R.offer; }
  if (R.job || R.offer || !w.userClub || w.sacked) return { news, offer: false };
  const kind = w.phase === 'pre' && w.week === C.week ? 'o' : w.phase === 'season' && w.round === C.round ? 't' : null; if (!kind) return { news, offer: false };
  const g = w.clubs[w.userClub].gender, r = rng(`${w.seed}|repjob|${w.season}|${kind}`), rep = JOBS.reputation(w); if (rep.seasons < 2 && !UNI.past(w, 'legend')) return { news, offer: false };
  const code = open(w)[kind].sort((a, b) => C.need[g][b] - C.need[g][a]).find(k => r.chance(chance(w, k, g))); if (!code) return { news, offer: false };
  R.offer = { kind, code, g, y: w.season, until: kind === 'o' ? 3 : 99 }; news.push(`${title(R.offer)} have asked you to be their coach.`); return { news, offer: true };
}
export function accept(w) {
  const o = w.rep.offer; if (!o) return null; delete w.rep.offer; w.rep.job = { kind: o.kind, code: o.code, g: o.g, since: w.season, last: 0, rec: { w: 0, l: 0, d: 0 }, ser: [0, 0], hist: w.rep.jobs || [] };
  conf(w, C.accept); UNI.note(w, 'job', `Took charge of ${title(o)}, on top of the club.`); return w.rep.job;
}
export const decline = w => { delete w.rep.offer; };
export function resign(w, why = 'You stood down as') { const j = job(w); if (!j) return ''; w.rep.jobs = j.hist; delete w.rep.job; UNI.note(w, 'job', `Left the ${title(j)} job.`); return `${why} ${title(j)} coach.`; }
// The job goes with the competition you work in: no Origin coach comes from Super League.
export function moved(w) { delete w.rep?.offer; const j = job(w); if (!j) return ''; const g = w.clubs[w.userClub].gender; return g !== j.g || (j.kind === 'o' && comp(w) !== CONFIG.rep.origin[g].comp) ? resign(w, 'Your move means you give up the job of') : ''; }

const conf = (w, d) => { if (w.board) w.board.conf = clamp(Math.round((w.board.conf + d) * 10) / 10, 0, 100); }, fans = (w, d) => { if (w.uni) w.uni.fans = clamp((w.uni.fans ?? 55) + d, 0, 100); };

// Is this representative game yours to coach?
export const mine = (w, S) => { const j = job(w); return !!j && !!S && j.g === S.g && [S.h, S.a].includes(j.code) && (j.kind === 'o') === ['QLD', 'NSW'].includes(j.code) && (j.kind === 't') === !!S.e; };
// Your next game, if it is on now. Cheap enough to ask on every screen; now() picks the sides.
export function due(w) {
  const j = job(w); if (!j || w.sacked) return null;
  if (j.kind === 'o') { const n = w.phase === 'season' && REP.nextOrigin(w, j.g); return n && n.round === w.round ? `Origin ${n.i + 1}` : null; }
  return w.phase === 'post' && j.next?.y === w.season ? j.next.label : null;
}
export function now(w) { const j = job(w); if (!due(w)) return null; const S = j.kind === 'o' ? REP.originNow(w, j.g) : REP.nextTest(w); return mine(w, S) ? S : null; }
// Plays the Tests up to the next one that is yours.
export function tour(w) { const out = REP.intlWindow(w, S => mine(w, S)), j = job(w); if (j) { if (out.next) j.next = { y: w.season, label: out.next.label }; else delete j.next; } return out; }

// ---------- your side ----------
// The side you named, with anyone who can no longer play replaced from the selectors' list. auto = the strongest side.
export function sheetFor(w, code, auto, pool) {
  const j = job(w); if (!j?.sheet || j.code !== code) return auto; const ok = new Set(pool.filter(available).map(p => p.id)), used = new Set(), s = auto.map((_, i) => { const id = j.sheet[i]; if (!ok.has(id) || used.has(id)) return null; used.add(id); return id; });
  return s.map((id, i) => { if (id) return id; const best = [auto[i], ...auto].find(x => x && !used.has(x)) || null; if (best) used.add(best); return best; });
}
export const tacFor = (w, code) => { const j = job(w); return j?.code === code && j.tac ? JSON.parse(JSON.stringify(j.tac)) : null; };
export const poolOf = (w, j = job(w)) => (j.kind === 'o' ? REP.originPool(w, j.g, j.code) : REP.nationPool(w, j.g, j.code));
// Who could play in a spot, best first, with those already named.
export function options(w, S, i) {
  const sheet = S.sheets[job(w).code], pos = SLOTS[i], cur = sheet[i];
  const L = poolOf(w).filter(available).map(p => ({ p, v: slotFit(p, i), at: sheet.indexOf(p.id) })).sort((a, b) => b.v - a.v); return { pos, cur, L: L.filter((x, n) => n < C.list || x.p.id === cur) };
}
export function pick(w, S, i, id) { const j = job(w), s = S.sheets[j.code].slice(), at = s.indexOf(id); if (at >= 0) s[at] = s[i]; s[i] = id; j.sheet = s; }

// ---------- after a game ----------
// Called when any game is banked, played or simmed. Returns news.
export function after(w, S, rec) {
  if (!mine(w, S)) return []; const j = job(w), us = rec.h === j.code ? rec.hs : rec.as, th = rec.h === j.code ? rec.as : rec.hs, won = us > th, r = won ? 'w' : us < th ? 'l' : 'd', news = []; j.rec[r]++; delete j.next;
  const foe = REP.teamName(rec.h === j.code ? rec.a : rec.h); CO.earn(w, [[won ? `${S.label} win` : S.label, won ? C.win.xp : C.lose.xp]]); fans(w, won ? C.win.fans : C.lose.fans);
  news.push(`${title(j)} ${won ? 'beat' : r === 'l' ? 'lose to' : 'draw with'} ${foe} ${us}–${th}, with you in the box.`); const end = seriesOver(w, S, j); if (!end) return news;
  const mean = c => { const L = S.sheets[c].slice(0, 13).map(id => w.players[id]).filter(Boolean); return L.reduce((t, p) => t + rating(p), 0) / (L.length || 1); }, long = mean(rec.h === j.code ? rec.a : rec.h) - mean(j.code) >= C.longShot; // nobody holds a loss to a far better side against you
  j.ser[end.won ? 0 : 1]++; j.last = end.won || end.drawn ? 0 : j.last + !long; j.hist.unshift({ y: w.season, t: title(j), n: end.name, r: end.won ? 'w' : end.drawn ? 'd' : 'l', sc: end.sc });
  if (end.won) { CO.earn(w, [[`Won the ${end.name}`, C.series.xp]]); conf(w, C.series.board); fans(w, C.series.fans); UNI.note(w, 'title', `Won the ${w.season} ${end.name} with ${title(j)}.`); news.push(`You won the ${end.name}${end.sc ? ` ${end.sc}` : ''}. ${w.clubs[w.userClub].short} are proud to share you.`); }
  else { conf(w, end.drawn || long ? 0 : C.lost.board); news.push(end.drawn ? `The ${end.name} is drawn.` : `The ${end.name} is lost${end.sc ? ` ${end.sc}` : ''}.${long ? ' They were far too strong, and nobody blames you.' : ''}`); if (j.last >= C.patience) news.push(`${resign(w, 'Two in a row without a win, and you are out as')}`); }
  return news;
}
// Whether that game finished the series or the tournament for your side: { name, won, drawn, sc } or null.
function seriesOver(w, S, j) {
  if (j.kind === 'o') { const G = w.rep.origin[j.g]; if (G.length < 3) return null; const s = REP.originSeries(G), o = j.code === 'QLD' ? 'NSW' : 'QLD'; return { name: j.g === 'F' ? "Women's Origin series" : 'Origin series', won: s[j.code] > s[o], drawn: s[j.code] === s[o], sc: `${s[j.code]}–${s[o]}` }; }
  const { v, e } = S, last = v.games.at(-1); if (e.tests) { if (!v.done) return null; const n = c => v.games.filter(x => (x.h === c ? x.hs - x.as : x.as - x.hs) > 0).length, o = e.a === j.code ? e.b : e.a; return { name: e.name, won: v.winner === j.code, drawn: !v.winner, sc: `${n(j.code)}–${n(o)}` }; }
  if (v.done) return { name: e.name, won: v.winner === j.code, sc: '' }; return (last.hs >= last.as ? last.h : last.a) === j.code ? null : { name: e.name, won: false, sc: '' };
}
