// Highlights: turns a play the engine recorded (match.hist) into movement on the field. No DOM here.
// The engine decides what happened: who ran, how far, who scored. This file only works out how it looked,
// so nothing here can change a result. The same play always makes the same clip. The 2D view (pitch2d.js)
// and the 3D view (pitch3d.js) both draw from the clip.
// Metres: x runs 0 to 100 from the attacking side's own try line, y runs 0 to 68 from their left touchline.
import { rng } from './rng.js?v=20261222020830';

export const HZ = 30, WIDE = 68, MEN = 27, REF = 26, F = 7; // F = numbers kept per man per frame
export const ST = { RUN: 0, DOWN: 1, TACKLE: 2, DIVE: 3, KICK: 4, JUMP: 5, JOY: 6, UP: 7, SAD: 8, SIGNAL: 9 };
const DT = 1 / HZ, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;

// ---------- which plays are shown ----------
// 2 = points (or a try turned down), 1 = another big moment, 0 = not shown
export function weight(k) {
  let v = 0;
  for (const e of k.ev) {
    if (e.t === 'try' || e.t === 'goal') return 2;
    if (e.t === 'bin' || (e.t === 'kick' && ['error', 'touch', 'down'].includes(e.end)) || (e.t === 'run' && e.broke && e.x1 - e.x0 >= 25)) v = 1;
  }
  return v;
}
export function title(k, m) {
  const A = m.t[k.poss].name, has = t => k.ev.find(e => e.t === t), tr = has('try'), g = has('goal'), kick = has('kick');
  if (tr) return tr.ok ? `Try, ${A}` : `No try, ${A}`;
  if (g) return `${g.kind === 'fg' ? 'Field goal' : 'Penalty goal'}${g.ok ? '' : ' missed'}, ${A}`;
  if (has('bin')) return has('bin').off ? 'Sent off' : 'Sin bin';
  if (kick) return kick.end === 'touch' ? `40/20, ${A}` : kick.end === 'down' ? 'Kick charged down' : 'Dropped kick';
  return `Line break, ${A}`;
}

// ---------- a scene: 26 players, a referee and a ball ----------
class Scene {
  constructor(on, poss, r, out) {
    this.r = r; this.poss = poss; this.out = out; this.t = 0;
    this.p = [];
    for (let s = 0; s < 2; s++) for (let i = 0; i < 13; i++) this.p.push(this.man(on[s ? 1 - poss : poss][i], s, i));
    this.p.push(this.man('ref', 2, 0));
    this.at = {}; this.p.forEach((q, i) => { q.i = i; if (q.id) this.at[q.id] = q; });
    this.ball = { x: 0, y: 0, z: 0, by: null, fl: null };
    this.first = true;
  }
  man(id, side, slot) { return { id: id || null, side, slot, x: 0, y: 0, vx: 0, vy: 0, h: 0, d: 0, st: 0, ss: 0, tx: 0, ty: 0, max: 5, rush: false, on: !!id }; }
  att(i) { const q = this.p[i]; return q.on ? q : null; }
  def(i) { const q = this.p[13 + i]; return q.on ? q : null; }
  of(id) { return id ? this.at[id] || null : null; }
  each(s, f) { for (let i = 0; i < 13; i++) { const q = this.p[s * 13 + i]; if (q.on) f(q, i); } }
  put(q, x, y) { q.x = q.tx = x; q.y = q.ty = y; }
  go(q, x, y, max = 6, rush = false) { q.tx = x; q.ty = clamp(y, -4, WIDE + 4); q.max = max; q.rush = rush; }
  state(q, st) { if (q.st !== st) { q.st = st; q.ss = 0; } }
  give(q) { this.ball.by = q; this.ball.fl = null; }
  // send the ball to a player (who may be moving) or to a spot
  send(to, T, apex = 0.3, z1 = 1.05, end = null) {
    const b = this.ball; b.by = null;
    b.fl = { x0: b.x, y0: b.y, z0: b.z, to: to.id ? to : null, x1: to.x, y1: to.y, z1, T: Math.max(T, 0.12), t: 0, apex, end };
  }
  tick() {
    const P = this.p, b = this.ball;
    for (const q of P) {
      if (!q.on) continue;
      q.ss += DT;
      if ((q.st === ST.TACKLE && q.ss > 1.4) || (q.st === ST.JUMP && q.ss > 0.65) || (q.st === ST.KICK && q.ss > 1)) { q.st = ST.RUN; q.ss = 0; } // back on their feet
      const free = q.st === ST.RUN || q.st === ST.JOY || q.st === ST.SAD || q.st === ST.SIGNAL;
      if (free) {
        const dx = q.tx - q.x, dy = q.ty - q.y, d = hyp(dx, dy), v = q.rush ? q.max : Math.min(q.max, d * 2.4);
        const wx = d > 0.05 ? dx / d * v : 0, wy = d > 0.05 ? dy / d * v : 0, ax = wx - q.vx, ay = wy - q.vy, a = hyp(ax, ay), lim = (q.rush ? 16 : 10) * DT;
        const k = a > lim ? lim / a : 1; q.vx += ax * k; q.vy += ay * k;
      } else { const k = q.st === ST.DIVE ? 0.93 : q.st === ST.KICK || q.st === ST.JUMP ? 0.95 : 0.84; q.vx *= k; q.vy *= k; }
      q.x += q.vx * DT; q.y += q.vy * DT;
      const sp = hyp(q.vx, q.vy); q.d += sp * DT;
      if (free || q.st === ST.KICK) { // face the way they run, or the ball when standing
        const want = sp > 0.9 ? Math.atan2(q.vy, q.vx) : Math.atan2(b.y - q.y, b.x - q.x);
        let dh = want - q.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); q.h += dh * Math.min(1, DT * (sp > 0.9 ? 12 : 6));
      }
    }
    // nobody runs through anybody
    for (let i = 0; i < MEN; i++) for (let j = i + 1; j < MEN; j++) {
      const q = P[i], o = P[j]; if (!q.on || !o.on || b.by === q || b.by === o || (q.st && q.st !== ST.JOY) || (o.st && o.st !== ST.JOY)) continue;
      const dx = o.x - q.x, dy = o.y - q.y, d = hyp(dx, dy); if (d > 1 || d < 1e-4) continue;
      const k = (1 - d) * 0.12 / d; q.x -= dx * k; q.y -= dy * k; o.x += dx * k; o.y += dy * k;
    }
    if (b.fl) {
      const f = b.fl; f.t += DT; const u = Math.min(1, f.t / f.T), ex = f.to ? f.to.x + Math.cos(f.to.h) * 0.35 : f.x1, ey = f.to ? f.to.y + Math.sin(f.to.h) * 0.35 : f.y1;
      b.x = f.x0 + (ex - f.x0) * u; b.y = f.y0 + (ey - f.y0) * u; b.z = f.z0 + (f.z1 - f.z0) * u + 4 * f.apex * u * (1 - u);
      if (u >= 1) { b.fl = null; if (f.to) b.by = f.to; if (f.end) f.end(); }
    } else if (b.by) {
      const q = b.by, reach = q.st === ST.DIVE ? 0.95 : q.st === ST.DOWN ? 0.5 : 0.32;
      const z = q.st === ST.DIVE ? Math.max(0.16, 0.9 - q.ss * 2.4) : q.st === ST.DOWN ? Math.max(0.2, 0.95 - q.ss * 2.2) : q.st === ST.JUMP ? 1.9 : 1.05;
      b.x = q.x + Math.cos(q.h) * reach; b.y = q.y + Math.sin(q.h) * reach; b.z = z;
    }
    this.frame();
  }
  frame() {
    const o = this.out, flip = this.poss === 1;
    for (const q of this.p) {
      // the clip is stored with the home side attacking to the right and home players first
      if (!q.on) o.men.push(0, 0, 0, 0, -1, 0, 0);
      else o.men.push(flip ? 100 - q.x : q.x, flip ? WIDE - q.y : q.y, flip ? q.h + Math.PI : q.h, hyp(q.vx, q.vy), q.st, q.ss, q.d);
    }
    const b = this.ball;
    o.ball.push(flip ? 100 - b.x : b.x, flip ? WIDE - b.y : b.y, b.z, b.by ? b.by.i : -1);
    if (this.first) { o.cuts.push(o.n); this.first = false; }
    o.n++; this.t += DT;
  }
  mark(kind, o = {}) { this.out.marks.push({ t: this.out.n / HZ, kind, ...o }); }
  run(secs, each) { const n = Math.round(secs * HZ); for (let i = 0; i < n; i++) { each?.(i * DT, secs); this.tick(); } }
  until(cond, cap, each) { for (let i = 0; i < cap * HZ && !cond(); i++) { each?.(i * DT); this.tick(); } }
}

