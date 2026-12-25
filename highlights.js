// Highlights: turns a play the engine recorded (match.hist) into movement on the field. No DOM here.
// The engine decides what happened: who ran, how far, who scored. This file only works out how it looked,
// so nothing here can change a result. The same play always makes the same clip. The 2D view (pitch2d.js)
// and the 3D view (pitch3d.js) both draw from the clip.
// Metres: x runs 0 to 100 from the attacking side's own try line, y runs 0 to 68 from their left touchline.
import { light } from './weather.js?v=20261225000402';
import * as KIT from './kit.js?v=20261225000402';
import { callName } from './bench.js?v=20261225000402';
import { rng } from './rng.js?v=20261225000402';
import { START, legs } from './design.js?v=20261225000402';

export const HZ = 30, WIDE = 68, MEN = 27, REF = 26, F = 7; // F = numbers kept per man per frame
export const ST = { RUN: 0, DOWN: 1, TACKLE: 2, DIVE: 3, KICK: 4, JUMP: 5, JOY: 6, UP: 7, SAD: 8, SIGNAL: 9, HELD: 10, GRIP: 11 };
const DT = 1 / HZ, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;

// ---------- which plays are shown ----------
// 2 = points (or a try turned down), 1 = another big moment, 0 = not shown
export function weight(k) {
  let v = k.called && k.ev.some(e => e.t === 'run' || e.t === 'kick') ? 1 : 0; // a play you called is always worth seeing
  for (const e of k.ev) {
    if (e.t === 'try' || e.t === 'goal') return 2;
    if (e.t === 'ko' || e.t === 'bin' || (e.t === 'kick' && ['error', 'touch', 'down'].includes(e.end)) || (e.t === 'run' && e.broke && e.x1 - e.x0 >= 25)) v = 1;
  }
  return v;
}
export function title(k, m) {
  if (k.ev[0].t === 'ko') return 'Kick-off';
  const A = m.t[k.poss].name, has = t => k.ev.find(e => e.t === t), tr = has('try'), g = has('goal'), kick = has('kick');
  if (tr) return tr.ok ? `Try, ${A}` : `No try, ${A}`;
  if (g) return `${g.kind === 'fg' ? 'Field goal' : 'Penalty goal'}${g.ok ? '' : ' missed'}, ${A}`;
  if (has('bin')) return has('bin').off ? 'Sent off' : 'Sin bin';
  if (kick) return k.called && !['touch', 'down', 'error'].includes(kick.end) ? `Your call, ${A}` : kick.end === 'touch' ? `40/20, ${A}` : kick.end === 'down' ? 'Kick charged down' : 'Dropped kick';
  if (k.called && !has('run')?.broke) return `Your call, ${A}`;
  return `Line break, ${A}`;
}

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const turnTo = (q, want, rate) => { const d = wrap(want - q.h); q.h += clamp(d * 0.3, -rate * DT, rate * DT); };

