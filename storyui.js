// Screens for the universe: new-career set-up, storylines, the people around your club, rival coaches and your story.
// Pure functions that return markup. app.js owns state and clicks.
import { CONFIG } from './config.js?v=20261225000756';
import * as LASTU from './lastdayui.js?v=20261225000756';
import * as UNI from './universe.js?v=20261225000756';
import * as VO from './voices.js?v=20261225000756';
import * as STORY from './stories.js?v=20261225000756';
import { esc } from './lifeui.js?v=20261225000756';
import { swipeTip } from './swipe.js?v=20261225000756';

const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');

// ---------- starting a career ----------
export const modeText = m => CONFIG.universe.modes[m].text;
export function youSheet(W, O) {
  const c = W.clubs[O.club], b = O.club && UNI.BRIEFS[UNI.briefKey(W, O.club)], P = O.past;
  return `<div class="pc you">${c ? `<p class="eyebrow">${esc(c.name)}</p>` : ''}<h1>${c ? 'Who are they hiring?' : 'Tell us who you are'}</h1>
  ${b ? `<section class="card ev"><h2>${esc(b[0])}</h2><p>${esc(b[1])}</p></section>` : ''}
  <label class="fl" for="youname">Your name</label><input id="youname" type="text" maxlength="28" autocomplete="off" value="${esc(O.name || '')}" placeholder="Coach">
  <h2 class="h2pad">Your background</h2>
  <ul class="pick past">${Object.entries(UNI.PASTS).map(([k, [t, up, dn]]) => `<li><button data-past="${k}" ${P === k ? 'aria-current="true"' : ''}><span class="grow"><b>${esc(t)}</b><span class="sub"><i class="good">+</i> ${esc(up)}</span><span class="sub"><i class="bad">−</i> ${esc(dn)}</span></span></button></li>`).join('')}</ul>
  ${c ? O.pick : ''}
  <div class="dock"><div class="actions"><button class="btn" data-act="begincareer">${c ? `Take the ${esc(c.short)} job` : 'Save'}</button></div></div></div>`;
}
export function dealSheet(W, O) {
  const u = W.uni, ch = u.cast.chair, first = O.first, b = UNI.BRIEFS[u.brief], C = UNI.CHAIRS[ch.k];
  return `<div class="pc"><p class="eyebrow">${first ? 'Day one' : 'The boardroom'}</p><h1>${first ? `Welcome to ${esc(W.clubs[W.userClub].name)}` : `${esc(ch.n)} wants a plan`}</h1>
  ${first && b ? `<section class="card ev"><h2>${esc(b[0])}</h2><p>${esc(VO.briefText(W))}</p></section>` : ''}
  <section class="card"><h2>${esc(ch.n)}, chair</h2><p><b>${esc(C[0])}.</b> ${esc(C[1])}</p><p>“Every coach promises something. What are you promising me?”</p></section>
  ${swipeTip(1)}<ul class="pick press">${O.opts.map((d, i) => `<li><button data-deal="${i}"><span class="grow"><b>${esc(d.t)}</b><span class="sub">Keep it: board confidence +${VO.DEALS[d.k].up}. Miss it: −${VO.DEALS[d.k].down}.</span></span></button></li>`).join('')}</ul>
  <p class="sub">This is separate from the board's goal for the ladder. Choose once; it stands until it is done or time runs out.</p></div>`;
}

// ---------- Home ----------
export function storyCard(W) {
  const u = W.uni; if (!u?.cast) return '';
  const act = STORY.active(W), V = u.voices || [], f = u.fans ?? 55;
  return `<section class="card"><h2>Around the club</h2>
  ${act.length ? `<ul class="news">${act.map(s => `<li><span class="sub cap">Storyline</span><b>${esc(s.t)}.</b> ${esc(s.last || '')}</li>`).join('')}</ul>` : ''}
  ${V.length ? voices(V) : act.length ? '' : `<p class="sub">Quiet for now. ${esc(u.cast.press.n)} of ${esc(u.cast.press.at)} is already asking questions.</p>`}
  <p class="sub">Supporters: <b>${VO.fanWord(f)}</b> (${Math.round(f)} of 100)${u.run >= 2 ? ` · ${u.run} wins running` : u.run <= -2 ? ` · ${-u.run} defeats running` : ''}</p>
  <button class="link" data-gomore="story">Your story</button></section>`;
}
export const voices = V => `<ul class="voices">${V.map(([who, sub, t]) => `<li><p>${esc(t)}</p><span class="sub">${esc(who)} · ${esc(sub)}</span></li>`).join('')}</ul>`;

// ---------- before a match ----------
export function rivalCard(W, opp) {
  const c = UNI.coachOf(W, opp); if (!c) return '';
  const s = UNI.SITS[W.uni.sits?.[opp]], rel = c.rel <= -3 ? 'No love lost between you.' : c.rel >= 3 ? 'An old friend.' : '';
  return `<p class="sub">Coach: <b>${esc(c.n)}</b>, ${esc(UNI.STYLES[c.st][0].toLowerCase())}. ${esc(UNI.STYLES[c.st][1])}.${c.pupil ? ' <b>Learned the job from you.</b>' : ''}${c.w + c.l ? ` You lead ${c.l}–${c.w}.`.replace(/You lead (\d+)–(\d+)/, (m, a, b) => (+a > +b ? m : +a < +b ? `They lead you ${b}–${a}` : `${a}–${b} between you`)) : ''} ${rel}${s ? ` Club: ${esc(s[0].toLowerCase())}.` : ''}</p>`;
}

