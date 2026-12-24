// Deadline day on screen. Markup only.
import { CONFIG } from './config.js?v=20261224225409';
import * as LC from './lastcall.js?v=20261224225409';
import * as DL from './deals.js?v=20261224225409';
import * as SC from './scout.js?v=20261224225409';
import { rating, money, capInfo } from './club.js?v=20261224225409';
import { esc } from './lifeui.js?v=20261224225409';

const r1 = v => v.toFixed(1), rate = (W, p) => (p.contract.clubId === W.userClub ? r1(rating(p)) : SC.fmtR(SC.view(W, p).ca));
export function card(W) {
  if (!LC.open(W)) return ''; const S = LC.day(W);
  return `<section class="card next"><p class="eyebrow">${S ? LC.HOURS[S.h] : 'Until 5 pm'}</p><h2>Deadline day</h2><p>${S ? 'The phone is still ringing.' : `After this week nobody can change clubs until the season is over. The phone will ring ${LC.HOURS.length} times.`}</p><div class="actions"><button class="btn" data-act="ddopen">${S ? 'Back to the phone' : 'Sit by the phone'}</button></div></section>`;
}
function who(W, id, theirs) {
  const p = W.players[id], q = theirs ? LC.starter(W, p.pos[0]) : null;
  return `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(CONFIG.positions[p.pos[0]])}, ${p.age}. ${money(p.contract.wage)} a season to ${p.contract.ends}.${q ? ` You have ${esc(q.name)}, ${r1(rating(q))}.` : ''}</span></span><b>${rate(W, p)}</b></button></li>`;
}
const log = S => (S.log.length ? `<section class="card"><h2>So far</h2><ul class="news">${S.log.map(([h, t]) => `<li><span class="sub">${h}</span>${esc(t)}</li>`).join('')}</ul></section>` : '');
export function sheet(W, O) {
  const S = LC.day(W); if (!S) return '';
  if (S.over) return `<div class="pc"><p class="eyebrow">Deadline day</p><h1>5 pm</h1><p>The window is shut. Somebody turns off the lights, and somebody else turns them back on, because you are still in there.</p>${log(S)}<div class="actions"><button class="btn" data-close="1">Go home</button></div></div>`;
  const d = S.call, no = LC.blocked(W), c = d && W.clubs[d.from], room = d && !no ? DL.problems(W, d).after : null;
  return `<div class="pc"><p class="eyebrow">Deadline day · call ${S.h + 1} of ${LC.HOURS.length}</p><h1>${LC.HOURS[S.h]}</h1>${S.odd ? `<p class="sub">${esc(S.odd)}</p>` : ''}${O.msg ? `<div class="alert" role="status">${esc(O.msg)}</div>` : ''}
  ${d ? `<section class="card"><h2>${esc(d.coach)}, ${esc(c.name)}</h2><p>${esc(d.why)}</p>
   ${d.get.length ? `<h3>You get</h3><ul class="pick">${d.get.map(id => who(W, id, 1)).join('')}</ul>` : ''}${d.give.length ? `<h3>They get</h3><ul class="pick">${d.give.map(id => who(W, id)).join('')}</ul>` : ''}
   <p class="fxs">${d.cash > 0 ? `<span class="fx dn">You pay ${money(d.cash)}</span>` : d.cash < 0 ? `<span class="fx up">They pay ${money(-d.cash)}</span>` : '<span class="fx">No fee</span>'}${d.keep ? `<span class="fx up">They pay ${Math.round(d.keep * 100)}% of the wage</span>` : ''}${room != null ? `<span class="fx">Cap room after: ${money(room)}. Now ${money(capInfo(W, W.userClub).room)}</span>` : ''}</p>${no ? `<p class="sub">${esc(no)}</p>` : ''}</section>` : '<p>Nobody else rings. You tidy your desk for the first time this year.</p>'}
  ${log(S)}<div class="dock"><div class="actions">${d ? `<button class="btn" data-act="ddyes" ${no ? 'disabled' : ''}>Shake on it</button>${LC.canPush(W) ? '<button class="btn alt" data-act="ddpush">Push for more</button>' : ''}<button class="btn alt" data-act="ddno">Say no</button>` : '<button class="btn" data-act="ddno">Wait for the next call</button>'}</div></div></div>`;
}