// ---------- a scene: 26 players, a referee and a ball ----------
class Scene {
  constructor(on, poss, r, out, m) {
    this.m = m; this.style = m?.t[1 - poss].tac.defence || 'balanced'; this.mk = null; this.r = r; this.poss = poss; this.out = out; this.t = 0;
    this.p = [];
    for (let s = 0; s < 2; s++) for (let i = 0; i < 13; i++) this.p.push(this.man(on[s ? 1 - poss : poss][i], s, i));
    this.p.push(this.man('ref', 2, 0));
    this.at = {}; this.p.forEach((q, i) => { q.i = i; if (q.id) this.at[q.id] = q; });
    this.ball = { x: 0, y: 0, z: 0, by: null, fl: null };
    this.first = true;
  }
  man(id, side, slot) {
    // how fast this player really is: top speed, how quickly they reach it, how sharply they turn, how soon they react
    const a = this.m?.P[id]?.attr || { pace: 12, acc: 12, agi: 12, ant: 12 };
    return { id: id || null, side, slot, x: 0, y: 0, vx: 0, vy: 0, h: 0, d: 0, st: 0, ss: 0, tx: 0, ty: 0, gx: 0, gy: 0, max: 5, rush: false, grip: null, on: !!id,
      top: 7.3 + a.pace * 0.1, burst: 4.4 + a.acc * 0.13, turn: 5.6 + a.agi * 0.14, lag: 0.12 + (20 - a.ant) * 0.012, go: 0, ph: this.r.next() * 6.28 };
  }
  att(i) { const q = this.p[i]; return q.on ? q : null; }
  def(i) { const q = this.p[13 + i]; return q.on ? q : null; }
  of(id) { return id ? this.at[id] || null : null; }
  each(s, f) { for (let i = 0; i < 13; i++) { const q = this.p[s * 13 + i]; if (q.on) f(q, i); } }
  put(q, x, y) { q.x = q.tx = q.gx = x; q.y = q.ty = q.gy = y; }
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
      if (q.grip) { // wrapped around the ball-carrier
        const g = q.grip, x = g.c.x + Math.cos(g.a) * g.r, y = g.c.y + Math.sin(g.a) * g.r, k = 0.22; q.vx = (x - q.x) * k * HZ; q.vy = (y - q.y) * k * HZ;
        const v = hyp(q.vx, q.vy); if (v > 7) { q.vx *= 7 / v; q.vy *= 7 / v; } q.x += q.vx * DT; q.y += q.vy * DT; turnTo(q, Math.atan2(g.c.y - q.y, g.c.x - q.x), 9); continue;
      }
      if ((q.st === ST.TACKLE && q.ss > 1.1)) { q.st = ST.UP; q.ss = 0; }
      if ((q.st === ST.UP && q.ss > 0.8) || (q.st === ST.JUMP && q.ss > 0.65) || (q.st === ST.KICK && q.ss > 1)) { q.st = ST.RUN; q.ss = 0; } // back on their feet
      const free = q.st === ST.RUN || q.st === ST.JOY || q.st === ST.SAD || q.st === ST.SIGNAL;
      if (free) this.stride(q);
      else { const k = q.st === ST.DIVE ? 0.93 : q.st === ST.KICK || q.st === ST.JUMP ? 0.95 : q.st === ST.HELD ? 1 : 0.84; q.vx *= k; q.vy *= k; }
      q.x += q.vx * DT; q.y += q.vy * DT;
      const sp = hyp(q.vx, q.vy);
      if (free || q.st === ST.KICK) { // run the way they face; at a walk or a shuffle, keep eyes on the ball
        const eyes = Math.atan2(b.y - q.y, b.x - q.x), way = Math.atan2(q.vy, q.vx), off = Math.abs(wrap(way - eyes));
        turnTo(q, sp < 1 || (sp < (q.side === 1 ? 3.6 : 2.2) && off > 0.6 && q !== b.by) ? eyes : way, sp > 5 ? 9 : 7);
      }
      q.d += sp * DT * (Math.cos(wrap(Math.atan2(q.vy, q.vx) - q.h)) < -0.2 ? -1 : 1); // legs go backwards in a backpedal
    }
    // shoulders can't share the same space
    for (let i = 0; i < MEN; i++) for (let j = i + 1; j < MEN; j++) {
      const q = P[i], o = P[j]; if (!q.on || !o.on || q.grip || o.grip || (q.st && q.st !== ST.JOY && q.st !== ST.SAD) || (o.st && o.st !== ST.JOY && o.st !== ST.SAD)) continue;
      const dx = o.x - q.x, dy = o.y - q.y, d = hyp(dx, dy); if (d > 0.95 || d < 1e-4) continue;
      const k = (0.95 - d) * 0.3 / d, a = b.by === q ? 0 : b.by === o ? 2 : 1; q.x -= dx * k * a; q.y -= dy * k * a; o.x += dx * k * (2 - a); o.y += dy * k * (2 - a);
    }
    if (b.fl) {
      const f = b.fl; f.t += DT; const u = Math.min(1, f.t / f.T), ex = f.to ? f.to.x + Math.cos(f.to.h) * 0.35 : f.x1, ey = f.to ? f.to.y + Math.sin(f.to.h) * 0.35 : f.y1;
      b.x = f.x0 + (ex - f.x0) * u; b.y = f.y0 + (ey - f.y0) * u; b.z = f.z0 + (f.z1 - f.z0) * u + 4 * f.apex * u * (1 - u);
      if (u >= 1) { b.fl = null; if (f.to) b.by = f.to; if (f.end) f.end(); }
    } else if (b.by) {
      const q = b.by, reach = q.st === ST.DIVE ? 0.95 + Math.min(1, q.ss / 0.4) * 0.65 : q.st === ST.DOWN ? 0.5 : 0.32;
      const z = q.st === ST.DIVE ? Math.max(0.16, 0.9 - q.ss * 2.4) : q.st === ST.DOWN ? Math.max(0.2, 0.95 - q.ss * 2.2) : q.st === ST.JUMP ? 1.9 : 1.05;
      b.x = q.x + Math.cos(q.h) * reach; b.y = q.y + Math.sin(q.h) * reach; b.z = z;
    }
    this.frame();
  }
  // One step of running. Nobody changes speed or direction instantly: legs drive forward best from slow,
  // braking takes room, and a turn at pace is a curve. Everyone else also takes a moment to read the play.
  stride(q) {
    const k = q.rush ? 1 : Math.min(1, DT / q.lag); q.gx += (q.tx - q.gx) * k; q.gy += (q.ty - q.gy) * k;
    const dx = q.gx - q.x, dy = q.gy - q.y, d = hyp(dx, dy), cap = Math.min(q.max, Math.max(q.top, q.go)), v = q.rush ? cap : Math.min(cap, Math.sqrt(2 * 3.2 * d), d * 2);
    let wx = d > 0.05 ? dx / d * v : 0, wy = d > 0.05 ? dy / d * v : 0;
    if (q !== this.ball.by) for (const o of this.p) { // see a collision coming and step around it
      if (o === q || !o.on || (o.st === ST.JOY && q.st === ST.JOY)) continue;
      const rx = o.x - q.x, ry = o.y - q.y; if (rx * rx + ry * ry > 12) continue;
      const ux = o.vx - q.vx, uy = o.vy - q.vy, uu = ux * ux + uy * uy; if (uu < 0.3) continue;
      const t = -(rx * ux + ry * uy) / uu; if (t <= 0 || t > 0.8) continue;
      const mx = rx + ux * t, my = ry + uy * t, m = hyp(mx, my); if (m > 1.05 || q.mark === o) continue;
      const f = (1.05 - m) * 2.6 * (1 - t), n = m > 0.05 ? 1 / m : 0; wx -= mx * n * f; wy -= my * n * f;
    }
    const sp = hyp(q.vx, q.vy), hx = sp > 0.4 ? q.vx / sp : (v > 0 ? dx / d : 1), hy = sp > 0.4 ? q.vy / sp : (v > 0 ? dy / d : 0), ax = wx - q.vx, ay = wy - q.vy;
    let f = (ax * hx + ay * hy) / DT, l = (-ax * hy + ay * hx) / DT; const z = q.rush ? 1.25 : 1;
    f = clamp(f * 0.35, -6.5 * z, Math.max(0.6, q.burst * z * (1.12 - sp / (q.top + 0.6)))); l = clamp(l * 0.35, -q.turn * z, q.turn * z);
    const g = Math.min(1, (q.rush ? 9 : 7.2) / Math.max(hyp(f, l), 0.1)); f *= g; l *= g;
    q.vx += (hx * f - hy * l) * DT; q.vy += (hy * f + hx * l) * DT;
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
  // middles short and flat, halves behind them, then deeper the wider they stand
  return { 0: [rx - 14, ry + o * 10], 1: [rx - 12, ry + R * 0.91], 2: [rx - 10.5, ry + R * 0.7], 3: [rx - 10.5, ry - L * 0.7], 4: [rx - 12, ry - L * 0.91], 5: [rx - 9.5, ry - L * 0.3], 6: [rx - 8.5, ry + R * 0.24],
    7: [rx - 5.5, ry - 4], 8: [rx - 1, ry], 9: [rx - 6, ry + 4.2], 10: [rx - 8, ry - L * 0.5], 11: [rx - 8, ry + R * 0.5], 12: [rx - 7.5, ry + o * 8] }[i];
};
// The defensive line. Ten men side by side, split either side of the ruck by how much ground there is to guard,
// tight near the ball and wider further out. Two markers stand at the ruck and the full-back sweeps behind.
const ORDER = [1, 2, 11, 6, 9, 12, 8, 7, 5, 10, 3, 4];
const markers = S => { const l = (S.mk || []).filter(q => q.on && q.slot); for (const i of [8, 12, 7, 9]) { const q = S.def(i); if (l.length < 2 && q && !l.includes(q)) l.push(q); } return l.slice(0, 2); };
const lineOf = rx => Math.min(rx + 10, 100.4), deepOf = rx => clamp(rx + 25, 38, 103);
function line(S, rx, ry, b, slide = 0, drop = false) {
  const mk = markers(S), men = ORDER.map(i => S.def(i)).filter(q => q && !mk.includes(q)), n = men.length, L = ry, nL = clamp(Math.round(n * L / WIDE), 2, Math.max(2, n - 2));
  const at = men.map((q, i) => {
    const left = i < nL, j = left ? nL - 1 - i : i - nL, c = left ? nL : n - nL, room = (left ? L : WIDE - L) - 3.5, W = Math.min(room, 6 * c - 2.5), u = c > 1 ? j / (c - 1) : 0;
    return { q, y: ry + (left ? -1 : 1) * (Math.min(2.2, room) + Math.max(0, W - 2.2) * u ** 1.12), out: j, wing: j === c - 1 };
  });
  if (slide) { // move across with the ball, keeping hold of the man inside
    for (const p of at) p.y = clamp(p.y + clamp(b.y - ry, -22, 22) * slide, 2.5, WIDE - 2.5);
    let k = 0; at.forEach((p, i) => { if (Math.abs(p.y - b.y) < Math.abs(at[k].y - b.y)) k = i; });
    for (let i = k + 1; i < n; i++) at[i].y = clamp(at[i].y, at[i - 1].y + 1.9, at[i - 1].y + 6.2);
    for (let i = k - 1; i >= 0; i--) at[i].y = clamp(at[i].y, at[i + 1].y - 6.2, at[i + 1].y - 1.9);
  }
  const front = lineOf(rx); for (const p of at) p.x = Math.min(front + (p.wing ? (drop ? 13 : 1.4) : p.out * 0.18), 103);
  return { at, mk };
}
const shapeAtt = (S, rx, ry, max, skip = []) => S.each(0, (q, i) => { if (!skip.includes(q)) S.go(q, ...attSpot(i, rx, ry), max); });
function shapeDef(S, rx, ry, max, skip = [], drop = false) {
  const { at, mk } = line(S, rx, ry, S.ball, 0, drop), o = ry < WIDE / 2 ? 1 : -1, fb = S.def(0);
  for (const p of at) if (!skip.includes(p.q)) S.go(p.q, p.x, p.y, max);
  mk.forEach((q, i) => { if (!skip.includes(q)) S.go(q, rx + (i ? 2.1 : 1.2), ry + (i ? o * 0.9 : 0), 6); });
  if (fb && !skip.includes(fb)) S.go(fb, rx > 90 ? 101.8 : drop ? clamp(rx + 32, 40, 104) : deepOf(rx), ry + o * (rx > 90 ? 3 : 8), max);
}
function setScene(S, rx, ry) { // the clip opens with both sides getting back into shape after the last tackle
  S.each(0, (q, i) => { const [x, y] = attSpot(i, rx, ry); S.put(q, x - 1.5 + S.r.normal(0, 0.8), y + S.r.normal(0, 1.1)); q.vx = 1.6; q.h = 0; });
  shapeDef(S, rx, ry, 6); S.each(1, q => { const back = q.tx > rx + 6 ? 1.5 + S.r.next() * 2 : 0; S.put(q, q.tx - back, q.ty + S.r.normal(0, 0.7)); q.vx = back ? 2.6 : 0; q.h = Math.PI; });
  S.put(S.p[REF], rx + 7, ry + 6); S.p[REF].h = Math.PI;
}
const refFollow = S => { const b = S.ball, o = b.y < WIDE / 2 ? 1 : -1; S.go(S.p[REF], b.x + 2.5, clamp(b.y + o * 7, 4, 64), 6.8); };
const near = (S, side, x, y, not = []) => { let best = null, bd = 1e9; S.each(side, q => { if (not.includes(q) || (q.st && q.st !== ST.JOY)) return; const d = hyp(q.x - x, q.y - y); if (d < bd) { bd = d; best = q; } }); return best; };
// Where to run to cut someone off, rather than running at where they are now.
function cutOff(q, c, cap = 2.6) { let t = 0; for (let i = 0; i < 4; i++) t = Math.min(cap, hyp(c.x + c.vx * t - q.x, c.y + c.vy * t - q.y) / q.top); return [c.x + c.vx * t, clamp(c.y + c.vy * t, 1, WIDE - 1)]; }
const RUSH = { drift: 2.9, balanced: 3.7, rush: 4.7 }, SLIDE = { drift: 0.5, balanced: 0.36, rush: 0.2 };

