// Season: fixtures, ladder, AI tactics, playing a round and what a match does to players.
import { played } from './positions.js?v=20261224173759';
import * as STAFF from './staff.js?v=20261224173759';
import { coachTactics, clubMod, coachOf } from './universe.js?v=20261224173759';
import { COACH } from './playbook.js?v=20261224173759';
import { CONFIG } from './config.js?v=20261224173759';
import { rng } from './rng.js?v=20261224173759';
import { simMatch, createMatch, step, defaultTactics, summary } from './engine.js?v=20261224173759';
import { squadOf, autoPick, available, rating, injText, benchOf } from './club.js?v=20261224173759';
import * as AW from './awards.js?v=20261224173759';
import * as OC from './occasions.js?v=20261224173759';
import { SETS, SWAPS } from './data/occasions.js?v=20261224173759';
import * as CP from './cup.js?v=20261224173759';
import { noteMood } from './pers.js?v=20261224173759';

const M = CONFIG.match;

const SEA = CONFIG.season;
export const offsetOf = c => SEA.offset[c] ?? 0;
export const compRound = (w, c) => w.round - offsetOf(c);
export const roundsOf = c => SEA.rounds[c];

// Pair teams into rounds. Every pair meets once, some twice, and byes land where the real draw puts them. pins: { round: [[home, away], ...] } are games set down for that round.
function drawWithByes(ids, R, byes, seed, pins = {}) {
  const n = ids.length, key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const totalByes = Object.values(byes).reduce((a, b) => a + b, 0), repeats = (R - totalByes / n) - (n - 1);
  for (let attempt = 0; attempt < 400; attempt++) {
    const r = rng(seed + '|' + attempt), met = {}, rep = {}, byeN = {};
    ids.forEach(t => { rep[t] = 0; byeN[t] = 0; });
    const rounds = []; let ok = true;
    for (let k = 1; k <= R && ok; k++) {
      const nb = byes[k] || 0, set = pins[k] || [], busy = set.flat();
      const bye = ids.filter(t => !busy.includes(t)).sort((a, b) => (byeN[a] - byeN[b]) || (r.next() - 0.5)).slice(0, nb);
      bye.forEach(t => byeN[t]++);
      const sol = []; let steps = 0; for (const [a, b] of set) { const m0 = met[key(a, b)] || 0; if (m0 > 1 || (m0 && (rep[a] >= repeats || rep[b] >= repeats))) ok = false; met[key(a, b)] = m0 + 1; if (m0) { rep[a]++; rep[b]++; } sol.push([a, b, null]); }
      if (!ok) break;
      const dfs = left => {
        if (!left.length) return true; if (++steps > 20000) return false;
        const a = left[0];
        const cands = left.slice(1).filter(b => (met[key(a, b)] || 0) < 2 && ((met[key(a, b)] || 0) === 0 || (rep[a] < repeats && rep[b] < repeats)))
          .sort((x, y) => ((met[key(a, x)] || 0) - (met[key(a, y)] || 0)) || (r.next() - 0.5));
        for (const b of cands) {
          const m0 = met[key(a, b)] || 0; met[key(a, b)] = m0 + 1; if (m0) { rep[a]++; rep[b]++; } sol.push([a, b, null]);
          if (dfs(left.filter(t => t !== a && t !== b))) return true;
          sol.pop(); met[key(a, b)] = m0; if (m0) { rep[a]--; rep[b]--; }
        }
        return false;
      };
      if (!dfs(ids.filter(t => !bye.includes(t) && !busy.includes(t)).sort(() => r.next() - 0.5))) { ok = false; break; }
      rounds.push([...sol, ...bye.map(t => [t, 'BYE', null])]);
    }
    if (!ok) continue;
    let all = true; for (let i = 0; i < n && all; i++) for (let j = i + 1; j < n; j++) if (!met[key(ids[i], ids[j])]) { all = false; break; }
    if (all) return rounds;
  }
  return null;
}
function circle(ids, r) {
  ids = ids.slice(); const n = ids.length, out = [];
  for (let k = 0; k < n - 1; k++) {
    const round = [];
    for (let i = 0; i < n / 2; i++) round.push([ids[i], ids[n - 1 - i], null]);
    out.push(round); ids.splice(1, 0, ids.pop());
  }
  return out;
}
// Round robin repeated to fill the season. Odd numbers of clubs get a bye each round.
function robin(ids, want, r) {
  const odd = ids.length % 2 === 1, list = odd ? [...ids, 'BYE'] : ids;
  const c = circle(list, r).map(rd => rd.map(g => (g[0] === 'BYE' ? [g[1], 'BYE', null] : g)));
  let out = c.slice(); while (out.length < want) out.push(...c.map(rd => rd.map(g => g.slice())));
  return out.slice(0, want);
}
// Puts a set of pairs together as the first round of a round robin, with whoever is left drawn against each other or given the bye.
function pairUp(ids, pairs) {
  const on = pairs.filter(p => p.every(id => ids.includes(id))), rest = ids.filter(id => !on.flat().includes(id)), out = Array(ids.length), bye = ids.length % 2 ? 1 : 0;
  if (bye) out[0] = rest.shift() ?? on.pop().reduce((a, b) => (rest.push(b), a));
  const all = [...on.map(p => p.slice())]; while (rest.length > 1) all.push([rest.shift(), rest.shift()]);
  all.forEach(([a, b], i) => { out[i + bye] = a; out[ids.length - 1 - i] = b; });
  return out;
}
// A round robin with the season's set round in its place, and other rounds swapped so that a pair meets on the right day.
function setRobin(w, comp, ids, want, r) {
  const S = SETS[comp], on = S && (!S.only || S.only === w.season); if (!on) return robin(ids, want, r);
  const out = robin(pairUp(ids, S.pairs), want, r), cycle = ids.length % 2 ? ids.length : ids.length - 1, keep = [S.r - 1, S.also - 1], swap = (a, b) => { [out[a], out[b]] = [out[b], out[a]]; };
  if (want < S.r) return out; swap(0, S.r - 1); if (S.also && out[cycle]) swap(cycle, S.also - 1);
  for (const [k, a, b] of SWAPS[w.season]?.[comp] || []) { const at = out.findIndex((rd, i) => !keep.includes(i) && rd.some(g => g.includes(a) && g.includes(b))); if (at >= 0) { swap(at, k - 1); keep.push(k - 1); } }
  return out;
}
export function makeFixtures(w, only) {
  const fx = only ? { ...w.fx } : {};
  for (const comp of w.comps) {
    if (only && !only.includes(comp.id)) continue;
    const r = rng(`${w.seed}|fixtures|${w.season}|${comp.id}`);
    const ids = comp.clubs.slice().sort(() => r.next() - 0.5);
    const want = SEA.rounds[comp.id] ?? ids.length - 1;
    const byes = SEA.byesFor?.[comp.id]?.[ids.length] || SEA.byes[comp.id];
    let pins = OC.placed(w.season, comp.id, ids), out = byes ? drawWithByes(ids, want, byes, `${w.seed}|draw|${w.season}|${comp.id}`, pins) : null;
    if (!out) { pins = {}; if (byes) out = drawWithByes(ids, want, byes, `${w.seed}|draw|${w.season}|${comp.id}`); }
    if (!out && comp.groups) { // conferences play within themselves
      const parts = Object.keys(comp.groups).map(g => robin(ids.filter(id => w.clubs[id].group === g), want, r));
      out = Array.from({ length: want }, (_, k) => parts.flatMap(pt => pt[k] || []));
    }
    if (!out) out = setRobin(w, comp.id, ids, want, r);
    // balance home and away; a second meeting swaps the venue
    const homes = {}, last = {}, first = {}, host = {}; for (const L of Object.values(pins)) for (const [h, a] of L) host[h < a ? h + a : a + h] = h; // a placed game keeps its home side, and the other meeting is the other way round
    out.forEach((rd, n) => { for (const g of rd) {
      if (g[1] === 'BYE') continue;
      const [x, y] = g, k = x < y ? x + y : y + x;
      let xHome;
      const pin = pins[n + 1]?.some(p => p.includes(x) && p.includes(y));
      if (host[k]) xHome = (host[k] === x) === !!pin; else if (first[k]) xHome = first[k] !== x;
      else { const hx = homes[x] || 0, hy = homes[y] || 0; xHome = hx !== hy ? hx < hy : last[x] === 'a' ? true : last[y] === 'a' ? false : r.chance(0.5); }
      g[0] = xHome ? x : y; g[1] = xHome ? y : x; if (!first[k]) first[k] = g[0];
      homes[g[0]] = (homes[g[0]] || 0) + 1; last[g[0]] = 'h'; last[g[1]] = 'a';
    } });
    fx[comp.id] = out;
  }
  return fx;
}

