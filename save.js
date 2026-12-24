// Saves: compact snapshot of the whole world.
// Stored three ways: this browser (fast), your Claude account (private, syncs between devices),
// and an export string you can paste anywhere.
import { ATTRS } from './config.js?v=20261224232616';
import { addExpansion, signDeals } from './expansion.js?v=20261224232616';
import { buildWorld, addMissingSquads } from './world.js?v=20261224232616';
import { simRound } from './season.js?v=20261224232616';
import { resetIds } from './gen.js?v=20261224232616';
import { ensureSeason, makeFixtures } from './season.js?v=20261224232616';

const KEY = 'rlm.save.v1';
const CHUNK = 250;

// ---------- compact <-> world ----------
export function pack(w) {
  const P = Object.values(w.players).map(p => [
    p.id, p.name, p.nat, p.gender, p.age, p.pos.join('/'), p.heightCm, p.weightKg,
    ATTRS.map(a => Math.round(p.attr[a] * 10)), p.pa, p.tags.join(','), p.form,
    Math.round(p.morale * 10), p.fitness, p.contract.clubId, p.contract.ends, p.contract.grade, p.contract.wage || 0,
    (p.isFiller ? 1 : 0) | (p.isRegen ? 2 : 0) | (p.real ? 4 : 0),
    p.injury ? (p.injury.tx ? [p.injury.type, p.injury.weeks, p.injury.tx] : [p.injury.type, p.injury.weeks]) : 0, p.susp ? p.susp.weeks : 0,
    p.history.map(h => [h.season, h.clubId, Math.round(h.ca * 10), h.g || 0, h.t || 0, h.pts || 0]),
    p.ss ? [p.ss.y, p.ss.g, p.ss.t, p.ss.pts, p.ss.tk, Math.round(p.ss.m), p.ss.rs, p.ss.banked ? 1 : 0, ...(p.ss.v || p.ss.sw ? [p.ss.v || 0, p.ss.sw || 0] : [])] : 0,
    p.next ? [p.next.clubId, p.next.wage, p.next.years, p.next.grade] : 0,
    p.offer ? [p.offer.clubId, p.offer.wage, p.offer.years, p.offer.until] : 0,
    p.career || p.academyGrad ? [p.career?.g || 0, p.career?.t || 0, p.career?.pts || 0, p.academyGrad ? 1 : 0] : 0,
    p.rg ? [p.rg.y, p.rg.g] : 0,
    ...(p.lt || p.pm || p.gt || p.loan ? [p.lt || 0, p.pm || 0, p.gt || 0, p.loan || 0] : []),
  ]);
  const sheets = {}, tacs = {}; for (const c of Object.values(w.clubs)) { if (c.sheet) sheets[c.id] = c.sheet; if (c.tac) tacs[c.id] = c.tac; }
  const kits = Object.fromEntries(Object.values(w.clubs).filter(c => c.kit).map(c => [c.id, c.kit]));
  return { v: 1, kits, e: 2, savedAt: Date.now(), seed: w.seed, season: w.season, week: w.week, phase: w.phase, round: w.round, fx: w.fx, live: w.live || null, reports: w.reports || [], trialWeek: w.trialWeek || 0, finals: w.finals || null, fweek: w.fweek || 0, fin: w.fin || null, board: w.board || null, media: w.media || [], honours: w.honours || [], sacked: w.sacked || null, pending: w.pending || null, rep: w.rep || null, cup: w.cup || null, gr: w.gr || null, sc: { scouts: w.scouts || null, pool: w.scoutPool || null, know: w.know || {}, watch: w.watch || [], short: w.short || [], trials: w.trials || [], trialled: w.trialled || [], tp: w.trialPool || null, ai: w.academyInit || 0 }, userClub: w.userClub, cl: Object.values(w.clubs).map(c => [c.id, c.comp, c.group || '', c.rep]), log: w.log, inbox: w.inbox || [], pl: w.pl || null, uni: w.uni || null, mk: w.mk || null, xp: w.xp || null, aw: w.aw || null, bk: w.bk || null, sheets, tacs, P };
}