// Everyone who isn't in the play itself. t is the time since the ball was played.
function flow(S, rx, ry, busy, t) {
  const b = S.ball, c = b.by && b.by.side === 0 ? b.by : null, away = c && b.x > rx + 5 && !S.p.some(q => q.side === 1 && q.on && !q.st && q.x > b.x && q.x < b.x + 6 && Math.abs(q.y - b.y) < 3.5) && hyp(c.vx, c.vy) > 4;
  // attack: stay behind the ball, close enough to take a pass. In a break the two nearest go with it.
  if (c && S.push && !S.backup) { // someone always backs up a break: the two best placed read it early and hit top gear
    S.backup = []; S.each(0, q => { if (q !== c && !busy.includes(q) && !q.st) S.backup.push(q); });
    const cost = q => hyp(q.x - c.x + 4, q.y - c.y) - q.top * 1.5; S.backup.sort((p, q) => cost(p) - cost(q)); S.backup.length = Math.min(2, S.backup.length);
    for (const q of S.backup) q.go = Math.max(q.top, Math.min(c.top * 1.07, 9.4)); if (S.backup[1] && S.backup[0].y > S.backup[1].y) S.backup.reverse();
  }
  let mates = []; if (away) { S.each(0, q => { if (q !== c && !busy.includes(q) && !q.st) mates.push(q); }); mates.sort((p, q) => hyp(p.x - c.x, p.y - c.y) - hyp(q.x - c.x, q.y - c.y)); }
  S.each(0, (q, i) => {
    if (busy.includes(q) || q === c) return;
    const bk = S.push && S.backup && c ? S.backup.indexOf(q) : -1;
    if (bk >= 0) { const s = S.backup.length < 2 ? (q.y < c.y ? -1 : 1) : bk ? 1 : -1; const back = c.x - 2.4 - q.x, sy = clamp(c.y + s * (away ? 4.5 : 6.5), 2.5, WIDE - 2.5) - q.y;
      // run alongside: match the carrier's pace and close whatever gap is left, aiming well ahead so nobody brakes early
      S.go(q, q.x + 15, clamp(q.y + c.vy * 0.8 + sy * 1.7, 2.5, WIDE - 2.5), clamp(Math.max(c.vx, 0) + back * 1.1, 0.8, q.go)); return; }
    const m = mates.indexOf(q); if (m >= 0 && m < 3) { const s = m === 2 ? 0 : (mates[0].y < c.y) === (m === 0) ? -1 : 1; S.go(q, c.x + c.vx * 0.5 - 3 - m * 1.2, clamp(c.y + s * 5, 3, 65), q.top); return; }
    const [x, y] = attSpot(i, rx, ry), gap = Math.abs(q.y - b.y), close = (c || S.push) && gap < 14, depth = (S.push ? 0.8 : close ? 1.6 : 2) + Math.min(gap, 26) * 0.2;
    S.go(q, away ? b.x - 7 - Math.sin(q.ph) * 3 - gap * 0.2 : Math.max(close ? b.x - depth : x, b.x - depth - Math.sin(q.ph) * 0.8), y + (b.y - y) * (away ? 0.25 : 0.14) + Math.cos(q.ph) * 1.2, away ? 4.4 + (Math.cos(q.ph * 3) + 1) * 1.1 : close ? (S.push ? q.top : 6.9) : gap < 16 ? 5.6 : 4.4);
  });
  // defence: up together, stop short and let them come, slide with the ball. Once it's behind them, turn and chase.
  const { at, mk } = line(S, rx, ry, b, SLIDE[S.style] ?? 0.36), front = Math.max(rx + 0.5, c ? b.x + 1.9 : 0, lineOf(rx) - Math.max(0, t - 0.1) * (RUSH[S.style] ?? 3.7));
  const chase = q => { const [x, y] = cutOff(q, c), d = hyp(q.x - c.x, q.y - c.y); S.go(q, Math.min(x, 101), y, d > 22 ? 6.2 : d < 2.6 ? Math.max(3, hyp(c.vx, c.vy) - 0.5) : q.top); };
  // the nearest few chase the runner; the rest turn and get back towards their own posts to cover
  const runners = away ? at.map(p => p.q).concat(mk).filter(q => !busy.includes(q) && !q.st).sort((p, q) => hyp(p.x - c.x, p.y - c.y) - hyp(q.x - c.x, q.y - c.y)).slice(0, 4) : [];
  const recover = q => S.go(q, Math.min(c.x + 13 + Math.sin(q.ph) * 3, 101), q.y + ((c.y + WIDE / 2) / 2 - q.y) * 0.3 + Math.cos(q.ph) * 2, Math.min(q.top, 6.6 + Math.sin(q.ph) * 0.7));
  for (const p of at) {
    if (busy.includes(p.q)) continue;
    if (c && b.x > p.q.x + 0.4) { if (!away || runners.includes(p.q)) chase(p.q); else recover(p.q); continue; }
    const wide = Math.abs(p.y - b.y); S.go(p.q, Math.min(front + Math.min(3, wide * 0.09) + (p.wing ? 0.8 : 0) + Math.sin(p.q.ph + S.t * 0.9) * 0.35, Math.max(p.x, p.q.x)), p.y, 5.6);
  }
  mk.forEach((q, i) => { if (busy.includes(q)) return; if (c && b.x > q.x + 0.4 && away) return runners.includes(q) ? chase(q) : recover(q); S.go(q, Math.max(rx + 1.5, Math.min(b.x + 2.5, 100)), b.y + (ry - b.y) * (i ? 0.45 : 0.3), 5.6); });
  const fb = S.def(0); if (fb && !busy.includes(fb)) S.go(fb, clamp(b.x + 17, 0, 102.5), clamp(b.y + (WIDE / 2 - b.y) * 0.15, 6, 62), 6.2);
  refFollow(S);
}

