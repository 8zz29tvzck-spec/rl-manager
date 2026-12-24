// The play designer. The whole play is always on the field. Three questions under it change it, and each answer is acted out.
// Rules live in design.js.
import * as DZ from './design.js?v=20261224163413';
import * as PLAN from './plan.js?v=20261224163413';
import { kits } from './highlights.js?v=20261224163413';
import { esc } from './lifeui.js?v=20261224163413';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const mans = (W, s) => W.players[(W.clubs[W.userClub].sheet || [])[s]];
const sur = p => (p ? p.name.split(' ').slice(1).join(' ') || p.name : '');
const who = (W, s) => sur(mans(W, s)) || `Number ${s + 1}`;
const JOB = { 0: 'Fullback', 1: 'Winger', 4: 'Winger', 2: 'Centre', 5: 'Five-eighth', 6: 'Halfback', 11: 'Second row', 9: 'Prop', 7: 'Prop', 12: 'Lock' };

// ---------- the field ----------
const SX = 10, TOP = 15.5, LOW = -17.5;
let SY = 11.5, H = (TOP - LOW) * SY;
// The field is as tall as the screen can spare, so the three questions fit under it without scrolling.
function size(w) { const land = innerWidth > innerHeight || innerWidth >= 900; SY = !w || land ? (w && innerHeight < 520 ? 10 : 11.5) : Math.max(8, Math.min(13.5, Math.max(228, Math.min(innerHeight - 438, innerHeight * 0.42)) / (TOP - LOW) * w / innerWidth)); H = (TOP - LOW) * SY; }
const boxOf = d => { const x0 = Math.min(-7, ...Object.entries(d.run).flatMap(([s, e]) => [DZ.START[s][0], e[0]]).map(x => x - 3)); return { x0, w: (33.5 - x0) * SX }; };
let x0 = -7;
const X = x => Math.round((x - x0) * SX * 10) / 10, Y = y => Math.round((TOP - y) * SY * 10) / 10;
const SHIRT = 'M-8-15Q0-9 8-15L20-7 14 3 10 0V15H-10V0L-14 3-20-7Z';
const turf = w => { let g = `<rect width="${w}" height="${H}" fill="#2c6a3d"/>`; for (let y = -15; y < 15; y += 10) g += `<rect y="${Y(y + 5)}" width="${w}" height="${5 * SY}"  fill="#327444"/>`;
  return `${g}<path d="M0 ${Y(0)}H${w}M0 ${Y(10)}H${w}M0 ${Y(-10)}H${w}" stroke="#ffffff66" stroke-width="2"/><path d="M${X(32.5)} 0V${H}" stroke="#ffffffb3" stroke-width="4"/>`; };
