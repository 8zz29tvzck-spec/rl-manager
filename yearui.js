// Screens for targets, your growth as a coach, the title party and the season in review. Markup only; app.js and proapp.js own the taps.
import * as TG from './targets.js?v=20261224233406';
import * as CO from './coach.js?v=20261224233406';
import * as YB from './yearbook.js?v=20261224233406';
import { esc } from './lifeui.js?v=20261224233406';

const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
const meter = (v, l) => `<i class="pmeter" role="img" aria-label="${l}"><i style="width:${Math.round(v * 100)}%"></i></i>`;

// ---------- targets ----------
export function targetCard(W) {
  const o = TG.running(W), L = TG.choices(W);
  if (o) return `<section class="card aim"><h2>Target</h2><p><b>${esc(o.text)}.</b></p>${o.k === 'few' ? '' : meter(TG.bar(o), 'Progress')}<p class="sub">${esc(TG.progress(o))}. ${esc(TG.stake(o))}</p></section>`;
  if (!L) return '';
  return `<section class="card aim"><h2>Pick your next target</h2><div class="choices tgts">${L.map((x, i) => `<button class="choice tgt t${x.t}" data-target="${i}"><span class="tier">${TG.TIERS[x.t]}<span>${TG.odds(x)}</span></span><b>${esc(x.text)}</b><span class="sub">${esc(TG.stake(x))}</span></button>`).join('')}</div><p class="sub">Leave it and the first one runs.</p></section>`;
}

// ---------- you as a coach ----------
const lvl = W => { const co = CO.state(W), n = CO.need(co.lv), full = co.lv >= CO.top; return `<div class="lvl"><b>${co.lv}</b><span class="grow"><b>Coaching level</b>${full ? '<span class="sub">You have learned everything there is.</span>' : `${meter(co.xp / n, `${co.xp} of ${n} experience`)}<span class="sub">${co.xp} of ${n} experience to level ${co.lv + 1}</span>`}</span></div>`; };
export const skillNote = W => { const n = CO.due(W); return n > 0 ? `<section class="card next"><h2>You have reached level ${CO.state(W).own.length + 1}</h2><p>Pick a skill to keep for the rest of your career.</p><div class="actions"><button class="btn alt" data-act="skill">Choose a skill</button></div></section>` : ''; };
export function skillSheet(W) {
  if (CO.due(W) < 1) return `<div class="pc"><h1>Nothing to choose</h1><p>You get a skill at each new level.</p>${lvl(W)}</div>`;
  return `<div class="pc"><p class="eyebrow">Level ${CO.state(W).own.length + 1}</p><h1>What have you learned?</h1><p>One of these is yours for good, at any club.</p><div class="choices">${CO.offer(W).map(k => `<button class="choice" data-skill="${k}"><span class="tier">${CO.GROUPS[CO.SKILLS[k][0]]}</span><b>${esc(CO.SKILLS[k][1])}</b><span class="sub">${esc(CO.text(k))}</span></button>`).join('')}</div></div>`;
}
export function coachPage(W, past) {
  const co = CO.state(W), n = CO.due(W);
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>You as a coach</h1><p class="sub">${past}What you learn goes with you to any club.</p></header>
  <section class="card">${lvl(W)}${n > 0 ? '<div class="actions"><button class="btn" data-act="skill">Choose a skill</button></div>' : ''}</section>
  ${co.own.length ? `<section class="card"><h2>What you have learned</h2>${co.own.map(k => `<div class="perk"><span class="grow"><b>${esc(CO.SKILLS[k][1])}</b><span class="sub">${esc(CO.text(k))}</span></span></div>`).join('')}</section>` : ''}
  <section class="card"><h2>What earns experience</h2><p class="sub">Every game, and more for a win, an upset or a final. Targets pay best when you are bold. Reaching the finals, meeting the board's goal and winning titles pay at the end of the season.</p></section>`;
}
// What this week did for you, on the results page.
export function weekLine(W) {
  const d = TG.done(W), co = CO.state(W), e = co.last, up = e && e.to > e.from; if (!d && !e) return '';
  const xp = e ? e.L.reduce((s, x) => s + x[1], 0) : 0;
  return `<section class="gain ${d ? (d.ok ? 'ok' : 'miss') : ''}">${d ? `<p><b>Target ${d.ok ? 'met' : 'missed'}.</b> ${esc(d.text)}. Board ${d.d > 0 ? '+' : '−'}${Math.abs(d.d)}.</p>` : ''}${xp ? `<p>${up ? `<b>You reached level ${co.lv}.</b> ` : ''}+${xp} experience: ${esc(e.L.map(x => x[0].toLowerCase()).join(', '))}.</p>` : ''}${CO.due(W) > 0 ? '<button class="btn alt" data-act="skill">Choose a skill</button>' : ''}</section>`;
}