// The play-the-ball: up off the ground, ball back with the foot, dummy-half picks it up.
function playBall(S, rx, ry, who, dh, wait, extra) {
  if (S.out.n === S.out.cuts.at(-1) || S.first) { S.put(who, rx, ry); S.put(dh, rx - 2.5, ry + 1); }
  S.state(who, ST.DOWN); S.ball.by = null; S.ball.fl = null;
  let up = false;
  S.run(wait, t => {
    if (t > wait - 0.75 && !up) { up = true; S.state(who, ST.UP); }
    who.x += (rx - who.x) * 0.08; who.y += (ry - who.y) * 0.08; who.h = wrap(who.h) * 0.92;
    S.ball.x = rx + 0.25; S.ball.y = ry; S.ball.z = 0.15;
    shapeAtt(S, rx, ry, 5.6, [who, dh]); shapeDef(S, rx, ry, 6.2, [], S.drop); S.go(dh, rx - 1.1, ry, 8.5); extra?.(t); S.go(S.p[REF], rx + 7, ry + (ry < 34 ? 6 : -6), 5);
  });
  S.until(() => hyp(dh.x - rx + 1.1, dh.y - ry) < 0.7, 1.2, () => { S.go(dh, rx - 1.1, ry, 8.5); extra?.(wait); });
  S.state(who, ST.RUN);
  S.send(dh, 0.24, 0, 0.5); S.run(0.28); S.give(dh);
}
const passT = (a, b) => clamp(hyp(a.x - b.x, a.y - b.y) / 17, 0.22, 0.95);
function bring(S, q, others, x, y, T) { // arrive at a spot just as something else does
  const v = hyp(x - q.x, y - q.y) / Math.max(T, 0.12); S.go(q, x, y, clamp(v * 1.05, 1.5, 9.4), v > 3);
}
// Contact: the first man meets the runner, the others wrap up from the side and behind, the runner fights for
// another metre, then they all go down. Meanwhile the defence gets back ten and the attack sets up again.
function tackled(S, c, men, x1, y1, hold = 0.95) {
  S.mark('sfx', { s: 'hit' });
  men = men.filter(Boolean); S.state(c, ST.HELD); const face = c.h, spots = [0.5, -1.25, 2.5], s = y1 < c.y ? -1 : 1, down = [];
  const join = t => men.forEach((q, i) => { if (q.grip || q.st) return; const a = face + spots[i] * s; if (hyp(q.x - c.x, q.y - c.y) < 1.6) { q.grip = { c, a, r: 0.62 }; S.state(q, c.st === ST.DOWN ? ST.TACKLE : ST.GRIP); down.push(q); } else if (t < 0.9) S.go(q, c.x + Math.cos(a) * 0.6, c.y + Math.sin(a) * 0.6, q.top, true); });
  const rest = () => {
    const x = c.x, y = c.y; shapeAtt(S, x, y, 4.4, [c]); const mk = S.mk; S.mk = men; shapeDef(S, x, y, 5.2, men); S.mk = mk; refFollow(S);
  };
  const T = 0.42; S.run(T, t => { const u = Math.max(0.1, T - t); c.vx = clamp((x1 - c.x) / u, -1, Math.max(1, 4.6 - t * 6)); c.vy = c.vy * 0.9; join(t); rest(); });
  S.state(c, ST.DOWN); for (const q of down) S.state(q, ST.TACKLE);
  S.run(hold, t => { rest(); join(t + T); });
  for (const q of men) { if (q.grip) { q.grip = null; S.state(q, ST.UP); } }
  S.mk = men.slice(0, 2);
}
// Runners look for space: bend away from whoever is in front, straighten up as the line gets close.
function weave(S, c, x, y, max) {
  const left = hyp(x - c.x, y - c.y), k = clamp(left / 16, 0, 1); let push = 0;
  S.each(1, q => { const dx = q.x - c.x, dy = q.y - c.y; if (dx < 0 || dx > 10 || Math.abs(dy) > 5 || q.st) return; push -= (dy < 0 ? -1 : 1) * (5 - Math.abs(dy)) * (1 - dx / 10); });
  const a = Math.min(9, left), nx = c.x + (x - c.x) / Math.max(left, 0.1) * a, ny = c.y + (y - c.y) / Math.max(left, 0.1) * a;
  S.go(c, nx + (left < 9 ? 1 : 0), clamp(ny + clamp(push, -5, 5) * k, 2, WIDE - 2), max, true);
}
const laneY = (side, slot, ry, r) => {
  const L = { 4: 6, 3: 13, 10: 20, 0: 16, 5: 24, 6: 24 }[slot] ?? 16, R = { 1: 6, 2: 13, 11: 20, 0: 16, 5: 24, 6: 24 }[slot] ?? 16;
  return side === 'left' ? clamp(Math.min(L + r.normal(0, 1.5), ry - 5), 2.5, 60) : clamp(Math.max(WIDE - R + r.normal(0, 1.5), ry + 5), 8, WIDE - 2.5);
};
const tryY = (where, side, r) => { const y = where === 'wide' ? 4 + r.next() * 5 : where === 'centre' ? 31 + r.next() * 3 : 17 + r.next() * 6; return side === 'right' ? WIDE - y : y; };

