// Plays highlight clips over the match screen: the stage, the clock, captions, and the switch between 2D and 3D.
// app.js decides when a clip plays and supplies the buttons; this file never touches the match itself.
import { buildClip, kits, weight, title } from './highlights.js?v=20261224125157';
import { create2D } from './pitch2d.js?v=20261224125157';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const KEY = 'rlm.hl';
let P = null;
export function prefs() {
  if (P) return P;
  let s = {}; try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
  P = { mode: ['off', '2d', '3d'].includes(s.mode) ? s.mode : calm.matches ? 'off' : '3d', scores: !!s.scores, cam: s.cam === 'behind' ? 'behind' : 'tv' };
  return P;
}
export function setPref(k, v) { prefs()[k] = v; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} if (k === 'mode' && v === '3d') warm(); }

let load3 = null; // the 3D code is about 140 KB, so it is fetched only for people who use it
const get3D = () => (load3 ||= import('./pitch3d.js?v=20261224125157').catch(e => { load3 = null; throw e; }));
export const warm = () => { if (prefs().mode === '3d') get3D().catch(() => {}); };

// The plays worth showing. all = every big moment, otherwise only points and tries turned down.
export const wanted = (k, scores = prefs().scores) => weight(k) >= (scores ? 2 : 1);
export const reel = (m, scores) => m.hist.filter(k => wanted(k, scores));
export { weight, title };

let A = null; // what is on screen now
export const active = () => A;
const el = id => document.getElementById(id);