const line = (a, b, k) => `<path class="${k}" d="M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}"/>`;
const tip = (a, b, k, r) => { const ax = X(a[0]), ay = Y(a[1]), bx = X(b[0]), by = Y(b[1]), d = Math.hypot(bx - ax, by - ay) || 1, u = (bx - ax) / d, v = (by - ay) / d; return `<path class="${k}" d="M${bx + u * r} ${by + v * r}L${bx - v * r * 0.8} ${by + u * r * 0.8}L${bx + v * r * 0.8} ${by - u * r * 0.8}Z"/>`; };
function routes(d, small) {
  const z = d.path.at(-1), L = DZ.legs(d), S = DZ.START;
  return `${DZ.decoys(d).map(s => line(S[s], d.run[s], 'dec') + tip(S[s], d.run[s], 'dech', 8)).join('')}${line(S[z], d.run[z], 'run')}${small ? tip(S[z], d.run[z], 'runh', 24) : ''}<path class="pass" d="${L.map((g, i) => `${i ? 'L' : 'M'}${X(g.from[0])} ${Y(g.from[1])}L${X(g.get[0])} ${Y(g.get[1])}`).join('')}"/>${small ? '' : L.slice(0, -1).map(g => `<g class="hop" transform="translate(${X(g.get[0])} ${Y(g.get[1])})"><circle r="9"/><text y="4">${g.s + 1}</text></g>`).join('')}`;
}
const kit = W => kits(W.clubs[W.userClub], W.clubs[W.userClub])[0];
export const thumb = (W, d) => { const b = boxOf(d), k = kit(W); size(0); x0 = b.x0; return `<svg class="dzt" viewBox="0 0 ${b.w} ${H}" aria-hidden="true">${turf(b.w)}${routes(d, true)}${[8, ...Object.keys(d.run).map(Number)].map(s => `<path transform="translate(${X(DZ.START[s][0])} ${Y(DZ.START[s][1])}) scale(1.5)" d="${SHIRT}" fill="${k.body}" stroke="#fff" stroke-width="2"/>`).join('')}</svg>`; };
function field(W, d, hint) {
  const b = boxOf(d), k = kit(W), z = d.path.at(-1), dec = DZ.decoys(d), e = d.run[z]; size(b.w); x0 = b.x0;
  const shirt = s => `<g class="man${s === z ? ' star' : ''}" data-man="${s}" transform="translate(${X(DZ.START[s][0])} ${Y(DZ.START[s][1])})"><path d="${SHIRT}" fill="${k.body}" stroke="${s === z ? '#ffd23f' : '#fff'}" stroke-width="${s === z ? 3.5 : 2}"/><text class="n" y="9" fill="${k.ink}">${s + 1}</text><text class="w" y="29">${esc(who(W, s))}</text></g>`;
  return `<div class="dzb"><svg class="dzf" data-noswipe viewBox="0 0 ${b.w} ${H}" role="img" aria-label="${esc(told(W, d))}">${turf(b.w)}
  ${Object.keys(DZ.START).map(Number).filter(s => s !== 8 && !d.run[s] && DZ.START[s][0] > b.x0 + 1).map(s => `<circle class="idle" cx="${X(DZ.START[s][0])}" cy="${Y(DZ.START[s][1])}" r="7" fill="${k.body}"/>`).join('')}
  ${DZ.WALL.filter(x => x > b.x0 + 1).map(x => `<g class="foe" transform="translate(${X(x)} ${Y(DZ.LINE)})"><path d="${SHIRT}" transform="scale(.62)"/></g>`).join('')}
  <g id="dz-routes">${routes(d)}</g>${[...dec, 8, ...d.path].map(shirt).join('')}
  <g id="dz-aim" transform="translate(${X(e[0])} ${Y(e[1])})"><circle r="19"/><path d="M0-12L5-6H-5ZM0 12L5 6H-5ZM-12 0L-6 5V-5ZM12 0L6 5V-5Z"/></g>
  <ellipse id="dz-ball" cx="${X(0) + 13}" cy="${Y(-1.5) - 12}" rx="8" ry="5.5"/></svg>
  ${hint ? '<p class="dzhint">Drag the yellow circle to aim the run</p>' : ''}<button class="dzplay" data-dz="watch" aria-label="Play it again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></button></div>`;
}
const list = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const told = (W, d) => { const D = DZ.decoys(d); return `${[8, ...d.path].map(s => who(W, s)).join(' to ')}.${D.length ? ` ${list(D.map(s => who(W, s)))} ${D.length > 1 ? 'run as decoys' : 'runs as a decoy'}.` : ''}`; };

// ---------- how good it is ----------
export function judge(W, d, foe) {
  const c = DZ.compile(d), p = mans(W, d.path.at(-1)), from = mans(W, d.path.length > 1 ? d.path.at(-2) : 8);
  const own = p ? Object.entries(c.own).reduce((a, [k, x]) => a + p.attr[k] * x, 0) : 8, suits = foe ? (foe[c.beats[0]] === c.beats[1] ? 1 : foe[c.fails[0]] === c.fails[1] ? -1 : 0) : 0;
  const v = DZ.worth(c, own, from ? from.attr.pass : 10, suits);
  return { c, own, foe: suits, v, g: v >= 1.2 ? 2 : v >= -0.3 ? 1 : 0 };
}
const GRADE = [['Weak', 'g0'], ['Solid', 'g1'], ['Strong', 'g2']];
const BEST = { wide: 'defences that rush up', inside: 'defences that slide across', close: 'sides who let you play the ball quickly' }, WORST = { wide: 'slide across', inside: 'rush up', close: 'slow down your play-the-balls' };
const way = d => DZ.kindOf(d), slotOf = d => d.path.at(-1), rebuilt = (d, o) => DZ.build(o.s ?? slotOf(d), o.k ?? way(d), o.n ?? DZ.decoys(d).length, { id: d.id, n: d.n });
// One line: the thing most worth knowing, and what would fix a weak play.
function verdict(W, d, foe, opp) {
  const j = judge(W, d, foe), [t, k] = GRADE[j.g], n = esc(who(W, slotOf(d)));
  let say = `Works best against ${BEST[j.c.kind]}.`;
  if (j.foe > 0) say = `${esc(opp)} ${BEST[j.c.kind].includes('rush') ? 'rush up' : BEST[j.c.kind].includes('slide') ? 'slide across' : 'let you play the ball quickly'}, so it suits this week.`;
  else if (j.foe < 0) say = `Hard this week: ${esc(opp)} ${WORST[j.c.kind]}.`;
  else if (j.g < 2) {
    const alt = [...Object.keys(DZ.WAYS).map(x => [rebuilt(d, { k: x }), `Try "${DZ.WAYS[x][0]}" for ${n}.`]), ...[0, 1, 2].map(x => [rebuilt(d, { n: x }), x ? `${x === 1 ? 'One decoy' : 'Two decoys'} would help.` : 'It is safer without decoys.']), ...DZ.RUNNERS.map(x => [rebuilt(d, { s: x }), `${esc(who(W, x))} would run it better.`])]
      .map(([x, m]) => [judge(W, x, foe).v, m]).sort((a, b) => b[0] - a[0])[0];
    if (alt[0] > j.v + 0.5) say = alt[1];
  }
  return `<p class="dzg" role="status"><b class="${k}">${t}</b><span>${say}</span></p>`;
}