function halfBack(S, busy) { return S.att(8) && !busy.includes(S.att(8)) ? S.att(8) : [12, 6, 5, 7, 9, 10, 11, 0].map(i => S.att(i)).find(q => q && !busy.includes(q)); }
function ptb(S, busy) { return [7, 9, 12, 10, 11, 2, 3, 0, 1, 4].map(i => S.att(i)).find(q => q && !busy.includes(q)); }

// A play you designed, run the way you drew it: everyone starts and runs where the drawing says, and the ball goes along the
// chain. Returns null if too many of the men in it are off the field, and then it is shown as a normal shift.
function drawnPlay(S, dz, rx, ry, sgn, dh, c) {
  const k = Math.min(1, ((sgn > 0 ? WIDE - ry : ry) - 2) / 32), P = ([x, y]) => [Math.min(rx + y, 99), clamp(ry + sgn * x * k, 2, WIDE - 2)];
  const chain = legs({ path: dz.path.map(p => p[1]), run: dz.run }).map(g => ({ g, q: S.of((dz.path.find(p => p[1] === g.s) || [])[0]) })).filter(o => o.q && o.q !== dh); if (!chain.length || chain.at(-1).q !== c) return null;
  const dec = dz.decoys.map(([id, s]) => ({ s, q: S.of(id) })).filter(o => o.q && o.q !== dh && !chain.some(x => x.q === o.q)), men = [...chain.map(o => o.q), ...dec.map(o => o.q)];
  const line = () => { for (const { g, q } of chain) S.go(q, ...P(START[g.s]), 7.5); for (const { s, q } of dec) S.go(q, ...P(START[s]), 7.5); };
  const put = () => { for (const { g, q } of chain) S.put(q, ...P(START[g.s])); for (const { s, q } of dec) S.put(q, ...P(START[s])); };
  return { men, line, put, go(roll) {
    let T0 = 0, on = 0; const eta = i => 0.25 + (i - on) * 0.75;
    const others = t => { for (const { s, q } of dec) S.go(q, ...P(dz.run[s]), 6.4); for (let i = on; i < chain.length; i++) bring(S, chain[i].q, 0, ...P(chain[i].g.get), Math.max(0.2, eta(i) - t)); };
    const stage = (secs, f) => { S.run(secs, t => { roll(T0 + t); others(t); f?.(t); }); T0 += secs; };
    stage(0.35, null); let pr = dh;
    for (const { g, q } of chain) {
      const T = passT(pr, q), from = pr; S.send(q, T, 0.3);
      stage(T + 0.04, () => { if (from !== dh) S.go(from, from.x + 3, from.y, 4); else S.go(dh, rx + 1, ry + sgn * 2, 4); }); S.give(q); on++; pr = q;
      if (g.give) { const [x, y] = P(g.give); let t0 = 0; S.until(() => q.x >= x - 0.4, 0.9, t => { roll(T0 + t); others(t); S.go(q, x + 1, y, 6.5, true); t0 = t; }); T0 += t0; }
    }
    return T0;
  } };
}

