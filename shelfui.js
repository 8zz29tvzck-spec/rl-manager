// The list of careers put away. Markup only, for both modes. at: writes the attributes of a button, e.g. at('open', id).
import { esc } from './lifeui.js?v=20261224185034';
import * as SH from './shelf.js?v=20261224185034';

const day = t => new Date(t).toLocaleDateString('en-AU', { day: 'numeric', month: 'long' });
export function rows(mode, at) {
  return `<ul class="pick">${SH.list(mode).map(x => `<li class="shelf"><button ${at('open', x.id)}><span class="grow"><b>${esc(x.t)}</b><span class="sub">${esc(x.x)} · put away ${day(x.at)}</span></span><span aria-hidden="true">›</span></button><button class="drop" ${at('drop', x.id)} aria-label="Delete: ${esc(x.t)}"><span aria-hidden="true">×</span></button></li>`).join('')}</ul>`;
}
export function card(mode, at, playing) {
  const n = SH.list(mode).length; if (!n && !playing) return '';
  return `<section class="card"><h2>${playing ? 'More than one career' : 'Careers put away'}</h2>${playing ? `<p>Put this career away and start another. You can swap between them whenever you like.${SH.full(mode) ? ' You have six put away, which is as many as fit.' : ''}</p><div class="actions"><button class="btn alt" ${at('park', '')} ${SH.full(mode) ? 'disabled' : ''}>Put away and start another</button></div>` : ''}${n ? `${playing ? '<h3 class="h2pad">Put away</h3>' : ''}${rows(mode, at)}<p class="sub">${playing ? 'Opening one puts the career you are playing away. ' : ''}These are kept on this device only.</p>` : ''}</section>`;
}