// ---------- the sheet ----------
const runners = d => { const z = slotOf(d), i = { 4: 1, 6: 5, 7: 9, 12: 9 }[z]; return DZ.RUNNERS.map(s => (s === i ? z : s)); };
const row = (q, opts) => `<div class="dzq${opts.length > 3 ? '' : ' one'}" role="group" aria-label="${q}"><p>${q}</p><div>${opts.map(o => `<button data-dz="${o.a}" data-v="${o.v}" aria-pressed="${o.on}"><b>${esc(o.t)}</b><span>${esc(o.d)}</span>${o.best ? '<i>Best</i>' : ''}</button>`).join('')}</div></div>`;
export function sheet(W, O, foe, opp) {
  const d = O.d, P = PLAN.ensure(W), L = P.mine || [];
  if (O.full) return `<div class="pc"><h1>${esc(O.full.n)} is saved</h1><p>Your side can practise two plays at a time. Which one should it replace?</p><div class="list">${(W.clubs[W.userClub].tac.plays || []).map(k => `<button class="row" data-dz="swap" data-v="${k}"><span class="grow"><b>${esc(PLAN.book(W)[k]?.n || k)}</b><span class="sub">${Math.round(PLAN.known(W, k) * 100)}% learned</span></span><span aria-hidden="true">›</span></button>`).join('')}</div><div class="actions"><button class="btn alt" data-dz="later">Neither, just keep it for later</button></div></div>`;
  const z = slotOf(d), n = DZ.decoys(d).length, R = runners(d), top = R.map(s => [s, judge(W, rebuilt(d, { s }), foe).v]).sort((a, b) => b[1] - a[1])[0][0];
  return `<div class="pc dz"><h1 class="dzh">${d.id ? 'Change this play' : 'Design a play'}</h1>
  ${field(W, d, !O.aimed)}${verdict(W, d, foe, opp)}
  ${row('Runner', R.map(s => ({ a: 'who', v: s, on: s === z, t: who(W, s), d: JOB[s], best: s === top })))}
  ${row('Direction', Object.entries(DZ.WAYS).map(([k, [t, x]]) => ({ a: 'way', v: k, on: way(d) === k, t, d: x })))}
  ${row('Decoys', [['None', 'Safest hands'], ['One', 'Holds a defender'], ['Two', 'Fools more, riskier']].map(([t, x], i) => ({ a: 'fool', v: i, on: Math.min(2, n) === i, t, d: x })))}
  <div class="actions dock">${O.sure ? '<button class="btn danger" data-dz="yes">Delete it</button><button class="btn alt" data-dz="no">Keep it</button>' : `${d.id ? '<button class="btn alt danger-text" data-dz="delete">Delete</button>' : '<button class="btn alt" data-dz="idea">Another idea</button>'}<button class="btn" data-dz="save">Save play</button>`}</div></div>`;
}

export const nameBox = O => (O.full ? '' : `<label class="dzn"><span>Name</span><input type="text" id="dzname" maxlength="24" value="${esc(O.d.n)}" autocomplete="off" enterkeyhint="done"></label>`);