// One tackle of the set. Returns where it ended.
function runScene(S, k, e, tr, st) {
  const r = S.r, rx = clamp(e.x0, 1, 99), c = S.of(e.c), d = S.of(e.d);
  if (!c) return null;
  const scorer = tr ? S.of(tr.sc) || c : null, dummy = e.type === 'dummy';
  let bp = S.of(e.bp); if (bp === c) bp = null;
  S.push = false; S.backup = null; for (const q of S.p) q.go = 0;
  const dh = dummy ? c : halfBack(S, [c, bp, st.who]);
  const who = st.who && st.who !== c && st.who !== dh && st.who !== bp ? st.who : ptb(S, [c, bp, dh, scorer]);
  const ry = st.y, side = e.side || (r.chance(0.5) ? 'left' : 'right'), sgn = side === 'left' ? -1 : 1;
  const drawn = e.dz && !dummy ? drawnPlay(S, e.dz, rx, ry, sgn, dh, c) : null;
  const y1 = tr ? tryY(tr.where, side, r) : e.side ? (st.soft ? (side === 'left' ? Math.min(ry - 6, 25) : Math.max(ry + 6, 43)) : laneY(side, c.slot, ry, r)) : clamp(ry + sgn * (3 + r.next() * 5), 6, 62);
  const x1 = tr ? 100 : clamp(Math.max(e.x1, rx - 1), 0.6, 99.2);
  if (st.fresh) setScene(S, rx, ry);
  if (drawn && st.fresh) drawn.put();
  const startY = e.side ? clamp(y1 - sgn * 3, 4, 64) : ry + sgn * 3.5;
  playBall(S, rx, ry, who, dh, st.fresh ? 1 : 2, () => { if (drawn) return drawn.line(); if (!dummy) S.go(c, rx - (e.side ? 11 : 9), startY, 6.5); if (bp) S.go(bp, rx - 6, ry + sgn * 8, 6); if (scorer && scorer !== c && scorer !== dh) S.go(scorer, rx - 10, clamp(y1, 4, 64), 6.5); });
  const busy = [c, d, dh, bp, scorer];
  c.mark = d; if (d) d.mark = c; S.push = !!(tr || e.broke); S.backup = null; // support runners sense a gap opening
  let T0 = 0; const roll = t => flow(S, rx, ry, busy, T0 + t);
  if (drawn) T0 = drawn.go(t => flow(S, rx, ry, [...busy, ...drawn.men], t));
  else if (!dummy) {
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
    S.until(() => c.x >= gx - 0.5, 4, t => { flow(S, rx, ry, busy.filter(q => q && q !== dh && q !== bp), T0 + t); S.go(c, gx + 1, gy, 7.6, true); if (beat) bring(S, beat, 0, gx + 0.2, gy + sgn * 1.7, Math.max(0.15, (gx - c.x) / 7.4)); if (mate) S.go(mate, c.x - 2, y1, 8.6); });
    if (beat) { beat.h = Math.atan2(c.y - beat.y, c.x - beat.x); S.state(beat, ST.TACKLE); }
    S.mark('break'); S.backup = null; T0 += 1;
  }
  const fb = S.def(0) && S.def(0) !== d ? S.def(0) : near(S, 1, x1, y1, [d]);
  const top = free ? c.top : 6.2, chase = t => {
    flow(S, rx, ry, busy.filter(q => q && q !== dh && q !== bp).concat(free ? [fb] : []), T0 + t);
    if (free && d && !d.st && d.x < S.ball.x) { const [x, y] = cutOff(d, S.ball.by || c); S.go(d, x, y, d.top); }
  };
  // the full-back doesn't charge at a runner in open field: hold the middle, show them the touchline, then close
  const herd = q => { if (!fb || fb.st) return; const gap = clamp((100 - q.x) * 0.3, 3, 12); S.go(fb, Math.min(q.x + gap, 101.5), q.y + (WIDE / 2 - q.y) * 0.22, Math.min(7.4, fb.top)); };
  if (!tr) {
    const tk = e.broke ? fb : d, push = Math.min(1.1, Math.max(0.2, (x1 - rx) * 0.3)), cx = x1 - push;
    const pals = [near(S, 1, cx, y1, [tk, S.def(0)])]; if (!e.side || e.broke) pals.push(near(S, 1, cx, y1, [tk, pals[0], S.def(0)]));
    let chosen = !e.broke; for (const q of pals) if (q) q.mark = c; if (tk) tk.mark = c;
    S.until(() => c.x >= cx || hyp(c.x - cx, c.y - y1) < 0.5, 9, t => {
      const left = hyp(cx - c.x, y1 - c.y); chase(t); if (e.broke) weave(S, c, cx, y1, top); else S.go(c, cx + 1, y1, left < 2.2 ? 4.8 : top, true);
      const v = Math.max(3.5, hyp(c.vx, c.vy)), T = left / v;
      if (e.broke && !chosen && T < 1.6) { chosen = true; pals.length = 0; pals.push(near(S, 1, cx, y1, [tk])); if (pals[0]) pals[0].mark = c; }
      if (tk && !tk.st) { if (e.broke && T > 1.5) herd(c); else bring(S, tk, 0, cx + 0.9, y1 + 0.3 * sgn, T); }
      if (chosen) pals.forEach((q, i) => { if (q && !q.st) bring(S, q, 0, cx + (i ? -0.7 : 0.3), y1 + (i ? 0.5 : -1.1) * sgn, T + 0.12 + i * 0.12); });
    });
    if (e.end === 'error') { S.send({ x: c.x + 2.2, y: c.y + sgn }, 0.5, 0.4, 0.14); }
    tackled(S, c, [tk, ...pals], x1, y1, st.last ? 1.1 : 0.7);
    for (const q of S.p) q.mark = null;
    return { x: c.x, y: clamp(c.y, 3, 65), who: c, tk };
  }
  // over the line
  const T1 = rx >= 86 ? near(S, 1, 99, y1, [fb]) : d && !d.st ? d : near(S, 1, 95, y1, [fb]);
  const press = (q, sx, t) => { const T = hyp(100 - q.x, y1 - q.y) / 8; if (T1 && !T1.st) bring(S, T1, 0, 100.3, y1 - sgn * 1.2, T + 0.12); if (fb && fb !== T1 && !fb.st) bring(S, fb, 0, 100.8, y1 - sgn * 2.2, T + 0.35); };
  if (mate) {
    const px = Math.max(c.x + 1.5, Math.min(93, rx + (100 - rx) * (e.broke ? 0.72 : 0.4))), py = clamp(y1 - sgn * 7, 6, 62);
    S.until(() => c.x >= px, 8, t => { chase(t); weave(S, c, px + 1, py, top); S.go(mate, c.x - 1.4, y1, 9.2, true); if (px - c.x > 7) herd(c); else press(c, px, t); });
    const T = passT(c, mate); S.send(mate, T, 0.35);
    S.run(T + 0.03, t => { chase(t); S.go(mate, 100, y1, 8, true); S.go(c, 99, py, 5); press(mate, px, t); }); S.give(mate);
  }
  const f = mate || c;
  S.until(() => f.x >= 98.6, 9, t => { chase(t); if (100 - f.x > 12) { weave(S, f, 101, y1, f.top); herd(f); } else { S.go(f, 101.5, y1, e.broke ? f.top : 7, true); press(f, 0, t); } if (mate) S.go(c, 97, c.y, 6); });
  for (const q of S.p) q.mark = null;
  f.vx = Math.max(f.vx, 5.5); f.h = Math.atan2(f.vy * 0.4, f.vx); S.state(f, ST.DIVE);
  for (const q of [T1, fb]) if (q && hyp(q.x - f.x, q.y - f.y) < 3.2) { q.h = Math.atan2(f.y - q.y, f.x - q.x); S.state(q, ST.TACKLE); }
  S.run(0.45, t => chase(t));
  return { x: f.x, y: f.y, scorer: f };
}

