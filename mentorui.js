// Screens for mentoring groups: the overview, choosing a mentor, choosing the young players, and a line on the player card.
import { CONFIG, LABEL } from './config.js?v=20261224182436';
import { rating } from './club.js?v=20261224182436';
import { traitWords } from './pers.js?v=20261224182436';
import * as LE from './leaders.js?v=20261224182436';
import * as SC from './scout.js?v=20261224182436';
import * as MG from './mentors.js?v=20261224182436';
import { esc } from './lifeui.js?v=20261224182436';

const C = CONFIG.mentor, r1 = v => v.toFixed(1);
const traits = p => traitWords(p).join(', ') || 'Even-keeled';
const tone = g => (g === null ? '' : g ? 'good' : 'bad');
const words = l => l.map(([t, g]) => `<span class="${tone(g)}">${esc(t)}</span>`).join(', ');
const pull = (m, p) => { const l = MG.pulls(m, p).slice(0, 2).map(x => [x.t, x.good]); return l.length ? `Becomes ${words(l)}` : 'Similar characters, so little changes'; };
const learn = (m, p) => { const l = MG.lessons(m, p); return l.length ? `Learns ${l.map(a => LABEL[a].toLowerCase()).join(', ')}` : 'No skills to pass on'; };
const pot = (W, p) => `${p.pos[0]} · ${p.age} · rated ${r1(rating(p))} · potential ${SC.fmtR(SC.view(W, p).pa)}`;

export const summary = W => { const G = MG.groups(W), n = G.reduce((s, g) => s + Object.keys(g.k).length, 0); return G.length ? `${G.length} group${G.length > 1 ? 's' : ''}, ${n} young player${n === 1 ? '' : 's'}` : 'No groups yet'; };
export function sheet(W) {
  const G = MG.groups(W);
  const one = (g, i) => {
    const m = W.players[g.m], ks = Object.keys(g.k);
    return `<section class="card"><h2>${esc(m.name)}</h2><p class="sub">${m.pos[0]} · ${m.age} · ${esc(traits(m))} · ${esc(LE.weightWord(LE.influence(W, m)).toLowerCase())}</p>
    ${ks.length ? `<ul class="pick">${ks.map(id => { const p = W.players[id], x = g.k[id], s = MG.soFar(W, g, id); return `<li><button data-player="${id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${pot(W, p)}</span><span class="sub">${MG.fitWord(MG.fit(W, m, p))} · ${MG.bondWord(x.b).toLowerCase()} · ${x.s} week${x.s === 1 ? '' : 's'}</span><span class="sub">${s.length ? `So far: ${words(s)}` : x.s ? 'Nothing to show yet' : `${learn(m, p)}. ${pull(m, p)}.`}</span></span><span aria-hidden="true">›</span></button></li>`; }).join('')}</ul>` : '<p class="empty">No young players yet.</p>'}
    <div class="actions"><button class="btn alt" data-mentorkids="${g.m}">Change young players</button><button class="btn alt danger-text" data-mentorend="${i}">End group</button></div></section>`;
  };
  return `<div class="pc"><h1>Mentoring groups</h1><p class="sub">A senior player takes up to ${C.size} players aged ${C.menteeAge} or under. Over the months the mentor's character rubs off, good or bad, and so do their best skills. A closer bond works faster.</p>
  ${G.map(one).join('')}
  ${G.length < C.groups ? `<div class="actions"><button class="btn" data-act="mentornew">Start a group</button><button class="btn alt" data-act="mentorfill">Let the assistant choose</button></div>` : `<div class="actions"><button class="btn alt" data-act="mentorfill">Let the assistant fill the gaps</button></div>`}
  <p class="sub">${G.length} of ${C.groups} groups running. Splitting a close pair costs the young player some morale.</p></div>`;
}
export function mentorSheet(W) {
  const L = MG.mentors(W).slice(0, 20);
  return `<div class="pc"><h1>Choose a mentor</h1><p class="sub">Aged ${C.mentorAge} or over, best influences first. The number is how much the others listen, out of 20.</p>
  ${L.length ? `<ul class="pick">${L.map(p => `<li><button data-mentorset="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${p.pos[0]} · ${p.age} · ${esc(traits(p))}${LE.roleName(W, p.id) ? ` · ${LE.roleName(W, p.id)}` : ''}</span></span><span class="big">${Math.round(LE.influence(W, p))}</span></button></li>`).join('')}</ul>` : '<p class="empty">Nobody senior is free.</p>'}</div>`;
}
export function kidsSheet(W, O) {
  const g = MG.groups(W).find(x => x.m === O.id), m = W.players[O.id]; if (!g || !m) return '<div class="pc"><h1>Mentoring</h1><p class="empty">This group has ended.</p></div>';
  const L = MG.youngsters(W).map(p => ({ p, on: !!g.k[p.id], no: MG.why(W, g, p), f: MG.fit(W, m, p) })).sort((a, b) => b.on - a.on || !!a.no - !!b.no || b.f + b.p.pa * 0.06 - a.f - a.p.pa * 0.06), n = Object.keys(g.k).length;
  return `<div class="pc"><p class="eyebrow">${esc(m.name)}'s group</p><h1>Choose young players</h1><p class="sub">${n} of ${C.size} chosen. ${esc(m.name)}: ${esc(traits(m).toLowerCase())}.</p>
  ${L.length ? `<ul class="pick">${L.map(({ p, on, no, f }) => `<li><button data-mentee="${p.id}" aria-pressed="${on}" ${on ? 'aria-current="true"' : ''} ${no ? 'disabled' : ''}><span class="grow"><b>${esc(p.name)}</b><span class="sub">${pot(W, p)} · ${esc(traits(p).toLowerCase())}</span>${no ? `<span class="sub">${esc(no)}</span>` : `<span class="sub">${learn(m, p)}</span><span class="sub">${pull(m, p)}</span>`}</span><span class="tag ${on ? 'go' : ''}">${on ? 'In group' : MG.fitWord(f)}</span></button></li>`).join('')}</ul>` : `<p class="empty">You have nobody aged ${C.menteeAge} or under.</p>`}
  <div class="actions"><button class="btn" data-close="1">Done</button></div></div>`;
}
// On the player card.
export function card(W, p) {
  const g0 = MG.groupOf(W, p.id), g = g0 && W.players[g0.m]?.contract.clubId === W.userClub ? g0 : null; if (!g && !MG.canLearn(p) && !MG.canMentor(W, p)) return '';
  const x = g?.k[p.id], s = x ? MG.soFar(W, g, p.id) : [];
  return `<section class="card"><h2>Mentoring</h2><p>${x ? `Learning from <b>${esc(W.players[g.m].name)}</b>. ${MG.bondWord(x.b)}, after ${x.s} week${x.s === 1 ? '' : 's'}.` : g ? `Mentors <b>${Object.keys(g.k).map(id => W.players[id]).filter(Boolean).map(q => esc(q.name)).join(', ') || 'nobody yet'}</b>.` : MG.canLearn(p) ? 'No mentor yet.' : 'Could lead a group.'}</p>${s.length ? `<p class="sub">So far: ${words(s)}</p>` : ''}
  <div class="actions"><button class="btn alt" data-mentors="1">Mentoring groups</button></div></section>`;
}