// The list on the Set plays page.
export function mineCard(W, foe) {
  const L = PLAN.ensure(W).mine || [], on = W.clubs[W.userClub].tac?.plays || [];
  return `<section class="card"><h2>Your own plays</h2>${L.length ? `<ul class="pick plays mine">${L.map(d => {
    const j = judge(W, d, foe), kn = Math.round(PLAN.known(W, d.id) * 100), tp = PLAN.tape(W, d.id), run = on.includes(d.id);
    return `<li><button data-play="${d.id}" aria-pressed="${run}"><span class="ck" aria-hidden="true">${run ? '✓' : ''}</span><span class="grow"><b>${esc(d.n)}</b> ${j.foe > 0 ? '<span class="tag go">Suits this week</span>' : j.foe < 0 ? '<span class="tag">They defend it well</span>' : ''}<span class="sub">${esc(who(W, slotOf(d)))}, ${DZ.WAYS[way(d)][0].toLowerCase()}</span><span class="sub">${kn}% learned${tp >= 0.5 ? ', <span class="warn">rivals have seen it</span>' : tp >= 0.25 ? ', on some tapes' : ''}</span></span></button><button class="dzedit" data-design="${d.id}" aria-label="Change ${esc(d.n)}">${thumb(W, d)}<span>Change</span></button></li>`; }).join('')}</ul>` : '<p class="sub">Pick who runs, which way they go, and who fools the defence.</p>'}
  ${L.length < DZ.MAX ? `<div class="actions"><button class="btn${L.length ? ' alt' : ''}" data-design="new">Design a play</button></div>` : `<p class="sub">You have ${DZ.MAX} plays. Delete one to make room.</p>`}</section>`;
}