// ---------- shapes ----------
const attSpot = (i, rx, ry) => {
  const L = ry, R = WIDE - ry, o = R > L ? 1 : -1;
  return { 0: [rx - 14, ry + o * 9], 1: [rx - 9, ry + R * 0.9], 2: [rx - 8.5, ry + R * 0.68], 3: [rx - 8.5, ry - L * 0.68], 4: [rx - 9, ry - L * 0.9], 5: [rx - 7, ry - L * 0.28], 6: [rx - 6.5, ry + R * 0.22],
    7: [rx - 7, ry - 4.5], 8: [rx - 1, ry], 9: [rx - 7, ry + 4.5], 10: [rx - 7.5, ry - L * 0.47], 11: [rx - 7.5, ry + R * 0.47], 12: [rx - 8, ry + o * 8] }[i];
};
const defSpot = (i, rx, ry, line, deep) => {
  const L = ry, R = WIDE - ry, o = R > L ? 1 : -1;
  return { 0: [deep, ry + o * 8], 1: [line + 1, ry - L * 0.9], 2: [line, ry - L * 0.7], 11: [line, ry - L * 0.5], 6: [line, ry - L * 0.31], 9: [line, ry - L * 0.14 - 1], 8: [rx + 1.5, ry + 0.4], 12: [rx + 1.9, ry - o * 1.2],
    7: [line, ry + R * 0.12 + 1], 5: [line, ry + R * 0.27], 10: [line, ry + R * 0.47], 3: [line, ry + R * 0.69], 4: [line + 1, ry + R * 0.9] }[i];
};
const lineOf = rx => Math.min(rx + 10, 100.4), deepOf = rx => clamp(rx + 27, 40, 104);
const shapeAtt = (S, rx, ry, max, skip = []) => S.each(0, (q, i) => { if (!skip.includes(q)) S.go(q, ...attSpot(i, rx, ry), max); });
const shapeDef = (S, rx, ry, max, skip = []) => S.each(1, (q, i) => { if (!skip.includes(q)) S.go(q, ...defSpot(i, rx, ry, lineOf(rx), deepOf(rx)), max); });
function setScene(S, rx, ry) { // players are already coming back into shape as the clip opens
  S.each(0, (q, i) => { const [x, y] = attSpot(i, rx, ry); S.put(q, x + S.r.normal(0.5, 1), y + S.r.normal(0, 1.2)); q.h = 0; });
  S.each(1, (q, i) => { const [x, y] = defSpot(i, rx, ry, lineOf(rx), deepOf(rx)); S.put(q, x - (i === 0 || i === 8 || i === 12 ? 0 : S.r.next() * 3), y + S.r.normal(0, 1)); q.h = Math.PI; });
  S.put(S.p[REF], rx + 7, ry + 6); S.p[REF].h = Math.PI;
}
const refFollow = S => { const b = S.ball; S.go(S.p[REF], b.x + 3, b.y + (b.y < WIDE / 2 ? 8 : -8), 6.5); };
const near = (S, side, x, y, not = []) => { let best = null, bd = 1e9; S.each(side, q => { if (not.includes(q) || (q.st && q.st !== ST.JOY)) return; const d = hyp(q.x - x, q.y - y); if (d < bd) { bd = d; best = q; } }); return best; };

