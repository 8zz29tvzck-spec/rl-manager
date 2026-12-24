// The last day on the screen. Markup only; app.js owns the taps.
import { esc } from './lifeui.js?v=20261224181802';
import * as LAST from './lastday.js?v=20261224181802';

const plural = (n, a, b = `${a}s`) => (n === 1 ? a : b), fact = (n, l) => `<div><b>${n}</b><span>${l}</span></div>`;
export const button = w => `<section class="card"><h2>The last day</h2><p>${w.uni.tot?.g ? 'Whenever you are ready. Nobody has to be asked to leave.' : 'You have not coached a game yet.'}</p><button class="btn alt" data-act="lastday"${w.uni.tot?.g ? '' : ' disabled'}>Retire from coaching</button></section>`;
export function sheet(w) {
  const R = LAST.record(w), S = LAST.standing(w), X = LAST.side(w), name = w.uni.you?.n || 'Coach', clubs = R.clubs.map(id => w.clubs[id].short);
  const won = [...R.flags.map(h => [h.season, `${w.clubs[h.premiers].short}, premiers`]), ...R.cups.map(h => [h.y, `${w.clubs[h.w].short}, ${h.k === 'wcc' || h.k < 0 ? 'world club champions' : 'Challenge Cup'}`]), ...R.minor.map(h => [h.season, `${w.clubs[h.minor].short}, first on the ladder`])].sort((a, b) => a[0] - b[0]);
  return `<div class="pc"><p class="eyebrow">Retired, ${w.uni.done.s}</p><h1>${esc(name)}</h1><p class="lead">${esc(S.title)}. ${esc(S.gift)}</p>
  <div class="facts">${fact(R.seasons, plural(R.seasons, 'Season'))}${fact(R.g, plural(R.g, 'Game'))}${fact(`${Math.round(R.pct * 100)}%`, 'Won')}</div>
  <p class="sub">${esc(clubs.length > 1 ? `${clubs.slice(0, -1).join(', ')} and ${clubs.at(-1)}. Longest at ${R.home.name}, ${R.at} ${plural(R.at, 'season')}.` : `All of it at ${R.home.name}.`)}</p>
  ${won.length ? `<section class="card"><h2>What you won</h2><ul class="news">${won.map(([y, t]) => `<li><span class="sub">${y}</span>${esc(t)}</li>`).join('')}</ul></section>` : ''}
  <section class="card"><h2>What they say</h2>${LAST.voices(w).map(([n, who, t]) => `<blockquote class="said"><p>${esc(t)}</p><footer><b>${esc(n)}</b>, ${esc(who)}</footer></blockquote>`).join('')}</section>
  <section class="card"><h2>The best side you had</h2><p class="sub">The best of everyone you coached, at their best.</p><ul class="news">${X.map(p => `<li><span class="sub">${esc(p.pos)}</span><b>${esc(p.name)}</b> ${esc(p.club)} ${p.s}, rated ${p.v.toFixed(1)}</li>`).join('')}</ul></section>
  <section class="card"><h2>And after that</h2><ul class="news">${LAST.later(w).map(([y, t]) => `<li><span class="sub">${y}</span>${esc(t)}</li>`).join('')}</ul></section>
  <div class="dock"><div class="actions"><button class="btn alt" data-pic="coach">Make a picture</button><button class="btn" data-act="lastnew">Start a new career</button></div></div>
  <button class="link" data-act="lastback">Come out of retirement</button></div>`;
}
