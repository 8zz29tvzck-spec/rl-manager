// The players in the 3D views: their shape and how they move. pitch3d.js owns the scene, the camera and the ball.
// Every man is posed from where his feet, hands and hips should be, and the knees and elbows follow (two-bone reach).
// Feet stay planted because a foot on the ground moves back exactly as fast as the body moves forward. When a man changes
// what he is doing, the difference from the old pose fades out over a moment, so nothing snaps.
// Body space: x forward, y up, z to the right. Metres.
import * as T from './vendor/three.mjs';
import { WIDE, MEN, REF, F, ST } from './highlights.js?v=20261224050437';

const PI = Math.PI, TAU = PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sat = v => clamp(v, 0, 1), mix = (a, b, u) => a + (b - a) * u, ease = u => u * u * (3 - 2 * u), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), frac = x => x - Math.floor(x);
export const SKIN = '#b98260', HAIR = '#2b211c'; const BOOT = '#17171a', THIGH = 0.45, SHIN = 0.43, UPPER = 0.29, FORE = 0.26, SHOULDER = [0, 0.475, 0.198], SOCKET = [0, -0.03, 0.098];

// ---------- shape ----------
// A smooth closed tube through rings of [y, half depth, half width, forward, sideways].
function tube(rings, seg = 12) {
  const pos = [], ix = [], n = rings.length;
  for (const [y, rx, rz, cx = 0, cz = 0] of rings) for (let i = 0; i < seg; i++) { const a = i / seg * TAU; pos.push(cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz); }
  for (let r = 0; r < n - 1; r++) for (let i = 0; i < seg; i++) { const a = r * seg + i, b = r * seg + (i + 1) % seg, c = a + seg, d = b + seg; ix.push(a, b, c, b, d, c); }
  for (const r of [0, n - 1]) { const [y, , , cx = 0, cz = 0] = rings[r], k = pos.length / 3; pos.push(cx, y, cz); for (let i = 0; i < seg; i++) { const a = r * seg + i, b = r * seg + (i + 1) % seg; r ? ix.push(a, b, k) : ix.push(b, a, k); } }
  if (rings[0][0] < rings[n - 1][0]) for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; }
  // faces must look outwards: check one against the axis and flip the lot if needed
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = Math.floor(n / 2) * seg, N = g.attributes.normal; if (N.getX(m) < 0) { for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } g.setIndex(ix); g.computeVertexNormals(); }
  return g;
}
const TORSO = [[-0.045, 0.085, 0.12], [-0.01, 0.106, 0.143], [0.05, 0.116, 0.155], [0.14, 0.118, 0.16], [0.26, 0.133, 0.183, 0.006], [0.36, 0.139, 0.197, 0.008], [0.44, 0.13, 0.21, 0.002], [0.495, 0.11, 0.207, -0.005], [0.53, 0.09, 0.168, -0.01], [0.56, 0.072, 0.105, -0.012], [0.58, 0.062, 0.07, -0.008]];
const ring = y => { for (let i = 1; i < TORSO.length; i++) if (y <= TORSO[i][0]) { const a = TORSO[i - 1], b = TORSO[i], u = (y - a[0]) / (b[0] - a[0]); return [y, mix(a[1], b[1], u) + 0.0035, mix(a[2], b[2], u) + 0.0035, mix(a[3] || 0, b[3] || 0, u)]; } return TORSO.at(-1); };
function shapes() {
  const blob = (r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 10) => { const g = new T.SphereGeometry(r, seg, 8); g.scale(sx, sy, sz); g.translate(x, y, z); return g; }, box = (x, y, z, cx, cy, cz) => { const g = new T.BoxGeometry(x, y, z); g.translate(cx, cy, cz); return g; };
  const boot = tube([[-0.075, 0.03, 0.03], [-0.06, 0.042, 0.036], [0, 0.047, 0.04], [0.07, 0.038, 0.045], [0.13, 0.03, 0.045], [0.175, 0.022, 0.036], [0.195, 0.01, 0.018]], 10); boot.rotateZ(-PI / 2); boot.translate(0.015, -0.045, 0); // laid along the foot
  const both = (l, r) => [l, r], body = k => k.body, trim = k => k.trim, shorts = k => k.shorts, skin = () => SKIN, hair = () => HAIR;
  return [
    [['torso'], tube(TORSO, 18), body], [['torso'], tube([ring(0.21), ring(0.25), ring(0.3), ring(0.33)], 18), trim], [['torso'], tube([[0.545, 0.074, 0.092, -0.008], [0.575, 0.064, 0.072, -0.004]], 14), trim],
    [['torso'], tube([[0.5, 0.062, 0.07, -0.01], [0.6, 0.054, 0.058, 0.004], [0.69, 0.052, 0.054, 0.014]], 12), skin],
    [['hip'], tube([[-0.13, 0.112, 0.16], [-0.06, 0.128, 0.172, -0.006], [0.03, 0.128, 0.166, -0.003], [0.085, 0.124, 0.163, -0.001]], 16), shorts],
    [['head'], tube([[-0.035, 0.03, 0.026, 0.058], [-0.012, 0.062, 0.05, 0.03], [0.03, 0.086, 0.066, 0.012], [0.075, 0.096, 0.074, 0.004], [0.125, 0.1, 0.077, -0.002], [0.17, 0.088, 0.069, -0.008], [0.205, 0.056, 0.045, -0.012], [0.218, 0.018, 0.015, -0.012]], 16), skin],
    [['head'], tube([[0.045, 0.05, 0.077, -0.055], [0.09, 0.066, 0.083, -0.042], [0.135, 0.086, 0.084, -0.024], [0.165, 0.094, 0.079, -0.012], [0.2, 0.072, 0.058, -0.012], [0.228, 0.022, 0.02, -0.012]], 16), hair],
    [['head'], blob(0.012, 0.092, 0.092, 0.033), () => '#17120f', 1], [['head'], blob(0.012, 0.092, 0.092, -0.033), () => '#17120f', 1], [['head'], box(0.012, 0.009, 0.036, 0.093, 0.114, 0.034), hair, 1], [['head'], box(0.012, 0.009, 0.036, 0.093, 0.114, -0.034), hair, 1],
    [['head'], blob(0.016, 0.104, 0.065, 0, 0.9, 1.25, 0.8), skin, 1], [['head'], blob(0.02, 0.0, 0.078, 0.077, 0.8, 1.25, 0.4), skin, 1], [['head'], blob(0.02, 0.0, 0.078, -0.077, 0.8, 1.25, 0.4), skin, 1], [['head'], box(0.008, 0.007, 0.04, 0.088, 0.022, 0), () => '#7d4a3c', 1],
    [both('aL', 'aR'), tube([[0.05, 0.03, 0.03], [0.034, 0.055, 0.054], [-0.012, 0.071, 0.067], [-0.06, 0.069, 0.066], [-0.13, 0.063, 0.061], [-0.19, 0.062, 0.06]], 12), body], [both('aL', 'aR'), tube([[-0.168, 0.0645, 0.0625], [-0.198, 0.0645, 0.0625]], 12), trim],
    [both('aL', 'aR'), tube([[-0.12, 0.052, 0.048], [-0.2, 0.051, 0.046, 0.004], [-0.27, 0.043, 0.041], [-0.315, 0.036, 0.036]], 10), skin], [both('fL', 'fR'), tube([[0.03, 0.036, 0.036], [-0.02, 0.044, 0.043], [-0.08, 0.046, 0.041], [-0.16, 0.036, 0.032], [-0.24, 0.027, 0.023], [-0.27, 0.025, 0.02]], 10), skin],
    [both('hL', 'hR'), tube([[0.02, 0.025, 0.018], [-0.03, 0.04, 0.02], [-0.075, 0.043, 0.02], [-0.12, 0.038, 0.016, 0.004], [-0.165, 0.024, 0.011, 0.008], [-0.18, 0.008, 0.005, 0.009]], 8), skin], [both('hL', 'hR'), blob(0.016, 0.042, -0.055, 0, 0.9, 2.1, 0.8, 7), skin, 1],
    [both('lL', 'lR'), tube([[0.07, 0.07, 0.06], [0.03, 0.104, 0.094], [-0.06, 0.112, 0.102], [-0.17, 0.113, 0.106], [-0.235, 0.115, 0.11]], 14), shorts], [both('lL', 'lR'), tube([[-0.1, 0.088, 0.082], [-0.2, 0.089, 0.08, 0.006], [-0.3, 0.077, 0.07, 0.006], [-0.39, 0.061, 0.058, 0.002], [-0.45, 0.056, 0.053, 0.002], [-0.49, 0.045, 0.045]], 12), skin],
    [both('kL', 'kR'), tube([[0.02, 0.05, 0.05], [-0.04, 0.054, 0.051], [-0.1, 0.054, 0.052, -0.008]], 10), skin], [both('kL', 'kR'), tube([[-0.07, 0.056, 0.054, -0.006], [-0.14, 0.063, 0.058, -0.016], [-0.21, 0.057, 0.052, -0.014], [-0.3, 0.043, 0.04, -0.005], [-0.38, 0.036, 0.034], [-0.43, 0.036, 0.034]], 12), body], [both('kL', 'kR'), tube([[-0.066, 0.058, 0.056, -0.006], [-0.1, 0.0615, 0.058, -0.011]], 12), trim],
    [both('ftL', 'ftR'), boot, () => BOOT],
  ];
}