export function play({ m, W, plays, live = false, onScore, onChange, onEnd, onFail, onSound }) {
  stop();
  const [h, a] = m.t.map(t => W.clubs[t.clubId]);
  A = { m, plays, i: 0, live, onScore, onChange, onEnd, onFail, onSound, again: null, seen: false, kit: kits(h, a), names: [h.short, a.short], t: 0, mark: 0, paused: false, clip: null, view: null, last: 0, raf: 0, ready: false, wait: 0 };
  const match = document.querySelector('.sheet.match'), s = document.createElement('div');
  s.className = 'hl'; s.id = 'm-hl'; s.dataset.noswipe = ''; s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Match highlight');
  s.innerHTML = '<div class="hl-pitch" id="hl-pitch"></div><p class="hl-tag" id="hl-tag"></p><span class="hl-name" id="hl-name" hidden></span><div class="hl-flash" id="hl-flash" hidden></div><p class="hl-cap" id="hl-cap" aria-live="polite"></p><div class="hl-bar"><i id="hl-bar"></i></div>';
  match.append(s); match.classList.add('hl-on'); A.el = s;
  A.ro = new ResizeObserver(() => place()); for (const q of [match, el('m-ctl'), match.querySelector('.mhead')]) if (q) A.ro.observe(q);
  onChange?.(); place(); next(0);
}
// Sits between the scoreboard and the controls on a phone, and over the right-hand column on a wide screen.
function place() {
  if (!A) return;
  const match = A.el.parentElement, body = match.querySelector('.mbody').getBoundingClientRect(), head = match.querySelector('.mhead').getBoundingClientRect(), ctl = el('m-ctl').getBoundingClientRect(), full = match.getBoundingClientRect();
  const wide = getComputedStyle(match).display === 'grid', top = wide ? match.querySelector('.bar').getBoundingClientRect().bottom : head.bottom;
  const box = wide ? { left: body.left, width: body.width, top, height: full.bottom - top } : { left: full.left, width: full.width, top, height: Math.max(180, ctl.top - top) };
  for (const k in box) A.el.style[k] = `${Math.round(box[k])}px`;
  const w = Math.round(box.width), hh = Math.round(box.height); if (A.view && w && hh) { A.view.resize(w, hh, Math.min(devicePixelRatio || 1, 2)); if (A.ready) draw(); }
}
async function mount() { // put up the 2D or 3D view
  const a = A, mode = prefs().mode === '3d' ? '3d' : '2d'; a.ready = false; a.view?.dispose(); a.view = null;
  const c = document.createElement('canvas'); el('hl-pitch').replaceChildren(c); c.setAttribute('aria-hidden', 'true');
  let v = null;
  if (mode === '3d') {
    el('hl-tag').textContent = 'Loading 3D…';
    try { const mod = await get3D(); if (A !== a || !c.isConnected) return false; v = mod.create3D(c, { onLost: () => { if (A === a && a.view === v) flat(); } }); v.view = prefs().cam; }
    catch (e) { console.warn(e); if (A !== a || !c.isConnected) return false; flat(); return false; }
  } else { await document.fonts?.load?.('800 12px Archivo').catch(() => {}); if (A !== a || !c.isConnected) return false; v = create2D(c); }
  a.view = v; return true;
}
function flat() { setPref('mode', '2d'); A.onFail?.(); A.onChange?.(); remount(); } // no 3D on this device: carry on in 2D
async function remount() { const a = A; if (!(await mount()) || A !== a) return; show(); }
function show() {
  const a = A; a.view.load(a.clip, a.kit, a.names); a.ready = true; place(); tag(); draw(); a.last = 0; cancelAnimationFrame(a.raf); if (!a.paused) a.raf = requestAnimationFrame(tick);
}
const minute = k => `${Math.floor(k.c / 60) + 1}'`;
const tag = () => { const k = A.clip.k; if (A.again) { el('hl-tag').textContent = 'Replay'; return; } el('hl-tag').textContent = A.live ? `Highlight · ${minute(k)}` : `${A.plays.length > 1 ? `${A.i + 1} of ${A.plays.length} · ` : ''}${minute(k)}`; };
async function next(i) {
  const a = A; let clip = null;
  for (; i < a.plays.length && !clip; i++) { try { clip = buildClip(a.m, a.plays[i]); } catch (e) { console.warn('highlight', e); } if (clip) break; }
  if (!clip) return end();
  Object.assign(a, { i, clip, t: 0, mark: 0, wait: 0, again: null, seen: false }); flash(null); a.onScore?.(a.plays[i].sc); a.onChange?.();
  if (!a.view) { if (!(await mount()) || A !== a) return; }
  show();
}
function tick(now) {
  const a = A; if (!a || a.paused || !a.ready) return;
  const real = a.last ? (now - a.last) / 1000 : 0, dt = Math.min(0.05, real); a.last = now;
  a.slow = real > 0.034 ? (a.slow || 0) + 1 : Math.max(0, (a.slow || 0) - 0.5); if (a.slow > 40 && a.view.calm && a.eased !== a.view) { a.eased = a.view; a.view.calm(1); } // a slower phone: drop shadows and extra pixels before frames
  const re = a.clip.re;
  if (a.again) { a.again.t += dt * 0.55; if (a.again.t >= re.b) return over(); draw(); a.raf = requestAnimationFrame(tick); return; }
  if (re && !a.seen && a.t + dt >= re.at) { a.t = re.at; a.seen = true; a.again = { t: re.a }; flash(null); tag(); a.onChange?.(); draw(); a.raf = requestAnimationFrame(tick); return; }
  a.t += dt;
  if (a.t >= a.clip.dur) { a.t = a.clip.dur; a.wait += dt; if (a.wait > 0.5) return next(a.i + 1); }
  draw(); if (A === a) a.raf = requestAnimationFrame(tick);
}
function over() { const a = A; a.again = null; a.last = 0; tag(); a.onChange?.(); draw(); if (A === a && !a.paused) { cancelAnimationFrame(a.raf); a.raf = requestAnimationFrame(tick); } } // the replay is done: back to the match
function draw() {
  const a = A, L = a.clip.marks;
  while (!a.again && a.mark < L.length && L[a.mark].t <= a.t + 1e-3) fire(L[a.mark++]);
  const n = a.view.draw(a.again ? a.again.t : a.t, !!a.again), name = el('hl-name');
  if (n && n.y > 40 && !a.flashOn) { name.hidden = false; if (name.textContent !== n.name) name.textContent = n.name; name.style.transform = `translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px) translate(-50%,-100%)`; } else name.hidden = true;
  el('hl-bar').style.transform = `scaleX(${a.t / a.clip.dur})`;
}
function fire(k) {
  A.onSound?.(k, A.clip.k.poss); if (k.kind === 'sfx') return;
  if (k.sc) A.onScore?.(k.sc);
  if (k.txt && k.kind !== 'note') el('hl-cap').textContent = k.txt;
  const c = A.kit[A.clip.k.poss];
  if (k.kind === 'try') flash('Try', c); else if (k.kind === 'notry') flash('No try'); else if (k.kind === 'flash') flash(k.big, k.big === '40/20' ? c : null); else if (k.kind === 'goalcam' || k.kind === 'say') flash(null);
}
function flash(txt, c) {
  const f = el('hl-flash'); if (!f) return; A.flashOn = !!txt; f.hidden = !txt; if (!txt) return;
  f.textContent = txt; f.style.background = c ? c.body : '#17171a'; f.style.color = c ? c.ink : '#fff';
}
export function pause(on = !A?.paused) {
  if (!A) return; A.paused = on; A.last = 0; cancelAnimationFrame(A.raf); if (!on && A.ready) A.raf = requestAnimationFrame(tick); A.onChange?.();
}
export const skip = () => { if (A?.again) over(); else if (A) next(A.i + 1); };
export function setMode(v) { setPref('mode', v); if (!A) return; if (v === 'off') return end(); A.onChange?.(); if (A.clip) remount(); }
export function setCam(v) { setPref('cam', v); if (A?.view) { A.view.view = v; if (A.ready) draw(); } A?.onChange?.(); }
function end() { const f = A?.onEnd; stop(); f?.(); }
export function stop() {
  if (!A) return; const a = A; A = null; cancelAnimationFrame(a.raf); a.ro.disconnect(); a.view?.dispose(); a.el.parentElement?.classList.remove('hl-on'); a.el.remove();
}
