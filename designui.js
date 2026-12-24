// The play designer: tap players in the order they get the ball, drag anyone to draw where they run. Rules live in design.js.
import * as DZ from './design.js?v=20261224004041';
import * as PLAN from './plan.js?v=20261224004041';
import { edgeOf } from './playbook.js?v=20261224004041';
import { kits } from './highlights.js?v=20261224004041';
import { esc } from './lifeui.js?v=20261224004041';

const B = DZ.BOX, U = 10, W0 = (B.x1 - B.x0) * U, H0 = (B.y1 - B.y0) * U;
const X = x => Math.round((x - B.x0) * U * 10) / 10, Y = y => Math.round((B.y1 - y) * U * 10) / 10;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const mans = (W, s) => W.players[(W.clubs[W.userClub].sheet || [])[s]];
const sur = p => (p ? p.name.split(' ').slice(1).join(' ') || p.name : '');
const who = (W, s) => sur(mans(W, s)) || `Number ${s + 1}`;
const list = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);

// ---------- the picture ----------
const head = (a, b, k) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], t = [b[0] + u[0] * 0.9, b[1] + u[1] * 0.9], w = 0.85; return `<path class="${k}" d="M${X(t[0])} ${Y(t[1])}L${X(b[0] - u[0] * 0.7 - u[1] * w)} ${Y(b[1] - u[1] * 0.7 + u[0] * w)}L${X(b[0] - u[0] * 0.7 + u[1] * w)} ${Y(b[1] - u[1] * 0.7 - u[0] * w)}Z"/>`; };
function routes(d) {
  const dec = DZ.decoys(d), L = d.path.length ? DZ.legs(d) : [];
  return `${Object.keys(d.run).map(Number).map(s => { const a = DZ.START[s], b = d.run[s], k = dec.includes(s) ? 'dec' : 'run'; return `<path class="${k}" d="M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}"/>${head(a, b, k + 'h')}`; }).join('')}
  ${L.map(g => `<path class="pass" d="M${X(g.from[0])} ${Y(g.from[1])}L${X(g.get[0])} ${Y(g.get[1])}"/><circle class="catch" cx="${X(g.get[0])}" cy="${Y(g.get[1])}" r="4"/>`).join('')}`;
}
const turf = () => `<rect class="turf" width="${W0}" height="${H0}"/>${[-10, 0, 10].map(y => `<path class="ln" d="M0 ${Y(y)}H${W0}"/>`).join('')}`;
const kit = W => kits(W.clubs[W.userClub], W.clubs[W.userClub])[0];
export const thumb = (W, d) => { const k = kit(W); return `<svg class="dzt" viewBox="0 0 ${W0} ${H0}" aria-hidden="true">${turf()}${routes(d)}${[8, ...Object.keys(d.run).map(Number)].map(s => `<circle cx="${X(DZ.START[s][0])}" cy="${Y(DZ.START[s][1])}" r="13" fill="${k.body}" stroke="#fff" stroke-width="3"/>`).join('')}</svg>`; };
function field(W, O) {
  const d = O.d, k = kit(W), dec = DZ.decoys(d);
  const say = s => { const i = d.path.indexOf(s); return `${s + 1}, ${who(W, s)}. ${s === 8 ? 'Starts with the ball' : i >= 0 ? `Gets the ball ${['first', 'second', 'third', 'fourth'][i]}` : dec.includes(s) ? 'Decoy' : 'Not in the play'}`; };
  return `<svg class="dzf" data-noswipe viewBox="0 0 ${W0} ${H0}" role="group" aria-label="The play, attacking up the screen">
  ${turf()}<g id="dz-def">${DZ.WALL.map(x => `<circle class="foe" cx="${X(x)}" cy="${Y(DZ.LINE)}" r="9"/>`).join('')}</g><g id="dz-routes">${routes(d)}</g>
  ${Object.keys(DZ.START).map(Number).map(s => { const on = s === 8 || d.run[s], i = d.path.indexOf(s); return `<g class="man${on ? ' on' : ''}${O.sel === s ? ' sel' : ''}" data-man="${s}" transform="translate(${X(DZ.START[s][0])} ${Y(DZ.START[s][1])})" ${s === 8 ? 'role="img"' : `role="button" tabindex="0" aria-pressed="${O.sel === s}"`} aria-label="${esc(say(s))}"><circle r="17" fill="${k.body}" stroke="${on ? '#fff' : k.trim}"/><text fill="${k.ink}" y="6">${s + 1}</text>${i >= 0 ? `<g class="ord" transform="translate(14 -14)"><circle r="8.5"/><text y="4">${i + 1}</text></g>` : ''}</g>`; }).join('')}
  <ellipse id="dz-ball" cx="${X(0.3)}" cy="${Y(-0.1)}" rx="7" ry="5"/></svg>`;
}