export function ensureSeason(w) {
  if (!w.phase) { w.phase = 'pre'; w.round = 0; }
  if (!w.fx) w.fx = makeFixtures(w);
  for (const c of Object.values(w.clubs)) if (!c.tac) c.tac = aiTactics(w, c.id);
}

// A sensible style for a club, based on its players. Seeded so it stays stable.
export function aiTactics(w, clubId) {
  const r = rng(`${w.seed}|tac|${w.season}|${clubId}`);
  const sq = squadOf(w, clubId), t = defaultTactics();
  const avg = (ps, k) => ps.reduce((s, p) => s + p.attr[k], 0) / Math.max(1, ps.length);
  const backs = sq.filter(p => ['FB', 'WG', 'CE'].includes(p.pos[0])), halves = sq.filter(p => ['HB', 'FE'].includes(p.pos[0]));
  if (avg(backs, 'pace') > 14 || avg(sq, 'offl') > 12.5) t.attack = 'expansive'; else if (r.chance(0.3)) t.attack = 'structured';
  if (Math.max(...halves.map(p => p.attr.kickGen), 0) >= 16) t.kicking = r.chance(0.5) ? 'attacking' : 'territory';
  t.defence = r.pick(['drift', 'balanced', 'balanced', 'rush']);
  t.ruck = r.pick(['clean', 'balanced', 'balanced', 'wrestle']);
  t.tempo = r.pick(['patient', 'balanced', 'balanced', 'fast']);
  t.edge = r.pick(['left', 'both', 'both', 'right']);
  Object.assign(t, coachTactics(w, clubId)); // a named coach plays their own way
  return t;
}

