// Be a pro: runs the screens in proui.js on the rules in pro.js. Its own save, separate from the coach's game.
import * as DR from './drills.js?v=20261225000756';
import * as NG from './nextgen.js?v=20261225000756';
import * as NN from './nines.js?v=20261225000756';
import * as NNU from './ninesui.js?v=20261225000756';
import * as KSU from './keepui.js?v=20261225000756';
import * as RBU from './ruleui.js?v=20261225000756';
import * as RITE from './rite.js?v=20261225000756';
import * as LKU from './lookui.js?v=20261225000756';
import * as LOOK from './looks.js?v=20261225000756';
import * as KIT from './kit.js?v=20261225000756';
import * as TP from './tips.js?v=20261225000756';
import * as TPU from './tipsui.js?v=20261225000756';
import * as PWU from './powerui.js?v=20261225000756';
import * as NEW from './whatsnew.js?v=20261225000756';
import * as KK from './kick.js?v=20261225000756';
import * as CARD from './card.js?v=20261225000756';
import * as TR from './trophies.js?v=20261225000756';
import * as TRU from './trophyui.js?v=20261225000756';
import { buildWorld } from './world.js?v=20261225000756';
import { rng } from './rng.js?v=20261225000756';
import { resetIds, nameFor } from './gen.js?v=20261225000756';
import { setCurrency, bindWorld } from './club.js?v=20261225000756';
import * as UNI from './universe.js?v=20261225000756';
import * as SV from './save.js?v=20261225000756';
import * as AW from './awards.js?v=20261225000756';
import * as SW from './proshow.js?v=20261225000756';
import * as RH from './rehab.js?v=20261225000756';
import * as CH from './chat.js?v=20261225000756';
import * as SWU from './proshowui.js?v=20261225000756';
import * as SH from './shelf.js?v=20261225000756';
import * as SP from './prospend.js?v=20261225000756';
import * as P from './pro.js?v=20261225000756';
import * as U from './proui.js?v=20261225000756';
import * as SEC from './second.js?v=20261225000756';
import * as PV from './povui.js?v=20261225000756';
import { initBack, syncBack } from './nav.js?v=20261225000756';
import { clubTheme, applyTheme } from './theme.js?v=20261225000756';

const $ = s => document.querySelector(s), later = ms => new Promise(r => setTimeout(r, ms));
let coaching = null, allFx = false, W = null, D = null, O = null, tab = 'home', span = 'season', stop = false, saved = 'Not saved yet.', kept = null, busy = false;
// D: a player being created. O: the sheet on top, { kind, ... }. kept: a saved career not opened yet.

// ---------- saving ----------
let saveT = 0, asked = false;
const packed = () => ({ ...SV.pack(W), pro: W.pro });
function persist(now) { const tr = TR.award(W); if (tr.length) setTimeout(() => toast(TR.say(tr))); clearTimeout(saveT); saveT = setTimeout(flush, now ? 0 : 900); }
async function flush() {
  clearTimeout(saveT); saveT = 0; if (!W?.pro) return;
  const ok = await SV.saveLocal(packed(), SV.PRO_KEY); saved = ok ? 'Saved in this browser.' : 'The last save failed. Back up your career now.'; if (!ok) toast('Your career could not be saved. Back it up from More.');
  if (ok && !asked) { asked = true; SV.keepSafe(); }
}
addEventListener('pagehide', () => { if (saveT) flush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && saveT) flush(); });
function open(s) { const { w, maxId } = SV.unpack(s); W = w; W.pro = s.pro; resetIds(maxId); bindWorld(W); P.marks(W); UNI.ensureUniverse(W); D = null; O = null; tab = 'home'; }
const HALL = 'rlm.pro.hall';
const hall = () => { try { return JSON.parse(localStorage.getItem(HALL) || '[]'); } catch { return []; } };

let toastT = 0;
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 3200); }

