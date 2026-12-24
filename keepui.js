// Derby trophies: the page, for both games. Markup only.
import * as KS from './keepsake.js?v=20261224233406';
import { esc } from './lifeui.js?v=20261224233406';

export function page(W, club, badge) {
  const L = KS.all(W, club).sort((a, b) => (b.by === club) - (a.by === club)); if (!L.length) return '<p class="empty">Your club has no old rival in this league.</p>';
  const has = L.filter(t => t.by === club).length;
  return `<p class="sub">Every derby is played for something. ${L.length === 1 ? (has ? 'You hold yours.' : 'They hold yours.') : has ? `You hold ${has} of ${L.length}.` : `You hold none of the ${L.length}.`} Finals do not count, and a draw leaves it where it is.</p>${L.map(t => { const o = W.clubs[t.a === club ? t.b : t.a], mine = t.by === club, won = t.log.filter(x => x[1] === club).length;
    return `<section class="card"><h2>${esc(t.name)}</h2><p>${esc(t.x)}</p><div class="phead">${badge(o)}<span class="grow"><b>Against ${esc(o.name)}</b><span class="sub">${mine ? '<b class="good">On your shelf</b>' : 'On their shelf'} since ${t.y}${t.n > 1 ? `, ${t.n} wins in a row` : ''}</span></span></div>${t.log.length ? `<ul class="news">${t.log.slice(0, 4).map(([y, win, s]) => `<li>${y}: ${win === club ? '<b class="good">Won</b>' : '<b class="bad">Lost</b>'} ${s}</li>`).join('')}</ul>${t.log.length > 1 ? `<p class="sub">You have won ${won} of the last ${t.log.length}.</p>` : ''}` : '<p class="sub">You have not played for it yet.</p>'}</section>`; }).join('')}`;
}
