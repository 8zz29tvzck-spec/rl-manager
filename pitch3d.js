// The 3D highlight view. three.js loads only when this file does, the first time 3D is used.
import * as T from './vendor/three.mjs';
import { WIDE, MEN, REF, F, ST, sampler } from './highlights.js?v=20261224054105';
import { createPlayers, SKIN } from './body3d.js?v=20261224054105';
import { paintField, APRON } from './pitch2d.js?v=20261224054105';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u), sat = v => clamp(v, 0, 1);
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
  const rim = new T.DirectionalLight('#a9c6ff', 0.9); rim.position.set(20, 22, -40); scene.add(hemi, sun, sun.target, rim);
  const M = new T.Matrix4(), V = new T.Vector3(), V2 = new T.Vector3();
  const lam = (o = {}) => new T.MeshLambertMaterial(o), squad = createPlayers(scene);

  const backs = [], backGeo = new T.PlaneGeometry(0.3, 0.3); backGeo.rotateY(-Math.PI / 2);
  for (let i = 0; i < 26; i++) { const b = new T.Mesh(backGeo, lam({ transparent: true, side: T.DoubleSide })); b.matrixAutoUpdate = false; b.frustumCulled = false; scene.add(b); backs.push(b); }
  // the ball: its long axis is x. It turns end over end from a boot, spirals from the hands, and tumbles along the ground
  const ballGeo = new T.SphereGeometry(1, 20, 14); ballGeo.scale(0.098, 0.146, 0.098); ballGeo.rotateZ(-Math.PI / 2); const ballMap = ballTex(), ball = new T.Mesh(ballGeo, lam({ map: ballMap })); ball.castShadow = true; scene.add(ball);
  const flight = { t: null, from: -1, x: 0, y: 0, z: 0, roll: 0, two: true, kicked: false, axis: new T.Quaternion(), hold: 1, off: new T.Vector3() }, QA = new T.Quaternion(), QB = new T.Quaternion(), XA = new T.Vector3(1, 0, 0), ZA = new T.Vector3(0, 0, 1), B3 = new T.Matrix4();

  // your own arms, seen only when you look through a player's eyes. Each hand is built around the ball it holds:
  // palm on the side, four fingers spread over the front, thumb on the back.
  const arms = new T.Object3D(), sleeve = lam(), skin = lam({ color: SKIN }), nail = lam({ color: '#d9ab8c' }), mine = new T.Object3D(); cam.add(arms); arms.visible = false;
  const BR = 0.098, BL = 0.148, shell = new T.Mesh(new T.SphereGeometry(1, 28, 20), new T.MeshLambertMaterial({ map: ballMap })); shell.scale.set(BR, BL, BR); mine.add(shell); arms.add(mine);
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
  const turf = new T.Mesh(new T.PlaneGeometry(100 + APRON.x * 2, WIDE + APRON.y * 2), lam({ map: turfTex(), transparent: true, depthWrite: false })); turf.rotation.x = -Math.PI / 2; turf.position.y = 0.012; scene.add(turf); // blades of grass, only worth drawing from head height
  const sky = new T.Mesh(new T.SphereGeometry(230, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ map: skyTex(), side: T.BackSide, fog: false })); scene.add(sky);
  const towers = new T.Object3D(); scene.add(towers); const lampMat = new T.MeshBasicMaterial({ map: lampTex(), fog: false, transparent: true, side: T.DoubleSide }), mastMat = new T.MeshBasicMaterial({ color: '#0d1220', fog: false });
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
    s.position.set(0, 9.9, -dist - 9.5); const h = new T.Object3D(); h.rotation.y = yaw; h.add(s);
    const b = new T.Mesh(new T.PlaneGeometry(len - 6, 0.95), boardMat); b.position.set(0, 0.5, -dist + 3); h.add(b);
    const wall = new T.Mesh(new T.PlaneGeometry(len, 2.2), wallMat); wall.position.set(0, 0.9, -dist + 1.4); h.add(wall); scene.add(h);
  };
  stand(132, 0, 43.5); stand(132, Math.PI, 43.5); stand(92, Math.PI / 2, 68); stand(92, -Math.PI / 2, 68);
  const rainGeo = new T.BufferGeometry(), drops = new Float32Array(500 * 6); for (let i = 0; i < 500; i++) { const x = Math.random() * 50 - 25, y = Math.random() * 16, z = Math.random() * 50 - 25; drops.set([x, y, z, x + 0.05, y + 0.55, z], i * 6); }
  rainGeo.setAttribute('position', new T.BufferAttribute(drops, 3)); const rain = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: '#cfdcea', transparent: true, opacity: 0.32 })); rain.frustumCulled = false; scene.add(rain);

  let clip, at, worn, clock = 0, feel = { t: null, cut: 0, has: false, hug: 0, low: 0, swing: 0, show: 0, near: 0, catch: 0 }, lens = { z: 0.9, t: null, cut: 0 }, W = 1, H = 1, view = 'tv', goals = [], tryAt = Infinity, dir = 1; const pos = new T.Vector3(), look = new T.Vector3(), owned = [];
  // in someone's hands: between the palms, or tucked under one arm on the run. A catch slides into place rather than jumping there
  function inHands(m) {
    const J = squad.J, two = m.v < 2.6 || m.st !== ST.RUN; if (two) { V.set(0, -0.09, 0).applyMatrix4(J.hL); V2.set(0, -0.09, 0).applyMatrix4(J.hR); V.add(V2).multiplyScalar(0.5); B3.extractRotation(J.torso); QA.setFromRotationMatrix(B3); QB.setFromAxisAngle(ZA, Math.PI / 2 - 0.25); QA.multiply(QB); } else { V.set(0.055, -0.13, -0.045).applyMatrix4(J.fR); B3.extractRotation(J.fR); QA.setFromRotationMatrix(B3); QB.setFromAxisAngle(ZA, Math.PI / 2); QA.multiply(QB); }
    const dt = flight.t === null ? 1 : Math.max(0, clock - flight.t); if (flight.from !== m.i || flight.two !== two) { flight.off.copy(ball.position).sub(V); if (flight.off.length() > 1.6 || flight.t === null) flight.off.set(0, 0, 0); flight.two = two; }
    flight.off.multiplyScalar(Math.exp(-dt * 16)); V.add(flight.off); if (V.y < 0.11) V.y = 0.11; ball.position.copy(V); ball.quaternion.slerp(QA, flight.t === null ? 1 : 1 - Math.exp(-dt * 14)); flight.roll = 0;
  }
  function loose(o, now) {
    let dt = flight.t === null ? 0 : now - flight.t; const x = o.ball[0] - 50, y = Math.max(0.1, o.ball[2]), z = o.ball[1] - WIDE / 2, px = ball.position.x, py = ball.position.y, pz = ball.position.z;
    if (flight.from >= 0 || flight.t === null || o.cut !== flight.cut) { flight.cut = o.cut; flight.kicked = flight.from >= 0 && o.men[flight.from * F + 4] === ST.KICK; flight.roll = 0; flight.off.set(px - x, py - y, pz - z); if (flight.t === null || flight.off.length() > 1.6) flight.off.set(0, 0, 0); }
    flight.off.multiplyScalar(Math.exp(-Math.max(0, dt) * 12)); ball.position.set(x + flight.off.x, y + flight.off.y, z + flight.off.z); if (!(dt > 0) || dt > 0.3) dt = 0.001;
    if (y < 0.35 && !flight.kicked && (clip.pov ? clip.pov.tee : goals.some(g => now >= g.t - 1e-3)) && Math.hypot(x - flight.x, z - flight.z) < 0.01) { ball.quaternion.setFromAxisAngle(ZA, Math.PI / 2 - dir * 0.2); ball.position.y = 0.17; return; } // stood up on the tee
    const vx = (x - flight.x) / dt, vy = (y - flight.y) / dt, vz = (z - flight.z) / dt, flat = Math.hypot(vx, vz), sp = Math.hypot(flat, vy); if (clip.pov?.boot > 0 || (sp > 14 && vy > 5)) flight.kicked = true;
    if (sp > 1 && sp < 60) { const yaw = Math.atan2(-vz, vx); QA.setFromAxisAngle(V.set(0, 1, 0), yaw);
      if (y < 0.35 || flight.kicked) flight.roll -= dt * (y < 0.35 ? flat / 0.13 : 13); else flight.roll += dt * 26; // end over end, or a spiral
      if (y < 0.35 || flight.kicked) QB.setFromAxisAngle(ZA, flight.roll); else { QB.setFromAxisAngle(ZA, Math.atan2(vy, Math.max(0.1, flat)) * 0.7); QA.multiply(QB); QB.setFromAxisAngle(XA, flight.roll); }
      QA.multiply(QB); ball.quaternion.slerp(QA, 1 - Math.exp(-dt * 30)); }
    else if (y < 0.16) { const e = V.set(1, 0, 0).applyQuaternion(ball.quaternion), a = Math.atan2(-e.z, e.x); QA.setFromAxisAngle(V.set(0, 1, 0), a); ball.quaternion.slerp(QA, 1 - Math.exp(-dt * 9)); } // comes to rest on its side
  }
  const free = () => { for (const t of owned.splice(0)) t.dispose(); };
  // Through a player's eyes. clip.pov: { me, look: [x, y, height], hands, eye, roll, pins } (made by pov.js)
  function eyes(t, o) {
    const v = clip.pov, q = v.me * F, x = o.men[q] - 50, z = o.men[q + 1] - WIDE / 2, run = sat(o.men[q + 3] / 6), step = o.men[q + 6] / 1.45 * Math.PI, bob = Math.sin(step * 2) * 0.035 * run;
    look.set(v.look[0] - 50, v.look[2] ?? 1.4, v.look[1] - WIDE / 2);
    pos.set(x, (v.eye ?? 1.68) + bob, z); if (pos.y < 0.2) pos.y = 0.2;
    const wide = Math.min(74, Math.max(46, 2 * Math.atan(Math.tan((v.wide || 66) * Math.PI / 360) * H / W) * 180 / Math.PI)) * (1 - 0.42 * ease(Math.min(1, v.zoom || 0)) - 0.24 * ease(clamp((v.zoom || 0) - 1, 0, 1))); if (Math.abs(cam.fov - wide) > 0.01) { cam.fov = wide; cam.updateProjectionMatrix(); }
    cam.position.copy(pos); cam.lookAt(look); cam.rotateZ(Math.sin(step) * 0.008 * run + (v.roll || 0));
    const has = v.hands === 'ball', up = v.hands === 'up', hug = v.arms === 'hug', low = v.arms === 'ground', dt = feel.t === null || (v.cut || 0) !== feel.cut ? 1 : clamp((v.t || 0) - feel.t, 0, 0.1), go = (k, to, rate) => { feel[k] += (to - feel[k]) * (1 - Math.exp(-dt * rate)); }; feel.t = v.t || 0; feel.cut = v.cut || 0;
    if (has && !feel.has) feel.catch = 1; feel.has = has; feel.catch *= Math.exp(-dt * 9); go('hug', hug ? 1 : 0, 12); go('low', low ? 1 : 0, 9); go('swing', v.swing || 0, 26); go('show', has || ((v.hands || hug) && !(v.zoom > 0.12)) ? 1 : 0, 9); const c3 = o.ball[3] < 0 ? Math.hypot(o.ball[0] - 50 - x, o.ball[1] - WIDE / 2 - z) : 9; go('near', !has && v.hands === 'open' && c3 < 5 ? 1 - c3 / 5 : 0, 12);
    arms.visible = feel.show > 0.03; if (arms.visible) {
      const k = Math.tan(cam.fov * Math.PI / 360), stepX = Math.sin(step) * 0.014 * run, H1 = feel.hug, G = feel.low, sw = feel.swing; mine.visible = held[0].visible = held[1].visible = has; empty[0].visible = empty[1].visible = !has; sleeve.color.set(worn[clip.who[v.me].side].body);
      const y0 = (up ? (W > H ? -0.55 : -0.2) : W > H ? -0.72 : -0.43) * k * (has ? 1 : 0.95), y = y0 + bob * 0.5 + (v.lift || 0) - (1 - feel.show) * 0.35 + feel.near * 0.05 - feel.catch * 0.045;
      arms.position.set(stepX + (has ? -sw * 0.15 : sw * 0.16), y + (has ? -H1 * 0.035 + G * 0.05 : H1 * 0.05), -0.52 + (has ? H1 * 0.05 + feel.catch * 0.05 - G * 0.16 : -H1 * 0.1 - Math.abs(sw) * 0.09));
      arms.rotation.set((has ? -0.5 - G * 0.55 : up ? 0.5 : -0.2 - feel.near * 0.15), (has ? sw * 0.5 : -sw * 0.35), has ? stepX * 3.5 + sw * 0.35 : -sw * 0.2);
      const w = Math.min(0.2, k * W / H * 0.52 * 0.62) * (1 - feel.near * 0.35 - H1 * 0.15); empty.forEach((g, i) => { const s = i ? 1 : -1; g.position.set(s * w, i ? 0 : stepX * 0.6, 0); g.rotation.set(0, s * (0.25 + H1 * 0.5), -s * (up ? 0.12 : 0.2)); });
    }
    sun.target.position.set(x + 8, 0, z); sun.position.set(x - 14, 46, z + 24); if (rain.visible) rain.position.set(x, -((t * 17) % 5), z);
    ball.visible = o.ball[3] !== v.me; // yours is drawn in your hands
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
      const sky = c.wet ? '#39424f' : '#16233f'; R.setClearColor(sky); scene.fog = new T.Fog(sky, 90, 210); hemi.intensity = c.wet ? 1.35 : 1.4; sun.intensity = c.wet ? 1.5 : 2.7; rim.intensity = c.wet ? 0.9 : 1.1; rain.visible = !!c.wet;
      const kitOf = i => (i === REF ? { body: '#ff5fa2', trim: '#1a1a1a', shorts: '#1a1a1a' } : c.who[i] ? { ...k[c.who[i].side], shorts: k[c.who[i].side].trim } : { body: '#888', trim: '#888', shorts: '#888' });
      squad.colours(kitOf); flight.t = null; lens.t = null; feel.t = null;
      backs.forEach((b, i) => { const w = c.who[i]; b.visible = !!w; if (w) { b.material.map = own(numberTex(w.no, k[w.side])); b.material.needsUpdate = true; } });
    },
    resize(w, h, r) { W = w; H = h; R.setPixelRatio(r); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 50 : 36; cam.updateProjectionMatrix(); },
    draw(t, again) {
      const o = at(t), holder = o.ball[3], pv = clip.pov, now = pv ? pv.t || 0 : t; if (!pv) arms.visible = false;
      if (pv) { o.cut = pv.cut || 0; if (pv.boot > 0) { const q = pv.me * F; o.men[q + 2] = pv.kickYaw; o.men[q + 4] = ST.KICK; o.men[q + 5] = pv.boot * 0.62; } }
      clock = now; squad.draw(o, now, clip, { calm: !!pv?.calm, self: pv ? pv.me : -1, legs: !!pv && (pv.eye ?? 1.7) > 1.35, each: (i, m) => {
        if (backs[i]) { backs[i].visible = !!m && !(pv && i === pv.me); if (m) { M.makeTranslation(-0.139, 0.335, 0); backs[i].matrix.multiplyMatrices(squad.J.torso, M); backs[i].matrixWorldNeedsUpdate = true; } }
        if (m && holder === i) inHands(m);
      } });
      if (holder < 0) loose(o, now); flight.t = now; flight.from = holder; flight.x = o.ball[0] - 50; flight.y = Math.max(0.1, o.ball[2]); flight.z = o.ball[1] - WIDE / 2;
      ball.scale.setScalar(1); ball.visible = true; if (clip.pov) return eyes(t, o);
      // camera
      const g = goals.find(m => t >= m.t - 1e-3), cx = o.cam[0] - 50, cz = o.cam[1] - WIDE / 2, tall = W < H;
      if (again) { // the replay: low behind the dead-ball line, looking back at the play coming towards you
        const k = tall ? 1 : 0.85, side = cz > 0 ? -1 : 1; pos.set(dir * 60, 3.4, cz + side * 7 * k); look.set(cx * 0.9 + dir * 5, 1.9, cz);
        if (Math.abs(pos.z) < 5) pos.z = (pos.z < 0 ? -1 : 1) * 5;
      } else if (g) {
        const gx = g.x - 50, gz = g.y - WIDE / 2, px = g.dir * 50, dx = px - gx, dz = -gz, d = Math.hypot(dx, dz), u = ease(sat((t - g.t) / 4)), b = tall ? 11 : 9.5;
        pos.set(gx - dx / d * (b - u * 1.6), 2.3 + u * 0.7, gz - dz / d * (b - u * 1.6)); look.set(gx + dx * 0.75, 1.1 + Math.max(0, ball.position.y - 1) * 0.42, gz + dz * 0.75);
      } else {
        // follows like a camera operator: in close for the contact and the try, pulling back when the ball goes up or the play gets moving
        const zoom = 1 - 0.34 * ease(sat((t - tryAt) / 1.6)), v = holder >= 0 ? o.men[holder * F + 3] : 0, want = clamp(0.74 + Math.max(0, ball.position.y - 2.5) * 0.045 + v * 0.017 + (holder < 0 ? 0.08 : 0), 0.7, 1.3), dt = lens.t === null || o.cut !== lens.cut || Math.abs(t - lens.t) > 0.3 ? 9 : Math.max(0, t - lens.t); lens.z += (want - lens.z) * (1 - Math.exp(-dt * 1.5)); lens.t = t; lens.cut = o.cut; const k = lens.z * zoom;
        if (view === 'tv') { const q = k * (tall ? 1 : 0.94); pos.set(cx * 0.97, 10.4 * q, cz + 22.5 * q); look.set(cx, 1.1, cz - 0.8); }
        else { const q = k * (tall ? 1 : 0.9); pos.set(cx - dir * 17.5 * q, 6.6 * q, cz * 0.86); look.set(cx + dir * 4, 1.1, cz * 0.95); }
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
