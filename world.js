// World: builds all competitions from DATA, and advances seasons.
import * as UNI from './universe.js?v=20261224232341';
import { CONFIG } from './config.js?v=20261224232341';
import * as STAFF from './staff.js?v=20261224232341';
import { rng } from './rng.js?v=20261224232341';
import { OVERSEAS } from './data/overseas.js?v=20261224232341';
import { MOVES } from './data/moves.js?v=20261224232341';
import { parseLine, fillSquad, genPlayer, rollPA, rateAt, resetIds } from './gen.js?v=20261224232341';
import { developPlayer, retires } from './dev.js?v=20261224232341';
import { squadOf, indexed, reindex, shift, enlist, assignWages, initCondition, autoPick, capInfo, bindWorld, marketWage } from './club.js?v=20261224232341';
import { makeFixtures, ensureSeason, aiTactics } from './season.js?v=20261224232341';
import { offSeason } from './market.js?v=20261224232341';
import * as XP from './expansion.js?v=20261224232341';
import { NRL } from './data/nrl.js?v=20261224232341';
import { NRLW } from './data/nrlw.js?v=20261224232341';
import { SL } from './data/sl.js?v=20261224232341';
import { CH } from './data/ch.js?v=20261224232341';
import { NSWC, QCUP } from './data/cups.js?v=20261224232341';

export const DATA = { comps: [NRL, NRLW, SL, CH, NSWC, QCUP] };
const POS = Object.keys(CONFIG.positions);
export const fkOfComp = comp => comp.fk || comp.gender;