// ---------- premiers ----------
export const CUP = '<svg class="cup" viewBox="0 0 120 130" aria-hidden="true"><path class="h" d="M30 24H12c0 26 9 38 25 40M90 24h18c0 26-9 38-25 40"/><path class="b" d="M28 12h64c0 40-8 66-32 66S28 52 28 12z"/><path class="s" d="M40 20c1 26 5 42 12 49"/><path class="b" d="M54 76h12v18H54zM38 94h44v10H38zM32 104h56v14H32z"/></svg>';
export const paper = c => `<div class="confetti" aria-hidden="true">${Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${[c[0], c[1], '#e8b62c', '#fff'][i % 4]};animation-delay:${((i * 53) % 40) / 10}s;animation-duration:${3.4 + ((i * 29) % 25) / 10}s"></i>`).join('')}</div>`;
export function champsSheet(W, id, { line = '', btn }) {
  const x = YB.champs(W, id), c = W.clubs[id]; if (!x) return '';
  return `<div class="pc champs" style="--c1:${c.colours[0]};--c2:${c.colours[1]}"><div class="party">${paper(c.colours)}<p class="eyebrow">${W.season} ${esc(x.comp)} grand final</p>${CUP}<h1>Premiers</h1><p class="fin"><b>${esc(c.name)} ${x.us}</b><span>${esc(W.clubs[x.opp].name)} ${x.them}${x.gp ? ', in golden point' : ''}</span></p></div>
  <p class="lead">${esc(line)}</p>
  <section class="card"><h2>The names on the trophy</h2><ul class="names">${x.side.map(([pid, n]) => `<li ${pid === 'pro' ? 'class="me"' : ''}>${esc(n)}</li>`).join('')}</ul></section>
  <div class="actions dock">${btn}</div></div>`;
}
export function champsLine(W) {
  const n = (W.honours || []).filter(h => h.premiers === W.userClub && h.comp === W.clubs[W.userClub].comp).length, up = (W.board?.rank || 1) - 1;
  return `${n > 1 ? `That is ${n} titles for the club in this career.` : 'The first of this career.'}${up >= 5 ? ` The squad was ranked ${ord(W.board.rank)} before round one. Nobody saw this coming.` : ''}`;
}

// ---------- the season in review ----------
function path(B) {
  const L = B.path, w = 320, h = 96, n = B.of, x = i => 26 + (L.length > 1 ? i / (L.length - 1) : 0) * (w - 60), y = p => 8 + (p - 1) / Math.max(1, n - 1) * (h - 16), cut = B.final && B.final < n ? y(B.final + 0.5) : 0;
  return L.length < 3 ? '' : `<svg class="path" viewBox="0 0 ${w} ${h}" role="img" aria-label="Ladder place after each round, from ${ord(L[0])} to ${ord(L.at(-1))}">${cut ? `<line x1="26" x2="${w - 34}" y1="${cut}" y2="${cut}"/><text x="${w - 30}" y="${cut + 4}">Finals</text>` : ''}<text x="0" y="13">1st</text><text x="0" y="${h - 4}">${ord(n)}</text><polyline points="${L.map((p, i) => `${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(' ')}"/><circle cx="${x(L.length - 1).toFixed(1)}" cy="${y(L.at(-1)).toFixed(1)}" r="4"/></svg>`;
}
export function seasonSheet(W) {
  const B = YB.book(W), d = B.rank - B.pos;
  return `<div class="pc yearbook"><p class="eyebrow">${W.season} in review</p><h1>${esc(B.title)}</h1><p class="lead">${B.won ? 'Premiers. ' : ''}You came ${ord(B.pos)} with a squad ranked ${ord(B.rank)}${d >= 3 ? ', well above what anyone expected' : d <= -3 ? ', well short of what it could do' : ''}.</p>
  <div class="facts"><div><b>${B.w}–${B.l}${B.d ? `–${B.d}` : ''}</b><span>Won and lost${B.d ? ', drawn' : ''}</span></div><div><b>${B.f}–${B.a}</b><span>Points for, against</span></div><div><b>${B.targets ? `${B.targets.ok}/${B.targets.n}` : '–'}</b><span>Targets met</span></div></div>
  ${B.coy ? `<p>${B.coy.you ? '<b>You are the coach of the year.</b>' : `${esc(B.coy.n)} of ${esc(W.clubs[B.coy.club].short)} was named coach of the year.`}</p>` : ''}
  ${path(B)}
  <section class="card"><h2>How it went</h2><ol class="beats">${B.moments.map(m => `<li class="${m.k}"><span class="sub">${esc(m.at)}</span>${esc(m.t)}</li>`).join('')}</ol></section>
  ${B.people.length ? `<section class="card"><h2>The people</h2>${B.people.map(p => `<div class="at"><span>${p.l}<span class="sub">${esc(p.t)}</span></span><b>${esc(p.n)}</b></div>`).join('')}</section>` : ''}
  ${B.next.length ? `<section class="card"><h2>Next year</h2><ul class="news">${B.next.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
  <div class="actions dock"><button class="btn" data-close="1">Done</button></div></div>`;
}