// Everyone who isn't in the play: attackers trail the ball, defenders slide across to it.
function flow(S, rx, ry, busy, t) {
  const b = S.ball;
  S.each(0, (q, i) => { if (busy.includes(q)) return; const [x, y] = attSpot(i, rx, ry); S.go(q, Math.max(x, b.x - (rx - x) * 0.55 - 1.5), y + (b.y - y) * 0.18, 6.2); });
  S.each(1, (q, i) => {
    if (busy.includes(q)) return;
    const [x, y] = defSpot(i, rx, ry, lineOf(rx), deepOf(rx));
    if (i === 0) return S.go(q, Math.max(x - 4, Math.min(b.x + 14, 102)), y + (b.y - y) * 0.6, 6.5);
    const up = Math.max(rx + 2.5, lineOf(rx) - t * 3.6);
    if (b.x > x + 1) S.go(q, b.x + 2, b.y + (y - b.y) * 0.35, 7.3); // beaten: turn and chase
    else S.go(q, Math.max(up, Math.min(x, b.x + 1.5)), y + (b.y - y) * 0.2, 5.4);
  });
  refFollow(S);
}

// The play-the-ball: up off the ground, ball back with the foot, dummy-half picks it up.
function playBall(S, rx, ry, who, dh, wait, extra) {
  if (S.out.n === S.out.cuts.at(-1) || S.first) { S.put(who, rx, ry); S.put(dh, rx - 2.5, ry + 1); }
  S.state(who, ST.DOWN); S.ball.by = null; S.ball.fl = null;
  let up = false;
  S.run(wait, t => {
    if (t > wait - 0.75 && !up) { up = true; S.state(who, ST.UP); }
    who.x += (rx - who.x) * 0.12; who.y += (ry - who.y) * 0.12; who.h *= 0.9;
    S.ball.x = rx + 0.25; S.ball.y = ry; S.ball.z = 0.15;
    shapeAtt(S, rx, ry, 5.5, [who, dh]); shapeDef(S, rx, ry, 6.4); S.go(dh, rx - 1.1, ry, 8.5); extra?.(t); S.go(S.p[REF], rx + 7, ry + (ry < 34 ? 6 : -6), 5);
  });
  S.until(() => hyp(dh.x - rx + 1.1, dh.y - ry) < 0.7, 1.2, () => { S.go(dh, rx - 1.1, ry, 8.5); extra?.(wait); });
  S.state(who, ST.RUN);
  S.send(dh, 0.24, 0, 0.5); S.run(0.28); S.give(dh);
}
const passT = (a, b) => clamp(hyp(a.x - b.x, a.y - b.y) / 17, 0.22, 0.95);
function bring(S, q, others, x, y, T) { // arrive at a spot just as something else does
  const d = hyp(x - q.x, y - q.y); S.go(q, x, y, clamp(d / Math.max(T, 0.12), 1.5, 9.4), d / Math.max(T, 0.12) > 3);
}
function tackled(S, c, ds, hold = 0.95) {
  S.state(c, ST.DOWN); for (const d of ds) if (d) { d.h = Math.atan2(c.y - d.y, c.x - d.x); S.state(d, ST.TACKLE); const k = 1.4 / Math.max(1, hyp(c.x - d.x, c.y - d.y)); d.vx = c.vx * 0.6 + (c.x - d.x) * k; d.vy = c.vy * 0.6 + (c.y - d.y) * k; }
  const x = c.x, y = c.y;
  S.run(hold, () => { S.each(0, q => { if (q !== c) S.go(q, Math.min(q.tx, x - 3), q.ty, 3.5); }); S.each(1, q => { if (!ds.includes(q)) S.go(q, x + 5, q.y + (y - q.y) * 0.05, 3.5); }); refFollow(S); });
  for (const d of ds) if (d) S.state(d, ST.RUN);
}
const laneY = (side, slot, ry, r) => {
  const L = { 4: 6, 3: 13, 10: 20, 0: 16, 5: 24, 6: 24 }[slot] ?? 16, R = { 1: 6, 2: 13, 11: 20, 0: 16, 5: 24, 6: 24 }[slot] ?? 16;
  return side === 'left' ? clamp(Math.min(L + r.normal(0, 1.5), ry - 5), 2.5, 60) : clamp(Math.max(WIDE - R + r.normal(0, 1.5), ry + 5), 8, WIDE - 2.5);
};
const tryY = (where, side, r) => { const y = where === 'wide' ? 4 + r.next() * 5 : where === 'centre' ? 31 + r.next() * 3 : 17 + r.next() * 6; return side === 'right' ? WIDE - y : y; };

function halfBack(S, busy) { return S.att(8) && !busy.includes(S.att(8)) ? S.att(8) : [12, 6, 5, 7, 9, 10, 11, 0].map(i => S.att(i)).find(q => q && !busy.includes(q)); }
function ptb(S, busy) { return [7, 9, 12, 10, 11, 2, 3, 0, 1, 4].map(i => S.att(i)).find(q => q && !busy.includes(q)); }