// ---------- pose ----------
// One pose is 24 numbers. HX..: hips off the root. FL/FR: ankles in root space with the foot's pitch. HL/HR: wrists in chest space.
const N = 26, [HX, HY, HZ, PITCH, ROLL, TWIST, HIPYAW, FLX, FLY, FLZ, FLP, FRX, FRY, FRZ, FRP, HLX, HLY, HLZ, HRX, HRY, HRZ, EL, ER, NOD, LOOK, SPIN] = Array.from({ length: N }, (_, i) => i);
const base = (P, a) => { P.fill(0); P[HY] = 0.93; P[FLY] = P[FRY] = 0.085; P[FLZ] = -0.11; P[FRZ] = 0.11; P[HLX] = P[HRX] = 0.03; P[HLY] = P[HRY] = -0.07; P[HLZ] = -0.25; P[HRZ] = 0.25; return P; };
const feet = (P, l, r) => { [P[FLX], P[FLY], P[FLZ], P[FLP]] = l; [P[FRX], P[FRY], P[FRZ], P[FRP]] = r; }, hands = (P, l, r, el = 0, er = el) => { [P[HLX], P[HLY], P[HLZ]] = l; [P[HRX], P[HRY], P[HRZ]] = r; P[EL] = el; P[ER] = er; };
const S3 = (a, b, u) => a.map((v, i) => mix(v, b[i], u));

