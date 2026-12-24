// Kicking for goal yourself in Be a pro. The rules and the picture; the match decides when (engine.js m.tee, pro.js kicked()).
// A marker sweeps across the posts and you stop it. The wind then moves the ball, so aim to the other side of it.
// The gap between the posts comes from the same chance the match would have used, tuned so that a steady hand gets about that chance.
import { CONFIG } from './config.js?v=20261224133550';
import * as SND from './sound.js?v=20261224133550';

const K = CONFIG.pro.kick, W = 360, H = 250, MID = W / 2, BASE = 150, TEE = 226, SPAN = 150; // SPAN: pixels for an aim of 1
export const gap = p => K.gap[0] + K.gap[1] * p * p; // half the space between the posts, on the scale of the sweep (-1 to 1)
export const land = (k, aim) => aim + k.wind;
export const good = (k, aim) => Math.abs(land(k, aim)) < gap(k.p);
export const aimAt = (k, ms) => Math.sin(ms / 1000 / k.secs * 2 * Math.PI);
export const windText = k => {
  const v = Math.abs(k.wind) / gap(k.p), way = k.wind > 0 ? 'right' : 'left'; if (Math.abs(k.wind) < 0.03) return 'No wind to speak of.';
  return `Wind to the ${way}. It will carry the ball ${v < 0.4 ? 'a little' : v < 0.8 ? 'about a quarter of the gap' : v < 1.3 ? 'about half the gap' : v < 2.2 ? 'most of the gap' : 'more than the whole gap'}, so aim ${k.wind > 0 ? 'left' : 'right'}.`;
};
export function scene(k) {
  const g = gap(k.p) * SPAN, far = k.kind === 'pen' ? k.dist : { centre: 20, mid: 28, wide: 36 }[k.where] || 26, top = BASE - 96 + far * 0.4, bar = BASE - 34 + far * 0.15, side = k.wind > 0 ? 1 : -1, a = Math.min(26, 6 + Math.abs(k.wind) * 70);
  const crowd = Array.from({ length: 90 }, (_, i) => `<circle cx="${(i * 47) % W}" cy="${70 + (i * 29) % 62}" r="1.6"/>`).join('');
  return `<svg class="kick" viewBox="0 0 ${W} ${H}" role="img" aria-label="The goal posts from behind the ball">
  <defs><linearGradient id="ksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101c33"/><stop offset="1" stop-color="#2b4468"/></linearGradient><linearGradient id="kturf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d7a3c"/><stop offset="1" stop-color="#1f5c2c"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#ksky)"/><rect y="66" width="${W}" height="${BASE - 66}" fill="#17233a"/><g fill="#8fa3c4" opacity=".55">${crowd}</g>
  <rect y="${BASE}" width="${W}" height="${H - BASE}" fill="url(#kturf)"/><path d="M0 ${BASE + 4}H${W}" stroke="#fff" stroke-width="2" opacity=".85"/><path d="M0 ${BASE + 26}H${W}" stroke="#fff" stroke-width="2.5" opacity=".35"/>
  <g stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"><path d="M${MID - g} ${BASE + 4}V${top}M${MID + g} ${BASE + 4}V${top}"/><path d="M${MID - g} ${bar}H${MID + g}" stroke-width="4"/></g>
  <g stroke="#ffd54a" stroke-width="3" fill="none" stroke-linecap="round">${Math.abs(k.wind) < 0.03 ? '' : `<path d="M${MID - side * a} 24H${MID + side * a}m${-side * 8} -6l${side * 8} 6l${-side * 8} 6"/>`}</g>
  <g data-aim><path d="M${MID} ${top - 4}V${TEE - 14}" stroke="#ffd54a" stroke-width="2" stroke-dasharray="5 5"/><circle cx="${MID}" cy="${bar - 26}" r="7" fill="none" stroke="#ffd54a" stroke-width="3"/></g>
  <ellipse cx="${MID}" cy="${TEE + 9}" rx="10" ry="3" fill="#000" opacity=".3"/><g data-ball><ellipse cx="${MID}" cy="${TEE}" rx="7" ry="11" fill="#f4efe4" stroke="#7a2f1d" stroke-width="2"/></g></svg>`;
}
// Runs one kick inside el. Returns { shoot } ; done(ok) is called when the ball has landed.
export function run(el, k, done) {
  const aim = el.querySelector('[data-aim]'), ball = el.querySelector('[data-ball]'), t0 = performance.now() - k.secs * 250; let raf = 0, at = 0, shot = 0;
  const live = () => el.isConnected && aim.isConnected;
  const sweep = t => { if (!live()) return; at = aimAt(k, t - t0); aim.setAttribute('transform', `translate(${at * SPAN} 0)`); raf = requestAnimationFrame(sweep); };
  raf = requestAnimationFrame(sweep);
  const shoot = () => {
    if (shot) return; shot = 1; cancelAnimationFrame(raf); SND.boot(); const ok = good(k, at), from = performance.now(), end = land(k, at);
    const fly = t => {
      if (!live()) return; const u = Math.min(1, (t - from) / K.fly), x = (at * u + k.wind * u * u) * SPAN, y = -(TEE - 74) * u - Math.sin(u * Math.PI) * 34, s = 1 - u * 0.62;
      ball.setAttribute('transform', `translate(${MID + x} ${TEE + y}) scale(${s}) rotate(${u * 1080}) translate(${-MID} ${-TEE})`);
      if (u < 1) return requestAnimationFrame(fly); ok ? SND.cheer(true, 0.8) : SND.groan(0.5); setTimeout(() => live() && done(ok, Math.abs(Math.abs(end) - gap(k.p)) < 0.03), 450);
    };
    requestAnimationFrame(fly);
  };
  return { shoot };
}
