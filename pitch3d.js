// The 3D highlight view. three.js loads only when this file does, the first time 3D is used.
import * as T from './vendor/three.mjs';
import { WIDE, MEN, REF, F, ST, sampler } from './highlights.js?v=20261224041915';
import { paintField, APRON } from './pitch2d.js?v=20261224041915';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u), sat = v => clamp(v, 0, 1);
const SKIN = '#b98260', HAIR = '#2b211c', BOOT = '#17171a';

// ---------- the player model ----------
// One set of joints is posed for each man in turn and copied into shared meshes, so 27 people cost a dozen draws.
function rig() {
  const N = (parent, x = 0, y = 0, z = 0) => { const o = new T.Object3D(); o.position.set(x, y, z); parent?.add(o); return o; };
  const root = N(null), hip = N(root), torso = N(hip, 0, 0.06, 0), head = N(torso, 0.03, 0.72, 0);
  const arm = s => { const a = N(torso, 0, 0.5, s * 0.27), f = N(a, 0, -0.3, 0); return [a, f]; };
  const leg = s => { const l = N(hip, 0, -0.02, s * 0.12), k = N(l, 0, -0.45, 0); return [l, k]; };
  const [aL, fL] = arm(-1), [aR, fR] = arm(1), [lL, kL] = leg(-1), [lR, kR] = leg(1);
  return { root, hip, torso, head, aL, fL, aR, fR, lL, kL, lR, kR };
}
function pose(J, st, ss, v, dist, carry) {
  const A = sat(v / 7), ph = dist / (0.75 + A * 0.75) * Math.PI, sw = Math.sin(ph), amp = v < 0.3 ? 0 : 0.22 + A * 0.68;
  let y = 0.93 - A * 0.05 + Math.abs(Math.cos(ph)) * 0.05 * A, lean = 0.05 + A * 0.24, roll = 0;
  let lL = sw * amp, lR = -sw * amp, kL = 0.12 + Math.max(0, Math.cos(ph)) * 1.5 * A, kR = 0.12 + Math.max(0, -Math.cos(ph)) * 1.5 * A;
  let aL = -sw * amp * 0.9, aR = sw * amp * 0.9, fL = 0.35 + A * 1.1, fR = 0.35 + A * 1.1, oL = 0.14, oR = 0.14, nod = 0;
  if (v < 0.5) { lean = 0.16; lL = lR = 0.14; kL = kR = 0.26; y = 0.9; }
  if (carry) { aR = 0.5; fR = 1.75; oR = -0.1; }
  if (st === ST.DOWN || st === ST.UP) {
    const u = st === ST.DOWN ? ease(sat(ss / 0.4)) : 1 - ease(sat(ss / 0.75));
    y += (0.24 - y) * u; lean += (1.42 - lean) * u; lL *= 1 - u; lR = lR * (1 - u) + 0.35 * u; kR = kR * (1 - u) + 0.8 * u; aL = aL * (1 - u) + 1.2 * u; aR = aR * (1 - u) + 0.9 * u; fL = 0.6; fR = 1.2; roll = 0.25 * u;
  } else if (st === ST.TACKLE) {
    const u = ease(sat(ss / 0.28)); y += (0.42 - y) * u; lean += (1.18 - lean) * u; lL = -0.1 * u; lR = 0.45 * u; kL = 0.3; kR = 0.9 * u; aL = aR = 1.75 * u; fL = fR = 0.5; oL = oR = 0.35 - 0.3 * u;
  } else if (st === ST.HELD) { // driving on in the tackle: low, short steps, ball tucked away
    const u = ease(sat(ss / 0.2)), q = Math.sin(ss * 17); y = 0.93 - 0.12 * u; lean = 0.2 + 0.42 * u; lL = q * 0.5; lR = -q * 0.5; kL = 0.4 + Math.max(0, -q) * 0.7; kR = 0.4 + Math.max(0, q) * 0.7; aL = 0.7; fL = 1.5;
  } else if (st === ST.GRIP) { // shoulder in, arms around him, legs pumping
    const u = ease(sat(ss / 0.18)), q = Math.sin(ss * 15 + dist); y = 0.93 - 0.17 * u; lean = 0.25 + 0.5 * u; lL = q * 0.45 - 0.2; lR = -q * 0.45 - 0.2; kL = kR = 0.45; aL = aR = 1.65 * u; fL = fR = 0.55; oL = 0.35; oR = 0.35;
  } else if (st === ST.DIVE) {
    const u = sat(ss / 0.42); y = 0.93 + Math.sin(u * Math.PI) * 0.12 - 0.72 * u * u; lean = 0.4 + 1.08 * ease(sat(ss / 0.25)); lL = -0.25; lR = 0.1; kL = 0.5; kR = 0.3; aL = 2.5; aR = 2.75; fL = 0.2; fR = 0.15;
  } else if (st === ST.KICK) {
    const u = ss < 0.18 ? -0.9 * (ss / 0.18) : -0.9 + 2.5 * ease(sat((ss - 0.18) / 0.16)), back = sat((ss - 0.5) / 0.4);
    lR = u * (1 - back); kR = ss < 0.2 ? 1.2 : 0.15; lL = 0; kL = 0.15; lean = -0.12; aL = 0.9 * (1 - back); aR = -0.6; oL = 0.7; oR = 0.6; fL = fR = 0.3; y = 0.92;
  } else if (st === ST.JUMP) {
    const u = sat(ss / 0.62); y = 0.93 + Math.sin(u * Math.PI) * 0.75; lean = 0.02; aL = aR = 2.75; fL = fR = 0.3; lL = 0.5; kL = 1.1; lR = -0.1; kR = 0.4;
  } else if (st === ST.JOY) {
    const b = Math.abs(Math.sin(ss * 5.5)); y += b * 0.22; aL = 2.6 + b * 0.3; aR = 2.8 - b * 0.4; fL = 0.3; fR = 0.4; oL = oR = 0.3; lean = 0;
  } else if (st === ST.SAD) { lean = 0.24; nod = 0.55; aL = aR = -0.35; fL = fR = 1.35; oL = oR = 0.55; }
  else if (st === ST.SIGNAL) { aR = 2.9 * ease(sat(ss / 0.3)); fR = 0.05; lean = 0; }
  J.hip.position.y = y; J.hip.rotation.set(roll, 0, -lean); J.torso.rotation.z = st === ST.RUN ? -0.05 : 0; J.head.rotation.z = lean * 0.6 - nod;
  J.lL.rotation.z = lL + lean * 0.85; J.lR.rotation.z = lR + lean * 0.85; J.kL.rotation.z = -kL; J.kR.rotation.z = -kR;
  if (st === ST.DOWN || st === ST.DIVE || st === ST.TACKLE || st === ST.UP) { J.lL.rotation.z = lL; J.lR.rotation.z = lR; }
  J.aL.rotation.set(oL, 0, aL); J.aR.rotation.set(-oR, 0, aR); J.fL.rotation.z = fL; J.fR.rotation.z = fR;
}

