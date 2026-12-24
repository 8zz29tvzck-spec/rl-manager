// Screens for position training: the card on a player, the choice of positions, and the squad overview.
import { CONFIG } from './config.js?v=20261224230720';
import { rateAt } from './gen.js?v=20261224230720';
import { rating } from './club.js?v=20261224230720';
import * as PT from './positions.js?v=20261224230720';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const N = CONFIG.positions, r1 = v => v.toFixed(1), wk = n => `${n} week${n === 1 ? '' : 's'}`;
const diff = d => { const v = Math.round(d * 10) / 10; return `<b class="${v > 0 ? 'good' : v < 0 ? 'bad' : ''}">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}</b>`; };
const bar = (W, p) => { const q = p.lt.to, v = Math.round(PT.done(p, q) * 100); return `<div class="bar" role="img" aria-label="${v}% learned"><i style="width:${v}%"></i></div><p class="sub">${v}% learned, ${wk(PT.left(W, p, q))} to go${p.injury ? '. On hold while injured' : ''}.</p>`; };

export function card(W, p) {
  return `<section class="card"><h2>Positions</h2>${p.pos.map((q, i) => `<div class="at"><span>${N[q]}${i ? '' : ' · main'}</span><b>${r1(rateAt(p, q))}</b></div>`).join('')}
  ${p.lt?.to ? `<p><b>Learning ${N[p.lt.to].toLowerCase()}</b></p>${bar(W, p)}` : ''}
  <div class="actions"><button class="btn alt" data-pos="${p.id}">${p.lt?.to ? 'Change or stop training' : 'Train or change position'}</button></div></section>`;
}
export function sheet(W, p) {
  const to = p.lt?.to, main = rating(p), sw = PT.canSwitch(W, p), full = p.pos.length >= CONFIG.retrain.known;
  const rows = PT.ALL.filter(q => !p.pos.includes(q) && q !== to).map(q => ({ q, o: PT.outlook(p, q) })).sort((a, b) => b.o.then - a.o.then);
  const why = rows.length ? PT.blocked(W, p, rows[0].q) : '';
  return `<div class="pc"><p class="eyebrow">Position training</p><h1>${esc(p.name)}</h1><p class="sub">${N[p.pos[0]]}, rated ${r1(main)}. Each position has its own rating, based on how well the player's attributes fit the job. Learning a new one never lowers the others.</p>
  ${to ? `<section class="card"><h2>Learning ${N[to].toLowerCase()}</h2>${bar(W, p)}<p>Rated ${r1(PT.outlook(p, to).now)} there now, about ${r1(PT.outlook(p, to).then)} once learned.</p><div class="actions"><button class="btn alt" data-posstop="${p.id}">Stop training</button></div><p class="sub">Progress is kept if you stop.</p></section>` : ''}
  ${p.pos.length > 1 ? `<section class="card"><h2>Main position</h2><p class="sub">The rating shown for the player, and the one that sets potential and market value. Whatever you choose, they play every position at its own rating. ${sw ? 'You can change it once a season.' : `Already changed in ${W.season}. You can change it again next season.`}</p><ul class="pick">${p.pos.map((q, i) => { const v = rateAt(p, q); return `<li><button data-posmain="${q}" data-pid="${p.id}" ${i ? (sw ? '' : 'disabled') : 'aria-current="true"'}><span class="grow"><b>${N[q]}</b><span class="sub">${!i ? 'Main position now' : sw ? 'Tap to make this the main position' : 'Can be main again next season'}</span></span><span class="big">${r1(v)}</span>${i ? diff(v - main) : ''}</button></li>`; }).join('')}</ul></section>` : ''}
  <h2 class="h2pad">Learn a new position</h2>
  ${why ? `<p class="sub">${esc(why)}</p>` : `<p class="sub">The big number is your coaches' estimate once learned, against ${r1(main)} at ${N[p.pos[0]].toLowerCase()}. Some players take to it better than expected and some worse. Weeks where ${p.gender === 'F' ? 'she' : 'he'} starts there count double, and so do pre-season weeks.</p>`}
  ${full ? '' : `<ul class="pick">${rows.map(({ q, o }) => { const v = PT.reaction(W, p, q), f = PT.done(p, q); return `<li><button data-postrain="${q}" data-pid="${p.id}" ${why ? 'disabled' : ''}><span class="grow"><b>${N[q]}</b><span class="sub">Now ${r1(o.now)} · ${wk(PT.left(W, p, q))}${f ? ` · ${Math.round(f * 100)}% learned` : ''}</span>${v ? `<span class="sub">Morale ${v > 0 ? '+' : '−'}${Math.abs(v)}</span>` : ''}</span><span class="big">${r1(o.then)}</span>${diff(o.then - main)}</button></li>`; }).join('')}</ul>`}</div>`;
}
export const summary = W => { const n = PT.training(W).length; return n ? `${n} of ${CONFIG.retrain.slots} places in use` : 'Nobody is learning a new position'; };
export function squadSheet(W) {
  const on = PT.training(W), id = PT.ideas(W);
  return `<div class="pc"><h1>Position training</h1><p class="sub">Your coaches can take ${CONFIG.retrain.slots} players at a time. To add someone else, open their player card.</p>
  <h2 class="h2pad">In training</h2>${on.length ? `<ul class="pick">${on.map(p => { const q = p.lt.to; return `<li><button data-pos="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${N[p.pos[0]]} learning ${N[q].toLowerCase()} · ${Math.round(PT.done(p, q) * 100)}% · ${wk(PT.left(W, p, q))} to go${p.injury ? ' · injured' : ''}</span></span><span aria-hidden="true">›</span></button></li>`; }).join('')}</ul>` : '<p class="empty">Nobody yet.</p>'}
  <h2 class="h2pad">Could be better elsewhere</h2>${id.length ? `<p class="sub">Your coaches' estimate once the position is learned. Some players do better, some worse.</p><ul class="pick">${id.map(({ p, pos, o, d }) => `<li><button data-pos="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${N[p.pos[0]]} ${r1(o.main)} · ${N[pos].toLowerCase()} about ${r1(o.then)} · ${wk(PT.left(W, p, pos))}</span></span>${diff(d)}</button></li>`).join('')}</ul>` : '<p class="empty">Everyone looks best where they are. Training a second position still gives you cover.</p>'}</div>`;
}
// Every position a player knows, with the rating held there: "FE 17.2 · HB 16.8".
export const held = p => (p.pos.length > 1 ? p.pos.map(q => `${q} ${r1(rateAt(p, q))}`).join(' · ') : p.pos[0]);
