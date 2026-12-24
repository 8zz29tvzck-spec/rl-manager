// Presentation night on the screen: two awards, a speech and what the room made of it. Markup only; app.js owns the taps.
import { esc } from './lifeui.js?v=20261224165838';
import * as CN from './clubnight.js?v=20261224165838';

const chips = L => `<span class="fxs">${L.map(([t, s]) => `<span class="fx ${s > 0 ? 'up' : s < 0 ? 'dn' : ''}">${esc(t)}</span>`).join('')}</span>`;
const POSN = { FB: 'Fullback', WG: 'Winger', CE: 'Centre', FE: 'Five-eighth', HB: 'Halfback', PR: 'Prop', HK: 'Hooker', SR: 'Second row', LK: 'Lock' };
const choice = (k, v, t, x, fx, tier = '') => `<button class="choice" data-cnight="${k}:${v}">${tier ? `<span class="tier">${esc(tier)}</span>` : ''}<b>${esc(t)}</b><span class="sub">${esc(x)}</span>${chips(fx)}</button>`;

export function sheet(W, O) {
  const eye = n => `<p class="eyebrow">Presentation night · ${n} of 3</p>`;
  if (O.res) return `<div class="pc"><p class="eyebrow">${W.season} presentation night</p><h1>${esc(O.res.poy[1])} is your player of the year</h1>${O.res.coa ? `<p class="lead">Coach's award: ${esc(O.res.coa[1])}. ${esc(O.res.coa[2])}.</p>` : ''}<section class="card"><h2>How it went</h2><ul class="news">${O.res.say.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section><div class="actions dock"><button class="btn" data-close="1">Done</button></div></div>`;
  if (!O.poy) return `<div class="pc">${eye(1)}<h1>Player of the year</h1><p>The three best seasons you had. It is your vote.</p><div class="choices">${CN.contenders(W).map((p, i) => choice('poy', p.id, p.name, `${POSN[p.pos[0]]}. ${p.ss.g} games, ${p.ss.t} ${p.ss.t === 1 ? 'try' : 'tries'}, average ${(p.ss.rs / p.ss.g).toFixed(1)}`, CN.effects(W, 'poy', p.id), i ? '' : 'The players would pick')).join('')}</div></div>`;
  if (!O.coa && CN.reasons(W).length) return `<div class="pc">${eye(2)}<h1>Coach's award</h1><p>This one needs no numbers. Who do you want on that stage?</p><div class="choices">${CN.reasons(W).map(x => choice('coa', x.k, x.p.name, x.x, CN.effects(W, 'coa'), x.t)).join('')}</div></div>`;
  return `<div class="pc">${eye(3)}<h1>Your speech</h1><p>They have eaten. The microphone is yours.</p><div class="choices">${Object.entries(CN.SPEECH).map(([k, s]) => choice('speech', k, s.t, s.x, CN.effects(W, 'speech', k))).join('')}</div></div>`;
}
// Past winners at this club, for the honours page.
export function roll(W) {
  const L = (W.pl?.nights || []).filter(n => n.c === W.userClub); if (!L.length && !CN.ready(W)) return '';
  return `<section class="card"><h2>Your club's awards</h2>${CN.ready(W) ? '<p>Presentation night is waiting for you.</p><div class="actions"><button class="btn alt" data-act="cnight">Hold presentation night</button></div>' : ''}${L.length ? `<ul class="news">${L.map(n => `<li><b>${n.y}: ${esc(n.poy[1])}</b>${n.coa ? `<span class="sub">Coach's award: ${esc(n.coa[1])}</span>` : ''}</li>`).join('')}</ul>` : ''}</section>`;
}
