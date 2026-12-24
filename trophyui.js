// The trophy room page and the challenge cards. Markup only.
import { esc } from './lifeui.js?v=20261224231242';
import * as TR from './trophies.js?v=20261224231242';
import * as CH from './challenge.js?v=20261224231242';

const GROUP = { coach: 'As a coach', chal: 'Challenge careers', pro: 'As a pro' };
export function rooms(W) {
  const G = TR.got(), ids = Object.keys(TR.LIST), order = W.pro ? ['pro', 'coach', 'chal'] : ['coach', 'chal', 'pro'];
  const row = id => {
    const [k, t, x, , num] = TR.LIST[id], g = G[id], n = !g && num && TR.mode(W, k) ? num(W) : null;
    return `<li class="${g ? 'won' : ''}"><i aria-hidden="true">${g ? '★' : '☆'}</i><span class="grow"><b>${esc(t)}</b><span class="sub">${esc(x)}.${n?.[0] ? ` ${n[0]} of ${n[1]}.` : ''}</span></span><span class="sub">${g ? `${esc(g.c)} ${g.y}` : '<span class="sr">Not won yet</span>'}</span></li>`;
  };
  return `<p class="sub">${ids.filter(id => G[id]).length} of ${ids.length} won. They stay on this device when a career ends.</p>${order.map(k => { const L = ids.filter(id => TR.LIST[id][0] === k); return `<section class="card"><h2>${GROUP[k]} <span class="sub">${L.filter(id => G[id]).length} of ${L.length}</span></h2><ul class="trophies">${L.sort((a, b) => !!G[b] - !!G[a]).map(row).join('')}</ul></section>`; }).join('')}`;
}
// Shown when you take a job for the first time. fit: the challenges this club can start.
export const pick = (fit, on) => `<h2 class="h2pad">Take on a challenge?</h2><ul class="pick past">${[['', 'No challenge', 'An open-ended career.'], ...fit.map(k => [k, CH.LIST[k].t, CH.text(k)])].map(([k, t, x]) => `<li><button data-chal="${k}" ${(on || '') === k ? 'aria-current="true"' : ''}><span class="grow"><b>${esc(t)}</b><span class="sub">${esc(x)}</span></span></button></li>`).join('')}</ul>`;
export function card(W) {
  const c = CH.of(W); if (!c || (c.over && c.at !== W.season)) return '';
  return `<section class="card aim"><h2>${c.over ? (c.over === 'won' ? 'Challenge met' : 'Challenge over') : 'Your challenge'}</h2><p><b>${esc(CH.LIST[c.k].t)}.</b> ${esc(CH.text(c.k))} <span class="sub">${esc(CH.progress(W))}${c.over ? ' Your career carries on.' : ''}</span></p></section>`;
}