const numberTex = (n, k) => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.font = '800 52px Archivo, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = k.ink; g.fillText(n, 32, 35);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
};
function crowdTex(cols) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#23252b'; g.fillRect(0, 0, 512, 256);
  const mix = [...cols, ...cols, '#d8d3c8', '#3b4250', '#7a4b3a', '#a9b3bd', '#1b1d22'];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 42; x++) {
    if (Math.random() < 0.1) continue; const px = x * 12.2 + Math.random() * 3, py = y * 16 + 5;
    g.fillStyle = mix[Math.floor(Math.random() * mix.length)]; g.fillRect(px, py + 4, 8, 8); g.fillStyle = ['#c99a78', '#8a5a40', '#e0b797'][Math.floor(Math.random() * 3)]; g.fillRect(px + 2, py - 1, 4, 5);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = 1000; return t; // 1000 = repeat
}
function tex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const turfTex = () => { const t = tex(256, 256, g => { for (let i = 0; i < 5200; i++) { const d = Math.random(); g.strokeStyle = d < 0.5 ? `rgba(12,40,16,${0.1 + d * 0.5})` : `rgba(150,205,120,${(d - 0.45) * 0.42})`; const x = Math.random() * 256, y = Math.random() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.random() * 5 - 2.5, y - 3 - Math.random() * 6); g.stroke(); } }); t.wrapS = t.wrapT = 1000; t.repeat.set(64, 40); t.anisotropy = 8; return t; };
const skyTex = () => tex(8, 256, g => { const k = g.createLinearGradient(0, 0, 0, 256); k.addColorStop(0, '#070d1f'); k.addColorStop(0.55, '#14254a'); k.addColorStop(0.85, '#3a4f7d'); k.addColorStop(1, '#6d7da0'); g.fillStyle = k; g.fillRect(0, 0, 8, 256); });
const lampTex = () => tex(208, 128, g => { g.fillStyle = '#141a28'; g.fillRect(34, 24, 140, 80); for (let y = 0; y < 4; y++) for (let x = 0; x < 7; x++) { const X = 44 + x * 20, Y = 34 + y * 20, k = g.createRadialGradient(X, Y, 1, X, Y, 26); k.addColorStop(0, 'rgba(255,252,235,1)'); k.addColorStop(0.3, 'rgba(255,246,215,.75)'); k.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = k; g.fillRect(X - 26, Y - 26, 52, 52); } });
const ballTex = () => tex(512, 256, g => { // white with club-neutral panels, seams running end to end and a grippy surface
  g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, 512, 256); g.fillStyle = 'rgba(60,60,60,.10)'; for (let y = 6; y < 256; y += 7) for (let x = (y % 2) * 3; x < 512; x += 7) g.fillRect(x, y, 2, 2);
  for (let i = 0; i < 4; i++) { const x = i * 128 + 64; g.fillStyle = i % 2 ? '#c8102e' : '#14233f'; g.beginPath(); g.moveTo(x, 34); g.quadraticCurveTo(x + 34, 128, x, 222); g.quadraticCurveTo(x - 34, 128, x, 34); g.fill(); g.strokeStyle = 'rgba(70,66,60,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 256); g.stroke(); }
  g.fillStyle = '#14233f'; g.fillRect(0, 0, 512, 14); g.fillRect(0, 242, 512, 14); });