export const sideOf = (w, clubId) => {
  const c = w.clubs[clubId];
  if (clubId !== w.userClub || !c.sheet || c.parent) autoPick(w, clubId);
  const side = { clubId, sheet: c.sheet.slice(), tac: JSON.parse(JSON.stringify(c.tac || defaultTactics())), bn: { ...benchOf(c) } };
  if (clubId !== w.userClub) { const x = COACH[coachOf(w, clubId)?.st]; if (x) Object.assign(side.tac, x, { plays: x.plays.slice() }); }
  else if (w.pl?.pb) { side.pb = { ...w.pl.pb }; side.tape = { ...w.pl.tape }; }
  if (clubId === w.userClub && w.pl?.mine?.length) side.mine = JSON.parse(JSON.stringify(w.pl.mine)); // plays you designed, as they are at kick-off
  if (clubId !== w.userClub) side.mod = clubMod(w, clubId); // the coach, the club's situation and how their season is going
  if (clubId === w.userClub && w.pl) side.cm = STAFF.counterMult(w);
  if (w.pl?.adj?.id === clubId) { const { id, ...set } = w.pl.adj; Object.assign(side.tac, set); } // they have prepared for how you usually play
  if (clubId === w.userClub && w.pl?.mod) { side.mod = w.pl.mod; if (w.pl.foc) side.foc = w.pl.foc; } // this week's preparation
  return side;
};

