// Representative football: State of Origin in mid-season and Tests after the grand finals.
// Rep sides are picked from every eligible player (the strongest 19 by position). They are not clubs:
// a match runs on a copy of the world with the two rep sides added as clubs for that match only.
import { CONFIG } from './config.js?v=20261225000756';
import { rng } from './rng.js?v=20261225000756';
import { rating, available, pickFrom } from './club.js?v=20261225000756';
import { simMatch, summary, defaultTactics } from './engine.js?v=20261225000756';
import { applyMatch } from './season.js?v=20261225000756';
import * as RJ from './repjob.js?v=20261225000756';
import { ORIGIN } from './data/origin.js?v=20261225000756';

const R = CONFIG.rep;
const KNOWN = {}; for (const [st, list] of Object.entries(ORIGIN)) for (const n of list.split('|')) KNOWN[n] = st;

export function ensureRep(w) {
  w.rep = w.rep || { st: {}, caps: {}, hist: [] };
  if (w.rep.season !== w.season) {
    // a save from before this feature, loaded after the first Origin game, sits this season's series out
    const late = g => w.phase === 'finals' || w.phase === 'post' || (w.phase === 'season' && w.round > R.origin[g].rounds[0]);
    Object.assign(w.rep, { season: w.season, origin: { M: [], F: [] }, intl: [], skip: { M: late('M'), F: late('F') } });
  }
  return w.rep;
}
export const teamName = (code, g = 'M') => R.teams[code]?.[0] || code;
export const nickname = (code, g = 'M') => (g === 'F' && R.teams[code]?.[3]) || R.teams[code]?.[1] || code;

// QLD or NSW, or null for players who can't play Origin. Real picks from recent series first, then an estimate.
export const knownState = p => !!KNOWN[p.name];
export function stateOf(w, p) {
  if (KNOWN[p.name]) return KNOWN[p.name];
  ensureRep(w);
  // Since February 2026, playing Tests for another country no longer rules anyone out. Where you grew up is what counts.
  if (p.id === 'pro' && w.pro) return ['NSW', 'QLD'].includes(w.pro.state) ? w.pro.state : null;
  if (p.nat !== 'AUS') return null; // nothing says where they grew up, so the game leaves them out
  if (w.rep.st[p.id]) return w.rep.st[p.id];
  const club = (p.contract.clubId || '').replace(/W$/, '');
  const lean = R.qldLean[club] ?? R.qldLean.default;
  return (w.rep.st[p.id] = rng(`${w.seed}|state|${p.id}`).chance(lean) ? 'QLD' : 'NSW');
}

// The strongest available 19, with a small nod to whoever played last time (selectors like continuity).
function pickSide(w, pool, last = []) {
  const top = pool.filter(available).sort((a, b) => rating(b) - rating(a)).slice(0, 60);
  const prev = new Set(last);
  return pickFrom(top, p => (prev.has(p.id) ? 0.4 : 0));
}
export const repClub = (code, g, ground) => ({ id: code, name: teamName(code, g), short: nickname(code, g), colours: R.teams[code]?.[2] || ['#444', '#ddd'], ground: ground || '', rep: 20, gender: g });

const repSize = g => 13 + (CONFIG.match.bench[g] || CONFIG.match.bench.std).named;
// One rep match, ready to play: opt goes to the engine with the world wx. bankRep() stores the result, whoever played it out.
function setRep(w, { h, a, g, sheets, seed, label, ground, neutral = false }) {
  const wx = { ...w, clubs: { ...w.clubs, [h]: repClub(h, g, ground), [a]: repClub(a, g, ground) } }, bn = CONFIG.match.bench[g] || CONFIG.match.bench.std;
  const side = code => ({ clubId: code, bn: { ...bn }, sheet: sheets[code].slice(), tac: RJ.tacFor(w, code) || defaultTactics() });
  return { wx, h, a, g, sheets, label, ground, opt: { home: side(h), away: side(a), seed, kind: 'rep', neutral } };
}
function bankRep(w, R, m) {
  const { h, a, g, sheets, label } = R, n = repSize(g), s = summary(m), news = applyMatch(w, m, { rep: true, label });
  for (const [id, x] of Object.entries(m.ps)) if (x.secs) { const c = w.rep.caps[id] || (w.rep.caps[id] = { o: 0, t: 0 }); c[label.startsWith('Origin') ? 'o' : 't']++; }
  const tries = Object.entries(m.ps).filter(([, x]) => x.tries).map(([id, x]) => `${w.players[id].name}${x.tries > 1 ? ` ${x.tries}` : ''}`), rec = { h, a, hs: s.hs, as: s.as, gp: s.gp ? 1 : 0, motm: s.motm || null, tries, sheets: { [h]: sheets[h].slice(0, n), [a]: sheets[a].slice(0, n) }, news };
  if (rec.sheets[h].includes('pro') || rec.sheets[a].includes('pro')) rec.pro = m.ps.pro?.secs ? 'on' : 'off';
  return rec;
}

// Your players in a rep side, for the news.
const mine = (w, ids) => ids.filter(id => id && w.players[id]?.contract.clubId === w.userClub).map(id => w.players[id].name);
const list = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];

