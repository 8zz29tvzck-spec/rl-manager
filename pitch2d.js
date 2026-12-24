// The 2D highlight view: the field from above, drawn on a canvas.
import { WIDE, MEN, REF, F, ST, sampler } from './highlights.js?v=20261224030244';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// The painted field, shared with the 3D view. Covers x -14 to 114 and y -6 to 74 at `s` pixels a metre.
export const APRON = { x: 14, y: 6 };
export function paintField(s, home, away, wet) {
  const c = document.createElement('canvas'), w = c.width = Math.round((100 + APRON.x * 2) * s), h = c.height = Math.round((WIDE + APRON.y * 2) * s), g = c.getContext('2d');
  const X = x => (x + APRON.x) * s, Y = y => (y + APRON.y) * s;
  g.fillStyle = wet ? '#28552f' : '#2f6a38'; g.fillRect(0, 0, w, h);
  for (let i = -1; i < 11; i++) { g.fillStyle = i % 2 ? (wet ? '#2d5d35' : '#357541') : (wet ? '#29572f' : '#2f6b39'); g.fillRect(X(i * 10), Y(0), 10 * s + 1, WIDE * s); }
  g.globalAlpha = 0.5; g.fillStyle = home.body; g.fillRect(X(-9), Y(0), 9 * s, WIDE * s); g.fillStyle = away.body; g.fillRect(X(100), Y(0), 9 * s, WIDE * s); g.globalAlpha = 1;
  g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.88)'; g.lineWidth = Math.max(1, s * 0.14);
  g.strokeRect(X(-9), Y(0), 118 * s, WIDE * s);
  const line = (x0, y0, x1, y1, dash = []) => { g.setLineDash(dash.map(d => d * s)); g.beginPath(); g.moveTo(X(x0), Y(y0)); g.lineTo(X(x1), Y(y1)); g.stroke(); };
  for (let i = 0; i <= 10; i++) line(i * 10, 0, i * 10, WIDE);
  for (const y of [10, 20, WIDE - 20, WIDE - 10]) for (let i = 1; i < 10; i++) line(i * 10 - 1, y, i * 10 + 1, y);
  g.setLineDash([]); g.font = `800 ${4.4 * s}px Archivo, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.72)';
  for (let i = 1; i < 10; i++) { const n = String(i <= 5 ? i * 10 : 100 - i * 10); g.fillText(n, X(i * 10), Y(WIDE - 14.8)); g.save(); g.translate(X(i * 10), Y(14.8)); g.rotate(Math.PI); g.fillText(n, 0, 0); g.restore(); }
  return c;
}

export function create2D(canvas) {
  const g = canvas.getContext('2d'); let clip, at, kit, field, W = 1, H = 1, dpr = 1, cx = 50, cy = 34, lastCut = -1;
  const trail = [];
  return {
    kind: '2d',
    load(c, k) { clip = c; kit = k; at = sampler(c); field = paintField(8, k[0], k[1], c.wet); lastCut = -1; trail.length = 0; },
    resize(w, h, r) { dpr = r; W = w; H = h; canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); },
    draw(t, again) { // again = the replay, shown closer in
      const o = at(t), s = Math.max(H / 82, Math.min(W / 72, 6.4)) * (again ? 1.75 : 1), hw = W / s / 2, hh = H / s / 2;
      const hold = (v, half, lo, hi) => (hi - lo < half * 2 ? (lo + hi) / 2 : clamp(v, lo + half, hi - half));
      const tx = hold(o.cam[0], hw, -APRON.x, 100 + APRON.x), ty = hold(o.cam[1], hh, -APRON.y, WIDE + APRON.y);
      if (o.cut !== lastCut) { lastCut = o.cut; trail.length = 0; } cx = tx; cy = ty;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#1d4425'; g.fillRect(0, 0, W, H);
      const X = x => (x - cx) * s + W / 2, Y = y => (y - cy) * s + H / 2;
      g.imageSmoothingEnabled = true; g.drawImage(field, X(-APRON.x), Y(-APRON.y), (100 + APRON.x * 2) * s, (WIDE + APRON.y * 2) * s);
      g.fillStyle = '#fff'; for (const x of [0, 100]) { g.fillRect(X(x) - 1.5, Y(34 - 2.75), 3, 5.5 * s); for (const y of [31.25, 36.75]) { g.beginPath(); g.arc(X(x), Y(y), Math.max(2.5, s * 0.35), 0, 7); g.fill(); } }
      const R = clamp(s * 1.3, 6.5, 17), holder = o.ball[3];
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const order = []; for (let i = 0; i < MEN; i++) if (o.men[i * F + 4] >= 0) order.push(i);
      order.sort((a, b) => (a === holder) - (b === holder) || (o.men[b * F + 4] === ST.DOWN) - (o.men[a * F + 4] === ST.DOWN));
      for (const i of order) {
        const q = i * F, x = X(o.men[q]), y = Y(o.men[q + 1]), st = o.men[q + 4], h = o.men[q + 2], p = clip.who[i]; if (!p) continue;
        const k = i === REF ? null : kit[p.side], low = st === ST.DOWN || st === ST.TACKLE || st === ST.DIVE, joy = st === ST.JOY ? Math.abs(Math.sin(o.men[q + 5] * 7)) * 2 : 0;
        g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 1.5, y + 2.5 + joy, R, R * 0.9, 0, 0, 7); g.fill();
        g.save(); g.translate(x, y - joy); g.rotate(h);
        if (low) g.scale(1.3, 0.78);
        if (i === holder) { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, R * 1.28, 0, 7); g.fill(); }
        g.fillStyle = k ? k.trim : '#111'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
        if (!low) { g.beginPath(); g.moveTo(R * 1.38, 0); g.lineTo(R * 0.7, -R * 0.62); g.lineTo(R * 0.7, R * 0.62); g.fill(); }
        g.fillStyle = k ? k.body : '#ff5fa2'; g.beginPath(); g.arc(0, 0, R * 0.8, 0, 7); g.fill(); g.restore();
        if (k) { g.fillStyle = k.ink; g.font = `800 ${Math.round(R * 1.12)}px Archivo, system-ui, sans-serif`; g.fillText(p.no, x, y - joy + 0.5); }
      }
      // the ball: it grows and its shadow falls away as it climbs
      const bx = X(o.ball[0]), by = Y(o.ball[1]), z = o.ball[2], up = Math.max(0, z - 1), r = R * 0.5 * (1 + up * 0.07);
      if (holder < 0) { trail.push([o.ball[0], o.ball[1], z]); if (trail.length > 16) trail.shift(); } else trail.length = 0;
      trail.forEach(([x, y, q], i) => { g.fillStyle = `rgba(255,255,255,${i / trail.length * 0.3})`; g.beginPath(); g.arc(X(x), Y(y) - Math.max(0, q - 1) * s * 0.45, r * 0.6, 0, 7); g.fill(); });
      g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(bx + up * 0.8, by + up * 0.8, r * 0.9, r * 0.6, 0, 0, 7); g.fill();
      const a = holder >= 0 ? o.men[holder * F + 2] : t * 9;
      const off = holder >= 0 ? R * 0.7 : 0;
      g.save(); g.translate(bx + Math.cos(a) * off, by + Math.sin(a) * off - up * s * 0.45); g.rotate(a); g.fillStyle = '#fff'; g.strokeStyle = '#1a1a1a'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, r * 1.15, r * 0.75, 0, 0, 7); g.fill(); g.stroke(); g.restore();
      const p = holder >= 0 && holder !== REF && clip.who[holder];
      if (p) {
        const x = X(o.men[holder * F]), y0 = Y(o.men[holder * F + 1]) - R - 15, y = y0 < 62 ? y0 + R * 2 + 30 : y0; g.font = '700 13px Archivo, system-ui, sans-serif'; const w = g.measureText(p.name).width + 12, lx = clamp(x, w / 2 + 4, W - w / 2 - 4);
        g.fillStyle = 'rgba(12,12,12,.82)'; g.beginPath(); g.roundRect(lx - w / 2, y - 10, w, 20, 4); g.fill(); g.fillStyle = '#fff'; g.fillText(p.name, lx, y + 0.5);
      }
    },
    dispose() {},
  };
}