// ---------- ladder ----------
export function ladder(w, compId, group) {
  const rows = {};
  for (const id of w.comps.find(c => c.id === compId).clubs.filter(id => !group || w.clubs[id].group === group)) rows[id] = { id, p: 0, w: 0, d: 0, l: 0, b: 0, pf: 0, pa: 0, pts: 0 };
  for (const rd of w.fx?.[compId] || []) for (const [h, a, res] of rd) {
    if (!res) continue;
    if (a === 'BYE') { rows[h].b = (rows[h].b || 0) + 1; rows[h].pts += SEA.byePoints[compId] || 0; continue; }
    const [hs, as] = res, H = rows[h], A = rows[a]; if (!H || !A) continue;
    H.p++; A.p++; H.pf += hs; H.pa += as; A.pf += as; A.pa += hs;
    if (hs > as) { H.w++; A.l++; H.pts += 2; } else if (as > hs) { A.w++; H.l++; A.pts += 2; } else { H.d++; A.d++; H.pts++; A.pts++; }
  }
  return Object.values(rows).sort((a, b) => b.pts - a.pts || (b.pf - b.pa) - (a.pf - a.pa) || b.pf - a.pf);
}

// The ladder a club is judged on: its conference if the competition has them.
export const ladderOf = (w, id) => ladder(w, w.clubs[id].comp, w.clubs[id].group);
export const posIn = (w, id) => ladderOf(w, id).findIndex(r => r.id === id) + 1;
export function userFixture(w, id = w.userClub) {
  const comp = w.clubs[id].comp;
  if (w.phase === 'finals') {
    const wk = (w.finals?.[comp] || []).filter(t => t.wk === w.fweek && !t.res);
    const t = wk.find(t => t.h === id || t.a === id);
    return t ? { comp, final: true, tag: t.tag, wk: t.wk, i: w.finals[comp].indexOf(t), home: t.h, away: t.a, round: w.round, ...OC.grand(comp, t.tag) } : null;
  }
  const tie = CP.tieFor(w, id); if (tie) return tie; // a cup game is midweek, before the league game
  const cr = compRound(w, comp), rd = w.fx?.[comp]?.[cr - 1];
  if (!rd) return null;
  const i = rd.findIndex(g => g[0] === id || g[1] === id);
  if (i < 0) return null;
  if (rd[i][1] === 'BYE') return { comp, round: cr, bye: true };
  return { comp, round: cr, i, home: rd[i][0], away: rd[i][1], res: rd[i][2], ...OC.dayFor(w, comp, cr, i, rd[i][0], rd[i][1]) };
}