// One tackle of the set. Returns where it ended.
function runScene(S, k, e, tr, st) {
  const r = S.r, rx = clamp(e.x0, 1, 99), c = S.of(e.c), d = S.of(e.d);
  if (!c) return null;
  const scorer = tr ? S.of(tr.sc) || c : null, dummy = e.type === 'dummy';
  let bp = S.of(e.bp); if (bp === c) bp = null;
  const dh = dummy ? c : halfBack(S, [c, bp, st.who]);
  const who = st.who && st.who !== c && st.who !== dh && st.who !== bp ? st.who : ptb(S, [c, bp, dh, scorer]);
  const ry = st.y, side = e.side || (r.chance(0.5) ? 'left' : 'right'), sgn = side === 'left' ? -1 : 1;
  const y1 = tr ? tryY(tr.where, side, r) : e.side ? (st.soft ? (side === 'left' ? Math.min(ry - 6, 25) : Math.max(ry + 6, 43)) : laneY(side, c.slot, ry, r)) : clamp(ry + sgn * (3 + r.next() * 5), 6, 62);
  const x1 = tr ? 100 : clamp(Math.max(e.x1, rx - 1), 0.6, 99.2);
  if (st.fresh) setScene(S, rx, ry);
  const startY = e.side ? clamp(y1 - sgn * 3, 4, 64) : ry + sgn * 3.5;
  playBall(S, rx, ry, who, dh, st.fresh ? 1 : 2, () => { if (!dummy) S.go(c, rx - (e.side ? 11 : 9), startY, 6.5); if (bp) S.go(bp, rx - 6, ry + sgn * 8, 6); if (scorer && scorer !== c && scorer !== dh) S.go(scorer, rx - 10, clamp(y1, 4, 64), 6.5); });
  const busy = [c, d, dh, bp, scorer];
  let T0 = 0; const roll = t => flow(S, rx, ry, busy, T0 + t);
  if (!dummy) {
    const first = bp || c;
    const lead = () => { S.go(c, rx - 3.5, startY, bp ? 5 : 6, true); if (d) S.go(d, Math.max(rx + 5, lineOf(rx) - 3), y1, 4.5); if (scorer && scorer !== c) S.go(scorer, S.ball.x - 4, y1, 5.5); };
    S.run(0.12, roll); let T = passT(dh, first); S.send(first, T, 0.25);
    S.run(T + 0.04, t => { roll(t); lead(); if (bp) S.go(bp, rx - 4.5, ry + sgn * 9, 4.5, true); S.go(dh, rx + 1, ry + sgn * 2, 4); }); S.give(first); T0 += T;
    if (bp) {
      const by = bp.y; S.run(0.5, t => { roll(T0 + t); lead(); S.go(bp, rx - 0.5, by + sgn * 4, 5, true); }); T0 += 0.5;
      if (Math.abs(startY - by) > 0) { T = passT(bp, c); S.send(c, T, 0.35); S.run(T + 0.04, t => { roll(T0 + t); lead(); S.go(bp, rx + 2, by + sgn * 6, 4); }); S.give(c); T0 += T; }
    }
  }
  const free = tr || e.broke, mate = scorer && scorer !== c ? scorer : null;
  if (e.off && !free) S.mark('note', { txt: 'Offload' });
  if (free && e.x1 - rx > 9 || (tr && rx < 86)) { // through the line
    const gx = rx + 7, gy = (startY + (y1 - startY) * 0.35), beat = d;
    S.until(() => c.x >= gx - 0.5, 4, t => { roll(T0 + t); S.go(c, gx, gy, 7.6, true); if (beat) bring(S, beat, 0, gx + 0.2, gy + sgn * 1.7, Math.max(0.15, (gx - c.x) / 7.4)); if (mate) S.go(mate, c.x - 2, y1, 8.6); });
    if (beat) { beat.h = Math.atan2(c.y - beat.y, c.x - beat.x); S.state(beat, ST.TACKLE); }
    S.mark('break'); T0 += 1;
  }
  const fb = S.def(0) && S.def(0) !== d ? S.def(0) : near(S, 1, x1, y1, [d]);
  const top = free ? 8.7 : 6.3, chase = t => {
    flow(S, rx, ry, busy.concat(free ? [fb] : []), T0 + t);
    if (free) S.each(1, q => { if (q !== fb && !q.st && q.x < c.x + 6) S.go(q, Math.min(c.x + 3, 101), c.y + (q.y - c.y) * 0.45, 7.6); });
    if (dh !== c) S.go(dh, S.ball.x - 5, ry + (S.ball.y - ry) * 0.5, 6.5); if (bp) S.go(bp, S.ball.x - 3.5, S.ball.y - sgn * 5, 7.6);
  };
  if (!tr) {
    const tk = e.broke ? fb : d, two = e.broke ? near(S, 1, x1, y1, [tk]) : near(S, 1, x1, y1, [tk, S.def(0)]);
    S.until(() => hyp(c.x - x1, c.y - y1) < 0.45 || (c.x >= x1 && !e.broke), 9, t => {
      chase(t); S.go(c, x1, y1, top, true); const T = hyp(c.x - x1, c.y - y1) / top;
      if (tk) bring(S, tk, 0, x1 + 0.8, y1 + 0.35 * sgn, T); if (two && !two.st) bring(S, two, 0, x1 + 0.3, y1 - 1.1 * sgn, T + 0.18);
    });
    const loose = e.end === 'error';
    if (loose) { S.state(c, ST.DOWN); S.send({ x: c.x + 2.2, y: c.y + sgn }, 0.5, 0.4, 0.14); }
    tackled(S, c, [tk, two && hyp(two.x - c.x, two.y - c.y) < 3 ? two : null], st.last ? 1.3 : 0.9);
    return { x: x1, y: clamp(c.y, 3, 65), who: c, tk };
  }
  // over the line
  const T1 = rx >= 86 ? near(S, 1, 99, y1, [fb]) : d && !d.st ? d : near(S, 1, 95, y1, [fb]);
  const press = (q, sx, t) => { const T = hyp(100 - q.x, y1 - q.y) / 8; if (T1 && !T1.st) bring(S, T1, 0, 100.3, y1 - sgn * 1.2, T + 0.12); if (fb && fb !== T1 && !fb.st) bring(S, fb, 0, 100.8, y1 - sgn * 2.2, T + 0.35); };
  if (mate) {
    const px = Math.max(c.x + 1.5, Math.min(93, rx + (100 - rx) * (e.broke ? 0.72 : 0.4))), py = clamp(y1 - sgn * 7, 6, 62);
    S.until(() => c.x >= px, 8, t => { chase(t); S.go(c, px + 1, py, top, true); S.go(mate, c.x - 1.2, y1, 9.2, true); press(c, px, t); });
    const T = passT(c, mate); S.send(mate, T, 0.35);
    S.run(T + 0.03, t => { chase(t); S.go(mate, 100, y1, 8, true); S.go(c, 99, py, 5); press(mate, px, t); }); S.give(mate);
  }
  const f = mate || c;
  S.until(() => f.x >= 98.6, 9, t => { chase(t); S.go(f, 101, y1, free && e.broke ? 8.7 : 7, true); if (mate) S.go(c, 97, c.y, 6); press(f, 0, t); });
  f.vx = Math.max(f.vx, 6.5); f.h = Math.atan2(f.vy * 0.4, f.vx); S.state(f, ST.DIVE);
  for (const q of [T1, fb]) if (q && hyp(q.x - f.x, q.y - f.y) < 3.2) { q.h = Math.atan2(f.y - q.y, f.x - q.x); S.state(q, ST.TACKLE); }
  S.run(0.45, t => chase(t));
  return { x: f.x, y: f.y, scorer: f };
}

