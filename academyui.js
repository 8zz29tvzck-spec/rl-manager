// The Academy page: a card for each junior and the under-19s' results. Markup only; app.js owns the taps.
import { esc } from './lifeui.js?v=20261225000402';
import * as AC from './academy.js?v=20261225000402';
import { rating } from './club.js?v=20261225000402';
import * as SC from './scout.js?v=20261225000402';
import { CONFIG } from './config.js?v=20261225000402';

export function page(W, note) {
  const J = AC.juniors(W), log = (W.pl?.acad?.log || []).filter(x => x.y === W.season);
  const card = p => { const up = AC.isUp(W, p), f = AC.focusOf(W, p), first = esc(p.name.split(' ')[0]); return `<section class="card"><button class="row plainrow" data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(CONFIG.positions[p.pos[0]])} · ${p.age}${p.injury ? ` · out ${p.injury.weeks} ${p.injury.weeks === 1 ? 'week' : 'weeks'}` : ''}</span></span><span class="vs2"><b>${rating(p).toFixed(1)}</b><span class="sub">could reach ${SC.fmtR(SC.view(W, p).pa)}</span></span></button>
    <p>"${esc(AC.view(W, p).t)}"</p>
    <div class="chips" role="group" aria-label="What ${first} works on">${Object.entries(AC.FOCUS).map(([k, [l]]) => `<button data-acfoc="${p.id}:${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div>
    <div class="actions"><button class="btn alt" data-acup="${p.id}" aria-pressed="${up}">${up ? 'Send back to the juniors' : 'Train with the first team'}</button></div><p class="sub">${up ? 'Growing' : 'Would grow'} ${Math.round(CONFIG.academy.up * 100)}% faster with the first team. ${Math.round(AC.risk(p) * 100)}% chance every six rounds that it is too much.</p></section>`; };
  return `<p class="sub">${note}</p>${J.length ? J.map(card).join('') : '<p class="empty">No juniors right now. The next intake arrives in the off-season.</p>'}
  ${log.length ? `<section class="card"><h2>Under-19s</h2><ul class="news">${log.map(x => `<li><span class="sub">Week ${x.r}</span> ${esc(x.t)}</li>`).join('')}</ul></section>` : ''}`;
}