// ---------- what a match does to players ----------
export function applyMatch(w, m, { trial = false, reserve = false, rep = false, cup = false } = {}) {
  const A = CONFIG.match.after, r = rng(m.seed + '|after');
  const news = [];
  for (const [id, s] of Object.entries(m.ps)) {
    const p = w.players[id]; if (!p || !s.secs) continue;
    const T = m.t[s.side], O = m.t[1 - s.side];
    const won = T.score > O.score, lost = T.score < O.score;
    const user = rep ? p.contract.clubId === w.userClub : T.clubId === w.userClub;
    p.fitness = Math.round(Math.min(p.fitness, A.fitBase + s.cond * A.fitPerCond + (trial ? 8 : 0)));
    p.morale = Math.max(1, Math.min(20, p.morale + (trial ? 0.3 : won ? A.win : lost ? A.loss : A.draw) + ((s.rating ?? 6) >= 8 ? 0.6 : (s.rating ?? 6) <= 5 ? -0.5 : 0)));
    p.morale = Math.round(p.morale * 10) / 10;
    if (user && !trial) { noteMood(w, p, 'Results', won ? A.win : lost ? A.loss : A.draw); const pf = (s.rating ?? 6) >= 8 ? 0.6 : (s.rating ?? 6) <= 5 ? -0.5 : 0; if (pf) noteMood(w, p, pf > 0 ? 'Played well' : 'Poor game', pf); }
    if (!trial && !reserve && !rep) p.form = Math.round(((p.form ?? 10) * A.formKeep + (s.rating ?? 6) * 2 * (1 - A.formKeep)) * 10) / 10;
    if (s.inj) {
      const list = CONFIG.injuries.filter(x => s.inj === 'hia' ? x[0] === 'Concussion' : x[0] !== 'Concussion');
      const [name, lo, hi] = r.weighted(list.map(x => [x, x[3]]));
      p.injury = { type: name, weeks: r.int(lo, hi) };
      if (user) news.push(`${p.name} will miss ${p.injury.weeks} week${p.injury.weeks > 1 ? 's' : ''} with ${injText(name)}.`);
    }
    // Bans are set with a week to spare, because the week turns over before the next game. Your own charges in the season go to people.js.
    const ban = n => { p.susp = { weeks: n + 1 }; return n; };
    if ((s.sentOff || s.binned) && user && !trial && !reserve && !rep && w.phase === 'season') { /* you decide how to answer the charge */ }
    else if (s.sentOff) { const n = ban(r.int(2, 5)); if (user) news.push(`${p.name} is suspended for ${n} matches after his send-off.`.replace('his ', p.gender === 'F' ? 'her ' : 'his ')); }
    else if (s.binned && r.chance(M.binSuspend)) { const n = ban(r.int(1, 2)); if (user) news.push(`${p.name} takes an early guilty plea: ${n} match${n > 1 ? 'es' : ''}.`); }
    if (!rep && s.started) played(w, p, m.num[id]);
    if (rep || cup) continue; // caps are counted by rep.js, and season totals are league games only
    if (!trial) {
      if (reserve) { p.rg = (p.rg?.y === w.season ? p.rg : { y: w.season, g: 0 }); p.rg.g++; continue; }
      const ss = p.ss && p.ss.y === w.season ? p.ss : (p.ss = { y: w.season, g: 0, t: 0, pts: 0, tk: 0, m: 0, rs: 0 });
      ss.g++; ss.t += s.tries; ss.pts += s.tries * 4 + s.goals * 2 + s.fg + (s.fg2 || 0); ss.tk += s.tk; ss.m += s.metres; ss.rs = Math.round((ss.rs + (s.rating ?? 6)) * 10) / 10;
    }
  }
  if (!trial && !reserve && !rep && !cup) AW.count(w, m);
  return news;
}

// The cup games of this week that nobody has played yet. Returns the headlines, which also wait in w.cup.heads for the week's news.
export function simCup(w) {
  const heads = []; for (const f of CP.open(w)) {
    const m = simMatch(w, { home: sideOf(w, f.home), away: sideOf(w, f.away), seed: CP.seed(w, f), kind: 'final', neutral: f.neutral }), s = summary(m);
    applyMatch(w, m, { cup: true }); heads.push(...CP.store(w, f, [s.hs, s.as, s.gp ? 1 : 0]).media);
  }
  if (heads.length) w.cup.heads = [...(w.cup.heads || []), ...heads]; return heads;
}
export const cupHeads = w => { const L = w.cup?.heads || []; if (w.cup) delete w.cup.heads; return L; };
// Play every other game this week (both competitions), store results. Returns summaries.
export function simRound(w, skipUser = true, only) {
  const out = []; if (!only) simCup(w);
  for (const comp of w.comps) {
    if (only && !only.includes(comp.id)) continue;
    const cr = compRound(w, comp.id), rd = w.fx[comp.id]?.[cr - 1]; if (!rd) continue;
    rd.forEach((g, i) => {
      if (g[2]) return;
      if (g[1] === 'BYE') { g[2] = [0, 0, 0]; return; }
      if (skipUser && (g[0] === w.userClub || g[1] === w.userClub)) return;
      const m = simMatch(w, { home: sideOf(w, g[0]), away: sideOf(w, g[1]), seed: `${w.seed}|${w.season}|${comp.id}|${cr}|${i}`, neutral: !!OC.dayFor(w, comp.id, cr, i, g[0], g[1])?.neutral });
      const reserve = comp.kind === 'reserve' || !!(w.clubs[g[0]].parent || w.clubs[g[1]].parent);
      applyMatch(w, m, { reserve });
      const s = summary(m); g[2] = [s.hs, s.as, s.gp ? 1 : 0];
      out.push({ comp: comp.id, h: g[0], a: g[1], hs: s.hs, as: s.as, motm: s.motm, mr: s.motm ? m.ps[s.motm].rating : 0, reserve });
    });
  }
  return out;
}