// ---------- changing it ----------
const same = (a, b) => slotOf(a) === slotOf(b) && way(a) === way(b);
// A play to start from: one of the best for this side and this week that you don't have yet.
function suggest(W, foe, not) {
  const all = DZ.RUNNERS.flatMap(s => Object.keys(DZ.WAYS).map(k => DZ.build(s, k, 1))).filter(d => !not.some(x => same(x, d)));
  return all.map(d => [d, judge(W, d, foe).v]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
export function start(W, id, back, kept, foe) {
  const L = PLAN.ensure(W).mine || [], d = id !== 'new' && L.find(x => x.id === id);
  const O = { kind: 'design', id: id || 'new', back, d: d ? DZ.copy(d) : kept || { ...suggest(W, foe, L)[0], n: DZ.freshName(L) }, seen: [] };
  if (!d && !kept) O.seen.push(O.d); return O;
}
// Buttons in the sheet. Returns { msg, saved, gone } for app.js to act on.
export function act(W, O, k, v, foe) {
  const d = O.d; stop(); O.sure = false;
  if (k === 'watch') return { watch: true };
  if (k === 'who') { O.d = rebuilt(d, { s: +v }); return { watch: true }; }
  if (k === 'way') { O.d = rebuilt(d, { k: v }); return { watch: true }; }
  if (k === 'fool') { O.d = rebuilt(d, { n: +v }); return { watch: true }; }
  if (k === 'idea') { const L = PLAN.ensure(W).mine || []; let S = suggest(W, foe, [...L, ...O.seen, d]).slice(0, 1); if (O.seen.length >= 7 || !S.length) { O.seen = []; S = suggest(W, foe, [...L, d]); } O.d = { ...S[0], n: d.n }; O.seen.push(O.d); return { watch: true }; }
  if (k === 'delete') { O.sure = true; return {}; }
  if (k === 'no') return {};
  if (k === 'yes') { PLAN.dropDesign(W, d.id); return { gone: true, msg: `${d.n} is out of the playbook.` }; }
  if (k === 'save') {
    const isNew = !d.id, id = PLAN.saveDesign(W, d); if (!id) return { msg: `You can keep ${DZ.MAX} plays. Delete one first.` };
    const n = PLAN.ensure(W).mine.find(x => x.id === id).n, on = W.clubs[W.userClub].tac.plays || [];
    if (on.includes(id) || !isNew) return { saved: true, msg: `${n} saved.` };
    if (PLAN.togglePlay(W, id)) return { saved: true, msg: `${n} saved. Your side will run it in your next match.` };
    O.full = { id, n }; return { kept: true };
  }
  if (k === 'swap') { PLAN.togglePlay(W, v); PLAN.togglePlay(W, O.full.id); return { saved: true, msg: `Your side will run ${O.full.n} in your next match.` }; }
  if (k === 'later') return { saved: true, msg: `${O.full.n} is saved with your plays.` };
  return {};
}

// ---------- acting it out ----------
let raf = 0;
export function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
export const watching = () => !!raf;
// Everyone back to where they started, with the drawing on show again.
function rest(svg, d) {
  svg.classList.remove('playing'); const put = (g, x, y) => g.setAttribute('transform', `translate(${X(x)} ${Y(y)})`);
  svg.querySelectorAll('.man').forEach(g => put(g, ...DZ.START[g.dataset.man])); const wall = DZ.WALL.filter(x => x > x0 + 1); svg.querySelectorAll('.foe').forEach((g, i) => put(g, wall[i], DZ.LINE));
  const b = svg.querySelector('#dz-ball'); b.setAttribute('cx', X(0) + 13); b.setAttribute('cy', Y(-1.5) - 12);
}
export function watch(O, asked) {
  stop(); const svg = document.querySelector('.dzf'); if (!svg || (calm.matches && !asked)) return; // with reduced motion on, it only moves when asked
  const f = DZ.film(O.d), men = [...svg.querySelectorAll('.man')].map(g => [+g.dataset.man, g]), foes = [...svg.querySelectorAll('.foe')], ball = svg.querySelector('#dz-ball');
  const wall = DZ.WALL.map((x, i) => [x, i]).filter(([x]) => x > x0 + 1).map(([, i]) => i);
  svg.classList.add('playing'); const slow = 1.25, wait = 0.25, t0 = performance.now(), end = wait + f.dur * slow + 0.5;
  const tick = now => {
    if (!svg.isConnected) { raf = 0; return; }
    let t = (now - t0) / 1000; if (t >= end) { raf = 0; rest(svg, O.d); return; }
    t = Math.max(0, Math.min(f.dur, (t - wait) / slow));
    for (const [s, g] of men) { const p = f.at(s, t); g.setAttribute('transform', `translate(${X(p[0])} ${Y(p[1])})`); }
    const D = f.wall(t); foes.forEach((g, i) => g.setAttribute('transform', `translate(${X(D[wall[i]][0])} ${Y(D[wall[i]][1])})`));
    const [b, by] = f.ballAt(t); ball.setAttribute('cx', X(b[0]) + (by == null ? 0 : 13)); ball.setAttribute('cy', Y(b[1]) - (by == null ? 0 : 12));
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

// ---------- fingers ----------
// The only thing to drag is the end of the run. Anywhere near it, or anywhere in front of the attack, picks it up.
export function init(get, paint) {
  let g = null; const live = () => { const O = get(); return O?.kind === 'design' && !O.full ? O : null; };
  const at = (svg, e) => { const m = svg.getScreenCTM().inverse(); return [(m.a * e.clientX + m.e) / SX + x0, TOP - (m.d * e.clientY + m.f) / SY]; };
  document.addEventListener('pointerdown', e => {
    const svg = e.target.closest?.('.dzf'), O = svg && live(); if (!O || !e.isPrimary) return;
    const p = at(svg, e), q = O.d.run[slotOf(O.d)], hit = Math.hypot(p[0] - q[0], p[1] - q[1]) < 5 || p[1] > 2;
    if (watching()) { stop(); rest(svg, O.d); }
    if (hit) { g = { id: e.pointerId, x: e.clientX, y: e.clientY, off: [q[0] - p[0], q[1] - p[1]], on: false }; if (Math.hypot(...g.off) > 5) g.off = [0, 0]; try { svg.setPointerCapture(e.pointerId); } catch {} }
  });
  document.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return; const O = live(), svg = document.querySelector('.dzf'); if (!O || !svg) { g = null; return; }
    if (!g.on && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
    const was = way(O.d), p = at(svg, e); g.on = true; O.aimed = true; DZ.aim(O.d, [p[0] + g.off[0], p[1] + g.off[1]]);
    const q = O.d.run[slotOf(O.d)]; svg.querySelector('#dz-aim').setAttribute('transform', `translate(${X(q[0])} ${Y(q[1])})`); svg.querySelector('#dz-routes').innerHTML = routes(O.d);
    document.querySelector('.dzhint')?.remove();
    if (way(O.d) !== was) document.querySelectorAll('.dzq [data-dz=way]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === way(O.d)));
  });
  const end = e => { if (!g || e.pointerId !== g.id) return; const on = g.on; g = null; if (on) { const O = live(); paint(); if (O) watch(O); } };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  document.addEventListener('input', e => { const O = live(); if (O && e.target.id === 'dzname') O.d.n = e.target.value; });
}