// ---------- what it says about your play ----------
export function judge(W, d, foe) {
  const c = DZ.compile(d), s = DZ.shape(d), z = d.path.at(-1), p = mans(W, z), from = d.path.length > 1 ? mans(W, d.path.at(-2)) : mans(W, 8);
  const own = p ? c.use.reduce((a, k) => a + p.attr[k], 0) / 2 : 10, feed = from ? from.attr.pass : 10;
  return { c, s, fit: own, foe: foe ? (foe[c.beats[0]] === c.beats[1] ? 1 : foe[c.fails[0]] === c.fails[1] ? -1 : 0) : 0, v: edgeOf(c, { skill: own * 0.6 + feed * 0.4 - 12, foe: foe || {} }) + Math.log(c.lb) * 0.3 };
}
const STYLE = { 'defence:rush': 'a rushing defence', 'defence:drift': 'a drifting defence', 'ruck:clean': 'sides who don\'t slow the ruck', 'ruck:wrestle': 'sides who wrestle in the ruck' };
function verdict(W, d, foe, opp) {
  if (!d.path.length) return '';
  const j = judge(W, d, foe), risk = j.c.err < 1 ? ['Low', 'good'] : j.c.err < 1.26 ? ['Medium', ''] : ['High', 'bad'], shape = j.s.q >= 0.12 ? ['Sharp', 'good'] : j.s.q > -0.04 ? ['Decent', ''] : ['Rough', 'bad'], fit = j.fit >= 15.5 ? ['Made for it', 'good'] : j.fit >= 13 ? ['Can do it', ''] : ['Not a natural', 'bad'];
  const z = d.path.at(-1), cell = (l, [t, k]) => `<div><dt>${l}</dt><dd class="${k}">${t}</dd></div>`;
  return `<dl class="dzv">${cell('Shape', shape)}${cell(esc(who(W, z)), fit)}${cell('Risk', risk)}</dl>
  <p class="dzs"><b>Good against</b> ${STYLE[j.c.beats.join(':')]}. <b>Struggles against</b> ${STYLE[j.c.fails.join(':')]}.${j.foe ? ` <span class="${j.foe > 0 ? 'good' : 'bad'}">${j.foe > 0 ? `Suits ${esc(opp)} this week.` : `${esc(opp)} defend this well.`}</span>` : ''}</p>
  ${j.s.tip ? `<p class="dzs sub">Tip: ${esc(j.s.tip)}</p>` : ''}`;
}
const chainText = (W, d) => { const D = DZ.decoys(d); return `<b>${d.path.length ? esc([8, ...d.path].map(s => who(W, s)).join(' › ')) : 'Tap who gets the ball'}</b><span class="sub">${!d.path.length ? D.length ? 'Now tap the player who gets the ball.' : 'Drag a player to draw where they run.' : D.length ? `${esc(list(D.map(s => who(W, s))))} ${D.length > 1 ? 'run as decoys' : 'runs as a decoy'}.` : d.path.length < 2 ? 'Tap another player to pass it on. Drag anyone to draw a run.' : 'Drag anyone else to make them a decoy.'}</span>`; };

