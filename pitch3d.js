// The 3D highlight view. three.js loads only when this file does, the first time 3D is used.
import * as T from './vendor/three-2.mjs';
import { WIDE, MEN, REF, F, ST, sampler } from './highlights.js?v=20261224235925';
import { createPlayers, createArms } from './body3d.js?v=20261224235925';
import * as LOOK from './looks.js?v=20261224235925';
import { paintField, APRON } from './pitch2d.js?v=20261224235925';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u), sat = v => clamp(v, 0, 1);
function crowdTex(cols) { // rows of people: shoulders, heads, a few scarves and arms in the air, darker towards the feet of the row behind
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#15171d'; g.fillRect(0, 0, 1024, 512);
  const mix = [...cols, ...cols, '#d8d3c8', '#3b4250', '#5d4238', '#8f9aa6', '#1b1d22', '#2b3a55', '#6c6f76'], R = Math.random, faces = ['#c99a78', '#8a5a40', '#e0b797', '#a87455', '#6b4632'], hair = ['#1c1613', '#3a2a20', '#6b4a2c', '#111', '#8a6a42'];
  for (let y = 0; y < 16; y++) { g.fillStyle = '#23262e'; g.fillRect(0, y * 32 + 27, 1024, 5); for (let x = 0; x < 48; x++) {
    if (R() < 0.07) continue; const px = x * 21.3 + 10 + R() * 5 - 2.5, py = y * 32 + 13 + R() * 3, shirt = mix[Math.floor(R() * mix.length)], face = faces[Math.floor(R() * 5)];
    if (R() < 0.12) { g.strokeStyle = shirt; g.lineWidth = 4; g.beginPath(); g.moveTo(px - 6, py + 9); g.lineTo(px - 9, py - 5); g.moveTo(px + 6, py + 9); g.lineTo(px + 9, py - 5); g.stroke(); }
    g.fillStyle = shirt; g.beginPath(); g.moveTo(px - 9, py + 18); g.quadraticCurveTo(px - 9, py + 5, px, py + 5); g.quadraticCurveTo(px + 9, py + 5, px + 9, py + 18); g.fill(); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(px - 9, py + 12, 18, 6); if (R() < 0.15) { g.fillStyle = cols[Math.floor(R() * cols.length)]; g.fillRect(px - 5, py + 4, 10, 4); }
    g.fillStyle = face; g.beginPath(); g.ellipse(px, py, 4.8, 5.8, 0, 0, 7); g.fill(); g.fillStyle = R() < 0.2 ? cols[Math.floor(R() * cols.length)] : hair[Math.floor(R() * 5)]; g.beginPath(); g.ellipse(px, py - 2.6, 5.1, 3.7, 0, Math.PI, 7); g.fill();
  } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 8; return t; // 1000 = repeat
}
function tex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const turfTex = () => { const t = tex(256, 256, g => { for (let i = 0; i < 5200; i++) { const d = Math.random(); g.strokeStyle = d < 0.5 ? `rgba(12,40,16,${0.1 + d * 0.5})` : `rgba(150,205,120,${(d - 0.45) * 0.42})`; const x = Math.random() * 256, y = Math.random() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.random() * 5 - 2.5, y - 3 - Math.random() * 6); g.stroke(); } }); t.wrapS = t.wrapT = 1000; t.repeat.set(64, 40); t.anisotropy = 8; return t; };
// How a game is lit (weather.js says which). sky: top to horizon, far: what the distance fades to and where, hemi, sun and rim: strength of the lights, crowd: tint, lamp and mast: the floodlights.
const NIGHT = ['#070d1f', '#14254a', '#3a4f7d', '#6d7da0'], LIGHT = {
  night: { sky: NIGHT, far: ['#16233f', 90, 210], hemi: 1.4, sun: 2.7, rim: 1.1, tone: '#fff4e0', crowd: '#a5a6ad', lamp: '#ffffff', mast: '#0d1220' },
  wet: { sky: NIGHT, far: ['#39424f', 90, 210], hemi: 1.35, sun: 1.5, rim: 0.9, tone: '#fff4e0', crowd: '#7d8594', lamp: '#ffffff', mast: '#0d1220' },
  day: { sky: ['#2f74bd', '#5a9bd8', '#a3cbea', '#e2edf2'], far: ['#b9d3e4', 130, 330], hemi: 2, sun: 3.2, rim: 1.1, tone: '#fff4e0', crowd: '#dcdde2', lamp: '#8a93a3', mast: '#6d7480' },
  dusk: { sky: ['#26335f', '#6a5587', '#d5886f', '#f6c37c'], far: ['#8a6a78', 110, 280], hemi: 1.5, sun: 2.9, rim: 1.3, tone: '#ffd3a1', crowd: '#c2aeac', lamp: '#fff6e0', mast: '#2a2436' },
};
const skyTex = L => tex(8, 256, g => { const k = g.createLinearGradient(0, 0, 0, 256); [0, 0.55, 0.85, 1].forEach((at, i) => k.addColorStop(at, L[i])); g.fillStyle = k; g.fillRect(0, 0, 8, 256); });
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

  // the ball: its long axis is x. It turns end over end from a boot, spirals from the hands, and tumbles along the ground
  const ballGeo = new T.SphereGeometry(1, 20, 14); ballGeo.scale(0.098, 0.146, 0.098); ballGeo.rotateZ(-Math.PI / 2); const ballMap = ballTex(), ball = new T.Mesh(ballGeo, lam({ map: ballMap })); ball.castShadow = true; scene.add(ball);
  const flight = { t: null, from: -1, x: 0, y: 0, z: 0, roll: 0, two: true, kicked: false, axis: new T.Quaternion(), hold: 1, off: new T.Vector3() }, QA = new T.Quaternion(), QB = new T.Quaternion(), XA = new T.Vector3(1, 0, 0), ZA = new T.Vector3(0, 0, 1), B3 = new T.Matrix4();

  // your own arms, seen only when you look through a player's eyes, and the ball between your hands
  const arms = new T.Object3D(), mine = new T.Object3D(); cam.add(arms); arms.visible = false; const reachers = createArms(arms), BR = 0.098, BL = 0.148, shell = new T.Mesh(new T.SphereGeometry(1, 28, 20), new T.MeshStandardMaterial({ map: ballMap, roughness: 0.62, transparent: true })); shell.scale.set(BR, BL, BR); shell.renderOrder = 10; shell.frustumCulled = false; mine.add(shell); arms.add(mine);
  // both are drawn last, over a fresh depth buffer, so the ground and other players never cut through them
  const wipe = new T.Mesh(new T.PlaneGeometry(0.001, 0.001), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false })); wipe.renderOrder = 9; wipe.frustumCulled = false; wipe.position.z = -1; wipe.onBeforeRender = r => r.clearDepth(); arms.add(wipe);

  // the ground
  const field = new T.Mesh(new T.PlaneGeometry(100 + APRON.x * 2, WIDE + APRON.y * 2), lam()); field.rotation.x = -Math.PI / 2; field.receiveShadow = true; scene.add(field);
  const turf = new T.Mesh(new T.PlaneGeometry(100 + APRON.x * 2, WIDE + APRON.y * 2), lam({ map: turfTex(), transparent: true, depthWrite: false })); turf.rotation.x = -Math.PI / 2; turf.position.y = 0.012; scene.add(turf); // blades of grass, only worth drawing from head height
  const sky = new T.Mesh(new T.SphereGeometry(230, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ map: skyTex(NIGHT), side: T.BackSide, fog: false })); scene.add(sky); const skies = { night: sky.material.map };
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
    const two = m.carry < 0.5; squad.ballAt(m, V); squad.at(m, 'chest', 0, two ? 0.25 : 0.12, 1, V2, true); QA.setFromUnitVectors(XA, V2.normalize()); // its long axis points where he is going
    if (two) { squad.at(m, 'chest', 0, 1, 0.15, V2, true); QA.setFromUnitVectors(XA, V2.normalize()); }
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
      const k = Math.tan(cam.fov * Math.PI / 360), stepX = Math.sin(step) * 0.014 * run, H1 = feel.hug, G = feel.low, sw = feel.swing; mine.visible = has;
      const y0 = (up ? (W > H ? -0.55 : -0.2) : W > H ? -0.72 : -0.43) * k * (has ? 1 : 0.95), y = y0 + bob * 0.5 + (v.lift || 0) - (1 - feel.show) * 0.35 + feel.near * 0.05 - feel.catch * 0.045;
      arms.position.set(stepX + (has ? -sw * 0.15 : sw * 0.16), y + (has ? -H1 * 0.035 + G * 0.05 : H1 * 0.05), -0.52 + (has ? H1 * 0.05 + feel.catch * 0.05 - G * 0.16 : -H1 * 0.1 - Math.abs(sw) * 0.09));
      arms.rotation.set((has ? -0.5 - G * 0.55 : up ? 0.5 : -0.2 - feel.near * 0.15), (has ? sw * 0.5 : -sw * 0.35), has ? stepX * 3.5 + sw * 0.35 : -sw * 0.2);
      const w = Math.min(0.2, k * W / H * 0.52 * 0.62) * (1 - feel.near * 0.35 - H1 * 0.15), c = 0.2 + feel.catch * 0.05;
      reachers.mesh.rotation.x = has ? G * 0.8 : 0;
      if (has) reachers.set([-0.113, -0.004, 0.02, 0.3, 0.55, -0.85, 1, 0.05, 0.42, c + 0.12, -0.6], [0.113, -0.004, 0.02, -0.3, 0.55, -0.85, -1, 0.05, 0.42, c + 0.12, -0.6]);
      else reachers.set([-w, stepX * 0.6, 0, 0.18 + H1 * 0.5, up ? 0.95 : 0.62, up ? -0.2 : -0.75, 0.55, up ? 0.1 : 0.35, up ? -0.9 : -0.5, 0.14 + H1 * 0.2, 0.3], [w, -stepX * 0.6, 0, -0.18 - H1 * 0.5, up ? 0.95 : 0.62, up ? -0.2 : -0.75, -0.55, up ? 0.1 : 0.35, up ? -0.9 : -0.5, 0.14 + H1 * 0.2, 0.3]);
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
      crowdMat.map = own(crowdTex([k[0].body, k[0].trim, k[0].body, k[1].body])); crowdMat.color.set(LIGHT[c.wet ? 'wet' : c.light || 'night'].crowd); crowdMat.needsUpdate = true;
      boardMat.map = own(boardTex(k[0], names[0])); boardMat.needsUpdate = true; pad.color.set(k[0].body);
      const l = c.wet ? 'wet' : c.light || 'night', L = LIGHT[l]; R.setClearColor(L.far[0]); scene.fog = new T.Fog(...L.far); hemi.intensity = L.hemi; sun.intensity = L.sun; sun.color.set(L.tone); rim.intensity = L.rim;
      sky.material.map = L.sky === NIGHT ? skies.night : (skies[l] ||= skyTex(L.sky)); lampMat.color.set(L.lamp); mastMat.color.set(L.mast); rain.visible = !!c.wet;
      const kitOf = i => (i === REF ? { body: '#ff5fa2', trim: '#1a1a1a', shorts: '#1a1a1a', ink: '#1a1a1a', no: 0 } : c.who[i] ? { ...k[c.who[i].side], shorts: k[c.who[i].side].trim, no: c.who[i].no, look: LOOK.of(c.who[i].id, c.who[i].look) } : { body: '#888', trim: '#888', shorts: '#888' });
      squad.colours(kitOf); if (c.pov) reachers.colour({ ...k[c.who[c.pov.me].side], shorts: k[c.who[c.pov.me].side].trim, look: LOOK.of(c.who[c.pov.me].id, c.who[c.pov.me].look) }); flight.t = null; lens.t = null; feel.t = null;
    },
    resize(w, h, r) { W = w; H = h; R.setPixelRatio(r); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 50 : 36; cam.updateProjectionMatrix(); },
    draw(t, again) {
      const o = at(t), holder = o.ball[3], pv = clip.pov, now = pv ? pv.t || 0 : t; if (!pv) arms.visible = false;
      if (pv) { o.cut = pv.cut || 0; if (pv.boot > 0) { const q = pv.me * F; o.men[q + 2] = pv.kickYaw; o.men[q + 4] = ST.KICK; o.men[q + 5] = pv.boot * 0.62; } }
      clock = now; squad.camera(cam, H); squad.draw(o, now, clip, { calm: !!pv?.calm, self: pv ? pv.me : -1, legs: !!pv && (pv.eye ?? 1.7) > 1.35, hands: !!pv && !!(pv.hands || pv.arms), each: (i, m) => {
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
        const zoom = 1 - 0.34 * ease(sat((t - tryAt) / 1.6)), v = holder >= 0 ? o.men[holder * F + 3] : 0, want = clamp(0.63 + Math.max(0, ball.position.y - 2.5) * 0.045 + v * 0.017 + (holder < 0 ? 0.08 : 0), 0.6, 1.3), dt = lens.t === null || o.cut !== lens.cut || Math.abs(t - lens.t) > 0.3 ? 9 : Math.max(0, t - lens.t); lens.z += (want - lens.z) * (1 - Math.exp(-dt * 1.5)); lens.t = t; lens.cut = o.cut; const k = lens.z * zoom;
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