// mode: how far this career's world drifts from the listed ratings (CONFIG.universe.modes). Left out, the world is built as listed.
export function buildWorld(seed = 'rlm-1', { players = true, mode = null } = {}) {
  resetIds(0);
  const r = rng(seed);
  const w = { version: CONFIG.version, seed, season: DATA.comps[0].season, week: 1, userClub: null, comps: [], clubs: {}, players: {}, log: [] };
  bindWorld(w);
  for (const comp of DATA.comps) addComp(w, comp, r, players);
  XP.addExpansion(w);
  if (players) squeeze(w);
  if (players) lift(w);
  if (players && mode) UNI.rollWorld(w, mode);
  if (players) { assignWages(w); initCondition(w); if (mode) UNI.initUniverse(w, mode); for (const id in w.clubs) if (!w.clubs[id].joins) autoPick(w, id); ensureSeason(w); addOverseas(w, r); XP.signDeals(w); signedMoves(w); }
  return w;
}
// Moves already signed for next season (data/moves.js). The current deal runs out first, so the player goes in the off-season.
function signedMoves(w) {
  for (const line of MOVES.split('\n').filter(l => l.includes('|'))) {
    const [name, from, to, end] = line.split('|');
    const p = Object.values(w.players).find(p => p.name === name && p.contract.clubId === from);
    if (!p || p.next || !w.clubs[to] || p.contract.ends !== w.season) continue;
    p.next = { clubId: to, wage: marketWage(p), years: +end - w.season, grade: 'top30' };
  }
}
// Players signed overseas: in the world, but outside every squad and the free-agent pool (see data/overseas.js).
function addOverseas(w, r) {
  const cr = r.fork('overseas');
  for (const line of OVERSEAS.split('\n').filter(l => l.includes('|'))) {
    const p = parseLine(cr, line, 'OVS', 'M');
    p.contract = { ...p.contract, clubId: 'OVS', grade: 'top30', wage: 0 };
    p.morale = 12; p.fitness = 95; p.injury = null; p.susp = null;
    w.players[p.id] = p;
  }
}
// Adds CONFIG.season.lift points to every player at the named clubs (used to correct a club's start-of-game rating).
function lift(w) {
  for (const [cid, d] of Object.entries(CONFIG.season.lift || {})) {
    if (!w.clubs[cid] || !d) continue;
    for (const p of Object.values(w.players).filter(p => p.contract.clubId === cid)) {
      for (const a in p.attr) if (a !== 'injProne') p.attr[a] = Math.max(1, Math.min(20, p.attr[a] + d));
      p.pa = Math.max(1, Math.min(20, Math.round((p.pa + d) * 10) / 10));
    }
  }
}
// Narrows the gap between a league's strongest and weakest squads (CONFIG.season.squeeze), by moving every attribute.
function squeeze(w) {
  for (const [cid, k] of Object.entries(CONFIG.season.squeeze || {})) {
    const comp = w.comps.find(c => c.id === cid); if (!comp || !k) continue;
    const sq = id => Object.values(w.players).filter(p => p.contract.clubId === id);
    const st = id => { const t = sq(id).map(p => rateAt(p, p.pos[0])).sort((a, b) => b - a).slice(0, 17); return t.reduce((a, b) => a + b, 0) / (t.length || 1); };
    const S = Object.fromEntries(comp.clubs.map(id => [id, st(id)])), mean = Object.values(S).reduce((a, b) => a + b, 0) / comp.clubs.length;
    for (const id of comp.clubs) {
      const d = (mean - S[id]) * k;
      for (const p of sq(id)) { for (const a in p.attr) if (a !== 'injProne') p.attr[a] = Math.max(1, Math.min(20, p.attr[a] + d)); p.pa = Math.max(1, Math.min(20, Math.round((p.pa + d) * 10) / 10)); }
    }
  }
}
// Adds one competition's clubs (and, with players, their squads) to the world.
export function addComp(w, comp, r, players = true) {
  const g = comp.gender, fk = fkOfComp(comp), sz = CONFIG.squad[fk];
  w.comps.push({ id: comp.id, name: comp.name, short: comp.short || comp.name, gender: g, fk, kind: comp.kind || 'senior', groups: comp.groups || null, clubs: comp.clubs.map(c => c.id) });
  for (const c of comp.clubs) {
    const cr = r.fork(c.id), par = c.parent && w.clubs[c.parent];
    const club = { id: c.id, name: c.name, short: c.short, comp: comp.id, region: c.region || par?.region, colours: c.colours || par?.colours, ground: c.ground || par?.ground, rep: c.rep, gender: g, fk, level: comp.level || 0 };
    if (c.parent) club.parent = c.parent;
    if (c.group) club.group = c.group;
    w.clubs[c.id] = club;
    if (players && !c.parent) squadFor(w, comp, c, cr);
  }
}
function squadFor(w, comp, c, cr) {
  {
    const g = comp.gender, fk = fkOfComp(comp), sz = CONFIG.squad[fk], club = w.clubs[c.id];
    const real = (c.players || '').trim().split('\n').filter(l => l.includes('|')).map(l => parseLine(cr, l, c.id, g));
    const fill = fillSquad(cr, club, real, sz.top + sz.dev, g, w.season);
    // Squads over the top-squad limit: the youngest, lowest-rated extras go on development deals (reserve grade in the UK).
    const top = [...real, ...fill].filter(p => p.contract.grade === 'top30');
    const extra = sz.dev || g === 'F' ? 'dev' : 'cup';
    if (top.length > sz.top) top.sort((a, b) => (rateAt(b, b.pos[0]) + b.age * 0.1) - (rateAt(a, a.pos[0]) + a.age * 0.1)).slice(sz.top).forEach(p => { p.contract.grade = extra; });
    // NRLW lists arrive as one-year deals; spread them so the whole competition isn't off contract at once.
    // Where many confirmed deals already end this season, the unknown ones run longer.
    const due = real.filter(p => p.contract.sure && p.contract.ends <= w.season).length;
    if (g === 'F' || fk === 'CH' || fk === 'QC') for (const p of [...real, ...fill]) if (p.contract.ends <= w.season && !p.contract.sure) p.contract.ends = w.season + cr.weighted(due >= 8 ? [[1, 60], [2, 40]] : [[0, 45], [1, 35], [2, 20]]);
    for (const p of [...real, ...fill]) w.players[p.id] = p;
  }
}
// Older saves: competitions added since then get their squads, wages and fixtures. Returns the new players.
export function addMissingSquads(w) {
  const added = [];
  for (const comp of DATA.comps) {
    const wc = w.comps.find(c => c.id === comp.id);
    if (!wc || wc.kind === 'reserve') continue;
    const own = new Set(wc.clubs);
    if (Object.values(w.players).some(p => own.has(p.contract.clubId))) continue;
    const r = rng(w.seed + '|late|' + comp.id), before = new Set(Object.keys(w.players));
    for (const c of comp.clubs) if (!c.parent && w.clubs[c.id]) squadFor(w, comp, c, r.fork(c.id));
    for (const id of Object.keys(w.players)) if (!before.has(id)) added.push(w.players[id]);
    if (comp.id in (CONFIG.season.squeeze || {})) squeeze(w);
    added.forEach(p => { if (p.contract.clubId !== w.userClub) p.contract.wage = p.contract.wage || 0; });
    assignWages(w, own); initCondition(w, new Set(added.map(p => p.id)));
    for (const id of own) autoPick(w, id);
  }
  return added;
}

export const rating = p => rateAt(p, p.pos[0]);