// ---------- drawing ----------
const TABS = [['home', 'Home', '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'], ['you', 'You', '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/>'], ['career', 'Career', '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4v4h-4z"/>'], ['league', 'League', '<path d="M4 20V10h4v10M10 20V4h4v16M16 20v-7h4v7"/>'], ['more', 'More', '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>']];
let shown = '';
function render() {
  const on = !!W?.pro && !D && W.pro.stage !== 'done', c = on || W?.pro ? P.clubOf(W) : null; setCurrency((x => x?.fk || x?.gender || 'M')(c || W?.clubs[W.pro?.offers?.[0]?.club])); clubTheme(c);
  const live = on && W.pro.stage === 'play'; document.body.classList.add('pro'); document.body.classList.toggle('onboard', !live);
  $('#top').innerHTML = live && c ? `${U.badge(c)}<span class="grow"><b>${c.short}</b><span class="sub">${W.season} · ${P.when(W)}</span></span>${tab === 'home' ? '' : (([a, l]) => `<button class="topgo" data-p="${a}">${l}</button>`)(U.step(W, W.phase === 'season' || W.phase === 'finals' ? P.game(W) : null))}` : '<b>Be a pro</b>';
  $('#tabs').innerHTML = live ? TABS.map(([k, l, ic]) => `<button data-p="tab:${k}" ${tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${l}</button>`).join('') : '';
  let theme = ''; try { theme = localStorage.getItem('rlm.theme') || ''; } catch {}
  $('#view').innerHTML = D ? createView() : !W?.pro ? U.start(!!kept, hall()) : W.pro.stage === 'done' ? U.ending(W, O, coaching) : W.pro.stage === 'offers' ? U.offersPage(W, O || {}) : tab === 'you' ? U.you(W, span) : tab === 'career' ? U.career(W) : tab === 'league' ? U.league(W, allFx) : tab === 'more' ? U.more(theme, saved) : U.home(W, W.phase === 'season' || W.phase === 'finals' ? P.game(W) : null);
  const sheet = (live || O?.kind === 'confirm' || W?.pro?.stage === 'done' && ['trophies', 'pic'].includes(O?.kind)) && O ? drawSheet() : '', key = sheet ? `${O.kind}|${O.id || ''}` : `${tab}|${D?.step || ''}`;
  const same = key === shown && ['abilities', 'people', 'contract', 'race', 'tips', 'look'].includes(O?.kind), top = same ? $('#overlay .sheet')?.scrollTop || 0 : 0;
  $('#overlay').innerHTML = sheet ? `<div class="sheet"${key === shown ? ' style="animation:none"' : ''} role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="bar">${O.shut ? '<button data-p="close">‹ Back</button>' : `<span class="barnote">${c ? `<b>${c.short}</b> ` : ''}${W.season} · ${P.when(W)}</span>`}</div>${sheet.replace('<h1', '<h1 id="sheet-title" tabindex="-1"')}</div>` : '';
  if (top) { const s = $('#overlay .sheet'); if (s) s.scrollTop = top; }
  $('#view').inert = !!sheet; $('#tabs').inert = !!sheet;
  const eyes = O?.kind === 'match' && live && PV.wanted() && (O.last ? O.seen : O.M.now && !O.M.now.plan && !O.M.now.kick); // the view from the field sits on top of the match sheet
  if (eyes) { O.seen = 1; PV.show(W, O, render); } else if (O?.kind === 'match') PV.hide(); else PV.close(); if ($('#overlay').firstElementChild) $('#overlay').firstElementChild.inert = !!eyes && PV.able();
  if (O?.kind === 'match' && O.M.now?.kick && !O.last) { const el = $('[data-tee]'); O.tee = KK.run(el, O.M.now.k, ok => { DO.kicked(ok); render(); }); el.onclick = () => DO.kick(); }
  if (O?.kind === 'look') { const c = P.clubOf(W), [p, a, b] = KIT.now(c); LKU.mount($('[data-look]'), { ...KIT.make(a, b, p), no: LOOK.NUMBER[P.me(W).pos[0]], look: LOOK.of('pro', W.pro.look || LOOK.START) }, !!O.near); } else LKU.close();
  if (O?.kind === 'pic' && !O.on) { O.on = 1; CARD.mount($('#overlay'), O.o, toast); }
  if (O?.kind === 'drills' && O.run) { const own = O; own.run = 0; DR.play($('[data-drill]'), own.id, P.me(W).attr[DR.LIST[own.id].a], n => { if (O !== own) return; own.res = P.drilled(W, own.id, n); persist(); render(); }); }
  syncBack();
  if (key !== shown) { shown = key; if (sheet && !eyes) $('#sheet-title')?.focus({ preventScroll: true }); else scrollTo(0, 0); }
}
function drawSheet() {
  const x = W?.pro.q[0];
  return O.kind === 'event' ? U.event(W, x) : O.kind === 'after' ? U.after(W, x) : O.kind === 'outcome' ? U.outcome(W, O.o) : O.kind === 'match' ? U.match(W, O, PV.able()) : O.kind === 'result' ? U.result(W, O.s) : O.kind === 'review' ? U.review(W) : O.kind === 'champs' ? U.champs(W) : O.kind === 'night' ? U.night(W, O.step || 0) : O.kind === 'race' ? U.raceSheet(W, O.stat || 'medal') : O.kind === 'contract' ? U.offersPage(W, O) : O.kind === 'simmenu' ? U.simMenu(W) : O.kind === 'moves' ? U.moveList(W) : O.kind === 'pic' ? CARD.sheet(O.o) : O.kind === 'chat' ? U.chat(W) : O.kind === 'show' ? SWU.sheet(W, O) : O.kind === 'nines' ? NNU.sheet(W, U.badge, v => `data-p="nine:${v}"`, O.fx) : O.kind === 'drills' ? U.drills(W, O) : O.kind === 'power' ? `<div class="pc"><h1>Power rankings</h1>${PWU.rankings(W, P.compId(W), P.clubOf(W)?.id, U.badge)}</div>` : O.kind === 'keeps' ? `<div class="pc"><h1>Derby trophies</h1>${KSU.page(W, P.clubOf(W)?.id, U.badge)}</div>` : O.kind === 'rules' ? `<div class="pc"><h1>Rulebook</h1>${RBU.page(W)}</div>` : O.kind === 'rite' ? U.riteList(W) : O.kind === 'look' ? LKU.page(W.pro.look || LOOK.START, v => `data-p="lookset:${v}"`) : O.kind === 'tips' ? `<div class="pc"><h1>Tipping competition</h1>${TPU.page(W, P.compId(W), P.clubOf(W)?.id, U.badge, v => `data-p="tip:${v}"`)}</div>` : O.kind === 'trophies' ? `<div class="pc"><h1>Trophy room</h1>${TRU.rooms(W)}</div>` : O.kind === 'archs' ? U.archList(W) : O.kind === 'abilities' ? U.abilityList(W, O.view) : O.kind === 'people' ? U.people(W, O.view) : O.kind === 'simming' ? U.simming(W, O.n) : O.kind === 'rep' ? U.repSheet(W, P.repDue(W)) : O.kind === 'confirm' ? U.confirm(O) : '';
}
function createView() {
  if (D.step === 1) return U.who(D); if (D.step === 2) return U.archetype(D); if (D.step === 3) return U.parent(D, 'dad', D.dads); if (D.step === 4) return U.parent(D, 'mum', D.mums);
  return U.youth(D, D.step - 5, D.years[D.step - 5]);
}
// Opens whatever is waiting for an answer, or shows Home.
function next() {
  O = null; const q = W.pro.q;
  while (q.length && ((q[0].k === 'contract' && !W.pro.offers?.length) || (['review', 'champs'].includes(q[0].k) && !W.pro.review) || (q[0].k === 'night' && !AW.nightReady(W)) || (q[0].k === 'rep' && !P.repDue(W)))) q.shift();
  if (q.length) { O = { kind: q[0].k, id: q[0].id }; return; }
  const why = P.mustRetire(W); if (why) finish(why);
}
function finish(why) { const e = P.retire(W, why), T = TR.award(W); if (T.length) setTimeout(() => toast(TR.say(T))); const L = hall().filter(h => h.id !== W.seed); L.unshift({ id: W.seed, name: e.name, g: e.g, nat: e.nat, line: e.line, up: e.up, body: e.body }); try { localStorage.setItem(HALL, JSON.stringify(L.slice(0, 12))); } catch {} O = null; persist(true); }