// One foot through a stride. q: 0 to 1, on the ground for the first `st` of it. Returns [along, up, pitch].
function stride(q, half, st, A) {
  if (q < st) { const u = q / st, off = sat((u - 0.62) / 0.38); return [half * (1 - 2 * u), 0.085 + off * off * 0.075, -off * off * 0.75 + (1 - A) * 0.22 * sat(1 - u * 5)]; }
  const u = (q - st) / (1 - st), e = u * u * (3 - 2 * u) * 0.55 + u * 0.45, H = 0.07 + 0.43 * A;
  return [-half + 2 * half * e + Math.sin(PI * u) * 0.06 * A, 0.085 + 0.075 * (1 - u) ** 3 + H * Math.sin(PI * u ** 0.72), mix(-0.75, 0.16, ease(sat(u * 1.25))) - A * 0.55 * Math.sin(PI * sat(u * 1.5))];
}
const strideLen = v => 1.25 + v * 0.36;
function gait(P, m, v, c) { // running, walking, side steps and backing off, all from the same feet
  const A = sat((v - 0.6) / 6.6), on = sat(v / 1.1), st = mix(0.6, 0.29, A), D = strideLen(v), half = Math.min(0.6, D * st / 2) * on, L = m.ph, R = frac(m.ph + 0.5);
  const l = stride(L, half, st, A * on), r = stride(R, half, st, A * on), dx = m.dx, dz = m.dz, w = mix(0.13, 0.065, A);
  feet(P, [l[0] * dx + 0.02 * A, mix(0.085, l[1], on), -w + l[0] * dz, l[2] * on * Math.max(0.2, dx)], [r[0] * dx + 0.02 * A, mix(0.085, r[1], on), w + r[0] * dz, r[2] * on * Math.max(0.2, dx)]);
  const s = half ? clamp((r[0] - l[0]) / (2 * half), -1, 1) : 0, low = Math.cos(TAU * 2 * (L - st / 2)); // s: 1 when the right foot is in front
  P[HY] = mix(0.925, 0.9, A) - low * (0.014 + 0.026 * A) * on; P[HZ] = -Math.cos(TAU * (L - st / 2)) * 0.016 * on; P[PITCH] = 0.05 + A * 0.27 * dx; P[HIPYAW] = s * (0.1 + 0.12 * A) * dx; P[TWIST] = -s * (0.14 + 0.26 * A) * dx; P[ROLL] = Math.cos(TAU * (L - st / 2)) * 0.025 * on;
  // arms: hanging when walking, bent and driving when running. Each goes with the opposite foot.
  const arm = q => { const f = Math.max(0, q), b = Math.max(0, -q), run = [0.17 + f * 0.17 - b * 0.33, 0.17 + f * 0.24 - b * 0.02, 0.2 - f * 0.07 + b * 0.05], walk = [0.05 + q * 0.17, -0.06 + Math.abs(q) * 0.03, 0.245]; return S3(walk, run, sat((v - 1.2) / 2.6)); }, a = arm(s), b = arm(-s);
  hands(P, [a[0], a[1], -a[2]], b, 0); P[NOD] = 0;
  return { A, s };
}
const SIDE = z => (z < 0 ? -1 : 1);

