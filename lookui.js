// "Your look" in Be a pro: the page, and the turning player on it. One canvas is kept between redraws of the page, so a tap never makes it blink.
import * as LOOK from './looks.js?v=20261224235059';
import { esc } from './lifeui.js?v=20261224235059';

const get = () => import('./look3d.js?v=20261224235059');
let S = null; // { canvas, stage, raf, last, close, kit }
export function page(v, at) {
  const L = LOOK.clean(v);
  return `<div class="pc"><h1>Your look</h1><div class="lookbox" data-look role="img" aria-label="${esc(LOOK.PARTS.map(([n, P], i) => `${n}: ${P[L[i]].at(-1)}`).join(', '))}"><p class="sub">Getting changed…</p></div>
  ${LOOK.PARTS.map(([n, P], i) => `<h2>${n}</h2>${i < 3 ? `<div class="swatches">${P.map(([h, nm], k) => `<button ${at(`${i}.${k}`)} aria-pressed="${L[i] === k}" aria-label="${n}: ${nm}" style="--sw:${h || 'transparent'}">${h ? '' : '×'}</button>`).join('')}</div>` : `<div class="seg">${P.map(([nm], k) => `<button ${at(`${i}.${k}`)} aria-pressed="${L[i] === k}">${nm}</button>`).join('')}</div>`}`).join('')}
  <p class="sub">You look like this in the 3D highlights, and your hands do when you see a play through your own eyes. Drag the picture to turn around.</p><div class="actions dock"><button class="btn" data-p="close">Done</button></div></div>`;
}
function frame(now) {
  if (!S) return; if (!S.canvas.isConnected) { close(); return; }
  const dt = Math.min(0.1, (now - (S.last || now)) / 1000), b = S.canvas.parentNode; S.last = now; if (!S.held && !S.still) S.stage.spin(dt * 0.35);
  S.stage.draw(dt, b.clientWidth, b.clientHeight, S.close); S.raf = requestAnimationFrame(frame);
}
// kit: the club's colours with your number and look. close: look at the face, not the whole player.
export async function mount(box, kit, close_) {
  if (!box) return; if (S) { S.kit = kit; S.close = close_; box.replaceChildren(S.canvas); if (S.stage) S.stage.dress(kit); return; }
  const canvas = document.createElement('canvas'), own = (S = { canvas, kit, close: close_, still: matchMedia('(prefers-reduced-motion: reduce)').matches });
  try {
    const m = await get(); if (S !== own) return; own.stage = m.createStage(canvas); own.stage.dress(own.kit); const now = document.querySelector('[data-look]'); if (!now) { close(); return; } now.replaceChildren(canvas);
    let x = null; canvas.onpointerdown = e => { x = e.clientX; own.held = 1; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = e => { if (x !== null) { own.stage.spin((e.clientX - x) * 0.012); x = e.clientX; } }; canvas.onpointerup = canvas.onpointercancel = () => { x = null; own.held = 0; };
    own.raf = requestAnimationFrame(frame);
  } catch { if (S === own) S = null; const n = document.querySelector('[data-look]'); if (n) n.innerHTML = '<p class="sub">This phone cannot show the picture, but your choices are kept.</p>'; }
}
export function close() { if (!S) return; const s = S; S = null; cancelAnimationFrame(s.raf); s.stage?.dispose(); }