// ---------- finals ----------
export function startFinals(w) {
  w.phase = 'finals'; w.fweek = 1; w.finals = {};
  for (const comp of w.comps) { w.finals[comp.id] = []; buildFinals(w, comp.id); }
}
const T = (wk, tag, h, a) => ({ wk, tag, h, a, res: null });
const win = t => (t.res[0] > t.res[1] ? t.h : t.a), lose = t => (t.res[0] > t.res[1] ? t.a : t.h);
// Finals seeding: one ladder, or conference ladders interleaved (East 1st, West 1st, East 2nd, ...)
function seeds(w, c) {
  const comp = w.comps.find(x => x.id === c); if (!comp.groups) return ladder(w, c).map(r => r.id);
  const ls = Object.keys(comp.groups).map(g => ladder(w, c, g).map(r => r.id)), L = [];
  for (let k = 0; k < Math.max(...ls.map(x => x.length)); k++) ls.forEach(x => x[k] && L.push(x[k]));
  return L;
}
// adds next week's ties once the current week is done
export function buildFinals(w, c) {
  const F = w.finals[c]; if (!F) return;
  const L = seeds(w, c);
  const pos = id => L.indexOf(id), get = tag => F.find(t => t.tag === tag);
  const wk = w.fweek, add = (...ts) => F.push(...ts), has = k => F.some(t => t.wk === k);
  const host = (x, y) => (pos(x) < pos(y) ? [x, y] : [y, x]);
  const n = SEA.finals[c];
  if (n === 8) {
    if (wk === 1 && !F.length) add(T(1, 'Qualifying final 1', L[0], L[3]), T(1, 'Qualifying final 2', L[1], L[2]), T(1, 'Elimination final 1', L[4], L[7]), T(1, 'Elimination final 2', L[5], L[6]));
    if (wk === 2 && !has(2)) add(T(2, 'Semi-final 1', lose(get('Qualifying final 1')), win(get('Elimination final 1'))), T(2, 'Semi-final 2', lose(get('Qualifying final 2')), win(get('Elimination final 2'))));
    if (wk === 3 && !has(3)) add(T(3, 'Preliminary final 1', win(get('Qualifying final 1')), win(get('Semi-final 2'))), T(3, 'Preliminary final 2', win(get('Qualifying final 2')), win(get('Semi-final 1'))));
    if (wk === 4 && !has(4)) add(T(4, 'Grand final', ...host(win(get('Preliminary final 1')), win(get('Preliminary final 2')))));
  } else if (n === 7) { // Super League: 1st waits for the semis; the semis are reseeded
    if (wk === 2 && !F.length) add(T(2, 'Eliminator 1', L[1], L[6]), T(2, 'Eliminator 2', L[2], L[5]), T(2, 'Eliminator 3', L[3], L[4]));
    if (wk === 3 && !has(3)) {
      const ws = ['Eliminator 1', 'Eliminator 2', 'Eliminator 3'].map(t => win(get(t))).sort((x, y) => pos(x) - pos(y));
      add(T(3, 'Semi-final 1', L[0], ws[2]), T(3, 'Semi-final 2', ws[0], ws[1]));
    }
    if (wk === 4 && !has(4)) add(T(4, 'Grand final', ...host(win(get('Semi-final 1')), win(get('Semi-final 2')))));
  } else if (n === 5) { // NSW Cup: classic top five
    if (wk === 1 && !F.length) add(T(1, 'Qualifying final', L[1], L[2]), T(1, 'Elimination final', L[3], L[4]));
    if (wk === 2 && !has(2)) add(T(2, 'Major semi-final', L[0], win(get('Qualifying final'))), T(2, 'Minor semi-final', lose(get('Qualifying final')), win(get('Elimination final'))));
    if (wk === 3 && !has(3)) add(T(3, 'Preliminary final', ...host(lose(get('Major semi-final')), win(get('Minor semi-final')))));
    if (wk === 4 && !has(4)) add(T(4, 'Grand final', ...host(win(get('Major semi-final')), win(get('Preliminary final')))));
  } else {
    if (wk === 2 && !F.length) add(T(2, 'Elimination final 1', L[2], L[5]), T(2, 'Elimination final 2', L[3], L[4]));
    if (wk === 3 && !has(3)) {
      const ws = [win(get('Elimination final 1')), win(get('Elimination final 2'))].sort((x, y) => pos(x) - pos(y));
      add(T(3, 'Semi-final 1', L[0], ws[1]), T(3, 'Semi-final 2', L[1], ws[0]));
    }
    if (wk === 4 && !has(4)) add(T(4, 'Grand final', ...host(win(get('Semi-final 1')), win(get('Semi-final 2')))));
  }
}
export function simFinalsWeek(w, skipUser = true) {
  const out = [];
  for (const comp of w.comps) {
    (w.finals[comp.id] || []).forEach((t, i) => {
      if (t.wk !== w.fweek || t.res) return;
      if (skipUser && (t.h === w.userClub || t.a === w.userClub)) return;
      const m = simMatch(w, { home: sideOf(w, t.h), away: sideOf(w, t.a), seed: `${w.seed}|${w.season}|${comp.id}|F${t.wk}|${i}`, kind: 'final', neutral: !!OC.grand(comp.id, t.tag) });
      applyMatch(w, m, { reserve: comp.kind === 'reserve' || !!(w.clubs[t.h].parent || w.clubs[t.a].parent) });
      const s = summary(m); t.res = [s.hs, s.as, s.gp ? 1 : 0];
      out.push({ comp: comp.id, tag: t.tag, h: t.h, a: t.a, hs: s.hs, as: s.as });
    });
  }
  return out;
}
export const premiers = (w, c) => { const g = (w.finals?.[c] || []).find(t => t.tag === 'Grand final' && t.res); return g ? win(g) : null; };
// In the finals: already drawn in a tie, or high enough on the ladder. Not every competition starts its finals in week 1, and top sides can wait longer.
export const inFinals = (w, id) => { const c = w.clubs[id].comp, F = w.finals?.[c]; return !!F && (F.some(t => t.h === id || t.a === id) || seeds(w, c).slice(0, SEA.finals[c] || 6).includes(id)); };
// The week a club plays its first final, for sides who have qualified.
export const firstFinal = (w, id) => { const c = w.clubs[id].comp, n = SEA.finals[c] || 6, i = seeds(w, c).indexOf(id); return n === 8 ? 1 : n === 7 ? (i ? 2 : 3) : n === 5 ? (i ? 1 : 2) : i < 2 ? 3 : 2; };
export const eliminated = (w, id) => { const F = w.finals?.[w.clubs[id].comp] || []; const mine = F.filter(t => (t.h === id || t.a === id) && t.res); if (!mine.length) return !inFinals(w, id); const last = mine[mine.length - 1]; return lose(last) === id && !/^(Qualifying|Major)/.test(last.tag); };

export function matchSeed(w, fix) { return fix.cup ? CP.seed(w, fix) : fix.final ? `${w.seed}|${w.season}|${fix.comp}|F${fix.wk}|${fix.i}` : `${w.seed}|${w.season}|${fix.comp}|${fix.round}|${fix.i}`; }
export { createMatch, step };