function target(P, m, c) { // c: what is going on around him this frame
  const { st, ss, v, i } = m, w = c.now, breath = Math.sin(w * 1.9 + i) * 0.006; base(P);
  if (st === ST.RUN || st === ST.SIGNAL || st === ST.JOY || st === ST.SAD || st === ST.HELD) {
    const { A, s } = gait(P, m, v, c), still = 1 - sat(v / 1.1);
    P[PITCH] += clamp(m.acc * 0.022, -0.22, 0.24); P[ROLL] += clamp(m.turn * v * 0.016, -0.3, 0.3);
    if (still > 0) { const sway = Math.sin(w * 0.7 + i * 2.1) * 0.018 * still; P[HZ] += sway; P[HLY] += breath; P[HRY] += breath;
      if (!c.calm && i !== REF && st === ST.RUN) { // set, knees bent, ready to move
        const k = still; P[HY] -= 0.085 * k; P[PITCH] += 0.27 * k; P[FLX] += 0.07 * k * SIDE(i % 2 - 0.5); P[FRX] -= 0.07 * k * SIDE(i % 2 - 0.5); P[FLZ] -= 0.08 * k; P[FRZ] += 0.08 * k; P[HLX] += 0.22 * k; P[HRX] += 0.22 * k; P[HLY] += 0.12 * k; P[HRY] += 0.12 * k; P[HLZ] += 0.05 * k; P[HRZ] -= 0.05 * k; P[HX] -= 0.05 * k; P[NOD] = -0.22 * k;
      } }
    if (c.holds) {
      if (st === ST.HELD || v < 2.6) hands(P, [0.235, 0.17, -0.055], [0.235, 0.13, 0.075], 0.25); // two hands on it
      else { P[HRX] = 0.19 + s * 0.012; P[HRY] = 0.13; P[HRZ] = 0.125; P[ER] = 0.35; if (c.fend && st === ST.RUN) { P[HLX] = c.fend[0]; P[HLY] = c.fend[1]; P[HLZ] = c.fend[2]; P[EL] = 0.3; } }
    } else if (c.thrown !== null && st === ST.RUN) { const u = c.thrown / 0.42, side = c.side, k = u < 0.35 ? 1 : 1 - ease(sat((u - 0.35) / 0.65)), z = side * 0.4; P[HLX] = mix(P[HLX], 0.34, k); P[HRX] = mix(P[HRX], 0.34, k); P[HLY] = mix(P[HLY], 0.33, k); P[HRY] = mix(P[HRY], 0.33, k); P[HLZ] = mix(P[HLZ], z - 0.09, k); P[HRZ] = mix(P[HRZ], z + 0.09, k); P[TWIST] = mix(P[TWIST], -side * 0.45, k); }
    else if (c.reach && st === ST.RUN) { const [x, y, z] = c.reach, k = c.near; P[HLX] = mix(P[HLX], x, k); P[HRX] = mix(P[HRX], x, k); P[HLY] = mix(P[HLY], y, k); P[HRY] = mix(P[HRY], y, k); P[HLZ] = mix(P[HLZ], z - 0.1, k); P[HRZ] = mix(P[HRZ], z + 0.1, k); P[TWIST] = mix(P[TWIST], -clamp(z, -0.4, 0.4), k); if (c.low > 0) { P[HY] -= 0.28 * c.low; P[PITCH] += 0.75 * c.low; } }
    if (st === ST.HELD) { const u = ease(sat(ss / 0.3)); P[HY] -= 0.12 * u; P[PITCH] += 0.3 * u + Math.sin(ss * 13) * 0.02; P[ROLL] += Math.sin(ss * 5 + i) * 0.07 * u; P[FLZ] -= 0.09 * u; P[FRZ] += 0.09 * u; P[FLX] += Math.sin(ss * 11) * 0.12 * u; P[FRX] -= Math.sin(ss * 11) * 0.12 * u; P[FLY] += Math.max(0, Math.cos(ss * 11)) * 0.07 * u; P[FRY] += Math.max(0, -Math.cos(ss * 11)) * 0.07 * u; }
    if (st === ST.SIGNAL) { hands(P, [0.05, -0.05, -0.25], [0.1, 1.0, 0.16], 0); P[TWIST] = -0.1; }
    if (st === ST.JOY) { const k = i % 3, b = Math.abs(Math.sin(ss * 5.2 + i)), hop = v < 1 ? b : 0; P[HY] += hop * 0.15 - (v < 1 ? 0.03 : 0); if (v < 1) { P[FLY] += hop * 0.17; P[FRY] += hop * 0.17; P[FLP] = P[FRP] = -hop * 0.7; }
      if (k === 0) hands(P, [0.1, 0.93 + b * 0.06, -0.24], [0.1, 0.93 + b * 0.06, 0.24], 0.2); else if (k === 1) hands(P, [0.14, 0.05, -0.27], [0.24 + b * 0.1, 0.72 + b * 0.12, 0.17], 0.1); else hands(P, [0.14, 0.62 + b * 0.1, -0.5], [0.14, 0.62 + b * 0.1, 0.5], 0.1); P[PITCH] = -0.06; P[NOD] = -0.15; }
    if (st === ST.SAD) { if (i % 3 === 1) { hands(P, [0.02, 0.8, -0.1], [0.02, 0.8, 0.1], 1.6); P[NOD] = 0.12; P[PITCH] = -0.03; } else if (i % 3 === 2) { hands(P, [0.13, -0.13, -0.13], [0.13, -0.13, 0.13], 0.5); P[HY] -= 0.12; P[PITCH] = 0.75; P[HX] -= 0.16; P[NOD] = -0.1; P[FLZ] -= 0.05; P[FRZ] += 0.05; } else { hands(P, [0.02, 0.0, -0.17], [0.02, 0.0, 0.17], 1.5); P[NOD] = 0.42; P[PITCH] = 0.1; } }
    return;
  }
  if (st === ST.DOWN || st === ST.UP) { // brought down on the front and side, ball tucked in; then up off one knee
    const s = i % 2 ? 1 : -1, lie = () => { P[HY] = 0.17; P[HX] = 0.12; P[PITCH] = 1.42; P[ROLL] = s * 0.5; P[NOD] = -0.55; feet(P, [-0.72, 0.09, -0.13, -1.35], [-0.5, 0.12, 0.2, -1.15]); hands(P, c.holds ? [0.2, 0.2, -0.05] : [0.17, 0.5, -0.27], c.holds ? [0.2, 0.14, 0.07] : [0.2, 0.36, 0.22], 0.7); };
    if (st === ST.DOWN) { const u = sat(ss / 0.42), g = u * u; lie(); if (u < 1) { P[HY] = mix(0.8, 0.17, g); P[PITCH] = mix(0.55, 1.42, ease(u)); P[ROLL] *= u; P[HX] = 0.12 * u; feet(P, S3([-0.2, 0.09, -0.14, -0.4], [-0.72, 0.09, -0.13, -1.35], ease(u)), S3([0.12, 0.09, 0.16, 0], [-0.5, 0.12, 0.2, -1.15], ease(u))); } return; }
    const u = sat(ss / 0.75); if (u < 0.45) { const k = ease(u / 0.45); P[HY] = mix(0.17, 0.46, k); P[HX] = mix(0.12, -0.12, k); P[PITCH] = mix(1.42, 0.95, k); P[ROLL] = s * 0.5 * (1 - k); feet(P, S3([-0.72, 0.09, -0.13, -1.35], [-0.42, 0.1, -0.12, -1.1], k), S3([-0.5, 0.12, 0.2, -1.15], [0.16, 0.085, 0.14, 0], k)); hands(P, [0.3, 0.42, -0.2], [0.3, 0.42, 0.2], 0.4); }
    else { const k = ease((u - 0.45) / 0.55); P[HY] = mix(0.46, 0.9, k); P[HX] = mix(-0.12, 0, k); P[PITCH] = mix(0.95, 0.14, k); feet(P, S3([-0.42, 0.1, -0.12, -1.1], [-0.08, 0.085, -0.11, 0], k), [0.16 - 0.12 * k, 0.085, 0.13, 0]); hands(P, S3([0.3, 0.42, -0.2], [0.15, 0.05, -0.24], k), S3([0.3, 0.42, 0.2], [0.15, 0.05, 0.24], k), 0.3); } return;
  }
  if (st === ST.TACKLE || st === ST.GRIP) { // shoulder in, arms round the hips, legs driving, then down with him
    const s = i % 2 ? 1 : -1, go = st === ST.TACKLE ? ease(sat((ss - 0.16) / 0.42)) : 0, u = ease(sat(ss / 0.2)), q = Math.sin(ss * 14 + i), up = st === ST.GRIP && i % 3 === 0; // some go high
    P[HY] = mix(mix(0.88, up ? 0.82 : 0.66, u), 0.26, go); P[HX] = mix(-0.02, -0.16, u) + go * 0.2; P[PITCH] = mix(mix(0.45, up ? 0.42 : 0.92, u), 1.36, go); P[ROLL] = s * mix(0.14, 0.34, go); P[NOD] = -0.42; P[TWIST] = s * 0.16;
    feet(P, S3([-0.3 + q * 0.1, 0.1 + Math.max(0, q) * 0.06, -0.17, -0.5], [-0.72, 0.09, -0.16, -1.2], go), S3([-0.62 - q * 0.1, 0.12 + Math.max(0, -q) * 0.06, 0.16, -0.85], [-0.86, 0.09, 0.14, -1.3], go));
    const wrapped = ease(sat((ss - 0.05) / 0.22)); hands(P, S3([0.32, 0.36, -0.42], [0.43, 0.34, 0.03], wrapped), S3([0.32, 0.36, 0.42], [0.4, 0.42, -0.03], wrapped), 0.9); return;
  }
  if (st === ST.DIVE) { // full stretch, ball out in front
    const u = sat(ss / 0.36), g = ease(u), arc = Math.sin(PI * sat(ss / 0.5)); P[HY] = mix(0.72, 0.15, u * u) + arc * 0.2; P[PITCH] = mix(0.6, 1.5, g); P[NOD] = -0.75; P[HX] = 0.1 * g; P[ROLL] = (i % 2 ? 0.16 : -0.16) * g;
    feet(P, S3([-0.5, 0.1, -0.1, -0.7], [-0.78, 0.16 + arc * 0.18, -0.12, -1.5], g), S3([0.02, 0.3, 0.1, -0.5], [-0.74, 0.1 + arc * 0.3, 0.14, -1.5], g)); hands(P, S3([0.3, 0.3, -0.08], [0.09, 0.96, -0.08], g), S3([0.3, 0.3, 0.08], [0.09, 0.96, 0.08], g), 0.35); return;
  }
  if (st === ST.KICK) { // plant, swing through, and hold the follow-through
    const u = sat(ss / 0.62), k = u < 0.34 ? ease(u / 0.34) : 1, f = sat((u - 0.34) / 0.4), back = sat((u - 0.78) / 0.22), sw = f < 1 ? Math.sin(f * PI / 2) : 1;
    const foot = f > 0 ? [mix(-0.55, 0.62, sw), 0.1 + 0.95 * Math.max(0, sw - 0.45) ** 1.35 * 1.55 + 0.3 * (1 - sw) ** 2, 0.1 - 0.12 * sw, mix(-1.2, 0.3, sw)] : [mix(-0.1, -0.55, k), mix(0.09, 0.4, k), 0.12, mix(0, -1.2, k)];
    feet(P, [mix(-0.12, 0.08, k), 0.085, -0.1, 0], S3(foot, [0.18, 0.085, 0.12, 0], ease(back))); P[HY] = 0.9 - 0.03 * k + 0.03 * sw; P[PITCH] = mix(0.12, -0.2, f) * (1 - back); P[TWIST] = mix(0.35 * k, -0.4, f) * (1 - back); P[HIPYAW] = mix(-0.35 * k, 0.3, f) * (1 - back); P[NOD] = mix(0.45, -0.1, f);
    hands(P, S3([0.2, 0.12, -0.16], [mix(0.05, 0.36, f), 0.42, -0.46], k), S3([0.26, 0.12, 0.1], [mix(0.2, -0.3, f), 0.2, 0.38], k), 0.1); return;
  }
  if (st === ST.JUMP) { // load, spring off one leg, hands to the ball
    const u = sat(ss / 0.86), air = Math.sin(PI * sat((u - 0.1) / 0.8)), load = u < 0.12 ? u / 0.12 : 0, e = ease(sat((u - 0.05) / 0.25)); P[HY] = 0.93 - load * 0.13 + air * 0.78; P[PITCH] = 0.04 - air * 0.06; P[NOD] = -0.4;
    feet(P, [-0.14 * air, 0.085 + air * 0.72, -0.1, -0.85 * air], [0.24 * air, 0.085 + air * 1.02, 0.1, -0.35 * air]); hands(P, S3([0.2, 0.2, -0.2], c.reach && !c.holds ? [c.reach[0], c.reach[1], c.reach[2] - 0.1] : c.holds && u > 0.45 ? [0.27, 0.3, -0.07] : [0.2, 0.96, -0.12], e), S3([0.2, 0.2, 0.2], c.reach && !c.holds ? [c.reach[0], c.reach[1], c.reach[2] + 0.1] : c.holds && u > 0.45 ? [0.27, 0.27, 0.08] : [0.2, 0.96, 0.12], e), 0.25);
  }
}