// ---------- creating ----------
const seedOf = () => 'pro-' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
// Puts this career away, opens another, or deletes one (shelf.js).
let shelving = false;
async function shelf(v) {
  const [a, id] = v.split('.'), x = SH.list('pro').find(y => y.id === id); if (shelving) return;
  if (a === 'drop') { O = { kind: 'confirm', t: 'Delete this career?', x: `${x.t}, ${x.x}. You cannot get it back.`, yes: `shelf:gone.${id}`, label: 'Delete', danger: 1, shut: 1 }; render(); return; }
  if (a === 'gone') { O = null; await SH.drop(id); render(); return; }
  shelving = true; clearTimeout(saveT); saveT = 0; toast(a === 'park' ? 'Putting it away.' : 'Opening it.');
  const c = W?.pro && P.clubOf(W), s = W?.pro ? packed() : kept, now = s?.pro && s.pro.stage !== 'done' ? { s, t: `${s.pro.first} ${s.pro.last}`, x: `${c ? `${c.name}, ` : ''}${s.season}, ${s.pro.tot.g} games` } : null;
  const ok = a === 'park' ? await SH.put('pro', now.s, now.t, now.x) : await SH.swap('pro', id, now);
  if (!ok) { shelving = false; toast('That did not work, and nothing has changed. There may be no room left on this device.'); return; }
  if (a === 'park') await SV.clearLocal(SV.PRO_KEY);
  W = null; location.reload();
}
function begin() {
  const seed = seedOf(), pick = a => a[Math.floor(Math.random() * a.length)];
  D = { step: 1, seed, first: '', last: '', g: 'M', pos: 'HB', state: 'NSW', town: pick(U.towns('NSW')), dad: null, mum: null, youth: [], n: 0, years: P.yearsOf(seed) }; D.dads = P.rollParents(seed, 'dad', hall()); D.mums = P.rollParents(seed, 'mum', hall()); D.hint = nameFor(rng(seedOf()), 'AUS', 'M').split(/ (.*)/); W = null; O = null;
}
// Your retired pro's child: the same world, some years on. The parent is already chosen.
function beginHeir() {
  const w = W, e = w.pro.end, h = NG.heir(w), side = e.g === 'F' ? 'mum' : 'dad', own = { k: 'own', nat: e.nat, name: e.name, own: { job: e.line, up: e.up, body: e.body || [0, 0] } }, last = w.pro.last, st = w.pro.state, town = w.pro.town;
  begin(); Object.assign(D, { heir: h, world: w, last, state: st, town, [side]: own, [side + 's']: [own] }); W = null;
}
async function growUp() {
  const d = D, w = d.world, kid = d.first.trim() || d.hint[0], L = [], told = []; NG.handOver(w); D = null; busy = true;
  const show = () => { $('#view').innerHTML = U.growing(kid, w.season, L); }; show(); await later(40);
  try {
    for (let i = 0; i < d.heir.wait; i++) { NG.summer(w); show(); await later(0); while (!NG.play(w, 5)) await later(0); L.unshift(NG.year(w, d.g, kid, d.heir.y - 18, told)); show(); await later(0); }
    NG.summer(w); w.uni.tp = null; P.create(w, { ...d, first: kid, last: d.last.trim() || d.hint[1] }); W = w; persist(true);
  } catch (x) { console.error(x); W = null; toast('Something went wrong there. Your old career is still saved.'); if (kept) open(kept); }
  busy = false; O = null; tab = 'home'; render();
}
async function born() {
  if (D.heir) return growUp();
  busy = true; $('#view').innerHTML = '<section class="intro"><h1>Turning 18</h1><p>Clubs are watching you.</p></section>'; await later(40);
  const w = buildWorld(D.seed, { mode: 'open' }); UNI.ensureUniverse(w); P.create(w, { ...D, first: D.first.trim() || D.hint[0], last: D.last.trim() || D.hint[1] }); W = w; D = null; O = null; busy = false; NEW.done('pro'); persist(true); render();
}