function party(S, f, tr, say) { // after the ball is grounded
  S.p[REF].st = 0;
  const pals = []; S.each(0, q => { if (q !== f) pals.push(q); }); pals.sort((a, b) => hyp(a.x - f.x, a.y - f.y) - hyp(b.x - f.x, b.y - f.y));
  if (tr.ok) {
    S.mark('try', say.main);
    S.ball.by = null; S.ball.fl = null; S.ball.z = 0.15;
    S.run(2.7, t => {
      if (t > 0.6 && f.st === ST.DIVE) S.state(f, ST.UP);
      if (t > 1.3 && f.st === ST.UP) { S.state(f, ST.JOY); S.go(f, f.x - 1, f.y, 1); }
      pals.forEach((q, i) => { if (q.st === ST.TACKLE || q.st === ST.DOWN) return; const a = i * 0.9, R = i < 7 ? 1.5 : 7; S.go(q, f.x - 0.6 + Math.cos(a) * R - (i < 7 ? 0 : 5), f.y + Math.sin(a) * R, i < 7 ? 7 : 3.5); if (i < 7 && hyp(q.x - q.tx, q.y - q.ty) < 1.2) S.state(q, ST.JOY); });
      S.each(1, (q, i) => { if (q.st === ST.TACKLE && q.ss > 1) S.state(q, ST.RUN); if (!q.st || q.st === ST.SAD) { if (t > 0.5) S.state(q, ST.SAD); S.go(q, 101.5, 34 + (i - 6) * 1.6, 2.4); } });
      const ref = S.p[REF]; S.go(ref, 102.6, f.y + (f.y < 34 ? 3 : -3), 7); if (t > 0.8) S.state(ref, ST.SIGNAL);
      if (say.more && Math.abs(t - 1.5) < DT / 2) S.mark('say', { txt: say.more });
    });
  } else {
    S.mark('say', { txt: 'Is that a try? The referee sends it to the Bunker.' });
    S.run(3.2, t => {
      if (t > 0.9 && f.st === ST.DIVE) S.state(f, ST.UP); if (t > 1.6 && f.st === ST.UP) { S.state(f, ST.RUN); S.go(f, f.x - 3, f.y, 1.5); }
      S.each(1, q => { if (q.st === ST.TACKLE && q.ss > 1.1) S.state(q, ST.RUN); S.go(q, 99, q.y, 2); }); pals.forEach(q => S.go(q, 93, q.y, 3));
      S.go(S.p[REF], 97, f.y + (f.y < 34 ? 5 : -5), 6); if (t > 1.1) S.state(S.p[REF], ST.SIGNAL);
      if (Math.abs(t - 1.7) < DT / 2) S.mark('notry', say.main);
    });
  }
}