// ---------- drawing ----------
export function createPlayers(scene) {
  const parts = shapes().map(([joints, geo, colour, fine]) => { const im = new T.InstancedMesh(geo, new T.MeshLambertMaterial(), MEN * joints.length); im.castShadow = !fine; im.receiveShadow = false; im.frustumCulled = false; scene.add(im); return { joints, im, colour, fine }; });
  const J = {}, HIDE = new T.Matrix4().makeScale(0, 0, 0), root = new T.Matrix4(), inv = new T.Matrix4(), tmp = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), X = V(1), Y = V(0, 1), Z = V(0, 0, 1);
  for (const k of ['hip', 'torso', 'head', 'aL', 'aR', 'fL', 'fR', 'hL', 'hR', 'lL', 'lR', 'kL', 'kR', 'ftL', 'ftR']) J[k] = new T.Matrix4();
  const LEGS = new Set(['hip', 'lL', 'lR', 'kL', 'kR', 'ftL', 'ftR']), men = Array.from({ length: MEN }, (_, i) => ({ i, st: -1, key: '', out: new Float32Array(N), off: new Float32Array(N), ph: (i * 0.377) % 1, vx: 0, vz: 0, dx: 1, dz: 0, v: 0, acc: 0, turn: 0, tw: i, held: -9, fresh: true, look: 0, up: 0 }));
  const s = V(), t = V(), d = V(), p = V(), e = V(), hand = V(), bx = V(), by = V(), bz = V(), pole = V(), a = V(), P = new Float32Array(N), pos = V(), ONE = V(1, 1, 1), bone = (out, at, end, fwd) => { by.copy(at).sub(end).normalize(); bx.copy(fwd).addScaledVector(by, -fwd.dot(by)); if (bx.lengthSq() < 1e-6) bx.set(0, 0, 1).cross(by); bx.normalize(); bz.crossVectors(bx, by); out.makeBasis(bx, by, bz).setPosition(at); };
  // two bones from `s` towards `t`, bending towards `pole`; e = the joint between them, hand = where the end really got to
  const solve = (l1, l2) => { d.copy(t).sub(s); const L = clamp(d.length(), 0.08, (l1 + l2) * 0.998); d.normalize(); const k = (l1 * l1 + L * L - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); p.copy(pole).addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-6) p.set(1, 0, 0); p.normalize(); e.copy(s).addScaledVector(d, k).addScaledVector(p, h); hand.copy(s).addScaledVector(d, L); };
  const euler = (out, pitch, yaw, roll) => { q.setFromAxisAngle(Y, yaw); q2.setFromAxisAngle(Z, -pitch); q.multiply(q2); q2.setFromAxisAngle(X, roll); return q.multiply(q2); };
  const chest = new T.Matrix4(), chestInv = new T.Matrix4(), local = (x, y, z) => { a.set(x, y, z).applyMatrix4(chestInv); return a; };

  function pose(m, c, big, tall) {
    const st = m.st, key = `${st}|${c.holds ? (m.v < 2.6 || st === ST.HELD ? 2 : 1) : 0}|${c.thrown !== null ? 't' : ''}|${c.fend ? 'f' : ''}`; target(P, m, c);
    if (m.fresh) { m.off.fill(0); m.fresh = false; } else if (key !== m.key) for (let i = 0; i < N; i++) m.off[i] = m.out[i] - P[i]; // carry the old pose over, and let it fade
    m.key = key; const k = Math.exp(-c.dt * (st === ST.DOWN || st === ST.DIVE ? 13 : 9.5)); for (let i = 0; i < N; i++) { m.off[i] *= k; P[i] += m.off[i]; m.out[i] = P[i]; }
    // hips, chest, head
    J.hip.compose(pos.set(P[HX], P[HY], P[HZ]), euler(null, P[PITCH] * 0.45, P[HIPYAW], P[ROLL]), ONE);
    tmp.compose(pos.set(0, 0.05, 0), euler(null, P[PITCH] * 0.55, P[TWIST] - P[HIPYAW], P[ROLL] * 0.35), ONE); J.torso.multiplyMatrices(J.hip, tmp);
    const ly = clamp(c.look - P[TWIST], -1.15, 1.15), lk = m.look += (ly - m.look) * Math.min(1, c.dt * 7), lp = m.up += (clamp(c.lookUp, -0.7, 0.5) - m.up) * Math.min(1, c.dt * 7), lying = P[PITCH] > 1; tmp.compose(pos.set(0.012, 0.655, 0), euler(null, P[NOD] - (lying ? 0 : P[PITCH] * 0.8 + lp), lying ? 0 : lk, -P[ROLL] * 0.6), ONE); J.head.multiplyMatrices(J.torso, tmp);
    // legs, in root space
    for (const [z, up, lo, ft, fx] of [[-1, 'lL', 'kL', 'ftL', FLX], [1, 'lR', 'kR', 'ftR', FRX]]) {
      s.set(SOCKET[0], SOCKET[1], SOCKET[2] * z).applyMatrix4(J.hip); t.set(P[fx], P[fx + 1], P[fx + 2]); pole.set(1, 0.1, z * 0.16).transformDirection(J.hip); if (P[PITCH] > 1.1) pole.set(0.25, -0.1, z); solve(THIGH, SHIN); if (e.y < 0.075) e.y = 0.075; bone(J[up], s, e, pole); bone(J[lo], e, hand, pole);
      J[ft].compose(hand, euler(null, -P[fx + 3], P[HIPYAW] * 0.4, 0), ONE); }
    // arms, in chest space
    for (const [z, up, lo, hd, hx, el] of [[-1, 'aL', 'fL', 'hL', HLX, EL], [1, 'aR', 'fR', 'hR', HRX, ER]]) {
      s.set(SHOULDER[0], SHOULDER[1], SHOULDER[2] * z); t.set(P[hx], P[hx + 1], P[hx + 2]); pole.set(-0.75, -0.55, z * (0.28 + P[el])).normalize(); solve(UPPER, FORE); bone(tmp, s, e, pole.set(0, 0, -z)); J[up].multiplyMatrices(J.torso, tmp); pole.set(0.2, 0.3, -z); bone(tmp, e, hand, pole); J[lo].multiplyMatrices(J.torso, tmp);
      by.copy(hand).sub(e).normalize(); a.copy(hand).addScaledVector(by, 0.1); a.x += 0.02; bone(tmp, hand, a, pole); J[hd].multiplyMatrices(J.torso, tmp); }
    root.makeScale(big, tall, big); root.premultiply(tmp.makeRotationY(-m.h)); root.setPosition(m.x, 0, m.z); for (const n in J) J[n].premultiply(root);
  }
  let clock = null, was = null, cut = -1;
  return {
    J, men,
    colours(kitOf) { const col = new T.Color(); for (const p of parts) { for (let i = 0; i < MEN; i++) { const c = kitOf(i); for (let j = 0; j < p.joints.length; j++) p.im.setColorAt(i * p.joints.length + j, col.set(p.colour(c))); } p.im.instanceColor.needsUpdate = true; } for (const m of men) { m.fresh = true; m.held = -9; } clock = null; },
    // o: the sampler's frame. at: the time it shows. only(i): 'legs' or 'none' for the man whose eyes we are using. each(i, m): called with J posed
    draw(o, at, clip, { calm = false, self = -1, legs = false, each } = {}) {
      let dt = clock === null ? 0 : at - clock; const jump = clock === null || dt < 0 || dt > 0.3 || o.cut !== cut; clock = at; cut = o.cut; if (jump) dt = 0;
      const holder = o.ball[3], bxw = o.ball[0], byw = o.ball[2], bzw = o.ball[1]; if (was !== holder) { if (was >= 0 && holder < 0 && !jump) { men[was].held = at; men[was].side = 0; } was = holder; }
      for (let i = 0; i < MEN; i++) {
        const m = men[i], f = i * F, st = o.men[f + 4], gone = st < 0 || (i === self && !legs); if (st < 0) { m.fresh = true; m.st = -1; }
        if (gone) { for (const p of parts) for (let j = 0; j < p.joints.length; j++) p.im.setMatrixAt(i * p.joints.length + j, HIDE); if (st < 0) { each?.(i, null); continue; } }
        const x = o.men[f], y = o.men[f + 1], h = o.men[f + 2]; let mx = 0, mz = 0;
        if (!jump && !m.fresh && dt > 0) { mx = (x - m.fx) / dt; mz = (y - m.fy) / dt; if (Math.hypot(mx, mz) > 14) { m.fresh = true; mx = Math.cos(h) * o.men[f + 3]; mz = Math.sin(h) * o.men[f + 3]; } } else { mx = Math.cos(h) * o.men[f + 3]; mz = Math.sin(h) * o.men[f + 3]; }
        const cs = Math.cos(h), sn = Math.sin(h), fx = mx * cs + mz * sn, fz = -mx * sn + mz * cs, e1 = jump || m.fresh ? 1 : 1 - Math.exp(-dt * 14); if (jump) m.fresh = true;
        m.vx += (fx - m.vx) * e1; m.vz += (fz - m.vz) * e1; const v = Math.hypot(m.vx, m.vz), e2 = 1 - Math.exp(-dt * 7); if (dt > 0 && !m.fresh) { m.acc += (clamp((v - m.v) / dt, -12, 12) - m.acc) * e2; m.turn += (clamp(wrap(h - m.h) / dt, -7, 7) - m.turn) * e2; } else { m.acc = m.turn = 0; }
        m.v = v; if (v > 0.25) { const k = m.fresh ? 1 : 1 - Math.exp(-dt * 12); m.dx += (m.vx / v - m.dx) * k; m.dz += (m.vz / v - m.dz) * k; } m.ph = frac(m.ph + v * dt / strideLen(v)); m.fx = x; m.fy = y; m.h = h; m.x = x - 50; m.z = y - WIDE / 2; m.st = st; m.ss = o.men[f + 5];
        const who = clip.who[i], big = who?.fwd ? 1.09 : 1, tall = (who?.fwd ? 1.03 : 1) * (0.985 + (i * 7 % 5) * 0.0075), rx = bxw - x, rz = bzw - y, lx = rx * cs + rz * sn, lz = -rx * sn + rz * cs, far = Math.hypot(lx, lz), free = holder < 0, close = free && far < 2.6 && byw < 3.2 && (lx > -0.6);
        const since = at - m.held, thrown = since >= 0 && since < 0.42 && holder !== i ? since : null; if (thrown !== null && !m.side) m.side = Math.sign(lz) || 1;
        let reach = null, low = 0, near = 0, fend = null; if (close && thrown === null) { low = byw < 0.7 ? sat((1.5 - far) / 0.8) : 0; near = sat((2.6 - far) / 1.3); reach = [clamp(lx, 0.12, 0.5), clamp(byw / tall - 0.98 - (low ? 0 : 0), -0.05, 0.98), clamp(lz, -0.42, 0.42)]; }
        if (holder === i && v > 3 && st === ST.RUN) for (let j = 0; j < 26; j++) { if ((j < 13) === (i < 13) || o.men[j * F + 4] < 0) continue; const ax = o.men[j * F] - x, az = o.men[j * F + 1] - y, u = ax * cs + az * sn, w = -ax * sn + az * cs; if (u > -0.1 && u < 1.7 && w > -1.7 && w < 0.35) { const r = 0.52 / Math.max(0.5, Math.hypot(u, w)); fend = [clamp(u * r, 0.05, 0.5), 0.4, clamp(w * r - 0.1, -0.6, -0.05)]; break; } }
        const c = { now: at, dt, calm, holds: holder === i, thrown, side: m.side || 1, reach, near, low, fend, look: far > 0.4 && !(holder === i) ? Math.atan2(lz, Math.max(0.05, lx)) * (lx > -1 ? 1 : 0.6) * -1 : 0, lookUp: far > 1 && holder !== i ? Math.atan2(byw - 1.7, Math.max(2, far)) : 0 };
        if (calm && !free) c.look = c.look * 0.3; pose(m, c, big, tall);
        if (!gone || legs) for (const p of parts) for (let j = 0; j < p.joints.length; j++) p.im.setMatrixAt(i * p.joints.length + j, i === self && !(legs && LEGS.has(p.joints[j])) ? HIDE : J[p.joints[j]]);
        each?.(i, m);
      }
      for (const p of parts) p.im.instanceMatrix.needsUpdate = true;
    },
    shadows(on) { for (const p of parts) p.im.castShadow = on && !p.fine; },
  };
}
