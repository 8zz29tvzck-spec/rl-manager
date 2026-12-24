// One player on a turntable, for choosing how they look. Loaded only when that page opens, because it brings three.js with it.
import * as T from './vendor/three-2.mjs';
import { MEN, F, ST } from './highlights.js?v=20261224233406';
import { createPlayers } from './body3d.js?v=20261224233406';

export function createStage(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); R.outputColorSpace = T.SRGBColorSpace; R.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 0.1, 40), sun = new T.DirectionalLight('#fff4e0', 2.6), rim = new T.DirectionalLight('#a9c6ff', 1.2);
  sun.position.set(3, 4, 5); rim.position.set(-4, 3, -4); scene.add(new T.HemisphereLight('#eef3ff', '#6b6257', 1.9), sun, rim);
  const squad = createPlayers(scene); squad.shadows(false); const men = new Float32Array(MEN * F).fill(0); for (let i = 0; i < MEN; i++) men[i * F + 4] = -1; men[0] = 50; men[1] = 34; men[4] = ST.RUN;
  const o = { men, ball: [70, 1.7, 34, -1], cam: [0, 0], cut: 0 }, clip = { pov: true, who: [{ fwd: false }], ball: [] };
  let turn = 0.35, t = 0;
  return {
    // kit: { body, trim, no, ink, look }
    dress(kit) { squad.colours(i => (i ? { body: '#888', trim: '#888', shorts: '#888' } : { shorts: kit.trim, ...kit })); },
    spin(by) { turn += by; },
    // close: 0 the whole player, 1 head and shoulders
    draw(dt, w, h, close) {
      const px = Math.min(2, devicePixelRatio || 1); if (canvas.width !== Math.round(w * px) || canvas.height !== Math.round(h * px)) { R.setPixelRatio(px); R.setSize(w, h, false); cam.aspect = w / h; }
      const far = close ? 1.9 : 5, y = close ? 1.55 : 0.93; cam.position.set(0, y + (close ? 0.03 : 0.25), far); cam.lookAt(0, y, 0); cam.updateProjectionMatrix(); squad.camera(cam, h * px);
      t += dt; men[2] = Math.PI / 2 - turn; o.ball[0] = 50 + Math.cos(men[2]) * 20; o.ball[1] = 1.7; o.ball[2] = 34 + Math.sin(men[2]) * 20; squad.draw(o, t, clip, { calm: true }); R.render(scene, cam);
    },
    dispose() { scene.traverse(x => { x.geometry?.dispose?.(); x.material?.dispose?.(); }); R.dispose(); R.forceContextLoss?.(); },
  };
}
