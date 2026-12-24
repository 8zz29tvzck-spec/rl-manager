// Training drills in Be a pro: six small tapping games, each a run that ends with your first miss.
// The first run of a week teaches you a little; after that it is for fun and your own record (w.pro.best). Simulated weeks never play them.
import { CONFIG } from './config.js?v=20261224230932';
import * as KK from './kick.js?v=20261224230932';
import * as SND from './sound.js?v=20261224230932';

const D = CONFIG.pro.drill, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
// n: name. a: what it teaches. x: how to play.
export const LIST = {
  kick: { n: 'Kick for goal', a: 'kickGoal', x: 'Stop the marker so the wind carries the ball between the posts. They get closer together every time.' },
  bomb: { n: 'Under the high ball', a: 'hand', x: 'Tap Catch as the ball drops through the yellow band. It comes down faster every time.' },
  step: { n: 'Beat the defender', a: 'agi', x: 'The defender leans one way. Step the other. You get less time every time.' },
  pass: { n: 'Hit the gap', a: 'pass', x: 'Your runner cuts across. Pass early enough that the ball gets there as they reach the gap. The gap shrinks every time.' },
  tackle: { n: 'Pick your moment', a: 'tack', x: 'A runner comes straight at you. Tap Tackle as they fill the yellow ring. They come faster every time.' },
  drive: { n: 'Drive for metres', a: 'str', x: 'Tap Drive again and again to reach the line before the whistle. It is a stride further every time.' },
};
const W = 360, H = 250;
const field = (label, body) => `<svg class="kick" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><rect width="${W}" height="${H}" fill="#16243d"/><rect y="190" width="${W}" height="60" fill="#26683a"/><path d="M0 214H${W}" stroke="#fff" stroke-width="2" opacity=".35"/>${body}</svg>`;
const player = (x, y, c, extra = '') => `<g ${extra} transform="translate(${x} ${y})"><g data-body><circle cy="-52" r="9" fill="#c99871"/><path d="M-13 -40H13L9 -8H-9Z" fill="${c}"/><path d="M-6 -8L-9 18M6 -8L9 18" stroke="#1b1b1b" stroke-width="7" stroke-linecap="round"/><path d="M-13 -36L-20 -14M13 -36L20 -14" stroke="#c99871" stroke-width="6" stroke-linecap="round"/></g></g>`;