// One off-season: develop, retire, junior intake, squad trims, contract roll-over.
export const advanceYear = w => indexed(w, () => advanceYearNow(w));
function advanceYearNow(w) {
  reindex(w);
  const r = rng(w.seed + '|season|' + w.season);
  const yr = { season: w.season, retired: [], regens: [], released: 0, signed: 0 };
  for (const p of Object.values(w.players)) {
    if (p.contract.clubId === 'RET') continue;
    const ss = p.ss?.y === w.season ? p.ss : null;
    p.history.push({ season: w.season, clubId: p.contract.clubId, ca: Math.round(rating(p) * 10) / 10, g: ss?.g || 0, t: ss?.t || 0, pts: ss?.pts || 0 });
    p.ss = null; p.form = 10;
    developPlayer(r, p, w.userClub && p.contract.clubId === w.userClub ? STAFF.growth(w, p) : 1, !!w.pl?.px?.[p.id]?.find);
    if (retires(r, p)) {
      yr.retired.push({ id: p.id, name: p.name, age: p.age, ca: rating(p), real: p.real });
      shift(w, p, { clubId: 'RET' });
    }
  }
  w.season += 1; w.week = 1; w.phase = 'pre'; w.round = 0; w.live = null; w.finals = null; w.fweek = 0;
  const came = XP.joinClubs(w); reindex(w); yr.joined = came.map(c => c.id); yr.intro = [];
  const mk = offSeason(w); yr.news = mk.news; yr.media = mk.media; yr.moves = mk.moves.length;
  for (const c of came) {
    XP.takeFeeder(w, c); reindex(w);
    const comp = w.comps.find(x => x.id === c.comp);
    yr.intro.push(`${c.name} are in. The ${comp.short} now has ${comp.clubs.length} clubs, so somebody has a bye every round.`);
    yr.media.unshift(`${c.name} open the doors: ${squadOf(w, c.id).filter(p => p.contract.grade !== 'junior').sort((a, b) => rating(b) - rating(a)).slice(0, 3).map(p => p.name).join(', ')} lead the first squad`);
  }
  for (const club of Object.values(w.clubs)) {
    if (club.parent) continue;
    const g = club.gender, fk = club.fk || g, sz = CONFIG.squad[fk];
    // junior intake
    const n = CONFIG.regens.perClub[fk];
    for (let i = 0; i < n; i++) {
      const pa = Math.max(6, rollPA(r) + Math.round((club.level || 0) / 2)), [lo, hi] = CONFIG.regens.ca;
      const p = genPlayer(r, { pos: r.pick(POS), gender: g, region: club.region, clubId: club.id, ca: Math.min(pa, r.int(lo, hi)), pa, age: r.int(...CONFIG.regens.age), kind: 'regen', season: w.season });
      Object.assign(p, { morale: 12, fitness: 95, injury: null, susp: null }); p.contract.wage = CONFIG.finance[fk].devWage;
      enlist(w, p);
      yr.regens.push(p.id);
    }
    // trim or top up the senior list (your club is only topped up to a working minimum)
    const squad = squadOf(w, club.id);
    for (const p of squad) if (p.contract.grade === 'junior' && p.age >= 20) p.contract.grade = 'top30';
    const seniors = squad.filter(p => p.contract.grade !== 'junior').sort((a, b) => rating(b) - rating(a));
    const max = sz.top + sz.dev;
    const juniors = squad.filter(p => p.contract.grade === 'junior').sort((a, b) => (rating(b) + b.pa) - (rating(a) + a.pa));
    while (juniors.length > CONFIG.regens.maxJuniors[fk]) { shift(w, juniors.pop(), { clubId: 'FA' }); yr.released++; }
    while (seniors.length > max) { shift(w, seniors.pop(), { clubId: 'FA' }); yr.released++; }
    const want = club.id === w.userClub ? CONFIG.market.minSeniors[fk] : max;
    if (seniors.length < want) {
      const add = fillSquad(r, club, seniors, want, g, w.season);
      if (club.id === w.userClub) yr.news.push(`${add.length} fringe player${add.length > 1 ? 's' : ''} signed on minimum deals to fill out your list.`);
      for (const p of add) { Object.assign(p, { morale: 12, fitness: 95, injury: null, susp: null }); p.contract.wage = CONFIG.finance[fk].minWage; enlist(w, p); yr.signed++; }
    }
  }
  // keep every top list within its size and the cap: the weakest extras play reserve grade instead
  for (const club of Object.values(w.clubs)) {
    if (club.id === w.userClub || club.parent) continue;
    const top = squadOf(w, club.id).filter(p => p.contract.grade === 'top30').sort((a, b) => rating(a) - rating(b));
    let cap = capInfo(w, club.id);
    for (const p of top) { if (cap.room >= 0 && cap.topCount <= cap.topMax) break; p.contract.grade = 'cup'; p.contract.wage = Math.min(p.contract.wage, CONFIG.finance[club.fk || club.gender].minWage); cap = capInfo(w, club.id); }
  }
  // Players nobody signed for a whole season move on, apart from the best of them, so that saves stay small and quick.
  for (const g of ['M', 'F']) squadOf(w, 'FA').filter(p => p.gender === g).sort((a, b) => rating(b) - rating(a)).slice(CONFIG.market.pool).forEach(p => { if (p.history.at(-1)?.clubId === 'FA' && !w.watch?.includes(p.id) && !w.short?.includes(p.id)) delete w.players[p.id]; });
  // drop free agents and retirees older than one season to keep saves small
  for (const p of Object.values(w.players)) if ((p.contract.clubId === 'FA' || p.contract.clubId === 'RET') && p.history.at(-1)?.season < w.season - 1) delete w.players[p.id];
  reindex(w);
  for (const id in w.clubs) if (id !== w.userClub) { autoPick(w, id); w.clubs[id].tac = aiTactics(w, id); }
  XP.signDeals(w); reindex(w);
  w.fx = makeFixtures(w);
  w.log.unshift(yr); w.log.length = Math.min(w.log.length, 8);
  return yr;
}