export function sheet(W, O, foe, opp) {
  const d = O.d, s = O.sel, cur = s != null && d.run[s] ? DZ.lineOf(d)(s) : '', inPath = d.path.includes(s), L = PLAN.ensure(W).mine || [];
  if (O.full) return `<div class="pc"><h1>Saved: ${esc(O.full.n)}</h1><p>Your side practises two plays at a time. Which one makes way?</p><div class="list">${(W.clubs[W.userClub].tac.plays || []).map(k => `<button class="row" data-dz="swap" data-v="${k}"><span class="grow"><b>${esc(PLAN.book(W)[k]?.n || k)}</b><span class="sub">${Math.round(PLAN.known(W, k) * 100)}% learned</span></span><span aria-hidden="true">›</span></button>`).join('')}</div><div class="actions"><button class="btn alt" data-dz="later">Keep both, practise mine later</button></div></div>`;
  return `<div class="pc dz"><h1>${d.id ? 'Change your play' : 'Design a play'}</h1>
  <p class="dzc" role="status">${chainText(W, d)}</p>
  ${field(W, O)}
  <div class="dztools"><button data-dz="idea">Give me an idea</button><button data-dz="undo" ${O.was?.length ? '' : 'disabled'}>Undo</button><button data-dz="clear" ${Object.keys(d.run).length ? '' : 'disabled'}>Start again</button></div>
  ${d.path.length ? '' : '<p class="sub dzs">Tap a second player and the ball goes on to them. Your side runs the play both ways: on the left, the matching players swap in.</p>'}
  ${s != null && d.run[s] ? `<section class="dzsel" aria-label="${esc(who(W, s))}"><div class="dzwho"><b>${s + 1} ${esc(who(W, s))}</b><div class="dzrow">${inPath ? '<button class="link" data-dz="decoy">Make decoy</button>' : `<button class="link" data-dz="ball" ${d.path.length >= 4 ? 'disabled' : ''}>Give the ball</button>`}<button class="link" data-dz="drop">Take out</button></div></div><div class="seg seg3" role="group" aria-label="Where they run">${Object.entries(DZ.LINES).map(([k, l]) => `<button data-dz="line" data-v="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div></section>` : ''}
  ${verdict(W, d, foe, opp)}
  ${d.path.length ? `<label class="dzn"><span class="sub">Name</span><input type="text" id="dzname" maxlength="24" value="${esc(d.n)}" placeholder="${esc(DZ.freshName(L))}" autocomplete="off" enterkeyhint="done"></label>` : ''}
  ${d.id ? '<button class="link danger-text dzdel" data-dz="delete">Delete this play</button>' : ''}
  <div class="actions dock">${O.sure ? '<button class="btn danger" data-dz="yes">Delete it</button><button class="btn alt" data-dz="no">Keep it</button>' : `<button class="btn alt" id="dz-go" data-dz="watch" ${d.path.length ? '' : 'disabled'}>Watch it</button><button class="btn" data-dz="save" ${d.path.length ? '' : 'disabled'}>Save play</button>`}</div></div>`;
}

// The list on the Set plays page.
export function mineCard(W, foe) {
  const L = PLAN.ensure(W).mine || [], on = W.clubs[W.userClub].tac?.plays || [];
  return `<section class="card"><h2>Your own plays</h2>${L.length ? `<ul class="pick plays mine">${L.map(d => {
    const j = judge(W, d, foe), kn = Math.round(PLAN.known(W, d.id) * 100), tp = PLAN.tape(W, d.id), run = on.includes(d.id);
    return `<li><button data-play="${d.id}" aria-pressed="${run}"><span class="ck" aria-hidden="true">${run ? '✓' : ''}</span><span class="grow"><b>${esc(d.n)}</b> ${j.foe > 0 ? '<span class="tag go">Suits this week</span>' : j.foe < 0 ? '<span class="tag">They defend it well</span>' : ''}<span class="sub">${esc([8, ...d.path].map(s => who(W, s)).join(' › '))}</span><span class="sub">${kn}% learned${tp >= 0.5 ? ', <span class="warn">rivals have seen it</span>' : tp >= 0.25 ? ', on some tapes' : ''}</span></span></button><button class="dzedit" data-design="${d.id}" aria-label="Change ${esc(d.n)}">${thumb(W, d)}<span>Change</span></button></li>`; }).join('')}</ul>` : '<p class="sub">Tap who gets the ball, drag where they run, then use it in your next match.</p>'}
  ${L.length < DZ.MAX ? `<div class="actions"><button class="btn${L.length ? ' alt' : ''}" data-design="new">Design a play</button></div>` : `<p class="sub">You have ${DZ.MAX} plays. Delete one to make room.</p>`}</section>`;
}

// ---------- changing it ----------
const open = O => O?.kind === 'design' && !O.full;
export const start = (W, id, back, kept) => { const d = id !== 'new' && (PLAN.ensure(W).mine || []).find(x => x.id === id); return { kind: 'design', id: id || 'new', back, d: d ? DZ.copy(d) : kept && !kept.id ? kept : DZ.blank(), sel: null, was: [] }; };
const mark = O => { O.was = [...(O.was || []), DZ.copy(O.d)].slice(-30); O.sure = false; };
export function tap(O, s) {
  if (s === 8) return 'The hooker starts with the ball. Tap who gets it next.';
  if (O.d.path.includes(s) || (O.d.run[s] && O.sel !== s)) { O.sel = O.sel === s ? null : s; return ''; } // already in the play: choose what to do with them
  if (O.d.path.length >= 4) return 'Four passes is the limit.';
  mark(O); DZ.addBall(O.d, s); O.sel = s; return '';
}
export function idea(W, O, foe) {
  const have = [O.d, ...(PLAN.ensure(W).mine || [])].map(d => d.path.join()), all = DZ.ideas().filter(d => !have.includes(d.path.join())).map(d => [d, judge(W, d, foe).v]).sort((a, b) => b[1] - a[1]).slice(0, 5); if (!all.length) return;
  const fresh = all.filter(([d]) => !(O.seen || []).includes(d.path.join())), from = fresh.length ? fresh : all, pick = from[Math.floor(Math.random() * Math.min(3, from.length))][0];
  if (!fresh.length) O.seen = []; O.seen = [...(O.seen || []), pick.path.join()];
  mark(O); O.d = { ...pick, id: O.d.id, n: O.d.n }; O.sel = null;
}
// Buttons in the sheet. Returns { msg, saved, gone } for app.js to act on.
export function act(W, O, k, v, foe) {
  const d = O.d, s = O.sel; stop();
  if (k === 'watch') return { watch: true };
  if (k === 'idea') { idea(W, O, foe); return { watch: true }; }
  if (k === 'undo') { if (O.was.length) O.d = { ...O.was.pop(), n: d.n }; O.sel = null; return {}; }
  if (k === 'clear') { mark(O); O.d = { ...DZ.blank(), id: d.id, n: d.n }; O.sel = null; return {}; }
  if (k === 'line') { mark(O); DZ.setRun(d, s, DZ.lineTo(s, v)); return {}; }
  if (k === 'decoy') { mark(O); DZ.setDecoy(d, s); return {}; }
  if (k === 'ball') { mark(O); DZ.addBall(d, s); return {}; }
  if (k === 'drop') { mark(O); DZ.drop(d, s); O.sel = null; return {}; }
  if (k === 'delete') { O.sure = true; return {}; }
  if (k === 'no') { O.sure = false; return {}; }
  if (k === 'yes') { PLAN.dropDesign(W, d.id); return { gone: true, msg: `${d.n} is out of the playbook.` }; }
  if (k === 'save') {
    const isNew = !d.id, id = PLAN.saveDesign(W, d); if (!id) return { msg: `You can keep ${DZ.MAX} plays. Delete one first.` };
    const n = PLAN.ensure(W).mine.find(x => x.id === id).n, on = W.clubs[W.userClub].tac.plays || [];
    if (on.includes(id) || !isNew) return { saved: true, msg: `${n} saved.` };
    if (PLAN.togglePlay(W, id)) return { saved: true, msg: `${n} saved. Your side is practising it.` };
    O.full = { id, n }; O.d = DZ.blank(); return { kept: true };
  }
  if (k === 'swap') { PLAN.togglePlay(W, v); PLAN.togglePlay(W, O.full.id); return { saved: true, msg: `Your side is practising ${O.full.n}.` }; }
  if (k === 'later') return { saved: true, msg: `${O.full.n} is saved with your plays.` };
  return {};
}

// ---------- watching it ----------
let raf = 0;
export function stop() {
  if (!raf) return; cancelAnimationFrame(raf); raf = 0;
}
export function watch(O, done) {
  stop(); const svg = document.querySelector('.dzf'); if (!svg || !O.d.path.length) return;
  const f = DZ.film(O.d), men = [...svg.querySelectorAll('.man')].map(g => [+g.dataset.man, g]), foes = [...svg.querySelectorAll('.foe')], ball = svg.querySelector('#dz-ball'), go = document.querySelector('#dz-go');
  svg.classList.add('playing'); if (go) go.textContent = 'Stop';
  // slower than life, so the passes are easy to follow. With reduced motion on, it steps through four still pictures.
  const slow = 1.3, t0 = performance.now(), end = f.dur * slow + 0.7;
  const tick = now => {
    let t = (now - t0) / 1000; if (!svg.isConnected) { raf = 0; return; }
    if (t >= end) { raf = 0; done?.(); return; }
    t = Math.min(f.dur, t / slow); if (calm.matches) t = Math.floor(t / f.dur * 4) / 4 * f.dur + f.dur / 8;
    for (const [s, g] of men) { const p = f.at(s, t); g.setAttribute('transform', `translate(${X(p[0])} ${Y(p[1])})`); }
    f.wall(t).forEach((p, i) => { foes[i].setAttribute('cx', X(p[0])); foes[i].setAttribute('cy', Y(p[1])); });
    const [b, by] = f.ballAt(t); ball.setAttribute('cx', X(b[0]) + (by == null ? 0 : 12)); ball.setAttribute('cy', Y(b[1]) - (by == null ? 0 : 12));
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
export const watching = () => !!raf;

// ---------- fingers ----------
// get(): the open sheet. paint(): redraw it. The nearest player to the finger is the one you meant, so small jerseys are easy to hit.
export function init(get, paint, toast) {
  let g = null, still = 0;
  const at = (svg, e) => { const m = svg.getScreenCTM().inverse(), x = m.a * e.clientX + m.e, y = m.d * e.clientY + m.f; return [x / U + B.x0, B.y1 - y / U]; };
  const near = (p, d) => {
    let best = null, bd = 3.4; const look = (s, q, tip, bias) => { const v = Math.hypot(q[0] - p[0], q[1] - p[1]) + bias; if (v < bd) { bd = v; best = { s, tip }; } };
    for (const s in DZ.START) look(+s, DZ.START[s], false, 0);
    for (const s in d.run) look(+s, d.run[s], true, 0.3); // the arrow head can be dragged too
    return best;
  };
  const live = () => { const O = get(); return open(O) ? O : null; };
  document.addEventListener('pointerdown', e => {
    const svg = e.target.closest?.('.dzf'), O = svg && live(); if (!O || !e.isPrimary) return;
    if (watching()) { stop(); paint(); still = performance.now() + 400; return; }
    const hit = near(at(svg, e), O.d); if (hit) g = { ...hit, id: e.pointerId, svg, x: e.clientX, y: e.clientY, on: false };
  });
  document.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return; const O = live(); if (!O) { g = null; return; }
    if (!g.on) {
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 9) return;
      if (g.s === 8) { g = null; toast('The hooker starts with the ball. Drag anyone else.'); return; }
      g.on = true; mark(O); O.sel = g.s; try { g.svg.setPointerCapture(e.pointerId); } catch {}
      g.svg.querySelectorAll('.man').forEach(m => m.classList.toggle('sel', +m.dataset.man === g.s)); g.svg.querySelector(`[data-man="${g.s}"]`).classList.add('on');
    }
    const p = at(g.svg, e); DZ.setRun(O.d, g.s, [p[0], p[1] + (e.pointerType === 'touch' ? 2.6 : 0)]); // keep the arrow clear of the finger
    g.svg.querySelector('#dz-routes').innerHTML = routes(O.d);
  });
  const end = e => { if (!g || e.pointerId !== g.id) return; const was = g; g = null; if (was.on) { still = performance.now() + 400; paint(); } };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  document.addEventListener('click', e => {
    const svg = e.target.closest?.('.dzf'), O = svg && live(); if (!O || performance.now() < still) return;
    const man = e.detail === 0 && e.target.closest('.man'), hit = man ? { s: +man.dataset.man } : near(at(svg, e), O.d); // detail 0: a screen reader or switch, not a finger
    if (!hit) { if (O.sel != null) { O.sel = null; paint(); } return; }
    const msg = tap(O, hit.s); paint(); if (msg) toast(msg);
  });
  document.addEventListener('keydown', e => {
    const m = e.target.closest?.('.dzf .man[role=button]'), O = m && live(); if (!O || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault(); const s = +m.dataset.man, msg = tap(O, s); paint(); if (msg) toast(msg); document.querySelector(`.dzf [data-man="${s}"]`)?.focus({ preventScroll: true });
  });
  document.addEventListener('input', e => { const O = live(); if (O && e.target.id === 'dzname') O.d.n = e.target.value; });
}