function boardTex(home, name) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 32; const g = c.getContext('2d');
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? home.trim : home.body; g.fillRect(i * 256, 0, 256, 32); g.fillStyle = i % 2 ? home.body : home.ink; g.font = '800 23px Archivo, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i % 2 ? 'RL MANAGER' : name.toUpperCase(), i * 256 + 128, 17); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = 1000; t.repeat.set(3, 1); return t;
}

export function create3D(canvas, { onLost } = {}) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.outputColorSpace = T.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const lost = e => { e.preventDefault(); onLost?.(); }; canvas.addEventListener('webglcontextlost', lost);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, 0.08, 260); scene.add(cam);
  const hemi = new T.HemisphereLight('#e8f0ff', '#47603f', 1.7), sun = new T.DirectionalLight('#fff4e0', 2.3);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 10, far: 110 }); sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.03;
  scene.add(hemi, sun, sun.target);
  const J = rig(), M = new T.Matrix4(), V = new T.Vector3(), col = new T.Color(), HIDE = new T.Matrix4().makeScale(0, 0, 0);
  const lam = (o = {}) => new T.MeshLambertMaterial(o);

  // body parts: joint, shape, offset from the joint, and what colour it takes from the kit
  const cap = (r, l) => new T.CapsuleGeometry(r, l, 3, 8), parts = [];
  const add = (joints, geo, off, colour, size) => { geo.translate(...off); if (size) geo.scale(...size); const im = new T.InstancedMesh(geo, lam(), MEN * joints.length); im.castShadow = true; im.frustumCulled = false; scene.add(im); parts.push({ joints, im, colour }); };
  const chest = new T.CylinderGeometry(0.235, 0.18, 0.5, 12), hoop = new T.CylinderGeometry(0.226, 0.212, 0.12, 12);
  add(['torso'], chest, [0, 0.29, 0], k => k.body, [0.68, 1, 1]);
  add(['torso'], new T.SphereGeometry(0.235, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), [0, 0, 0], k => k.body, [0.68, 0.45, 1]); parts.at(-1).im.geometry.translate(0, 0.54, 0);
  add(['torso'], hoop, [0, 0.33, 0], k => k.trim, [0.7, 1, 1.02]);
  add(['hip'], new T.CylinderGeometry(0.185, 0.2, 0.2, 10), [0, 0, 0], k => k.shorts, [0.78, 1, 1.05]);
  add(['head'], new T.SphereGeometry(0.115, 12, 10), [0, 0.06, 0], () => SKIN, [1, 1.15, 0.9]);
  add(['head'], new T.SphereGeometry(0.122, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.45), [-0.022, 0.066, 0], () => HAIR, [1, 1.15, 0.92]);
  add(['head'], new T.SphereGeometry(0.0125, 8, 6), [0.105, 0.076, 0.04], () => '#1b1513'); add(['head'], new T.SphereGeometry(0.0125, 8, 6), [0.105, 0.076, -0.04], () => '#1b1513');
  for (const z of [0.041, -0.041]) add(['head'], new T.BoxGeometry(0.014, 0.01, 0.042), [0.103, 0.104, z], () => HAIR); add(['head'], new T.BoxGeometry(0.02, 0.032, 0.022), [0.112, 0.047, 0], () => SKIN); add(['head'], new T.BoxGeometry(0.01, 0.008, 0.044), [0.1, 0.008, 0], () => '#7d4a3c');
  add(['aL', 'aR'], cap(0.068, 0.2), [0, -0.12, 0], k => k.body);
  add(['fL', 'fR'], cap(0.05, 0.22), [0, -0.12, 0], () => SKIN);
  add(['lL', 'lR'], cap(0.088, 0.3), [0, -0.21, 0], () => SKIN);
  add(['lL', 'lR'], new T.CylinderGeometry(0.108, 0.118, 0.26, 10), [0, -0.12, 0], k => k.shorts);
  add(['kL', 'kR'], cap(0.062, 0.28), [0, -0.2, 0], k => k.body);
  add(['kL', 'kR'], new T.BoxGeometry(0.25, 0.08, 0.095), [0.05, -0.42, 0], () => BOOT);
  const backs = [], backGeo = new T.PlaneGeometry(0.3, 0.3); backGeo.rotateY(-Math.PI / 2);
  for (let i = 0; i < 26; i++) { const b = new T.Mesh(backGeo, lam({ transparent: true, side: T.DoubleSide })); b.matrixAutoUpdate = false; b.frustumCulled = false; scene.add(b); backs.push(b); }
  const ballGeo = new T.SphereGeometry(0.115, 14, 10); ballGeo.scale(1.45, 1, 1); const ball = new T.Mesh(ballGeo, lam({ color: '#f6f3ea' })); ball.castShadow = true; scene.add(ball);
  const seam = new T.Mesh(new T.CylinderGeometry(0.1165, 0.1165, 0.03, 14, 1, true), lam({ color: '#c8102e' })); seam.rotation.z = Math.PI / 2; ball.add(seam);

  // your own arms, seen only when you look through a player's eyes. Each hand is built around the ball it holds:
  // palm on the side, four fingers spread over the front, thumb on the back.
  const arms = new T.Object3D(), sleeve = lam(), skin = lam({ color: SKIN }), nail = lam({ color: '#d9ab8c' }), mine = new T.Object3D(); cam.add(arms); arms.visible = false;
  const BR = 0.098, BL = 0.148, shell = new T.Mesh(new T.SphereGeometry(1, 28, 20), new T.MeshLambertMaterial({ map: ballTex() })); shell.scale.set(BR, BL, BR); mine.add(shell); arms.add(mine);
  const UP = new T.Vector3(0, 1, 0), P0 = new T.Vector3(), P1 = new T.Vector3(), bone = (parent, a, b, r0, r1, mat) => { // a tapered bone with round ends, from a to b
    P0.set(...a); P1.set(...b); const d = P1.clone().sub(P0), n = d.length(), m = new T.Mesh(new T.CylinderGeometry(r1, r0, n, 10), mat); m.position.copy(P0).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); const k = new T.Mesh(new T.SphereGeometry(r1, 10, 8), mat); k.position.copy(P1); parent.add(m, k); return m; };
  const on = (ang, h, off) => { const r = BR * Math.sqrt(Math.max(0, 1 - (h / BL) ** 2)) + off; return [Math.sin(ang) * r, h, Math.cos(ang) * r]; }; // a point on the ball: ang 0 faces you, PI faces away
  const hand = (s, open) => {
    const g = new T.Object3D(), P = open ? (a, h) => { const q = (a - 1.62) / 1.2; return [s * (0.02 + q * q * 0.03), 0.02 + h * 0.8, 0.02 - q * 0.115]; } : (a, h, o = 0.011) => { const [x, y, z] = on(a, h, o); return [s * x, y, z]; };
    const wrist = open ? [s * 0.03, -0.045, 0.085] : [s * 0.118, -0.082, 0.072], elbow = open ? [s * 0.12, -0.2, 0.36] : [s * 0.225, -0.27, 0.3];
    bone(g, elbow, wrist, 0.05, 0.031, skin); const c = [0, 1, 2].map(i => elbow[i] + (wrist[i] - elbow[i]) * 0.3), cuff = bone(g, elbow, c, 0.07, 0.06, sleeve); cuff.renderOrder = 0;
    const palm = new T.Mesh(new T.SphereGeometry(0.044, 14, 10), skin); palm.scale.set(0.5, 1.05, 1); const at = P(1.42, -0.022, 0.012); palm.position.set(...at); palm.rotation.set(-0.35, 0, 0); g.add(palm); bone(g, wrist, at, 0.031, 0.034, skin);
    [[0.058, 2.62, 0.0135], [0.028, 2.82, 0.0142], [-0.004, 2.78, 0.0136], [-0.034, 2.55, 0.0118]].forEach(([h, reach, r]) => { const k0 = P(1.62, h * 0.62 - 0.006, 0.014), k1 = P(1.62 + (reach - 1.62) * 0.42, h * 0.86, 0.0125), k2 = P(1.62 + (reach - 1.62) * 0.75, h, 0.011), k3 = P(reach, h * 1.04, 0.009); bone(g, at, k0, r * 1.15, r * 1.12, skin); bone(g, k0, k1, r * 1.1, r, skin); bone(g, k1, k2, r, r * 0.92, skin); bone(g, k2, k3, r * 0.92, r * 0.8, skin); });
    const t0 = P(1.12, -0.02, 0.014), t1 = P(0.86, 0.022, 0.0135), t2 = P(0.68, 0.056, 0.011); bone(g, at, t0, 0.02, 0.0175, skin); bone(g, t0, t1, 0.0172, 0.0155, skin); bone(g, t1, t2, 0.0155, 0.0125, skin); const n = new T.Mesh(new T.SphereGeometry(0.009, 8, 6), nail); n.scale.set(0.85, 1.25, 0.45); const q = P(0.7, 0.052, 0.023); n.position.set(...q); g.add(n);
    arms.add(g); return g;
  };
  const held = [hand(-1), hand(1)], empty = [hand(-1, 1), hand(1, 1)];
  arms.traverse(m => { if (m.isMesh) { m.renderOrder = 10; m.material.transparent = true; m.frustumCulled = false; } }); // drawn last, over a fresh depth buffer, so the ground and other players never cut through them
  const wipe = new T.Mesh(new T.PlaneGeometry(0.001, 0.001), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false })); wipe.renderOrder = 9; wipe.frustumCulled = false; wipe.position.z = -1; wipe.onBeforeRender = r => r.clearDepth(); arms.add(wipe);

  // the ground
  const field = new T.Mesh(new T.PlaneGeometry(100 + APRON.x * 2, WIDE + APRON.y * 2), lam()); field.rotation.x = -Math.PI / 2; field.receiveShadow = true; scene.add(field);
  const turf = new T.Mesh(new T.PlaneGeometry(100 + APRON.x * 2, WIDE + APRON.y * 2), lam({ map: turfTex(), transparent: true, depthWrite: false })); turf.rotation.x = -Math.PI / 2; turf.position.y = 0.012; turf.visible = false; scene.add(turf); // blades of grass, only worth drawing from head height
  const sky = new T.Mesh(new T.SphereGeometry(230, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ map: skyTex(), side: T.BackSide, fog: false })); sky.visible = false; scene.add(sky);
  const towers = new T.Object3D(); towers.visible = false; scene.add(towers); const lampMat = new T.MeshBasicMaterial({ map: lampTex(), fog: false, transparent: true, side: T.DoubleSide }), mastMat = new T.MeshBasicMaterial({ color: '#0d1220', fog: false });
  for (const x of [-74, -26, 26, 74]) for (const z of [-66, 66]) { const m = new T.Mesh(new T.CylinderGeometry(0.4, 0.6, 38, 6), mastMat), l = new T.Mesh(new T.PlaneGeometry(13, 8), lampMat); m.position.set(x, 19, z); l.position.set(x, 38, z * 0.98); l.lookAt(0, 6, 0); towers.add(m, l); }
  for (const z of [-22, 22]) for (const x of [-92, 92]) { const m = new T.Mesh(new T.CylinderGeometry(0.4, 0.6, 38, 6), mastMat), l = new T.Mesh(new T.PlaneGeometry(13, 8), lampMat); m.position.set(x, 19, z); l.position.set(x * 0.98, 38, z); l.lookAt(0, 6, 0); towers.add(m, l); }
  const verge = new T.Mesh(new T.PlaneGeometry(400, 400), lam({ color: '#27472c' })); verge.rotation.x = -Math.PI / 2; verge.position.y = -0.05; scene.add(verge);
  const white = lam({ color: '#ffffff' }), pad = lam({ color: '#1d5c3a' });
  for (const x of [-50, 50]) {
    for (const z of [-2.75, 2.75]) { const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 11, 8), white); p.position.set(x, 5.5, z); p.castShadow = true; const q = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 1.7, 10), pad); q.position.set(x, 0.85, z); scene.add(p, q); }
    const b = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 5.5, 8), white); b.rotation.x = Math.PI / 2; b.position.set(x, 3, 0); scene.add(b);
  }
  for (const x of [-59, -50, 50, 59]) for (const z of [-34, 34]) { const p = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.2, 6), lam({ color: '#f2c230' })); p.position.set(x, 0.6, z); scene.add(p); }
  // the stands face the field; from behind they aren't drawn, so the camera can sit in the crowd
  const crowdMat = new T.MeshBasicMaterial(), boardMat = new T.MeshBasicMaterial(), wallMat = new T.MeshBasicMaterial({ color: '#1b1e26' });
  const stand = (len, yaw, dist) => {
    const slope = new T.PlaneGeometry(len, 27); slope.rotateX(-0.95); const uv = slope.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 24); const s = new T.Mesh(slope, crowdMat);
    s.position.set(0, 12.2, -dist - 9.5); const h = new T.Object3D(); h.rotation.y = yaw; h.add(s);
    const b = new T.Mesh(new T.PlaneGeometry(len - 6, 0.95), boardMat); b.position.set(0, 0.5, -dist + 3); h.add(b);
    const wall = new T.Mesh(new T.PlaneGeometry(len, 2.2), wallMat); wall.position.set(0, 0.9, -dist + 1.4); h.add(wall); scene.add(h);
  };
  stand(132, 0, 43.5); stand(132, Math.PI, 43.5); stand(92, Math.PI / 2, 68); stand(92, -Math.PI / 2, 68);
  const rainGeo = new T.BufferGeometry(), drops = new Float32Array(500 * 6); for (let i = 0; i < 500; i++) { const x = Math.random() * 50 - 25, y = Math.random() * 16, z = Math.random() * 50 - 25; drops.set([x, y, z, x + 0.05, y + 0.55, z], i * 6); }
  rainGeo.setAttribute('position', new T.BufferAttribute(drops, 3)); const rain = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: '#cfdcea', transparent: true, opacity: 0.32 })); rain.frustumCulled = false; scene.add(rain);

  let clip, at, worn, W = 1, H = 1, view = 'tv', goals = [], tryAt = Infinity, dir = 1; const pos = new T.Vector3(), look = new T.Vector3(), owned = [];
  const free = () => { for (const t of owned.splice(0)) t.dispose(); };
  // Through a player's eyes. clip.pov: { me, look: [x, y, height], hands, eye, roll, pins } (made by pov.js)
  function eyes(t, o) {
    const v = clip.pov, q = v.me * F, x = o.men[q] - 50, z = o.men[q + 1] - WIDE / 2, run = sat(o.men[q + 3] / 6), step = o.men[q + 6] / 1.45 * Math.PI, bob = Math.sin(step * 2) * 0.035 * run;
    look.set(v.look[0] - 50, v.look[2] ?? 1.4, v.look[1] - WIDE / 2);
    pos.set(x, (v.eye ?? 1.68) + bob, z); if (pos.y < 0.2) pos.y = 0.2;
    const wide = Math.min(74, Math.max(46, 2 * Math.atan(Math.tan((v.wide || 66) * Math.PI / 360) * H / W) * 180 / Math.PI)); if (Math.abs(cam.fov - wide) > 0.01) { cam.fov = wide; cam.updateProjectionMatrix(); }
    cam.position.copy(pos); cam.lookAt(look); cam.rotateZ(Math.sin(step) * 0.008 * run + (v.roll || 0));
    arms.visible = !!v.hands; if (arms.visible) {
      const k = Math.tan(cam.fov * Math.PI / 360), sway = Math.sin(step) * 0.014 * run, has = v.hands === 'ball', up = v.hands === 'up'; mine.visible = held[0].visible = held[1].visible = has; empty[0].visible = empty[1].visible = !has; sleeve.color.set(worn[clip.who[v.me].side].body);
      arms.position.set(sway, (up ? (W > H ? -0.55 : -0.2) : W > H ? -0.72 : -0.43) * k * (has ? 1 : 0.95) + bob * 0.5 + (v.lift || 0), -0.52); arms.rotation.set(has ? -0.5 : up ? 0.5 : -0.2, 0, has ? Math.sin(step) * 0.05 * run : 0);
      const w = Math.min(0.2, k * W / H * 0.52 * 0.62); empty.forEach((g, i) => { const s = i ? 1 : -1; g.position.set(s * w, i ? 0 : sway * 0.6, 0); g.rotation.set(0, s * 0.25, -s * (up ? 0.12 : 0.2)); });
    }
    sun.target.position.set(x + 8, 0, z); sun.position.set(x - 14, 46, z + 24); if (rain.visible) rain.position.set(x, -((t * 17) % 5), z);
    if (o.ball[3] < 0) ball.scale.setScalar(Math.min(2.4, Math.max(1, ball.position.distanceTo(pos) / 11))); // a ball a long way off stays big enough to follow
    cam.updateMatrixWorld(true); R.render(scene, cam);
    return (v.pins || []).map(p => { V.set(p[0] - 50, p[2], p[1] - WIDE / 2).project(cam); return { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, on: V.z < 1 }; });
  }
  return {
    kind: '3d',
    get view() { return view; }, set view(v) { view = v; },
    load(c, k, names) {
      free(); clip = c; worn = k; at = sampler(c); dir = c.k.poss ? -1 : 1; goals = c.marks.filter(m => m.kind === 'goalcam'); tryAt = c.marks.find(m => m.kind === 'try')?.t ?? Infinity;
      const own = t => { owned.push(t); return t; };
      const f = own(new T.CanvasTexture(paintField(12, k[0], k[1], c.wet))); f.colorSpace = T.SRGBColorSpace; f.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); field.material.map = f; field.material.needsUpdate = true;
      crowdMat.map = own(crowdTex([k[0].body, k[0].trim, k[0].body, k[1].body])); crowdMat.color.set(c.wet ? '#7d8594' : '#a5a6ad'); crowdMat.needsUpdate = true;
      boardMat.map = own(boardTex(k[0], names[0])); boardMat.needsUpdate = true; pad.color.set(k[0].body);
      const sky = c.wet ? '#39424f' : '#16233f'; R.setClearColor(sky); scene.fog = new T.Fog(sky, 90, 210); hemi.intensity = c.wet ? 1.5 : 1.8; sun.intensity = c.wet ? 1.2 : 2.4; rain.visible = !!c.wet;
      const kitOf = i => (i === REF ? { body: '#ff5fa2', trim: '#1a1a1a', shorts: '#1a1a1a' } : c.who[i] ? { ...k[c.who[i].side], shorts: k[c.who[i].side].trim } : { body: '#888', trim: '#888', shorts: '#888' });
      for (const p of parts) for (let i = 0; i < MEN; i++) for (let j = 0; j < p.joints.length; j++) p.im.setColorAt(i * p.joints.length + j, col.set(p.colour(kitOf(i))));
      for (const p of parts) p.im.instanceColor.needsUpdate = true;
      backs.forEach((b, i) => { const w = c.who[i]; b.visible = !!w; if (w) { b.material.map = own(numberTex(w.no, k[w.side])); b.material.needsUpdate = true; } });
    },
    resize(w, h, r) { W = w; H = h; R.setPixelRatio(r); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 50 : 36; cam.updateProjectionMatrix(); },
    draw(t, again) {
      const o = at(t), holder = o.ball[3]; turf.visible = sky.visible = towers.visible = !!clip.pov; if (!clip.pov) arms.visible = false;
      for (let i = 0; i < MEN; i++) {
        const q = i * F, st = o.men[q + 4], big = clip.who[i]?.fwd ? 1.07 : 1;
        if (st < 0 || (clip.pov && i === clip.pov.me)) { for (const p of parts) for (let j = 0; j < p.joints.length; j++) p.im.setMatrixAt(i * p.joints.length + j, HIDE); if (backs[i]) backs[i].visible = false; continue; }
        J.root.position.set(o.men[q] - 50, 0, o.men[q + 1] - WIDE / 2); J.root.rotation.y = -o.men[q + 2]; J.root.scale.set(big, 1 + (big - 1) * 0.3, big);
        pose(J, st, o.men[q + 5], o.men[q + 3], o.men[q + 6], holder === i); J.root.updateMatrixWorld(true);
        for (const p of parts) p.joints.forEach((n, j) => p.im.setMatrixAt(i * p.joints.length + j, J[n].matrixWorld));
        if (backs[i]) { M.makeTranslation(-0.168, 0.35, 0); backs[i].matrix.multiplyMatrices(J.torso.matrixWorld, M); backs[i].matrixWorldNeedsUpdate = true; }
        if (holder === i) { // the ball sits in the arm, or goes down with the hands
          const low = st === ST.DIVE || st === ST.JUMP, n = J.fR.matrixWorld; V.set(low ? 0.02 : 0.1, -0.3, low ? -0.12 : -0.04).applyMatrix4(n); ball.position.copy(V); if (ball.position.y < 0.13) ball.position.y = 0.13; ball.rotation.set(0, -o.men[q + 2] + 0.5, low ? 0 : 0.5);
        }
      }
      for (const p of parts) p.im.instanceMatrix.needsUpdate = true;
      if (holder < 0) { ball.position.set(o.ball[0] - 50, Math.max(0.13, o.ball[2]), o.ball[1] - WIDE / 2); const spin = o.ball[2] > 0.4 ? t * 11 : 0; ball.rotation.set(0, dir > 0 ? 0 : Math.PI, -spin); }
      ball.scale.setScalar(1); if (clip.pov) return eyes(t, o);
      // camera
      const g = goals.find(m => t >= m.t - 1e-3), cx = o.cam[0] - 50, cz = o.cam[1] - WIDE / 2, tall = W < H;
      if (again) { // the replay: low behind the dead-ball line, looking back at the play coming towards you
        const k = tall ? 1 : 0.85, side = cz > 0 ? -1 : 1; pos.set(dir * 60, 3.4, cz + side * 7 * k); look.set(cx * 0.9 + dir * 5, 1.9, cz);
        if (Math.abs(pos.z) < 5) pos.z = (pos.z < 0 ? -1 : 1) * 5;
      } else if (g) {
        const gx = g.x - 50, gz = g.y - WIDE / 2, px = g.dir * 50, dx = px - gx, dz = -gz, d = Math.hypot(dx, dz), u = ease(sat((t - g.t) / 4)), b = tall ? 11.5 : 9;
        pos.set(gx - dx / d * (b - u * 2), 3 + u * 0.8, gz - dz / d * (b - u * 2)); look.set(gx + dx * 0.75, 3 + Math.max(0, ball.position.y - 5) * 0.35, gz + dz * 0.75);
      } else {
        const zoom = 1 - 0.36 * ease(sat((t - tryAt) / 1.6));
        if (view === 'tv') { const k = (tall ? 0.86 : 0.95) * zoom; pos.set(cx * 0.96, 15.5 * k, cz + 25 * k); look.set(cx, 0.8, cz - 0.5); }
        else { const k = (tall ? 0.8 : 0.72) * zoom; pos.set(cx - dir * 20 * k, 10 * k, cz * 0.86); look.set(cx + dir * 5, 0.8, cz * 0.95); }
      }
      cam.position.copy(pos); cam.lookAt(look);
      sun.target.position.set(cx, 0, cz); sun.position.set(cx - 22, 46, cz + 24); if (rain.visible) rain.position.set(cx, -((t * 17) % 5), cz);
      R.render(scene, cam);
      const p = holder >= 0 && holder !== REF && clip.who[holder]; if (!p || g || again) return null;
      V.set(o.men[holder * F] - 50, 2.35, o.men[holder * F + 1] - WIDE / 2).project(cam); return { name: p.name, no: p.no, x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H };
    },
    calm(r) { R.shadowMap.enabled = false; sun.castShadow = false; R.setPixelRatio(r); R.setSize(W, H, false); }, // a slower phone: fewer pixels, no shadows
    info: () => R.info.render,
    dispose() { canvas.removeEventListener('webglcontextlost', lost); free(); scene.traverse(x => { x.geometry?.dispose?.(); x.material?.dispose?.(); x.dispose?.(); }); R.dispose(); R.forceContextLoss?.(); },
  };
}
