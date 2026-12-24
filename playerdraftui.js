// Screens for the player draft. Markup only.
import { esc } from './lifeui.js?v=20261224233024';
import { rating } from './club.js?v=20261224233024';
import * as PD from './playerdraft.js?v=20261224233024';
import { CONFIG } from './config.js?v=20261224233024';

const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
const POS = { FB: 'Fullback', WG: 'Wing', CE: 'Centre', FE: 'Five-eighth', HB: 'Halfback', PR: 'Prop', HK: 'Hooker', SR: 'Second row', LK: 'Lock' }, r1 = v => (Math.round(v * 10) / 10).toFixed(1);
export const toggle = on => `<h2 class="h2pad">How the squad is made</h2><div class="chips" role="group" aria-label="How the squad is made"><button data-act="nodraft" aria-pressed="${!on}">Real squads</button><button data-act="usedraft" aria-pressed="${!!on}">Player draft</button></div>${on ? `<p class="sub">Every club in the competition gives up its players, and you all pick again. You choose ${CONFIG.draft.rounds}, and your assistant fills the rest of the list.</p>` : ''}`;
export function board(w, D, O, badge) {
  const n = PD.mine(D).length, f = O.pos || '', L = D.pool.map(x => w.players[x]).filter(p => !f || p.pos.includes(f)).slice(0, 40), tips = new Set(PD.best(w, D, D.club, 3)), sel = w.players[O.sel];
  const since = D.log.slice(D.since || 0).slice(-(D.order.length * 2)), wait = D.seq.indexOf(D.club, D.at + 1) - D.at - 1;
  const row = p => `<li><button data-draftsel="${p.id}" aria-pressed="${O.sel === p.id}">${badge(w.clubs[D.from[p.id]])}<span class="grow"><b>${esc(p.name)}</b><span class="sub">${p.pos.map(x => POS[x]).join(', ')} · ${p.age}${tips.has(p.id) ? ' · <b class="good">assistant’s tip</b>' : ''}</span></span><span class="big">${r1(rating(p))}</span></button></li>`;
  return `<div class="pc"><p class="eyebrow">Player draft</p><h1>Pick ${n + 1} of ${CONFIG.draft.rounds}</h1><p class="lead">${D.at + 1 === 1 ? 'You have the very first pick.' : `${ord(D.at + 1)} pick overall.`} ${wait > 1 ? `${wait} others go before you pick again.` : wait === 1 ? 'One other club goes before you pick again.' : wait === 0 ? 'You pick again straight after this one.' : ''}</p>
  ${since.length ? `<details class="fold" data-fold="draftlog"><summary><span class="grow"><b>${D.since ? 'Since your last pick' : 'Already gone'}</b><span class="sub">${since.slice(-3).reverse().map(([c, id]) => `${esc(w.clubs[c].short)}: ${esc(w.players[id].name)}`).join(', ')}</span></span><i aria-hidden="true"></i></summary><ul class="news">${since.slice().reverse().map(([c, id]) => `<li>${esc(w.clubs[c].short)} took ${esc(w.players[id].name)}, ${POS[w.players[id].pos[0]].toLowerCase()}, ${r1(rating(w.players[id]))}.</li>`).join('')}</ul></details>` : ''}
  <div class="chips" role="group" aria-label="Position"><button data-draftpos="" aria-pressed="${!f}">All</button>${Object.keys(POS).map(k => { const h = PD.have(w, D, D.club, k), need = PD.NEED[k]; return `<button data-draftpos="${k}" aria-pressed="${f === k}">${POS[k]} ${h}/${need}</button>`; }).join('')}</div>
  <ul class="pick">${L.map(row).join('')}</ul>
  <button class="link" data-act="draftstop">Leave the draft</button>
  <div class="dock"><div class="actions"><button class="btn" data-act="draftpick" ${sel ? '' : 'disabled'}>${sel ? `Pick ${esc(sel.name)}` : 'Choose a player'}</button><button class="btn alt" data-act="draftauto">Finish it for me</button></div></div></div>`;
}
export function done(w, D, rank, n) {
  const L = PD.mine(D).map(x => w.players[x]);
  return `<div class="pc"><p class="eyebrow">Player draft</p><h1>Your side is picked</h1><p class="lead">On paper, the ${rank === 1 ? 'strongest' : `${ord(rank)} strongest`} of ${n} squads.</p>
  <ul class="pick plain">${L.map((p, i) => `<li class="row"><span class="grow"><b>${esc(p.name)}</b><span class="sub">Round ${i + 1} · ${p.pos.map(x => POS[x]).join(', ')} · ${p.age}</span></span><span class="big">${r1(rating(p))}</span></li>`).join('')}</ul>
  <div class="dock"><div class="actions"><button class="btn" data-act="draftdone">Meet the squad</button></div></div></div>`;
}
