// The tipping page and its card, for both games. Markup only. at(v): the attribute that sends a tip (see tip() in tips.js).
import * as TP from './tips.js?v=20261224235059';
import { compRound } from './season.js?v=20261224235059';
import { esc } from './lifeui.js?v=20261224235059';

const nth = n => n + (n > 3 && n < 21 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const pct = p => Math.round(Math.max(0.05, Math.min(0.95, p)) * 100);
export function page(W, c, club, badge, at) {
  const t = TP.state(W, c), G = TP.games(W, c, club), n = compRound(W, c), left = TP.left(t, G);
  const side = (g, s) => { const id = g[s], k = W.clubs[id], on = TP.tipOf(t, g) === s; return `<button ${at(g.i + s)} aria-pressed="${on}"${g.mine ? ' disabled' : ''} aria-label="Tip ${esc(k.name)}, ${n > 1 ? `${nth(s === 'h' ? g.hp : g.ap)}, ` : ''}${pct(s === 'h' ? g.p : 1 - g.p)}% chance">${badge(k)}<span class="grow"><b>${esc(k.short)}</b><span class="sub">${n > 1 ? `${nth(s === 'h' ? g.hp : g.ap)} · ` : ''}${pct(s === 'h' ? g.p : 1 - g.p)}%</span></span></button>`; };
  const L = TP.table(t, 'You'), l = t.last;
  return `<p class="sub">A point for every winner. If you forget, you get the away side. You always tip your own club, because people talk.</p>
  ${G.length ? `<section class="card tips"><h2>Round ${n}</h2><p class="sub">${left ? `${left} to pick. Home side on the left, with ${n > 1 ? 'ladder place and ' : ''}chance of winning.` : 'All in. You can change them until the round is played.'}</p>${G.map(g => `<div class="tiprow">${side(g, 'h')}${side(g, 'a')}</div>`).join('')}
  <div class="actions">${left ? `<button class="btn alt" ${at('fav')}>Tip the favourites</button>` : ''}${t.xu ? '' : `<button class="btn alt" ${at('x2')} aria-pressed="${!!t.x}">${t.x ? 'This round counts double' : 'Make this round count double'}</button>`}</div>${t.xu ? '' : '<p class="sub">You can double one round a season.</p>'}</section>` : '<p class="empty">Tips open when your league has a round to play.</p>'}
  ${l ? `<section class="card"><h2>Last round</h2><p>${t.on ? `You got ${l.p[0]}${l.x ? ', with the double,' : ` of ${l.of}`}.` : ''} ${l.wrong.length && t.on ? `You missed ${l.wrong.map(([a, b]) => `${esc(W.clubs[a].short)} beating ${esc(W.clubs[b].short)}`).join(', ')}.` : ''}</p></section>` : ''}
  <section class="card"><h2>The table</h2>${t.n ? `<table><thead><tr><th>Tipster</th><th class="num">Round</th><th class="num">Points</th></tr></thead><tbody>${L.map(r => `<tr class="${r.i ? '' : 'mine'}"><td>${r.at}. ${r.i ? esc(r.n) : '<b>You</b>'}${r.x ? `<span class="sub">${esc(r.x)}</span>` : ''}</td><td class="num">${r.w ?? ''}</td><td class="num">${r.p}</td></tr>`).join('')}</tbody></table>` : `<ul class="news">${L.filter(r => r.i).map(r => `<li><b>${esc(r.n)}.</b> ${esc(r.x)}</li>`).join('')}</ul>`}${t.on || !t.n ? '' : '<p class="sub">You are not in yet. Make a tip and you join, with away sides for the rounds you missed.</p>'}</section>
  ${t.h.length ? `<section class="card"><h2>Past seasons</h2><ul class="news">${t.h.map(h => `<li>${h.y}: ${nth(h.at)} with ${h.p}</li>`).join('')}</ul></section>` : ''}`;
}
// Home: an invitation in the first rounds, and after that only while you still have tips to make.
export function card(W, c, club, open) {
  const t = W.phase === 'season' && TP.state(W, c), n = c && compRound(W, c); if (!t || n < 1 || (!t.on && (n > 2 || t.h.length))) return '';
  const G = TP.games(W, c, club), l = TP.left(t, G); if (!G.length || (t.on && !l)) return '';
  const me = t.on && t.n ? TP.table(t, 'You').find(r => !r.i) : null;
  return `<button class="row" ${open}><span class="grow"><b>${t.on ? `${l} tip${l > 1 ? 's' : ''} to make` : 'Tipping competition'}</b><span class="sub">${me ? `You are ${nth(me.at)} of 7.` : 'Pick the winners each week. One of the others is a dog.'}</span></span><span aria-hidden="true">›</span></button>`;
}