function kickScene(S, k, e, tr, st) {
  const r = S.r, rx = clamp(e.x0, 1, 98), ry = st.y, K = S.of(e.k); if (!K) return null;
  const chaser = S.of(e.to), taker = S.of(e.by), dh = halfBack(S, [K, chaser, st.who]), who = st.who && ![K, dh, chaser].includes(st.who) ? st.who : ptb(S, [K, chaser, dh]);
  const left = chaser ? [4, 3, 10, 5].includes(chaser.slot) || (chaser.slot === 0 && r.chance(0.5)) : r.chance(0.5), o = left ? -1 : 1;
  if (st.fresh) setScene(S, rx, ry);
  const kx = rx - (e.kind === 'down' ? 6 : 8), ky = clamp(ry + o * 5, 6, 62);
  playBall(S, rx, ry, who, dh, st.fresh ? 1 : 2, () => { S.go(K, kx - 1.5, ky, 6.5); if (chaser) S.go(chaser, rx - 5, attSpot(chaser.slot, rx, ry)[1], 6); });
  const T = passT(dh, K); S.send(K, T, 0.3); S.run(T + 0.03, t => { flow(S, rx, ry, [K, chaser], t); S.go(K, kx, ky, 3); }); S.give(K);
  S.run(0.3, t => { flow(S, rx, ry, [K, chaser], T + t); S.go(K, kx + 1, ky, 3); });
  K.h = Math.atan2((left ? 10 : 58) - ky, 60) * (e.kind === 'cross-field kick' ? 2 : 0.6); S.state(K, ST.KICK);
  const marker = S.def(8) || S.def(12);
  S.run(0.3, t => { flow(S, rx, ry, [K, chaser, marker], T + t); if (marker) S.go(marker, K.x + 1.4, K.y, 9, true); });
  const after = () => S.state(K, ST.RUN);
  S.ball.z = 0.4;
  if (e.end === 'down') {
    if (marker) S.state(marker, ST.JUMP);
    S.send({ x: K.x + 1.3, y: K.y }, 0.12, 0, 1.6); S.run(0.14); const lx = K.x - 7, ly = K.y + o * 2; S.send({ x: lx, y: ly }, 0.9, 1.6, 0.15);
    S.mark('say', st.say.main); after(); let got = null;
    S.run(1, () => { flow(S, rx, ry, [], 2); got = near(S, 1, lx, ly); if (marker) S.state(marker, ST.RUN); if (got) S.go(got, lx, ly, 8.4, true); });
    got = near(S, 1, lx, ly); if (got) { S.until(() => hyp(got.x - lx, got.y - ly) < 0.7, 2, () => S.go(got, lx, ly, 8.4, true)); S.give(got); }
    S.run(1.7, () => { flow(S, rx, ry, [got], 2); if (got) S.go(got, lx - 20, ly, 7.5, true); }); return null;
  }
  if (e.end === 'touch') {
    const ty = left ? 0 : WIDE, land = clamp(e.land || 88, 82, 97), bx = land - 7, by = left ? 5 : 63, fly = 2.5;
    S.send({ x: bx, y: by }, fly, 13, 0.15);
    const back = near(S, 1, bx, by) || S.def(0);
    S.run(fly + 0.02, t => { flow(S, rx, ry, [back], 2); if (t > 0.4) after(); if (back) S.go(back, land, by + (left ? 3 : -3), 7.4); });
    S.send({ x: land, y: ty }, 0.55, 0.9, 0.2); S.run(0.56, () => { if (back) S.go(back, land, ty, 8); }); S.send({ x: land + 3, y: ty + o * 4 }, 0.6, 0.5, 0.15); S.mark('flash', { big: '40/20', ...st.say.main });
    S.run(2, t => { S.each(0, q => { if (t > 0.2 && q.i % 3 === 0) S.state(q, ST.JOY); S.go(q, q.x + 1, q.y, 2); }); if (t > 0.4) S.state(S.p[REF], ST.SIGNAL); }); return null;
  }
  // attacking kicks
  const ground = e.kind === 'grubber', side = left ? 'left' : 'right';
  const lx = tr ? (ground ? 101.5 : 98 + r.next() * 4) : 93 + r.next() * 5, ly = tr ? tryY(tr.where, side, r) : left ? 8 + r.next() * 18 : 42 + r.next() * 18;
  const far = chaser ? hyp(lx - chaser.x, ly - chaser.y) / 8.3 : 0;
  const fly = Math.max(ground ? 1.5 : e.kind === 'bomb' ? 3.3 : e.kind === 'chip' ? 1.9 : 2.5, Math.min(far, 4.2)), top = ground ? 0 : e.kind === 'bomb' ? 19 : e.kind === 'chip' ? 7 : 12;
  S.send({ x: lx, y: ly }, fly, top, ground ? 0.2 : 2.35);
  const goer = chaser || near(S, 0, lx, ly);
  S.run(fly - 0.28, t => {
    flow(S, rx, ry, [goer, taker], 2); if (t > 0.35) after(); if (ground) S.ball.z = 0.2;
    const left_ = fly - t; if (goer) bring(S, goer, 0, lx - 0.5, ly - 0.4, left_); if (taker) bring(S, taker, 0, lx + (tr && ground ? 1.8 : 0.5), ly + 0.4, left_ + (tr ? 0.25 : 0));
    S.each(0, q => { if (q !== goer && q !== K && t > 0.2) S.go(q, Math.min(lx - 6, 95), q.y + (ly - q.y) * 0.03, 6.6); });
  });
  if (!ground) for (const q of [goer, taker]) if (q && hyp(q.x - lx, q.y - ly) < 3) { q.h = q === goer ? 0 : Math.PI; S.state(q, ST.JUMP); }
  S.run(0.3); 
  if (tr) {
    S.ball.fl = null; const f = S.of(tr.sc) || goer;
    if (hyp(f.x - S.ball.x, f.y - S.ball.y) > 1.2) { S.state(f, ST.RUN); S.ball.z = 0.2; S.until(() => hyp(f.x - S.ball.x, f.y - S.ball.y) < 1, 3, () => S.go(f, S.ball.x, S.ball.y, 8.5, true)); }
    S.give(f);
    if (!ground) S.run(0.32); S.state(f, ST.RUN);
    if (taker && taker.st) S.state(taker, ST.TACKLE);
    S.until(() => f.x >= 99, 2.5, () => S.go(f, 101.5, ly, 6.5, true));
    f.h = 0; f.vx = Math.max(f.vx, 3); S.state(f, ST.DIVE); S.run(0.4); return { x: f.x, y: f.y, scorer: f };
  }
  S.ball.fl = null; S.ball.z = 1.9; S.send({ x: S.ball.x - 2.6, y: S.ball.y + o * 0.8 }, 0.55, 0.3, 0.15); S.mark('say', st.say.main);
  S.run(0.5); for (const q of [goer, taker]) if (q) S.state(q, q === taker ? ST.SAD : ST.RUN);
  const dive = near(S, 0, S.ball.x, S.ball.y); if (dive) { S.go(dive, S.ball.x, S.ball.y, 7, true); S.run(0.35); S.state(dive, ST.DIVE); }
  S.run(1.6, t => { S.each(0, (q, i) => { if (!q.st && i % 2) S.state(q, ST.JOY); S.go(q, q.x, q.y, 1); }); S.each(1, q => { if (q !== taker) S.go(q, 98, q.y, 2); }); S.go(S.p[REF], S.ball.x - 3, S.ball.y + 4, 6); if (t > 0.5) S.state(S.p[REF], ST.SIGNAL); }); return null;
}