// ---------- State of Origin ----------
export function originPool(w, g, st) {
  const comp = R.origin[g].comp;
  return Object.values(w.players).filter(p => p.gender === g && w.clubs[p.contract.clubId]?.comp === comp && stateOf(w, p) === st);
}
export function likelySide(w, g, st) {
  const games = ensureRep(w).origin[g];
  return pickSide(w, originPool(w, g, st), games.length ? games[games.length - 1].sheets[st] : []).slice(0, repSize(g));
}
export const originSeries = games => { let q = 0, n = 0; for (const x of games) { const qs = x.h === 'QLD' ? x.hs : x.as, ns = x.h === 'QLD' ? x.as : x.hs; if (qs > ns) q++; else if (ns > qs) n++; } return { QLD: q, NSW: n }; };
export const nextOrigin = (w, g) => { const O = R.origin[g], rp = ensureRep(w), i = rp.origin[g].length; if (rp.skip?.[g]) return null; return i < 3 ? { i, round: O.rounds[i], when: O.when[i], venue: O.venues[i], home: O.home[i] } : null; };

// The next Origin game with both sides picked, if it is on this week.
export function originNow(w, g) {
  const n = nextOrigin(w, g); if (!n || n.round !== w.round || w.phase !== 'season') return null;
  const O = R.origin[g], i = n.i, games = w.rep.origin[g], h = O.home[i], a = h === 'QLD' ? 'NSW' : 'QLD', last = games[games.length - 1];
  const sheets = { QLD: pickSide(w, originPool(w, g, 'QLD'), last?.sheets.QLD), NSW: pickSide(w, originPool(w, g, 'NSW'), last?.sheets.NSW) };
  if (RJ.mine(w, { g, h, a })) for (const st of [h, a]) sheets[st] = RJ.sheetFor(w, st, sheets[st], originPool(w, g, st));
  return { ...setRep(w, { h, a, g, sheets, seed: `${w.seed}|${w.season}|origin|${g}|${i}`, label: `Origin ${i + 1}`, ground: O.venues[i], neutral: !!O.neutral?.[i] }), i };
}
export function bankOrigin(w, M, m) {
  const { g, i, sheets } = M, O = R.origin[g], games = w.rep.origin[g], rec = bankRep(w, M, m);
  rec.i = i; rec.venue = O.venues[i]; rec.when = O.when[i];
  games.push(rec);
  const news = [], media = [], tag = g === 'F' ? "Women's Origin" : 'Origin';
  news.push(...RJ.after(w, M, rec));
  const picked = mine(w, [...sheets.QLD.slice(0, repSize(g)), ...sheets.NSW.slice(0, repSize(g))]);
  const W = rec.hs > rec.as ? rec.h : rec.as > rec.hs ? rec.a : null;
  const score = `${teamName(rec.h)} ${rec.hs}–${rec.as} ${teamName(rec.a)}`;
  if (picked.length) news.push(`${tag} ${i + 1}: ${score}. Your ${picked.length > 1 ? 'players' : 'player'} ${list(picked)} ${picked.length > 1 ? 'were' : 'was'} picked.`);
  else if (w.clubs[w.userClub]?.gender === g) news.push(`${tag} ${i + 1}: ${score}.`);
  news.push(...rec.news.map(t => `On Origin duty: ${t}`)); delete rec.news;
  const ser = originSeries(games);
  media.push(W ? `${nickname(W, g)} win ${tag} ${i + 1} ${Math.max(rec.hs, rec.as)}–${Math.min(rec.hs, rec.as)} at ${O.venues[i].split(',')[0]}` : `${tag} ${i + 1} ends level`);
  if (i === 2 || ser.QLD === 2 || ser.NSW === 2) {
    const done = games.length === 3;
    if (done) {
      const win = ser.QLD > ser.NSW ? 'QLD' : ser.NSW > ser.QLD ? 'NSW' : null;
      w.rep.hist.unshift({ season: w.season, g, winner: win, q: ser.QLD, n: ser.NSW });
      media.push(win ? `${teamName(win)} win the ${w.season} ${tag} series ${Math.max(ser.QLD, ser.NSW)}–${Math.min(ser.QLD, ser.NSW)}` : `The ${w.season} ${tag} series is drawn`);
    } else if (i === 1) media.push(`${teamName(ser.QLD === 2 ? 'QLD' : 'NSW')} wrap up the ${tag} series with a game to spare`);
  }
  return { news, media };
}

// Called once a week during the season, after that week's round.
export function repWeek(w) {
  ensureRep(w);
  const out = { news: [], media: [] };
  for (const g of ['F', 'M']) {
    const S = originNow(w, g);
    if (S) { const r = bankOrigin(w, S, simMatch(S.wx, S.opt)); out.news.push(...r.news); out.media.push(...r.media); }
  }
  return out;
}

