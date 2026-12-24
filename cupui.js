// Screens for the Challenge Cup and the World Club Challenge (rules in cup.js).
import { CONFIG } from './config.js?v=20261224232616';
import * as CP from './cup.js?v=20261224232616';
import { CUP, paper } from './yearui.js?v=20261224232616';

const C = CONFIG.cup, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cap = s => s[0].toUpperCase() + s.slice(1);
// weeks of the shared calendar, as rounds of the club's own league
export const leagueRound = (W, id, wk) => wk - (CONFIG.season.offset[W.clubs[id].comp] || 0);
const when = (W, id, wk) => { const r = leagueRound(W, id, wk); return r >= 1 ? `before Round ${r}` : 'before your league season starts'; };
const ties = (W, T, me) => `<ul class="pick results">${T.map(t => `<li class="${t.h === me || t.a === me ? 'me' : ''}"><span class="rh">${esc(W.clubs[t.h].name)}</span><b>${t.res ? `${t.res[0]} – ${t.res[1]}` : 'v'}</b><span class="ra">${esc(W.clubs[t.a].name)}</span>${t.res?.[2] ? '<span class="sub gp">GP</span>' : ''}</li>`).join('')}</ul>`;
const other = (t, id) => (t.h === id ? t.a : t.h);
// One line on where your club stands in the cup.
export function line(W, id) {
  const s = CP.standing(W, id); if (!s) return ''; const n = CP.roundName(s.k);
  if (s.won) return 'You hold the Challenge Cup.'; if (!s.alive) return `Out in the ${n}, beaten by ${W.clubs[other(s.t, id)].name}.`;
  if (s.bye) return `You come in at the fifth round, ${when(W, id, s.wk)}.`; if (s.wait) return `Through to the ${n}, ${when(W, id, s.wk)}. The draw is still to come.`;
  const home = s.t.h === id, o = W.clubs[other(s.t, id)].name; return `${cap(n)}: ${s.t.ground ? `${o} at ${s.t.ground}` : `${home ? 'home to' : 'away to'} ${o}`}, ${when(W, id, s.wk)}.`;
}
export function page(W, id) {
  const c = W.cup?.y === W.season ? W.cup : null, l = c ? line(W, id) : '', H = W.cup?.hist || [], R = c?.skip ? [] : c?.cc || [];
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Challenge Cup</h1><p class="sub">Knockout football in the UK, played midweek between league rounds. Win five games, or four if you come in late, and you lift it at Wembley.</p></header>
  ${l ? `<section class="card next"><p>${esc(l)}</p></section>` : ''}${!c || (!R.length && !c.skip) ? '<p class="empty">The draw is made when the season starts.</p>' : c.skip ? `<p class="empty">This season was already under way when the cup arrived. It starts in ${W.season + 1}.</p>` : ''}
  ${R.map((T, k) => [T, k]).reverse().map(([T, k]) => `<section class="card"><h2>${cap(C.names[k])}</h2><p class="sub">${k === 4 ? esc(C.final) : k === 3 ? 'At neutral grounds' : k === 1 ? 'The top eight clubs come in here' : k === 0 ? 'Sixteen clubs, five of them from the bottom of Super League' : 'Eight clubs left'}</p>${ties(W, T, id)}</section>`).join('')}
  ${c?.wcc ? `<section class="card"><h2>World Club Challenge</h2><p class="sub">The champions of England against the champions of the NRL, at ${esc(c.wcc.ground)}</p>${ties(W, [c.wcc], id)}</section>` : ''}
  ${H.length ? `<section class="card"><h2>Winners</h2><ul class="news">${H.map(h => `<li><span class="sub">${h.y} · ${h.k === 'cc' ? 'Challenge Cup' : 'World Club Challenge'}</span>${esc(W.clubs[h.w].name)} beat ${esc(W.clubs[h.l].name)} ${h.sc}</li>`).join('')}</ul></section>` : ''}`;
}
// What a cup game is worth, for Home and the match page.
export const stake = (W, f, id) => (f.k < 0 ? 'Winner is the best club side in the world.' : f.k === 4 ? 'Win, and you lift the Challenge Cup.' : f.k === 3 ? 'Win, and you are going to Wembley.' : 'Lose, and you are out of the cup.');
// After your cup game: the result, the other games and the next draw.
export function night(W, O, id) {
  const { res } = O, k = res.cup.k, won = res.for > res.against, c = W.clubs[id], o = W.clubs[res.opp], big = won && (k === 4 || k < 0), T = k < 0 ? [] : W.cup.cc[k];
  const head = big ? (k < 0 ? 'World club champions' : 'Challenge Cup winners') : k < 0 ? 'So close' : won ? `Through to the ${C.names[k + 1]}` : k === 4 ? 'Beaten in the final' : 'Out of the cup', next = won && k >= 0 && k < 4 ? line(W, id) : '';
  const score = `<p class="fin"><b>${esc(c.name)} ${res.for}</b><span>${esc(o.name)} ${res.against}</span></p>`;
  return `<div class="pc${big ? ' champs' : ''}" style="--c1:${c.colours[0]};--c2:${c.colours[1]}">${big ? `<div class="party">${paper(c.colours)}<p class="eyebrow">${W.season} ${k < 0 ? 'World Club Challenge' : 'Challenge Cup final'}</p>${CUP}<h1>${head}</h1>${score}</div>` : `<p class="eyebrow">${esc(res.cup.tag)}</p><h1>${head}</h1><p class="lead">${won ? 'Beat' : 'Lost to'} ${esc(o.name)} ${res.for}–${res.against}.</p>`}
  ${O.news?.length ? `<ul class="news">${O.news.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${next ? `<section class="card next"><h2>Next in the cup</h2><p>${esc(next)}</p></section>` : ''}
  ${T.length > 1 ? `<section class="card"><h2>The other games</h2>${ties(W, T.filter(t => t.h !== id && t.a !== id), id)}</section>` : ''}
  <p class="sub">Your league game is still to come this week. Rest anyone who is tired.</p><div class="actions dock"><button class="btn" ${O.btn || 'data-close="1"'}>Continue</button></div></div>`;
}