export function unpack(s) {
  const w = buildWorld(s.seed, { players: false });
  Object.assign(w, { season: s.season, week: s.week, phase: s.phase || 'pre', round: s.round || 0, fx: s.fx || null, live: s.live || null, reports: s.reports || [], trialWeek: s.trialWeek || 0, finals: s.finals || null, fweek: s.fweek || 0, fin: s.fin || null, board: s.board || null, media: s.media || [], honours: s.honours || [], sacked: s.sacked || null, pending: s.pending || null, rep: s.rep || null, cup: s.cup || null, gr: s.gr || null, userClub: s.userClub, scouts: s.sc?.scouts || null, scoutPool: s.sc?.pool || null, know: s.sc?.know || {}, watch: s.sc?.watch || [], short: s.sc?.short || [], trials: s.sc?.trials || [], trialled: s.sc?.trialled || [], trialPool: s.sc?.tp || null, academyInit: s.sc?.ai || 0, log: s.log || [], inbox: s.inbox || [], pl: s.pl || null, uni: s.uni || null, mk: s.mk || null, aw: s.aw || null, bk: s.bk || null });
  addExpansion(w, s.xp || null);
  for (const r of s.P) {
    const [id, name, nat, gender, age, pos, h, wt, at, pa, tags, form, mor, fit, clubId, ends, grade, wage, fl, inj, susp, hist, ss, nx, of, car, rg, lt, pm, gt, loan] = r;
    const attr = {}; ATTRS.forEach((a, i) => { attr[a] = at[i] / 10; });
    w.players[id] = {
      id, name, nat, gender, age, pos: pos.split('/'), heightCm: h, weightKg: wt, attr, pa, tags: tags ? tags.split(',') : [], form,
      morale: mor / 10, fitness: fit, contract: { clubId, ends, grade, wage },
      isFiller: !!(fl & 1), isRegen: !!(fl & 2), real: !!(fl & 4),
      injury: inj ? (inj[2] ? { type: inj[0], weeks: inj[1], tx: inj[2] } : { type: inj[0], weeks: inj[1] }) : null, susp: susp ? { weeks: susp } : null,
      history: hist.map(([season, clubId, ca, g, t, pts]) => ({ season, clubId, ca: ca / 10, g: g || 0, t: t || 0, pts: pts || 0 })),
      ss: ss ? { y: ss[0], g: ss[1], t: ss[2], pts: ss[3], tk: ss[4], m: ss[5], rs: ss[6], ...(ss[7] ? { banked: true } : {}), ...(ss[8] ? { v: ss[8] } : {}), ...(ss[9] ? { sw: ss[9] } : {}) } : null,
      next: nx ? { clubId: nx[0], wage: nx[1], years: nx[2], grade: nx[3] } : null,
      offer: of ? { clubId: of[0], wage: of[1], years: of[2], until: of[3] } : null,
      ...(car ? { career: { g: car[0], t: car[1], pts: car[2] }, ...(car[3] ? { academyGrad: true } : {}) } : {}),
      ...(rg ? { rg: { y: rg[0], g: rg[1] } } : {}),
      ...(lt ? { lt } : {}), ...(pm ? { pm } : {}), ...(gt ? { gt } : {}), ...(loan ? { loan } : {}),
    };
  }
  for (const [id, sh] of Object.entries(s.sheets || {})) if (w.clubs[id]) w.clubs[id].sheet = sh;
  for (const [id, k] of Object.entries(s.kits || {})) if (w.clubs[id]) w.clubs[id].kit = k;
  for (const [id, t] of Object.entries(s.tacs || {})) if (w.clubs[id]) w.clubs[id].tac = t;
  // clubs that moved between competitions (promotion and relegation)
  if (s.cl) {
    for (const [id, comp, group, rep] of s.cl) { const c = w.clubs[id]; if (!c) continue; const cp = w.comps.find(x => x.id === comp); Object.assign(c, { comp, rep, fk: cp.fk, level: comp === 'SL' ? -2 : comp === 'CH' ? -3.4 : c.level }); if (group) c.group = group; else delete c.group; }
    for (const cp of w.comps) cp.clubs = Object.values(w.clubs).filter(c => c.comp === cp.id && !c.joins).map(c => c.id);
  }
  // saves from stage e1: new leagues arrive, and the shared calendar moved two weeks (Super League starts first)
  if (s.e === 1) {
    resetIds(Math.max(0, ...Object.keys(w.players).map(k => parseInt(k.slice(1), 36) || 0)));
    addMissingSquads(w);
    const shift = w.phase === 'season' && w.round > 0 ? 2 : 0;
    w.round += shift; for (const p of Object.values(w.players)) if (p.offer) p.offer.until += shift;
    const fresh = w.comps.filter(c => !w.fx?.[c.id]).map(c => c.id);
    w.fx = makeFixtures(w, fresh);
    const keep = Object.values(w.players).map(p => [p, p.injury, p.susp, p.fitness, p.morale, p.form]); // catch-up games leave nobody hurt
    if (w.phase === 'season') { const cur = w.round; for (let k = 1; k < cur; k++) { w.round = k; simRound(w, true, fresh); } w.round = cur; }
    if (w.phase === 'finals' || w.phase === 'post') { const cur = w.round; for (let k = 1; k <= 29; k++) { w.round = k; simRound(w, true, fresh); } w.round = cur; } // they join the finals from next season
    for (const [p, inj, su, fit, mor, form] of keep) Object.assign(p, { injury: inj, susp: su, fitness: fit, morale: mor, form });
    w.newLeagues = true;
  }
  // saves from before the season loop: the draw changed, so restart this season's pre-season
  if (!s.e) { Object.assign(w, { phase: 'pre', week: Math.min(s.week || 1, 4), round: 0, live: null, finals: null, fweek: 0 }); w.fx = makeFixtures(w); w.migrated = true; }
  ensureSeason(w);
  // keep new ids unique after loading
  const top = () => Math.max(0, ...Object.keys(w.players).map(k => parseInt(k.slice(1), 36) || 0));
  resetIds(top()); signDeals(w); // saves from before the Chiefs pick up their signings here
  const max = top();
  return { w, maxId: max };
}