// Each round gets the stage, the row of buttons, how many you have done and how good you are at it (1 to 20), and calls back with whether you did it.
const ROUND = {
  kick(stage, bar, n, skill, back) {
    const k = { kind: 'conv', where: ['centre', 'mid', 'wide'][n % 3], p: clamp(0.92 + (skill - 12) * 0.012 - n * D.closer, 0.12, 0.97), wind: rnd(-1, 1) * CONFIG.pro.kick.wind * Math.min(1, 0.3 + n * 0.12), secs: CONFIG.pro.kick.secs };
    stage.innerHTML = `${KK.scene(k)}<p>${KK.windText(k)}</p>`; bar.innerHTML = '<button class="btn" type="button">Kick</button>'; const run = KK.run(stage, k, back), b = bar.firstElementChild;
    b.onclick = () => { b.disabled = true; run.shoot(); };
  },
  bomb(stage, bar, n, skill, back) {
    const secs = Math.max(0.55, (1.9 + (skill - 12) * 0.03) * D.faster ** n), x = rnd(110, 250), drift = rnd(-50, 50), top = 128, deep = 26; let t0 = 0, over = 0;
    stage.innerHTML = field('A high ball coming down', `<rect x="0" y="${top}" width="${W}" height="${deep}" fill="#ffd54a" opacity=".28"/>${player(x + drift, 200, '#e9e4d6')}<g data-fall><ellipse rx="11" ry="7" fill="#f4efe4" stroke="#7a2f1d" stroke-width="2"/></g>`);
    bar.innerHTML = '<button class="btn" type="button">Catch</button>'; const ball = stage.querySelector('[data-fall]'), b = bar.firstElementChild, wait = rnd(300, 900), y = u => -20 + 232 * u * u; let at = -20;
    const end = ok => { if (over) return; over = 1; b.disabled = true; ok ? SND.boot() : SND.hit(); setTimeout(() => stage.isConnected && back(ok), 380); };
    const go = t => { if (over || !ball.isConnected) return; t0 ||= t + wait; const u = Math.max(0, (t - t0) / 1000 / secs); at = y(u); ball.setAttribute('transform', `translate(${x + drift * Math.min(1, u)} ${at}) rotate(${u * 500})`); if (at > top + deep + 14) return end(false); requestAnimationFrame(go); };
    ball.setAttribute('transform', 'translate(0 -40)'); requestAnimationFrame(go); b.onclick = () => end(at >= top - 7 && at <= top + deep + 7);
  },
  step(stage, bar, n, skill, back) {
    const ms = Math.max(260, (950 + (skill - 12) * 12) * D.faster ** n), way = Math.random() < 0.5 ? -1 : 1; let shown = 0, over = 0, timer = 0;
    stage.innerHTML = field('A defender in front of you', player(180, 190, '#b3261e', 'data-def')); bar.innerHTML = '<button class="btn" type="button" data-s="-1">Step left</button><button class="btn" type="button" data-s="1">Step right</button>';
    const body = stage.querySelector('[data-body]'), B = [...bar.children];
    const end = (ok, s) => { if (over) return; over = 1; clearTimeout(timer); B.forEach(b => { b.disabled = true; }); ok ? SND.boot() : SND.hit(); body.setAttribute('transform', ok ? `translate(${way * 70} 0) rotate(${way * 38})` : `translate(${(s || 0) * 26} 0) scale(1.5)`); setTimeout(() => stage.isConnected && back(ok), 420); };
    timer = setTimeout(() => { if (!body.isConnected) return; shown = 1; body.setAttribute('transform', `translate(${way * 16} 0) rotate(${way * 16})`); timer = setTimeout(() => body.isConnected && end(false), ms); }, rnd(600, 1700));
    B.forEach(b => { b.onclick = () => end(shown && +b.dataset.s === -way, +b.dataset.s); });
  },
  pass(stage, bar, n, skill, back) {
    const way = Math.random() < 0.5 ? -1 : 1, from = way > 0 ? 30 : W - 30, gap = rnd(165, 235), wide = Math.max(20, (62 + (skill - 12) * 1.5) * D.closer2 ** n), v = 105 + n * 6, fly = 0.45, secs = Math.abs(way > 0 ? W - from : from) / v;
    stage.innerHTML = field('Your runner cutting across a line of defenders', `<rect x="${gap - wide / 2}" y="96" width="${wide}" height="94" fill="#ffd54a" opacity=".28"/>${[-1, 1].map(s => player(gap + s * (wide / 2 + 24), 176, '#b3261e')).join('')}<g data-run>${player(0, 196, '#e9e4d6')}</g><g data-ball transform="translate(180 244)"><ellipse rx="11" ry="7" fill="#f4efe4" stroke="#7a2f1d" stroke-width="2"/></g>`);
    bar.innerHTML = '<button class="btn" type="button">Pass</button>'; const run = stage.querySelector('[data-run]'), ball = stage.querySelector('[data-ball]'), b = bar.firstElementChild, wait = rnd(200, 700); let t0 = 0, sent = 0, x = from, over = 0;
    const end = ok => { if (over) return; over = 1; b.disabled = true; ok ? SND.boot() : SND.hit(); setTimeout(() => stage.isConnected && back(ok), 420); };
    const go = t => {
      if (over || !run.isConnected) return; t0 ||= t + wait; const s = Math.max(0, (t - t0) / 1000); x = from + way * v * s; run.setAttribute('transform', `translate(${x} 0)`);
      if (sent) { const u = Math.min(1, (t - sent) / 1000 / fly); ball.setAttribute('transform', `translate(${180 + (x - 180) * u} ${244 - 78 * u}) rotate(${u * 420})`); if (u >= 1) return end(Math.abs(x - gap) <= wide / 2 + 4); } else if (s > secs) return end(false);
      requestAnimationFrame(go);
    };
    run.setAttribute('transform', `translate(${from} 0)`); requestAnimationFrame(go); b.onclick = () => { if (!sent) { sent = performance.now(); b.disabled = true; } };
  },
  tackle(stage, bar, n, skill, back) {
    const secs = Math.max(0.6, (2 + (skill - 12) * 0.03) * D.faster ** n), big = 1.7, lo = big * 0.82, hi = big * 1.16, x = rnd(150, 210);
    stage.innerHTML = field('A runner coming at you', `<ellipse cx="180" cy="150" rx="58" ry="92" fill="none" stroke="#ffd54a" stroke-width="5" opacity=".75"/><g data-come>${player(0, 0, '#b3261e')}</g>`); bar.innerHTML = '<button class="btn" type="button">Tackle</button>';
    const man = stage.querySelector('[data-come]'), b = bar.firstElementChild, wait = rnd(300, 1000); let t0 = 0, k = 0.35, over = 0; const put = (u, tilt = 0) => man.setAttribute('transform', `translate(${x + (180 - x) * u} ${192 + 28 * u}) scale(${k}) rotate(${tilt})`);
    const end = ok => { if (over) return; over = 1; b.disabled = true; SND.hit(); if (ok) put(1, 70); setTimeout(() => stage.isConnected && back(ok), 420); };
    const go = t => { if (over || !man.isConnected) return; t0 ||= t + wait; const u = Math.max(0, (t - t0) / 1000 / secs); k = 0.35 + (big - 0.35) * u * u; put(Math.min(1.2, u), Math.sin(t / 90) * 3); if (k > hi + 0.25) return end(false); requestAnimationFrame(go); };
    put(0); requestAnimationFrame(go); b.onclick = () => end(k >= lo && k <= hi);
  },
  drive(stage, bar, n, skill, back) {
    const need = Math.max(8, Math.round(11 - (skill - 12) * 0.25)) + n * 2, secs = 3.2; let got = 0, t0 = 0, over = 0;
    stage.innerHTML = field('Driving into the line', `<path d="M300 60V214" stroke="#fff" stroke-width="5"/><g data-me>${player(0, 196, '#e9e4d6')}${player(34, 196, '#b3261e')}</g><rect x="20" y="22" width="320" height="10" rx="5" fill="#fff" opacity=".2"/><rect data-clock x="20" y="22" width="320" height="10" rx="5" fill="#ffd54a"/>`);
    bar.innerHTML = '<button class="btn" type="button">Drive</button>'; const me = stage.querySelector('[data-me]'), clock = stage.querySelector('[data-clock]'), b = bar.firstElementChild, put = () => me.setAttribute('transform', `translate(${50 + Math.min(1, got / need) * 220} 0) rotate(${got % 2 ? 2 : -2} 0 196)`); put();
    const end = ok => { if (over) return; over = 1; b.disabled = true; ok ? SND.boot() : SND.hit(); setTimeout(() => stage.isConnected && back(ok), 420); };
    const go = t => { if (over || !me.isConnected) return; const left = 1 - (t - t0) / 1000 / secs; clock.setAttribute('width', Math.max(0, left * 320)); if (left <= 0) return end(false); requestAnimationFrame(go); };
    b.onclick = () => { if (over) return; if (!t0) { t0 = performance.now(); requestAnimationFrame(go); } got++; put(); if (got >= need) end(true); }; // the clock starts with your first tap
  },
};
// Plays one run in el. done(score) when it ends.
export function play(el, id, skill, done) {
  const stage = el.querySelector('[data-stage]'), bar = el.querySelector('[data-bar]'), say = el.querySelector('[data-say]'); let n = 0;
  const next = () => ROUND[id](stage, bar, n, skill, ok => { if (!ok) return done(n); n++; say.textContent = `${n} in a row`; next(); }); next();
}
// What a run is worth to an attribute: nothing past your natural ceiling, and only once a week.
export const worth = n => Math.min(D.most, n * D.each);