// ---------- More > Your story ----------
export function storyPage(W) {
  const u = W.uni, T = u.tot || { g: 0, w: 0 }, R = u.rec || {}, seasons = [...new Set(u.log.map(l => l.s))], you = u.you, act = STORY.active(W);
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Your story</h1><p class="sub">${you ? `${esc(you.n)}, ${esc(UNI.PASTS[you.past][0].toLowerCase())}. ` : ''}Written as you go.</p></header>
  <div class="facts"><div><b>${T.w}</b><span>Wins in ${T.g} game${T.g === 1 ? '' : 's'}</span></div><div><b>${R.run || Math.max(0, u.run || 0)}</b><span>Best run</span></div><div><b>${u.kept || 0}</b><span>Promises kept</span></div></div>
  ${R.big || R.bad ? `<p class="sub">${R.big ? `Biggest win ${esc(R.big[1])}, ${R.big[2]}.` : ''} ${R.bad ? `Heaviest defeat ${esc(R.bad[1])}, ${R.bad[2]}.` : ''}</p>` : ''}
  <div class="actions"><button class="btn alt" data-pic="coach">Make a picture</button></div>
  ${act.length ? `<section class="card"><h2>Still unfolding</h2><ul class="news">${act.map(s => `<li><b>${esc(s.t)}.</b> ${esc(s.last || '')}</li>`).join('')}</ul></section>` : ''}
  ${seasons.map(y => { const ls = u.log.filter(l => l.s === y), ch = ls.find(l => l.k === 'chapter'); return `<section class="card"><h2>${y}</h2>${ch ? `<p class="chapter">${esc(ch.t)}</p>` : ''}<ul class="news chron">${ls.filter(l => l !== ch).map(l => `<li class="k-${esc(l.k)}"><span class="sub">${esc(l.r)}</span>${esc(l.t)}</li>`).join('')}</ul></section>`; }).join('') || '<p class="empty">Nothing written yet. Play a few weeks.</p>'}
  ${LASTU.button(W)}`;
}

// ---------- More > People and rivals ----------
export function peoplePage(W, badge) {
  const u = W.uni, c = W.clubs[W.userClub], th = UNI.themeOf(W), k = u.cast, comp = W.comps.find(x => x.id === c.comp);
  const kv = (l, n, t) => `<li><span class="grow"><span class="sub cap">${esc(l)}</span><b>${esc(n)}</b><span class="sub">${esc(t)}</span></span></li>`;
  const pressMood = k.press.rel <= -2 ? ' Not on speaking terms with you.' : k.press.rel >= 2 ? ' On your side, for now.' : '';
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>People and rivals</h1><p class="sub">Chairs, journalists, fans and nearly all coaches are invented, and different in every career.</p></header>
  <section class="card"><h2>${W.season}: ${esc(th[0])}</h2><p>${esc(th[1])}</p></section>
  <section class="card"><h2>Around you</h2><ul class="pick who">${kv('Chair', k.chair.n, `${UNI.CHAIRS[k.chair.k][0]}. ${UNI.CHAIRS[k.chair.k][1]}`)}${kv(k.press.at, k.press.n, `${UNI.PRESS[k.press.k]}.${pressMood}`)}${kv('Loudest fans', k.fans.join(', '), `${VO.fanWord(u.fans)} (${Math.round(u.fans)} of 100). Fan mood moves your crowds.`)}</ul></section>
  ${UNI.pupils(W).length ? `<section class="card"><h2>Learning from you</h2><ul class="news">${UNI.pupils(W).map(p => `<li><b>${esc(p.n)}</b><span class="sub">${p.games} games for you. ${W.season >= p.y + 2 ? 'Ready for a club.' : `Ready for a club in ${p.y + 2}.`}</span></li>`).join('')}</ul></section>` : ''}
  <section class="card"><h2>${esc(comp.short || comp.name)} coaches</h2><ul class="pick who">${comp.clubs.filter(id => id !== W.userClub).map(id => { const x = u.coaches[id], o = W.clubs[id], s = UNI.SITS[u.sits?.[id]];
    return `<li>${badge(o)}<span class="grow"><b>${x ? esc(x.n) : 'Vacant'}</b><span class="sub">${x ? `${esc(UNI.STYLES[x.st][0])} · ${esc(UNI.TEMPERS[x.tm])}${x.w + x.l ? ` · you ${x.l}, them ${x.w}` : ''}` : 'Looking for a coach'}</span>${s || (x && (x.pupil || x.heat > 11 || x.rel <= -3 || x.rel >= 3)) ? `<span class="sub">${[s ? esc(s[0]) : '', x?.heat > 11 ? '<span class="bad">Under pressure</span>' : '', x?.pupil ? '<span class="good">Learned from you</span>' : '', x?.rel <= -3 ? '<span class="bad">Rival</span>' : x?.rel >= 3 ? '<span class="good">Friend</span>' : ''].filter(Boolean).join(' · ')}</span>` : ''}</span></li>`; }).join('')}</ul></section>`;
}