// ---------- this browser ----------
// Two copies: IndexedDB has plenty of room, localStorage is small but writes at once, even as the page closes.
// Either one is enough. The newest wins on load.
let idb = null;
function openDb() {
  if (!idb) idb = new Promise((yes, no) => {
    const q = indexedDB.open('rlm', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('saves');
    q.onsuccess = () => { q.result.onclose = q.result.onversionchange = () => { q.result.close(); idb = null; }; yes(q.result); };
    q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked'));
  }).catch(e => { idb = null; throw e; });
  return idb;
}
async function dbDo(mode, fn) {
  const db = await openDb();
  return new Promise((yes, no) => { const t = db.transaction('saves', mode), q = fn(t.objectStore('saves')); t.oncomplete = () => yes(q.result); t.onerror = t.onabort = () => no(t.error); });
}
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('storage timed out')), ms))]);
let queue = Promise.resolve();
// Resolves true when at least one copy was written. The localStorage copy is written before this returns.
// Be a pro keeps its own career under its own key (PRO_KEY).
export const PRO_KEY = 'rlm.pro.v1';
export function saveLocal(s, key = KEY) {
  const txt = JSON.stringify(s); let quick = false;
  try { localStorage.setItem(key, txt); quick = true; } catch {}
  const job = queue.then(() => within(dbDo('readwrite', o => o.put(txt, key)), 8000)).then(() => true, e => { console.warn('database save failed', e); return false; });
  queue = job;
  return job.then(ok => ok || quick);
}
export async function loadLocal(key = KEY) {
  const read = t => { try { return t ? JSON.parse(t) : null; } catch { return null; } };
  let a = null, b = null;
  try { a = read(localStorage.getItem(key)); } catch {}
  try { b = read(await within(dbDo('readonly', o => o.get(key)), 5000)); } catch (e) { console.warn('database load failed', e); }
  return a && b ? (b.savedAt > a.savedAt ? b : a) : a || b;
}
export async function clearLocal(key = KEY) {
  try { localStorage.removeItem(key); } catch {}
  queue = queue.then(() => within(dbDo('readwrite', o => o.delete(key)), 8000)).catch(() => {});
  return queue;
}
// Careers put away (shelf.js): the database only, so true means it is really there.
export function putAside(key, s) { const txt = JSON.stringify(s), job = queue.then(() => within(dbDo('readwrite', o => o.put(txt, key)), 8000)).then(() => true, e => { console.warn('could not put the career away', e); return false; }); queue = job; return job; }
export async function getAside(key) { try { const t = await within(dbDo('readonly', o => o.get(key)), 8000); return t ? JSON.parse(t) : null; } catch (e) { console.warn(e); return null; } }
export function dropAside(key) { queue = queue.then(() => within(dbDo('readwrite', o => o.delete(key)), 8000)).catch(() => {}); return queue; }
// Ask the browser not to clear the career when space runs low. It decides; true means it agreed.
export async function keepSafe() {
  try { const s = navigator.storage; if (!s?.persist) return false; return (await s.persisted()) || (await s.persist()); } catch { return false; }
}

