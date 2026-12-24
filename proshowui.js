// Your own podcast on the screen: starting it, picking a guest, how it went. Markup only; proapp.js owns the taps.
import { esc } from './lifeui.js?v=20261224180025';
import { exact } from './club.js?v=20261224180025';
import * as SW from './proshow.js?v=20261224180025';
import * as P from './pro.js?v=20261224180025';

const n = v => v.toLocaleString('en-AU'), chips = L => L.map(([t, s]) => `<span class="fx ${s > 0 ? 'up' : s < 0 ? 'dn' : ''}">${esc(t)}</span>`).join('');
const btn = (p, l, c = '') => `<button class="btn ${c}" data-p="${p}">${l}</button>`;
export function card(W, home) {
  const S = W.pro.show; if (!SW.open(W) && !S) return '';
  if (!S) return home ? '' : `<section class="card"><h2>Your own podcast</h2><p>People want to hear from you. Somebody has offered you two microphones and a room above a tyre shop.</p>${btn('show', 'Start a podcast', 'alt')}</section>`;
  if (home && !SW.due(W)) return '';
  const wk = SW.wait(W); return `<section class="card"><h2>${esc(S.n)}</h2><p>${S.eps ? `${n(S.lis)} listeners after ${S.eps} ${S.eps === 1 ? 'episode' : 'episodes'}.` : 'No episodes yet.'}${home ? ' It is time to record.' : wk ? ` Next one in ${wk} ${wk === 1 ? 'week' : 'weeks'}.` : ''}</p>${SW.due(W) || !home ? btn('show', SW.due(W) ? 'Record an episode' : 'Open', 'alt') : ''}</section>`;
}
export function sheet(W, O) {
  const S = W.pro.show, R = O.r;
  if (!S) return `<div class="pc"><h1>What is it called?</h1><p>You cannot change it once it is on the hoodies.</p><div class="choices">${SW.names(W).map((t, i) => `<button class="choice" data-p="showname:${i}"><b>${esc(t)}</b></button>`).join('')}</div></div>`;
  if (R) { const up = R.now >= R.was; return `<div class="pc"><p class="eyebrow">${esc(S.n)}, episode ${R.n}</p><h1>${R.k === 'soft' ? 'A nice chat' : R.ok ? 'That worked' : 'That did not work'}</h1><p class="lead">${esc(R.line)}</p><div class="facts"><div><b>${n(R.now)}</b><span>Listeners</span></div><div><b class="${up ? 'good' : 'bad'}">${up ? '+' : '−'}${n(Math.abs(R.now - R.was))}</b><span>This episode</span></div><div><b>${exact(R.cash)}</b><span>From ads</span></div></div><p class="fxs">${chips(P.chipsOf(R.fx))}</p>${R.mark ? `<p><b>${n(R.mark)} listeners.</b> Strangers now do the intro at you in the street.</p>` : ''}<div class="dock"><div class="actions">${btn('close', 'Done')}</div></div></div>`; }
  if (!SW.due(W)) return `<div class="pc"><h1>${esc(S.n)}</h1><p>${W.phase === 'post' ? 'The show is on a break until pre-season.' : `You record every few weeks. The next one is in ${SW.wait(W)} ${SW.wait(W) === 1 ? 'week' : 'weeks'}.`}</p><div class="facts"><div><b>${n(S.lis)}</b><span>Listeners</span></div><div><b>${S.eps}</b><span>Episodes</span></div><div><b>${exact(S.got)}</b><span>Made so far</span></div></div>${btn('showstop', 'End the show for good', 'danger')}</div>`;
  const G = SW.guests(W), g = G.find(x => x.id === O.guest);
  if (!g) return `<div class="pc"><p class="eyebrow">${esc(S.n)}, episode ${S.eps + 1}</p><h1>Who is on?</h1><div class="choices">${G.map(x => `<button class="choice" data-p="showguest:${x.id}"><span class="tier">${x.draw >= 1.4 ? 'Big name' : x.draw < 1 ? 'Close to home' : 'Good get'}</span><b>${esc(x.n)}</b><span class="sub">${esc(x.x)}</span></button>`).join('')}</div></div>`;
  return `<div class="pc"><p class="eyebrow">${esc(S.n)}, episode ${S.eps + 1}</p><h1>${esc(g.n)}</h1><p>${esc(g.x)} How do you play it?</p><div class="choices">${Object.entries(SW.STYLES).map(([k, [l]]) => { const E = SW.effects(W, g, k), p = Math.round(SW.chance(W, k) * 100), sure = p >= 95; return `<button class="choice ${sure ? '' : 'odds'}" data-p="showgo:${k}">${sure ? '' : `<span class="pct">${p}%</span>`}<span class="grow"><b>${l}</b><span class="fxs">${sure ? '' : '<span class="sub">If it works</span> '}${chips(P.chipsOf(E.up))}</span>${sure ? '' : `<span class="fxs"><span class="sub">If not</span> ${chips(P.chipsOf(E.dn))}</span>`}</span></button>`; }).join('')}</div><p class="sub">Laughs and hard questions bring in more listeners than a gentle chat. You get better at it with every episode.</p></div>`;
}
