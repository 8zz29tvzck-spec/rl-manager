// The rulebook page, for both games. Markup only.
import * as RB from './rulebook.js?v=20261224233406';
import { esc } from './lifeui.js?v=20261224233406';

export function page(W) {
  const s = RB.state(W), L = s.on.map(id => RB.RULES[id]);
  return `<p class="sub">Clubs can vote to change the game between seasons. A change counts for every league, for both sides, and never in the middle of a season.</p>
  <section class="card"><h2>What is different now</h2>${L.length ? `<ul class="news">${L.map(x => `<li><b>${esc(x.n)}</b><span class="sub">${esc(x.x)}</span></li>`).join('')}</ul>` : '<p class="empty">Nothing yet. The game is played as it is in real life.</p>'}</section>
  ${s.next ? `<section class="card"><h2>From next season</h2><p>${esc(RB.title(s.next))}.</p></section>` : ''}
  ${s.h.length ? `<section class="card"><h2>What has changed</h2><ul class="news">${s.h.map(([y, t]) => `<li><span class="sub">${y}</span>${esc(t)}</li>`).join('')}</ul></section>` : ''}`;
}