// ---------- Tests after the season ----------
export const intlPlan = season => R.intl[season % 2 ? 'odd' : 'even'];
// Whether a country has Tests in the game for men or women, so nobody is talked into a side that never plays.
export const playsTests = (code, g) => [...R.intl.odd, ...R.intl.even].some(e => e.g === g && (e.teams || [e.a, e.b]).includes(code));
export const nationPool = (w, g, code) => Object.values(w.players).filter(p => p.gender === g && p.nat === code && w.clubs[p.contract.clubId]);

// The Tests go one at a time, so a pro can play their own. nextTest() is the next one with both sides picked, or null when they are done.
const won = r => (r.hs >= r.as ? r.h : r.a);
export function nextTest(w) {
  ensureRep(w); if (w.phase !== 'post') return null;
  for (const e of intlPlan(w.season)) {
    let v = w.rep.intl.find(x => x.name === e.name); if (v && (v.done || v.winner !== undefined)) continue;
    if (!v) w.rep.intl.push(v = { name: e.name, g: e.g, games: [] });
    const G = v.games, k = G.length; let h, a, label, prev = {}, neutral = false;
    if (e.tests) { [h, a] = k % 2 ? [e.b, e.a] : [e.a, e.b]; label = `${e.name.replace(' series', '')}, Test ${k + 1}`; prev = G[k - 1]?.sheets || {}; }
    else { const [t1, t2, t3, t4] = e.teams; [h, a] = k === 0 ? [t1, t4] : k === 1 ? [t2, t3] : [won(G[0]), won(G[1])]; label = k < 2 ? `${e.name}, semi-final ${k + 1}` : `${e.name} final`; neutral = k === 2; if (k === 2) prev = { ...G[0].sheets, ...G[1].sheets }; }
    const sheets = Object.fromEntries([h, a].map(c => [c, pickSide(w, nationPool(w, e.g, c), prev[c])]));
    if (RJ.mine(w, { g: e.g, h, a, e })) for (const c of [h, a]) sheets[c] = RJ.sheetFor(w, c, sheets[c], nationPool(w, e.g, c));
    return { ...setRep(w, { h, a, g: e.g, sheets, seed: `${w.seed}|${w.season}|intl|${label}|${k}`, label, neutral }), e, v, k };
  }
  return null;
}
export function bankTest(w, M, m) {
  const { e, v, h, a, g, label, sheets } = M, rec = bankRep(w, M, m), news = [], media = []; rec.label = label;
  const picked = mine(w, [...sheets[h].slice(0, repSize(g)), ...sheets[a].slice(0, repSize(g))]);
  if (picked.length) news.push(`${label}: ${teamName(h)} ${rec.hs}–${rec.as} ${teamName(a)}. Your ${picked.length > 1 ? 'players' : 'player'} ${list(picked)} played.`);
  news.push(...rec.news.map(t => `On international duty: ${t}`)); delete rec.news; v.games.push(rec);
  if (v.games.length === (e.tests || 3)) {
    v.done = 1;
    if (e.tests) {
      const n = c => v.games.filter(x => x.hs !== x.as && won(x) === c).length, wa = n(e.a), wb = n(e.b); v.winner = wa > wb ? e.a : wb > wa ? e.b : null;
      media.push(v.winner ? `${nickname(v.winner, e.g)} win the ${e.name} ${Math.max(wa, wb)}–${Math.min(wa, wb)}` : `The ${e.name} is drawn`);
    } else { v.winner = won(rec); media.push(`${nickname(v.winner, e.g)} win the ${e.name}`); }
  }
  news.push(...RJ.after(w, M, rec)); return { rec, news, media };
}
// Plays the rest of the Tests. stop(S) can hold it at one, which is returned.
export function intlWindow(w, stop) {
  const out = { news: [], media: [], next: null };
  for (let S; (S = nextTest(w));) { if (stop?.(S)) { out.next = S; break; } const r = bankTest(w, S, simMatch(S.wx, S.opt)); out.news.push(...r.news); out.media.push(...r.media); }
  return out;
}
// What is riding on a game, for a side in it.
export function stake(w, S, code) {
  const foe = S.h === code ? S.a : S.h, ser = S.e ? null : originSeries(w.rep.origin[S.g]), G = S.e ? S.v.games : [];
  return !S.e ? (ser.QLD + ser.NSW === 0 ? 'First blood in the series.' : ser[code] === ser[foe] ? 'The series is level.' : ser[code] > ser[foe] ? `You lead the series ${ser[code]}–${ser[foe]}.${ser[code] === 1 ? ' Win tonight and it is yours.' : ''}` : `You trail ${ser[foe]}–${ser[code]}.${ser[foe] === 1 && S.i === 1 ? ' Lose and the series is gone.' : ''}`) : S.e.tests ? (G.length ? `The series so far: ${teamName(S.e.a)} ${G.filter(g => (g.hs > g.as ? g.h : g.as > g.hs ? g.a : '') === S.e.a).length}, ${teamName(S.e.b)} ${G.filter(g => (g.hs > g.as ? g.h : g.as > g.hs ? g.a : '') === S.e.b).length}.` : 'The first Test of the series.') : S.k === 2 ? 'Win, and you go home with the trophy.' : 'Win, and you are in the final.';
}