// Shots at goal. A conversion and a penalty are placed; a field goal comes from open play.
function shot(S, bx, by, ok, say, score) {
  const r = S.r, aim = ok ? 34 + r.normal(0, 0.7) : 34 + (r.chance(0.5) ? 1 : -1) * (4 + r.next() * 2.2), d = 100 - bx, u = (d + 9) / d, T = clamp(1.5 + d / 40, 1.6, 2.6);
  S.send({ x: bx + d * u, y: by + (clamp(aim, ok ? 32 : 0, ok ? 36 : 68) - by) * u }, T, 7 + d * 0.11, 1.5);
  S.run(T * (d / (d + 9)) + 0.1); S.mark(ok ? 'over' : 'wide', { ...say, sc: score }); const ref = S.p[REF];
  S.run(1.6, t => { if (t > 0.2) S.state(ref, ok ? ST.JOY : ST.SIGNAL); if (!S.ball.fl) S.ball.z = Math.max(0.15, S.ball.z - 0.15); });
}
function placed(S, e, y, say, score) {
  const r = S.r, K = S.of(e.k); if (!K) return;
  const back = e.kind === 'conv' ? { centre: 20, mid: 27, wide: 34 }[e.where] + r.next() * 3 : clamp(100 - e.x, 12, 44), bx = 100 - back, by = clamp(y, 4, 64);
  const a = Math.atan2(34 - by, back);
  S.each(0, (q, i) => { if (q !== K) S.put(q, bx - 9 - (i % 3) * 2.5, by + (34 - by) * 0.3 + (i - 6) * 3.2); q.h = 0; });
  S.each(1, (q, i) => { S.put(q, 101 + (i % 2) * 1.2, 34 + (i - 6) * 2.1); q.h = Math.PI; S.state(q, ST.SAD); });
  S.put(S.p[REF], bx - 2, by + 6); S.ball.x = bx; S.ball.y = by; S.ball.z = 0.2;
  S.put(K, bx - Math.cos(a) * 4 + Math.sin(a) * 2, by - Math.sin(a) * 4 - Math.cos(a) * 2); K.h = a;
  S.mark('goalcam', { x: S.poss ? 100 - bx : bx, y: S.poss ? WIDE - by : by, dir: S.poss ? -1 : 1 });
  S.run(1.1, () => S.each(1, q => S.go(q, q.x, q.y, 1)));
  S.until(() => hyp(K.x - bx, K.y - by) < 0.75, 2, () => S.go(K, bx, by, 4.4, true));
  K.h = a; S.state(K, ST.KICK); S.run(0.2); shot(S, bx, by, e.ok, say, score);
}
function dropGoal(S, e, st, say, score) {
  const rx = e.x, ry = st.y, K = S.of(e.k); if (!K) return;
  const dh = halfBack(S, [K, st.who]), who = st.who && st.who !== K && st.who !== dh ? st.who : ptb(S, [K, dh]), o = ry < 34 ? 1 : -1;
  if (st.fresh) setScene(S, rx, ry);
  playBall(S, rx, ry, who, dh, st.fresh ? 1.1 : 2, () => S.go(K, rx - 10, ry + o * 3, 6.5));
  const T = passT(dh, K); S.send(K, T, 0.4); S.run(T + 0.03, t => flow(S, rx, ry, [K], t)); S.give(K); S.run(0.25, t => flow(S, rx, ry, [K], T + t));
  const by = K.y, bx = K.x; K.h = Math.atan2(34 - by, 100 - bx); S.state(K, ST.KICK); S.run(0.28); S.ball.z = 0.2; shot(S, S.ball.x, S.ball.y, e.ok, say, score);
}

// ---------- the clip ----------
export function buildClip(m, k) {
  const r = rng(`${m.seed}|clip|${k.i}`), out = { n: 0, men: [], ball: [], cuts: [], marks: [] };
  const lines = m.log.slice(k.n0, k.n1), find = re => lines.find(l => re.test(l.txt));
  const run = k.ev.find(e => e.t === 'run'), kick = k.ev.find(e => e.t === 'kick'), tr = k.ev.find(e => e.t === 'try'), goal = k.ev.find(e => e.t === 'goal'), bin = k.ev.find(e => e.t === 'bin');
  const cap = l => (l ? { txt: l.txt, ...(l.score ? { sc: l.sc } : {}) } : {});
  const conv = find(/converts|misses the conversion/), points = lines.find(l => l.score && l !== conv);
  const main = tr ? cap(tr.ok ? points : find(/no try/)) : cap([...lines].reverse().find(l => l.k >= 2 && l !== conv));
  const more = tr && tr.ok ? lines.slice(lines.indexOf(points) + 1).find(l => l !== conv)?.txt : '';
  const S = new Scene(k.on, k.poss, r, out);
  const c = run ? run.c : null, prev = m.hist[m.hist.indexOf(k) - 1];
  const pe = prev && prev.i === k.i - 1 && prev.poss === k.poss && prev.ev.length === 1 && prev.ev[0].t === 'run' && prev.ev[0].end === 'tackle' && Math.abs(prev.ev[0].x1 - k.x) < 1.5 ? prev.ev[0] : null;
  const same = pe && prev.on.every((l, s) => l.every((id, i) => id === k.on[s][i]));
  const inPlay = [c, run?.bp, tr?.sc, kick?.k, kick?.to, goal?.kind === 'fg' ? goal.k : null];
  out.marks.push({ t: 0, kind: 'say', txt: `${m.t[k.poss].name} ball, tackle ${Math.max(0, k.tk) + 1}, ${Math.round(100 - k.x)} metres out.`, sc: k.sc });
  let st = { fresh: true, y: clamp(34 + r.normal(0, 7), 20, 48) };
  if (run?.side && !pe) st.y = run.side === 'left' ? 34 + r.next() * 12 : 34 - r.next() * 12;
  if (same && !inPlay.includes(pe.c)) { // show the tackle before it as well, so the play has a run-up
    const end = runScene(S, prev, pe, null, { ...st, soft: true });
    if (end) st = { fresh: false, y: end.y, who: end.who };
  }
  st.last = true; st.say = { main, more };
  let end = null;
  if (kick) end = kickScene(S, k, kick, tr, st);
  else if (goal && goal.kind === 'fg') dropGoal(S, goal, st, main, points?.sc);
  else if (run) end = runScene(S, k, run, tr, st);
  if (tr && end?.scorer) {
    party(S, end.scorer, tr, { main, more });
    if (goal && goal.kind === 'conv') { const G = new Scene(k.on, k.poss, r, out); placed(G, goal, end.y, cap(conv), conv?.sc); }
  } else if (run && end) {
    if (bin) {
      const b = S.of(bin.id); S.state(S.p[REF], ST.SIGNAL); S.mark('flash', { big: bin.off ? 'Sent off' : 'Sin bin', ...cap(find(/Sin bin!|Sent off!/)) });
      if (b) S.run(3, t => { S.state(b, t < 0.6 ? ST.UP : ST.SAD); if (t > 1) S.go(b, b.x, b.y < 34 ? -4 : 72, 3); S.each(1, q => { if (q !== b) S.go(q, end.x + 8, q.y, 2); }); S.each(0, q => { if (q !== end.who) S.go(q, end.x - 5, q.y, 2); }); if (t > 0.8) S.state(end.who, ST.RUN); });
    } else if (main.txt && !goal) { S.mark('say', main); S.run(0.9); }
    if (goal && goal.kind === 'pen') { const G = new Scene(k.on, k.poss, r, out); placed(G, goal, clamp(end.y, 14, 54), main, points?.sc); }
  }
  if (!out.n) return null;
  return finishClip(m, k, out);
}