function party(S, f, tr, say) { // after the ball is grounded
  S.p[REF].st = 0;
  const pals = []; S.each(0, q => { if (q !== f) pals.push(q); }); pals.sort((a, b) => hyp(a.x - f.x, a.y - f.y) - hyp(b.x - f.x, b.y - f.y));
  if (tr.ok) {
    S.mark('try', say.main); S.ball.fl = null;
    S.run(2.7, t => {
      if (t > 0.5 && S.ball.by) { S.ball.by = null; S.ball.z = 0.15; } // he slides with it, then lets it go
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
  S.drop = rx < 88;
  const kx = rx - (e.kind === 'down' ? 6 : 8), ky = clamp(ry + o * 5, 6, 62);
  playBall(S, rx, ry, who, dh, st.fresh ? 1 : 2, () => { S.go(K, kx - 1.5, ky, 6.5); if (chaser) S.go(chaser, rx - 5, attSpot(chaser.slot, rx, ry)[1], 6); });
  const T = passT(dh, K); S.send(K, T, 0.3); S.run(T + 0.03, t => { flow(S, rx, ry, [K, chaser], t); S.go(K, kx, ky, 3); }); S.give(K);
  S.run(0.3, t => { flow(S, rx, ry, [K, chaser], T + t); S.go(K, kx + 1, ky, 3); });
  K.h = Math.atan2((left ? 10 : 58) - ky, 60) * (e.kind === 'cross-field kick' ? 2 : 0.6); S.state(K, ST.KICK);
  const marker = S.def(8) || S.def(12);
  S.run(0.3, t => { flow(S, rx, ry, [K, chaser, marker], T + t); if (marker) S.go(marker, K.x + 1.4, K.y, 9, true); });
  const after = () => S.state(K, ST.RUN); S.mark('sfx', { s: 'kick' });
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
    // the chase goes up as a line, not a crowd; defenders turn and get back to help
    let n = 0; S.each(0, q => { if (q === goer || q === K || t < 0.15) return; const a = Math.abs(q.y - ly); S.go(q, Math.min(lx - 3.5 - a * 0.12, 97), q.y + (ly - q.y) * 0.3, n++ < 6 ? q.top : 5); });
    S.each(1, q => { if (q === taker || t < 0.25) return; const a = q.y - ly; S.go(q, Math.min(lx - 1 + (Math.abs(a) > 9 ? -3 : 0), 101), ly + a * 0.55 + Math.sign(a || 1) * 1.6, Math.abs(a) < 14 ? 6.8 : 4.6); });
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

// Kick-off. The ball starts on halfway, the chase goes down as a line, and the receiving side sets a wall for the catcher.
function kickOff(S, e) {
  const r = S.r, K = S.of(e.k), c = S.of(e.by); if (!K || !c) return;
  const o = r.chance(0.5) ? 1 : -1, x1 = clamp(e.x1, 8, 45), lx = clamp(x1 - 9 - r.next() * 3, 2, 36), ly = 34 + o * (8 + r.next() * 11), y1 = clamp(ly - o * (2 + r.next() * 6), 8, 60);
  const spot = { 0: [lx + 1, ly], 1: [16, 60], 2: [25, 54], 3: [25, 14], 4: [16, 8], 5: [30, 25], 6: [30, 43], 7: [27, 34 + o * 9], 8: [36, 34], 9: [27, 34 + o * 17], 10: [39, 18], 11: [39, 50], 12: [33, 34 + o * 13] };
  S.each(0, (q, i) => { S.put(q, spot[i][0] + r.normal(0, 0.6), spot[i][1] + r.normal(0, 0.8)); q.h = 0; });
  if (c.slot) S.put(c, lx + 1, ly - 3);
  const row = []; for (const i of [1, 2, 11, 6, 9, 0, 12, 8, 7, 5, 10, 3, 4]) { const q = S.def(i); if (q && q !== K) row.push(q); }
  const lane = i => 4 + 60 * i / Math.max(1, row.length - 1); row.forEach((q, i) => { S.put(q, 52.5 + r.next() * 1.5, lane(i)); q.h = Math.PI; });
  S.ball.x = 50; S.ball.y = 34; S.ball.z = 0.2; S.put(K, 55.5, 34 - o * 1.5); K.h = Math.PI; S.put(S.p[REF], 47, 34 - o * 8);
  const chase = t => row.forEach((q, i) => { const b = S.ball, y = lane(i) + (b.y - lane(i)) * clamp(t * 0.13, 0, 0.6); S.go(q, Math.max(b.x + (S.ball.by ? 1.5 : 7) + Math.abs(y - b.y) * 0.12, 6), y, q.top); });
  S.run(0.5); S.mark('sfx', { s: 'whistle' }); S.run(0.7);
  S.until(() => K.x < 50.8, 2, t => { S.go(K, 49.5, 34, 5.2, true); if (t > 0.45) row.forEach((q, i) => S.go(q, 51.2, lane(i), 4)); });
  S.state(K, ST.KICK); S.run(0.2); S.mark('sfx', { s: 'kick' });
  const fly = 3.3; S.send({ x: lx, y: ly }, fly, 15, 1.35);
  const wall = q => { const s = { 7: -3, 9: 3, 12: 0 }[q.slot]; return s === undefined ? null : [Math.min(S.ball.x + 7, x1 + 5), S.ball.y + s]; };
  S.run(fly, t => {
    chase(t); S.go(S.p[REF], 34, ly - o * 9, 6); if (t > 0.9) { S.state(K, ST.RUN); S.go(K, 38, 34, 5); }
    S.each(0, (q, i) => { if (q === c) return t > 0.35 ? bring(S, c, 0, lx - 0.8, ly, Math.max(0.3, fly - 0.35 - t)) : 0; if (t > 1) S.go(q, Math.max(lx + 6, spot[i][0] - 8), spot[i][1] + (ly - spot[i][1]) * 0.25, 5); });
  });
  S.give(c); const men = () => row.filter(q => !q.st).sort((p, q) => hyp(p.x - x1, p.y - y1) - hyp(q.x - x1, q.y - y1)).slice(0, 3); let ms = null;
  S.until(() => c.x >= x1 - 0.8, 5, t => {
    chase(fly + t); const left = hyp(x1 - c.x, y1 - c.y); S.go(c, x1 + 1, y1, left < 2 ? 5 : c.top * 0.92, true); const T = left / Math.max(4, hyp(c.vx, c.vy));
    if (!ms && T < 1.5) { ms = men(); for (const q of ms) q.mark = c; }
    ms?.forEach((q, i) => bring(S, q, 0, x1 + [0.6, 0, -0.5][i], y1 + [0.2, -1.1, 1][i], T + i * 0.12));
    S.each(0, (q, i) => { if (q === c) return; const w = wall(q); if (w) S.go(q, w[0], w[1], 6.2); else S.go(q, Math.min(q.x, c.x - 3), q.y, 4.5); }); refFollow(S);
  });
  tackled(S, c, ms || men(), x1, y1, 1);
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
  K.h = a; S.state(K, ST.KICK); S.run(0.2); S.mark('sfx', { s: 'kick' }); shot(S, bx, by, e.ok, say, score);
}
function dropGoal(S, e, st, say, score) {
  const rx = e.x, ry = st.y, K = S.of(e.k); if (!K) return;
  const dh = halfBack(S, [K, st.who]), who = st.who && st.who !== K && st.who !== dh ? st.who : ptb(S, [K, dh]), o = ry < 34 ? 1 : -1;
  if (st.fresh) setScene(S, rx, ry);
  playBall(S, rx, ry, who, dh, st.fresh ? 1.1 : 2, () => S.go(K, rx - 10, ry + o * 3, 6.5));
  const T = passT(dh, K); S.send(K, T, 0.4); S.run(T + 0.03, t => flow(S, rx, ry, [K], t)); S.give(K); S.run(0.25, t => flow(S, rx, ry, [K], T + t));
  const by = K.y, bx = K.x; K.h = Math.atan2(34 - by, 100 - bx); S.state(K, ST.KICK); S.run(0.28); S.mark('sfx', { s: 'kick' }); S.ball.z = 0.2; shot(S, S.ball.x, S.ball.y, e.ok, say, score);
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
  const S = new Scene(k.on, k.poss, r, out, m), ko = k.ev.find(e => e.t === 'ko');
  if (ko) {
    out.marks.push({ t: 0, kind: 'say', txt: `${m.t[1 - k.poss].name} kick off ${ko.part === 'gp' ? 'golden point' : ko.part === 2 ? 'the second half' : 'the match'}.`, sc: k.sc });
    kickOff(S, ko); return out.n ? finishClip(m, k, out) : null;
  }
  const c = run ? run.c : null, prev = m.hist[m.hist.indexOf(k) - 1];
  const pe = prev && prev.i === k.i - 1 && prev.poss === k.poss && prev.ev.length === 1 && prev.ev[0].t === 'run' && prev.ev[0].end === 'tackle' && Math.abs(prev.ev[0].x1 - k.x) < 1.5 ? prev.ev[0] : null;
  const same = pe && prev.on.every((l, s) => l.every((id, i) => id === k.on[s][i]));
  const inPlay = [c, run?.bp, tr?.sc, kick?.k, kick?.to, goal?.kind === 'fg' ? goal.k : null];
  out.marks.push({ t: 0, kind: 'say', txt: k.called ? `Your call: ${callName(m.t[k.poss], k.called)}. ${Math.round(100 - k.x)} metres out.` : `${m.t[k.poss].name} ball, tackle ${Math.max(0, k.tk) + 1}, ${Math.round(100 - k.x)} metres out.`, sc: k.sc });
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
    if (goal && goal.kind === 'conv') { const G = new Scene(k.on, k.poss, r, out, m); placed(G, goal, end.y, cap(conv), conv?.sc); }
  } else if (run && end) {
    if (bin) {
      const b = S.of(bin.id); S.state(S.p[REF], ST.SIGNAL); S.mark('flash', { big: bin.off ? 'Sent off' : 'Sin bin', ...cap(find(/Sin bin!|Sent off!/)) });
      if (b) S.run(3, t => { S.state(b, t < 0.6 ? ST.UP : ST.SAD); if (t > 1) S.go(b, b.x, b.y < 34 ? -4 : 72, 3); S.each(1, q => { if (q !== b) S.go(q, end.x + 8, q.y, 2); }); S.each(0, q => { if (q !== end.who) S.go(q, end.x - 5, q.y, 2); }); if (t > 0.8) S.state(end.who, ST.RUN); });
    } else if (main.txt && !goal) { S.mark('say', main); S.run(0.9); }
    if (goal && goal.kind === 'pen') { const G = new Scene(k.on, k.poss, r, out, m); placed(G, goal, clamp(end.y, 14, 54), main, points?.sc); }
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
  for (let g = 0; g < 2; g++) for (let i = 0; i < 13; i++) { const id = k.on[g ? 1 - k.poss : k.poss][i], p = m.P[id]; who.push(p ? { id, side: g ? 1 - k.poss : k.poss, no: m.num[id] || i + 1, name: p.name.split(' ').slice(1).join(' ') || p.name, fwd: i >= 7, look: p.look } : null); }
  who.push({ side: 2, no: 0, name: '' });
  // tries, and tries the Bunker looks at, are shown again from another angle: after the celebration, or before the verdict
  const hit = out.marks.find(q => q.kind === 'try'), no = out.marks.find(q => q.kind === 'notry'), was = hit || (no && out.marks.filter(q => q.t < no.t && q.kind === 'say').at(-1));
  const re = was ? { a: Math.max(0, was.t - 2.7), b: was.t + 0.6, at: no ? no.t - 0.05 : (out.marks.find(q => q.kind === 'goalcam')?.t ?? (n - 1) / HZ) - 0.05 } : null;
  return { re, n, dur: (n - 1) / HZ, men, ball, cam, cuts: out.cuts, marks: out.marks, who, wet: m.wet, light: light(m), title: title(k, m), k };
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
// Home wear their main colour. If the visitors' would look alike, they change.
export function kits(home, away) {
  const [hp, h0, h1] = KIT.now(home), [ap, a0, a1] = KIT.now(away), C = away.colours, [body, trim] = [[a0, a1], [a1, a0], ['#f4f4f0', C[0]], ['#20242c', C[0]]].find(([b]) => apart(b, h0) > 120) || ['#f4f4f0', C[0]];
  return [KIT.make(h0, h1, hp), KIT.make(body, apart(body, trim) > 40 ? trim : C[1], ap)];
}
