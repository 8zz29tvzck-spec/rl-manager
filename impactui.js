// How an event's effects are shown: the club first, then player by player. Pure functions that return markup.
import { money, moraleLabel } from './club.js?v=20261224224857';
import { esc } from './lifeui.js?v=20261224224857';

const sg = v => `${v > 0 ? '+' : '−'}${Math.abs(v)}`, cls = v => (v > 0 ? 'good' : v < 0 ? 'bad' : '');
const r1 = v => Math.round(v * 10) / 10;
const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
// "17 players up, 3 down"
export function line(e) {
  const up = e.r.filter(x => x[2] > x[1]).length, dn = e.r.filter(x => x[2] < x[1]).length, nt = e.r.filter(x => x[5]).length, out = [];
  if (up) out.push(`${plural(up, 'player')} happier`); if (dn) out.push(`${plural(dn, 'player')} less happy`); if (nt) out.push(`${nt} with news`);
  if (e.c[0]) out.push(`board ${sg(e.c[0])}`); if (e.c[1]) out.push(`fans ${sg(e.c[1])}`);
  return out.join(', ').replace(/^./, c => c.toUpperCase()) || (e.r.length ? `${plural(e.r.length, 'player')} affected` : 'Money or promises only');
}
const row = W => ([id, a, b, df, dr, note, why]) => {
  const p = W.players[id], d = r1(b - a), bits = [note, d ? `${moraleLabel(b)}, ${b.toFixed(1)} out of 20` : '', df ? `Fitness ${sg(df)}%` : '', dr ? `Rating ${sg(dr)}` : ''].filter(Boolean);
  return p ? `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(bits.join(' · '))}</span>${why?.length ? `<span class="sub">${why.map(([l, v]) => `${esc(l)} ${sg(v)}`).join(', ')}</span>` : ''}</span><b class="${cls(d)}">${d ? sg(d) : ''}</b></button></li>` : '';
};
export function card(W, e, { title = 'What it changed', top = 5 } = {}) {
  if (!e) return '';
  const names = ['Board confidence', 'Fans', 'Bank balance', 'Leaders\' trust'], club = e.c.map((v, i) => (v ? `<li><span>${names[i]}</span><b class="${cls(v)}">${i === 2 ? (v > 0 ? '+' : '') + money(v) : sg(v)}</b></li>` : '')).join('');
  const moved = e.r.filter(x => x[2] !== x[1]), avg = moved.length ? r1(moved.reduce((s, x) => s + x[2] - x[1], 0) / moved.length) : 0, rows = e.r.map(row(W));
  return `<section class="card imp"><h2>${esc(title)}</h2>
   ${club || moved.length > 1 ? `<ul class="reasons">${club}${moved.length > 1 ? `<li><span>Morale, average of ${plural(moved.length, 'player')}</span><b class="${cls(avg)}">${avg ? sg(avg) : 'Even'}</b></li>` : ''}</ul>` : ''}
   ${rows.length ? `<h3 class="h2pad">Players</h3><ul class="pick">${rows.slice(0, top).join('')}</ul>${rows.length > top ? `<details class="fold"><summary><span class="grow"><b>Show the other ${rows.length - top}</b></span><i aria-hidden="true"></i></summary><ul class="pick">${rows.slice(top).join('')}</ul></details>` : ''}` : '<p class="sub">No player was affected.</p>'}</section>`;
}
export const sheet = (W, e) => (e ? `<div class="pc"><p class="eyebrow">${esc(e.when)}</p><h1>${esc(e.t)}</h1><p class="sub">Morale runs from 1 to 20. Tap a player for the full card.</p>${card(W, e, { top: 60 })}<div class="actions"><button class="btn" data-close="1">Done</button></div></div>` : '<div class="pc"><h1>Nothing here</h1></div>');
export const list = (W, L) => (L.length ? `<section class="card"><h2>What changed the mood</h2><ul class="pick">${L.map((e, i) => `<li><button data-impact="${i}"><span class="grow"><span class="sub">${esc(e.when)}</span><b>${esc(e.t)}</b><span class="sub">${esc(line(e))}</span></span><span aria-hidden="true">›</span></button></li>`).join('')}</ul></section>` : '');