function finishClip(m, k, out) {
  const n = out.n, men = Float32Array.from(out.men), ball = Float32Array.from(out.ball), cam = new Float32Array(n * 2);
  // the camera leads the ball a little and never jerks: an average over the moments around it
  const cutOf = i => { let a = 0, b = n; for (const c of out.cuts) { if (c <= i) a = c; else { b = c; break; } } return [a, b]; };
  for (let i = 0; i < n; i++) {
    const [a, b] = cutOf(i); let x = 0, y = 0, w = 0;
    for (let j = Math.max(a, i - 18); j < Math.min(b, i + 27); j += 3) { x += ball[j * 4]; y += ball[j * 4 + 1]; w++; }
    cam[i * 2] = x / w; cam[i * 2 + 1] = y / w;
  }
  const who = [];
  for (let g = 0; g < 2; g++) for (let i = 0; i < 13; i++) { const id = k.on[g ? 1 - k.poss : k.poss][i], p = m.P[id]; who.push(p ? { id, side: g ? 1 - k.poss : k.poss, no: m.num[id] || i + 1, name: p.name.split(' ').slice(1).join(' ') || p.name, fwd: i >= 7 } : null); }
  who.push({ side: 2, no: 0, name: '' });
  return { n, dur: (n - 1) / HZ, men, ball, cam, cuts: out.cuts, marks: out.marks, who, wet: m.wet, title: title(k, m), k };
}

// Where everything is at time t. Reuses one object, so drawing makes no garbage.
export function sampler(clip) {
  const o = { men: new Float32Array(MEN * F), ball: [0, 0, 0, -1], cam: [0, 0], cut: 0 };
  return t => {
    const f = clamp(t * HZ, 0, clip.n - 1), i = Math.floor(f); let j = Math.min(i + 1, clip.n - 1); if (clip.cuts.includes(j)) j = i;
    const u = f - i, A = i * MEN * F, B = j * MEN * F, M = clip.men;
    for (let q = 0; q < MEN * F; q += F) {
      const a = A + q, b = B + q;
      o.men[q] = M[a] + (M[b] - M[a]) * u; o.men[q + 1] = M[a + 1] + (M[b + 1] - M[a + 1]) * u;
      const dh = M[b + 2] - M[a + 2]; o.men[q + 2] = M[a + 2] + Math.atan2(Math.sin(dh), Math.cos(dh)) * u;
      o.men[q + 3] = M[a + 3] + (M[b + 3] - M[a + 3]) * u; o.men[q + 4] = M[a + 4]; o.men[q + 5] = M[a + 5] + (M[a + 4] === M[b + 4] ? u / HZ : 0); o.men[q + 6] = M[a + 6] + (M[b + 6] - M[a + 6]) * u;
    }
    for (let q = 0; q < 3; q++) o.ball[q] = clip.ball[i * 4 + q] + (clip.ball[j * 4 + q] - clip.ball[i * 4 + q]) * u;
    o.ball[3] = clip.ball[i * 4 + 3]; o.cam[0] = clip.cam[i * 2] + (clip.cam[j * 2] - clip.cam[i * 2]) * u; o.cam[1] = clip.cam[i * 2 + 1] + (clip.cam[j * 2 + 1] - clip.cam[i * 2 + 1]) * u;
    o.cut = 0; for (const c of clip.cuts) if (c <= i) o.cut = c;
    return o;
  };
}

// ---------- kits ----------
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const apart = (a, b) => { const x = rgb(a), y = rgb(b); return hyp((x[0] - y[0]) * 0.9, (x[1] - y[1]) * 1.2, (x[2] - y[2]) * 0.7); };
const light = h => { const c = rgb(h); return (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255; };
// Home wear their main colour. If the visitors' would look alike, they change.
export function kits(home, away) {
  const mk = (a, b) => ({ body: a, trim: b, ink: light(a) > 0.55 ? '#111111' : '#ffffff' });
  const H = home.colours, A = away.colours, [body, trim] = [[A[0], A[1]], [A[1], A[0]], ['#f4f4f0', A[0]], ['#20242c', A[0]]].find(([b]) => apart(b, H[0]) > 120) || ['#f4f4f0', A[0]];
  return [mk(H[0], H[1]), mk(body, trim)];
}