// ---------- the week ----------
// An Origin game you are picked for comes between your club game and the end of the week.
function finishWeek() { if (P.repDue(W)) { persist(); O = { kind: 'rep' }; return; } P.endWeek(W); persist(); next(); }
// After a Test: on to the next one you are picked for, if there is one.
function finishRep(test) { if (!test) return finishWeek(); if (W.pro.q[0]?.k === 'rep') W.pro.q.shift(); if (P.tour(W)) W.pro.q.unshift({ k: 'rep' }); persist(); next(); }
async function sim(to) {
  if (busy) return; busy = true; stop = false; O = { kind: 'simming', n: 0 }; render(); const s0 = W.season, from = P.simFrom(W); let n = 0, rep = false;
  while (!stop && W.phase !== 'post' && W.season === s0 && n < 60) {
    await later(20); const g = P.game(W); if (g?.fix) { W.pro.role = g.sel.role; P.endMatch(W, P.runOut(W, P.startMatch(W))); if (g.fix.cup) { W.pro.q = W.pro.q.filter(x => x.k !== 'after'); continue; } }
    W.pro.q = W.pro.q.filter(x => x.k !== 'after'); if (['next', 'one', 'origin'].includes(to) && P.repDue(W)) { rep = true; break; } P.endWeek(W); n++;
    if (to !== 'next') W.pro.q = W.pro.q.filter(x => x.k !== 'event' || big(x.id));
    if (W.pro.q.length || P.simStop(W, to, n, from)) break; O = { kind: 'simming', n }; render();
  }
  busy = false; persist(); next(); if (rep && !O) O = { kind: 'rep' }; render();
}
const big = id => { const e = P.eventOf(id); return !!e.once || !e.w; };

