// Representative football: State of Origin in mid-season and Tests after the grand finals.
// Rep sides are picked from every eligible player (the strongest 19 by position). They are not clubs:
// a match runs on a copy of the world with the two rep sides added as clubs for that match only.
import { CONFIG } from './config.js?v=20261224114833';
import { rng } from './rng.js?v=20261224114833';
import { rating, available, pickFrom } from './club.js?v=20261224114833';
import { simMatch, summary, defaultTactics } from './engine.js?v=20261224114833';
import { applyMatch } from './season.js?v=20261224114833';
import { ORIGIN } from './data/origin.js?v=20261224114833';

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
  if (p.id === 'pro' && w.pro) return w.rep.st.pro || (w.rep.st.pro = w.pro.state);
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
const repClub = (code, g, ground) => ({ id: code, name: teamName(code, g), short: nickname(code, g), colours: R.teams[code]?.[2] || ['#444', '#ddd'], ground: ground || '', rep: 20, gender: g });

const repSize = g => 13 + (CONFIG.match.bench[g] || CONFIG.match.bench.std).named;
// Plays one rep match. Returns the stored record.
function playRep(w, { h, a, g, sheets, seed, label, ground, neutral = false }) {
  const wx = { ...w, clubs: { ...w.clubs, [h]: repClub(h, g, ground), [a]: repClub(a, g, ground) } };
  const bn = CONFIG.match.bench[g] || CONFIG.match.bench.std, n = repSize(g);
  const side = code => ({ clubId: code, bn: { ...bn }, sheet: sheets[code].slice(), tac: defaultTactics() });
  const m = simMatch(wx, { home: side(h), away: side(a), seed, kind: 'rep', neutral });
  const s = summary(m);
  const news = applyMatch(w, m, { rep: true, label });
  for (const [id, x] of Object.entries(m.ps)) if (x.secs) { const c = w.rep.caps[id] || (w.rep.caps[id] = { o: 0, t: 0 }); c[label.startsWith('Origin') ? 'o' : 't']++; }
  const tries = Object.entries(m.ps).filter(([, x]) => x.tries).map(([id, x]) => `${w.players[id].name}${x.tries > 1 ? ` ${x.tries}` : ''}`);
  return { h, a, hs: s.hs, as: s.as, gp: s.gp ? 1 : 0, motm: s.motm || null, tries, sheets: { [h]: sheets[h].slice(0, n), [a]: sheets[a].slice(0, n) }, news };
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

function playOrigin(w, g, i) {
  const O = R.origin[g], games = w.rep.origin[g], h = O.home[i], a = h === 'QLD' ? 'NSW' : 'QLD';
  const last = games[games.length - 1];
  const sheets = { QLD: pickSide(w, originPool(w, g, 'QLD'), last?.sheets.QLD), NSW: pickSide(w, originPool(w, g, 'NSW'), last?.sheets.NSW) };
  const label = `Origin ${i + 1}`;
  const rec = playRep(w, { h, a, g, sheets, seed: `${w.seed}|${w.season}|origin|${g}|${i}`, label, ground: O.venues[i], neutral: !!O.neutral?.[i] });
  rec.i = i; rec.venue = O.venues[i]; rec.when = O.when[i];
  games.push(rec);
  const news = [], media = [], tag = g === 'F' ? "Women's Origin" : 'Origin';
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
    const n = nextOrigin(w, g);
    if (n && n.round === w.round) { const r = playOrigin(w, g, n.i); out.news.push(...r.news); out.media.push(...r.media); }
  }
  return out;
}

// ---------- Tests after the season ----------
export const intlPlan = season => R.intl[season % 2 ? 'odd' : 'even'];
const nationPool = (w, g, code) => Object.values(w.players).filter(p => p.gender === g && p.nat === code && w.clubs[p.contract.clubId]);

export function intlWindow(w) {
  ensureRep(w);
  const news = [], media = [], ev = [];
  const sheetsFor = (g, codes, prev = {}) => Object.fromEntries(codes.map(c => [c, pickSide(w, nationPool(w, g, c), prev[c])]));
  const test = (g, h, a, label, k, prev) => {
    const sheets = sheetsFor(g, [h, a], prev);
    const rec = playRep(w, { h, a, g, sheets, seed: `${w.seed}|${w.season}|intl|${label}|${k}`, label });
    rec.label = label;
    const picked = mine(w, [...sheets[h].slice(0, repSize(g)), ...sheets[a].slice(0, repSize(g))]);
    if (picked.length) news.push(`${label}: ${teamName(h)} ${rec.hs}–${rec.as} ${teamName(a)}. Your ${picked.length > 1 ? 'players' : 'player'} ${list(picked)} played.`);
    news.push(...rec.news.map(t => `On international duty: ${t}`)); delete rec.news;
    return rec;
  };
  const win = r => (r.hs >= r.as ? r.h : r.a);
  for (const e of intlPlan(w.season)) {
    const games = [];
    if (e.tests) {
      for (let k = 0; k < e.tests; k++) games.push(test(e.g, k % 2 ? e.b : e.a, k % 2 ? e.a : e.b, `${e.name.replace(' series', '')}, Test ${k + 1}`, k, games[k - 1]?.sheets));
      const wa = games.filter(x => win(x) === e.a && x.hs !== x.as).length, wb = games.filter(x => win(x) === e.b && x.hs !== x.as).length;
      const champ = wa > wb ? e.a : wb > wa ? e.b : null;
      media.push(champ ? `${nickname(champ, e.g)} win the ${e.name} ${Math.max(wa, wb)}–${Math.min(wa, wb)}` : `The ${e.name} is drawn`);
      ev.push({ name: e.name, g: e.g, games, winner: champ });
    } else {
      const [t1, t2, t3, t4] = e.teams;
      const s1 = test(e.g, t1, t4, `${e.name}, semi-final 1`, 0), s2 = test(e.g, t2, t3, `${e.name}, semi-final 2`, 1);
      const f = test(e.g, win(s1), win(s2), `${e.name} final`, 2, { [s1.h]: s1.sheets[s1.h], [s1.a]: s1.sheets[s1.a], [s2.h]: s2.sheets[s2.h], [s2.a]: s2.sheets[s2.a] });
      games.push(s1, s2, f);
      media.push(`${nickname(win(f), e.g)} win the ${e.name}`);
      ev.push({ name: e.name, g: e.g, games, winner: win(f) });
    }
  }
  w.rep.intl = ev;
  return { news, media };
}
