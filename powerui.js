// The power rankings page, for both games. Markup only.
import * as PW from './power.js?v=20261224183243';
import { esc } from './lifeui.js?v=20261224183243';

const odds = v => (v <= 0 ? '<1%' : v >= 100 ? '>99%' : `${v}%`);
export function rankings(W, compId, mine, badge) {
  const T = PW.table(W, compId); if (!T) return '<p class="empty">The rankings start after three rounds.</p>';
  return `<p class="sub">Squad, recent results and who they came against. Recent games count for more.${T.open ? ' The percentage is how often a side made the finals when the rest of the season was played out many times.' : ''}</p>
  <ol class="power">${T.rows.map(r => { const c = W.clubs[r.id]; return `<li class="${r.id === mine ? 'mine' : ''}"><b class="pn">${r.at}</b><span class="mv ${r.move > 0 ? 'up' : r.move < 0 ? 'dn' : ''}">${r.move ? `<span aria-hidden="true">${r.move > 0 ? '▲' : '▼'}</span><span class="sr">${r.move > 0 ? 'up' : 'down'} </span>${Math.abs(r.move)}` : '<span aria-hidden="true">–</span><span class="sr">no change</span>'}</span>${badge(c)}<span class="grow"><b>${esc(c.short)}</b><span class="sub">${esc(r.say)}</span></span><span class="pf">${r.finals === null ? r.form.join(' ') : `<b>${odds(r.finals)}</b><span class="sub">finals</span>`}</span></li>`; }).join('')}</ol>`;
}