// ---------- taps ----------
const DO = {
  rite() { O = { kind: 'rite', shut: 1 }; }, riteset(k) { if (k === 'off') RITE.stop(W); else RITE.start(W, k); O = null; persist(); },
  look() { O = { kind: 'look', shut: 1 }; }, lookset(v) { const [i, k] = v.split('.').map(Number), L = LOOK.clean(W.pro.look); L[i] = k; W.pro.look = P.me(W).look = LOOK.clean(L); O.near = i === 1 || i === 3 || i === 0; persist(); },
  rules() { O = { kind: 'rules', shut: 1 }; }, keeps() { O = { kind: 'keeps', shut: 1 }; },
  nines() { if (NN.due(W)) O = { kind: 'nines', shut: 1 }; }, nine(v) {
    if (v === 'done' || v === 'skip') { if (v === 'skip') NN.skip(W); O = null; persist(); return; }
    const n = NN.state(W); if (v === 'next') NN.next(W); else if (NN.WAYS[v]) NN.enter(W, v); else if (n && NN.choose(W, +v) !== null && n.end !== undefined) { const e = NN.reward(n); P.give(W, e, 'nines'); O.fx = U.fxOf(W, e); if (n.end === 3) P.log(W, 'Won the Nines.'); }
    $('#overlay .sheet')?.scrollTo(0, 0); persist();
  },
  rehab(id) { if (RH.pick(W, id)) persist(); },
  chat() { O = { kind: 'chat', shut: 1 }; }, chatsay(i) { if (CH.answer(W, +i)) persist(); },
  show() { O = { kind: 'show', shut: 1 }; }, showname(i) { if (SW.start(W, +i)) persist(); }, showguest(v) { O.guest = v; O.back = { kind: 'show', shut: 1 }; }, showgo(k) { const r = SW.episode(W, O.guest, k); if (r) { O = { kind: 'show', shut: 1, r }; persist(); } },
  showstop() { O = { kind: 'confirm', shut: 1, t: 'End the show?', x: `"${W.pro.show.n}" stops for good, and the listeners go with it.`, yes: 'showend', label: 'End it', danger: 1, back: { kind: 'show', shut: 1 } }; }, showend() { SW.stop(W); O = null; persist(); },
  shelf(v) { shelf(v); }, resume() { open(kept); next(); }, new() { begin(); }, coach() { flush().then(() => { try { localStorage.setItem('rlm.mode', ''); } catch {} location.reload(); }); },
  heir() { beginHeir(); }, back() { if (D.step === 1) { const w = D.world; D = null; if (w) W = w; else if (kept) W = null; } else D.step--; }, next() { if (D.step < 8) D.step++; else return born(); },
  g(v) { D.g = v; D.hint = nameFor(rng(seedOf()), P.homeNat(D.state), v).split(/ (.*)/); }, pos(v) { D.pos = v; D.arch = null; }, arch(v) { D.arch = v; }, other(v) { D.other = v; }, state(v) { D.state = v; D.town = U.towns(v)[0]; D.dad = D.mum = null; D.dads = P.rollParents(D.seed, 'dad', hall(), v); D.mums = P.rollParents(D.seed, 'mum', hall(), v); D.hint = nameFor(rng(seedOf()), P.homeNat(v), D.g).split(/ (.*)/); }, town() { const L = U.towns(D.state); D.town = L[(L.indexOf(D.town) + 1) % L.length]; },
  dad(i) { D.dad = D.dads[+i]; }, mum(i) { D.mum = D.mums[+i]; }, reroll(side) { D.n++; D[side + 's'] = P.rollParents(`${D.seed}|${D.n}`, side, D.n % 3 ? [] : hall(), D.state); D[side] = null; }, youth(i) { D.youth[D.step - 5] = +i; if (D.step < 8) D.step++; }, // the last one waits for Turn 18
  anyname() { [D.first, D.last] = nameFor(rng(seedOf()), P.homeNat(D.state), D.g).split(/ (.*)/); }, allfx() { allFx = true; },
  sign(i) { const first = W.pro.stage === 'offers'; P.sign(W, +i); if (!first) W.pro.q.shift(); persist(); toast(first ? `Welcome to ${P.clubOf(W).name}.` : 'Signed.'); next(); },
  askfor(c) { O = { ...(O || {}), ask: O?.ask === c ? null : c, msg: '' }; }, push(v) { const [i, k] = v.split('.'), r = P.push(W, +i, k); O = { ...(O || {}), msg: r.t, no: !r.ok }; persist(); }, wait() { W.pro.q.shift(); W.pro.offers = null; persist(); next(); }, stay() { W.pro.q.shift(); W.pro.offers = null; delete W.pro.f.market; persist(); next(); },
  span(v) { span = v; },
  tab(v) { tab = v; allFx = false; O = null; scrollTo(0, 0); }, focus(v) { W.pro.plan.focus = v; persist(); }, life(v) { W.pro.plan.life = v; persist(); },
  play() { const g = P.game(W); if (!g?.fix) return; PV.warm(); W.pro.role = g.sel.role; const M = P.startMatch(W); O = { kind: 'match', M }; if (!P.toMoment(W, M)) O = { kind: 'result', s: P.endMatch(W, M) }; },
  job(v) { O = { kind: 'job', job: O?.job === v ? null : v }; if (O.job) SV.loadLocal().then(s => { coaching = s?.userClub ? { club: W.clubs[s.userClub]?.name || '', season: s.season, s } : null; render(); }); },
  takejob(v) { busy = true; const pro = packed(); SEC.takeOver(W, v); const s = SV.pack(W); (coaching?.s && !SH.full('coach') ? SH.put('coach', coaching.s, coaching.club || 'A coaching career', String(coaching.season)) : Promise.resolve()).then(() => SV.saveLocal(pro, SV.PRO_KEY)).then(() => SV.saveLocal(s)).then(ok => { if (!ok) { busy = false; open(pro); toast('There was no room to save the new career.'); render(); return; } W = null; try { localStorage.setItem('rlm.coach', s.uni?.you?.n || ''); localStorage.setItem('rlm.mode', ''); } catch {} location.reload(); }); return 'async'; },
  repplay() { PV.warm(); const M = P.startRep(W); O = { kind: 'match', M }; if (!P.toMoment(W, M)) { O = { kind: 'result', s: P.endMatch(W, M) }; persist(); } },
  repsim() { const M = P.startRep(W); P.runOut(W, M); O = { kind: 'result', s: P.endMatch(W, M) }; persist(); }, repdone(v) { finishRep(v === 'test'); }, cupdone() { persist(); next(); },
  pov(v) { PV.want(v === 'on'); O.seen = 0; },
  moment(i) {
    if (Date.now() - O.at < 350) return; const eyes = PV.live() && !O.M.now.plan, o = P.play(W, O.M, +i);
    if (eyes) { busy = true; PV.play(+i, o).then(() => { busy = false; DO.played(o); render(); }); return 'async'; } DO.played(o);
  }, played(o) {
    $('#overlay .sheet')?.scrollTo(0, 0); O.at = Date.now(); // a play that is still alive goes straight to its next choice
    if (!o.more) { O.last = o; return; } O.last = null; O.prev = o; if (!P.toMoment(W, O.M)) { O = { kind: 'result', s: P.endMatch(W, O.M) }; persist(); }
  }, sig() { O.M.armed = O.M.armed ? 0 : 1; }, playon() { O.last = null; O.prev = null; O.at = Date.now(); $('#overlay .sheet')?.scrollTo(0, 0); if (!P.toMoment(W, O.M)) { O = { kind: 'result', s: P.endMatch(W, O.M) }; persist(); } },
  kick() { if (Date.now() - O.at < 350) return 'async'; O.tee?.shoot(); $('[data-p=kick]')?.setAttribute('disabled', ''); $('[data-p=kickauto]')?.setAttribute('disabled', ''); return 'async'; }, kickauto() { DO.kicked(); }, kicked(ok) { DO.played(P.kicked(W, O.M, ok)); },
  simrest() { const M = O.M; P.play(W, M, P.auto(W, M)); P.runOut(W, M); O = { kind: 'result', s: P.endMatch(W, M) }; persist(); },
  week() { finishWeek(); }, choose(i) { const o = P.choose(W, +i); if (o) O = { kind: 'outcome', o }; else next(); persist(); },
  moves() { O = { kind: 'moves', shut: 1 }; }, move(v) { if (P.startMove(W, v)) next(); }, archs() { O = { kind: 'archs', shut: 1 }; }, setarch(v) { P.setArch(W, v); persist(true); O = null; toast(`${P.archOf(W).n}. It suits you.`); },
  allnew() { NEW.done('pro'); DO.tab('more'); setTimeout(() => document.getElementById('newlist')?.scrollIntoView(), 60); },
  seennew() { NEW.done('pro'); }, pic(k) { const o = k === 'page' ? O.s.page : k === 'flag' ? CARD.flag(W, W.pro.review.club) : CARD.pro(W); if (o) O = { kind: 'pic', o, shut: 1, back: k ? O : null }; }, drills() { O = { kind: 'drills', shut: 1 }; }, drill(id) { O = { kind: 'drills', id, shut: 1, run: 1 }; }, tips() { O = { kind: 'tips', shut: 1 }; }, tip(v) { TP.tip(W, P.compId(W), v); persist(); }, power() { O = { kind: 'power', shut: 1 }; }, trophies() { TR.award(W); O = { kind: 'trophies', shut: 1 }; }, abilities() { O = { kind: 'abilities', shut: 1, view: W.pro.ab.own.length ? 'mine' : 'learn' }; }, moneyview(v) { O.view = v; }, own(id) { if (SP.buy(W, id)) persist(); }, sell(id) { if (SP.sell(W, id)) persist(); }, save(v) { if (SP.save(W, +v)) persist(); }, abview(v) { O.view = v; }, mix(v) { if (P.mix(W, v)) { persist(); O.view = 'mine'; toast(`${P.combos().find(c => c.id === v).n}. Two abilities, one slot.`); } }, unmix(v) { if (P.unmix(W, v)) persist(); }, buy(v) { if (P.buy(W, v)) persist(); }, equip(v) { if (P.equip(W, v)) persist(); }, people() { O = { kind: 'people', shut: 1 }; }, hire(v) { if (P.hire(W, v)) persist(); },
  msim(v) { const M = O.M; O.prev = null; O.last = null; const at = { skip: M.m.clock + 1, half: 2400, late: 3900 }[v]; if (!P.simTo(W, M, at)) { O = { kind: 'result', s: P.endMatch(W, M) }; persist(); } }, after(i) { const o = P.answerAfter(W, +i); if (o.txt) O = { kind: 'outcome', o: { ...o, t: 'In front of the cameras' } }; else { toast(o.ch.map(([k, v]) => `${k} ${v > 0 ? 'up' : 'down'}`).join(', ') || 'Said.'); next(); } persist(); },
  race() { O = { kind: AW.nightReady(W) ? 'night' : 'race', shut: 1 }; }, night() { O = { kind: 'night', shut: 1 }; }, stat(v) { O.stat = v; }, envelope() { O.step = (O.step || 0) + 1; if (O.step >= AW.nightSteps(W.aw.c).length - 1) { W.aw.open = 1; persist(); } $('#overlay .sheet')?.scrollTo(0, 0); }, nightdone() { if (W.pro.q[0]?.k === 'night') W.pro.q.shift(); persist(); next(); },
  nextq() { W.pro.q.shift(); persist(); next(); }, close() { if (O?.shut) O = O.back || null; else next(); },
  simmenu() { O = { kind: 'simmenu', shut: 1 }; }, sim(v) { sim(v); return 'async'; }, simstop() { stop = true; },
  nextseason() { P.newSeason(W); persist(); next(); }, askretire() { O = { kind: 'confirm', shut: 1, t: 'Retire?', x: 'This ends your career for good.', yes: 'retire', label: 'Retire', danger: 1 }; }, retire() { finish('You chose the moment yourself.'); },
  asknew() { O = { kind: 'confirm', shut: 1, t: 'Start a new pro?', x: 'The current career will be replaced as soon as your new player turns 18. To keep it, go back and put it away first.', yes: 'new', label: 'Start again', danger: 1 }; },
  theme(v) { try { v ? localStorage.setItem('rlm.theme', v) : localStorage.removeItem('rlm.theme'); } catch {} applyTheme(); },
  export() { SV.exportString(packed()).then(t => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain' })); a.download = `be-a-pro-${W.season}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-p]'); if (!b || b.disabled) return; clearTimeout(toastT); $('#toast').hidden = true; // the next tap puts a message away
  const [k, v] = b.dataset.p.split(/:(.*)/); if (busy && k !== 'simstop') return;
  const f = document.activeElement?.dataset?.p, r = DO[k]?.(v); if (r === 'async' || busy) return; render();
  if (f) document.querySelector(`[data-p="${CSS.escape(f)}"]`)?.focus({ preventScroll: true });
});
document.addEventListener('input', e => {
  if (!D || !['p-first', 'p-last'].includes(e.target.id)) return; D[e.target.id === 'p-first' ? 'first' : 'last'] = e.target.value;
  const n = document.querySelector('[data-p="next"]'); if (n) n.disabled = !(D.first.trim() && D.last.trim());
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'p-file') return; const f = e.target.files[0]; if (!f) return;
  try { const s = await SV.importString(await f.text()); if (!s.pro) throw new Error('That is a save from the coach\'s game.'); open(s); persist(true); next(); toast('Career loaded.'); } catch (x) { toast(x.message); } render();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && O?.shut) { O = null; render(); } });

// The phone's back gesture: back a step while creating, put a sheet away, or return to Home. A match or a decision stays open.
initBack(() => !!D || (W?.pro?.stage === 'play' && (!!O || tab !== 'home')), () => { if (busy) return; if (D) DO.back(); else if (O) { if (O.shut) O = null; } else tab = 'home'; render(); });

applyTheme();
SV.loadLocal(SV.PRO_KEY).then(s => { if (s?.pro) { kept = s; try { open(s); if (W.pro.stage === 'play') next(); saved = 'Saved in this browser.'; } catch (x) { console.error(x); W = null; } } render(); });