// ---------- Claude account (artifact db, private per person) ----------
let dbp = null;
async function store() {
  if (!dbp) dbp = (async () => {
    const use = window.claude?.use; if (!use) return null;
    const [db, user] = await Promise.all([use('db'), use('user')]);
    if (!db || !user) return null;
    const id = await user.id(); if (!id) return null;
    return { db, base: 'data/users/' + id };
  })().catch(() => null);
  return dbp;
}
export async function cloudAvailable() { return !!(await store()); }

let writing = Promise.resolve();
export function saveCloud(s) {
  writing = writing.then(async () => {
    const st = await store(); if (!st) return false;
    const { P, ...meta } = s;
    const n = Math.ceil(P.length / CHUNK);
    for (let i = 0; i < n; i++) await st.db.doc(`${st.base}/p${i}`).set({ rows: JSON.stringify(P.slice(i * CHUNK, (i + 1) * CHUNK)) });
    await st.db.doc(`${st.base}/meta`).set({ json: JSON.stringify({ ...meta, chunks: n }) });
    return true;
  }).catch(e => { console.warn('cloud save failed', e); return false; });
  return writing;
}
export async function loadCloud() {
  const st = await store(); if (!st) return null;
  const m = await st.db.doc(`${st.base}/meta`).get();
  if (!m.exists) return null;
  const meta = JSON.parse(m.data().json);
  const P = [];
  for (let i = 0; i < meta.chunks; i++) {
    const d = await st.db.doc(`${st.base}/p${i}`).get();
    if (!d.exists) return null; // incomplete save: ignore
    P.push(...JSON.parse(d.data().rows));
  }
  return { ...meta, P };
}
export async function clearCloud() {
  const st = await store(); if (!st) return;
  await st.db.doc(`${st.base}/meta`).delete().catch(() => {});
}

// ---------- export string (gzip + base64) ----------
const b64 = buf => { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export async function exportString(s) {
  const txt = JSON.stringify(s);
  if (typeof CompressionStream === 'undefined') return 'RLM0:' + b64(new TextEncoder().encode(txt));
  const buf = await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
  return 'RLM1:' + b64(buf);
}
export async function importString(str) {
  str = str.trim();
  const [tag, body] = [str.slice(0, 5), str.slice(5).replace(/\s+/g, '')];
  let txt;
  if (tag === 'RLM1:') txt = await new Response(new Blob([unb64(body)]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  else if (tag === 'RLM0:') txt = new TextDecoder().decode(unb64(body));
  else throw new Error('This doesn\'t look like an RL Manager save.');
  const s = JSON.parse(txt);
  if (s.v !== 1 || !Array.isArray(s.P)) throw new Error('This save is from a version I can\'t read.');
  return s;
}
