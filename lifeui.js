// Club life screens: training, the report on your next opponent, half-time talks, the dressing room and decisions.
// Pure functions that return markup. app.js owns state and clicks.
import { SAY } from './weather.js?v=20261224234711';
import { CONFIG } from './config.js?v=20261224234711';
import { TAC_UI } from './matchui.js?v=20261224234711';
import { PLAYS, MARK, LEAD, CHASE, KSTYLE } from './playbook.js?v=20261224234711';
import * as SH from './sheds.js?v=20261224234711';
import * as PLAN from './plan.js?v=20261224234711';
import * as PE from './people.js?v=20261224234711';
import * as LE from './leaders.js?v=20261224234711';
import * as SC from './scout.js?v=20261224234711';
import { moraleLabel, squadOf } from './club.js?v=20261224234711';
import { pairButtons, swipeTip } from './swipe.js?v=20261224234711';

export const esc = s => String(s ?? '').replace(/s's\b/g, 's\'').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = v => `${v >= 0 ? '+' : '−'}${Math.abs(v * 100).toFixed(1)}%`;
const FOC = CONFIG.life.focus, INT = CONFIG.life.intensity;
const tacName = (g, v) => TAC_UI[g][1][v];

// ---------- training ----------
export function trainSummary(W) {
  const t = PLAN.ensure(W).train;
  return `${FOC[t.focus][0]} focus, ${INT[t.int][0].toLowerCase()} sessions`;
}
export function trainCard(W, oppId) {
  const t = PLAN.ensure(W).train, p = PLAN.preview(W, oppId, false);
  return `<section class="card"><h2>This week's training</h2>
    <p>${esc(trainSummary(W))}.${t.focus === 'balanced' && t.int === 'normal' ? ' Nothing special planned.' : ` Sharpness ${pct(p.mod)}.`}</p>
    <p class="sub">${esc(FOC[t.focus][1])}</p>
    <button class="link" data-act="training">Change the plan</button></section>`;
}
export function trainSheet(W, oppId) {
  const pl = PLAN.ensure(W), t = pl.train, p = PLAN.preview(W, oppId, false);
  const lvl = oppId ? PLAN.reportLevel(W, oppId) : 0;
  return `<div class="pc"><h1>Training</h1>
  <p class="sub">What the squad works on this week. It counts when your next game kicks off, and in pre-season weeks it counts as the week ends.</p>
  <h2 class="h2pad">Focus</h2>
  <ul class="pick">${Object.entries(FOC).map(([k, [l, h]]) => `<li><button data-train="focus:${k}" ${t.focus === k ? 'aria-current="true"' : ''}><span class="grow"><b>${esc(l)}</b><span class="sub">${esc(h)}</span></span></button></li>`).join('')}</ul>
  <h2 class="h2pad">Intensity</h2>
  <div class="seg seg3" role="group" aria-label="Intensity">${Object.entries(INT).map(([k, [l]]) => `<button data-train="int:${k}" aria-pressed="${t.int === k}">${esc(l)}</button>`).join('')}</div>
  <p class="sub">${esc(INT[t.int][1])}</p>
  <section class="card"><h2>What it adds up to</h2>${prepList(p)}
  <p class="sub">Familiarity with your current style: ${Math.round(p.fam * 100)}%.</p></section>
  <div class="actions"><button class="btn" data-close="1">Done</button></div></div>`;
}
function prepList(p) {
  return p.lines.length ? `<ul class="news">${p.lines.map(([t, v]) => v === null ? `<li><span class="good">Edge</span> ${esc(t)}</li>` : `<li><span class="${v >= 0 ? 'good' : 'bad'}">${pct(v)}</span> ${esc(t)}</li>`).join('')}</ul><p><b>Sharpness on the day: <span class="${p.mod >= 0 ? 'good' : 'bad'}">${pct(p.mod)}</span></b></p>`
    : '<p class="empty">Nothing is moving the needle. Pick a focus to get an edge.</p>';
}
export function prepCard(W, oppId, trial) {
  const p = PLAN.preview(W, oppId, trial);
  return `<section class="card"><h2>Preparation</h2><p class="sub">${esc(trainSummary(W))}</p>${prepList(p)}
    <button class="link" data-act="training">Change training</button></section>`;
}

// ---------- the weather ----------
// The forecast before a game, and in a wind the one thing you can do about it.
export function skyCard(W, fix) {
  const k = PLAN.forecast(W, fix), t = W.clubs[W.userClub].tac?.toss || 'first'; if (!k || k === 'dry') return '';
  return `<section class="card"><h2>Forecast: ${SAY[k][0].toLowerCase()}</h2><p>${SAY[k][1]}</p>${k === 'wind' ? `<h3>If you win the toss</h3><div class="seg" role="group" aria-label="If you win the toss">${[['first', 'Wind first half'], ['second', 'Wind second half']].map(([v, n]) => `<button data-tac="toss" data-v="${v}" aria-pressed="${t === v}">${n}</button>`).join('')}</div><p class="sub">Take it first and you can get in front. Take it second and you have it when everybody is tired.</p>` : ''}</section>`;
}

// ---------- the report on your next opponent ----------
const ideaCost = (W, g, v) => { const c = PLAN.changeCost(W, g, v); return Math.abs(c.mod) < 0.0005 ? 'No effect on how well the squad knows your system.' : `The squad knows that system ${Math.round(c.to * 100)}%, against ${Math.round(c.from * 100)}% now: sharpness <b class="${c.mod > 0 ? 'good' : 'bad'}">${c.mod > 0 ? '+' : '−'}${Math.abs(c.mod * 100).toFixed(1)}%</b>.`; };
const ideaBtn = (W, g, v) => `<span class="sub">${ideaCost(W, g, v)}</span><button class="btn alt" data-idea="${g}" data-v="${v}">Action idea</button>`;
// done: ideas already actioned from this report, [{ g, v, was }], so each can be undone
export function reportCard(W, oppId, fix, trial, done = []) {
  const r = PLAN.report(W, oppId, trial ? null : fix), me = W.clubs[W.userClub];
  const head = `<p class="sub">${r.level >= 2 ? 'A scout has been watching them. This is the full report.' : 'Part of the picture. Send a scout to watch them for the rest.'}</p>`;
  if (!r.level) return `<section class="card"><h2>Their report</h2><p class="sub">You have no scouts, so all you can see is their form. Hire one in Scouting, and have them follow your next opponent for the full picture.</p></section>`;
  const t = r.tac, kv = (l, v) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`;
  const rows = [kv('Attack', tacName('attack', t.attack)), kv('Defence', tacName('defence', t.defence)), kv('Ruck speed', tacName('tempo', t.tempo))];
  if (r.level >= 2) rows.push(kv('Kicking', tacName('kicking', t.kicking)), kv('Ruck defence', tacName('ruck', t.ruck)), kv('Attacking edge', tacName('edge', t.edge)));
  const k = PLAN.counters(me.tac, t, r.level), hb = PLAN.habit(W), same = ['attack', 'tempo'].filter(g => hb[g] && hb[g] === me.tac[g]);
  return `<section class="card"><h2>Their report</h2>${head}
    <dl class="kv">${rows.join('')}</dl>
    ${r.threats.length ? `<h3 class="h2pad">Watch out for</h3><ul class="news">${r.threats.map(x => `<li><b>${esc(W.players[x.id].name)}</b> <span class="sub">${esc(W.players[x.id].pos[0])} · ${esc(x.why)}</span></li>`).join('')}</ul>` : ''}
    ${r.soft ? `<h3 class="h2pad">Where to go</h3><p>Their ${r.soft.side === 'left' ? 'right' : 'left'} side is ${r.soft.big ? 'clearly' : 'slightly'} the weaker one, so attack down <b>your ${r.soft.side} edge</b>.${r.level >= 2 && r.soft.id ? ` Run at ${esc(W.players[r.soft.id].name)}.` : ''}</p>${me.tac.edge === r.soft.side ? '<p class="good">Your attack is already set to go that way.</p>' : `<button class="btn alt" data-idea="edge" data-v="${r.soft.side}">Action idea</button>`}` : '<p class="sub">Their two edges defend about as well as each other.</p>'}
    ${r.extras?.plays ? `<p class="sub">Pet plays: ${r.extras.plays.map(x => PLAYS[x].n.toLowerCase()).join(' and ')}. In front late they ${ { shut: 'shut it down', foot: 'keep attacking', same: 'play the same way' }[r.extras.lead]}; behind, they ${ { throw: 'throw it around', press: 'rush up', same: 'stick to the system' }[r.extras.chase]}.</p>` : ''}
    ${k.hit.length ? `<h3 class="h2pad">Working for you</h3><ul class="news">${k.hit.map(x => `<li class="good">${esc(x)}.</li>`).join('')}</ul>` : ''}
    ${k.miss.length ? `<h3 class="h2pad">Working against you</h3><ul class="news">${k.miss.map(x => `<li class="bad">${esc(x)}.</li>`).join('')}</ul>` : ''}
    ${k.idea.length ? `<h3 class="h2pad">Ideas</h3><ul class="news">${k.idea.map(x => `<li>${esc(x.t)}${ideaBtn(W, x.g, x.v)}</li>`).join('')}</ul>` : ''}
    ${done.length ? `<h3 class="h2pad">Actioned</h3><ul class="news">${done.map((x, i) => `<li>${esc(TAC_UI[x.g][0])} set to ${esc(TAC_UI[x.g][1][x.v].toLowerCase())}, from ${esc(TAC_UI[x.g][1][x.was].toLowerCase())}. <button class="link" data-ideaundo="${i}">Undo</button></li>`).join('')}</ul>` : ''}
    ${same.length ? `<p class="warn">You have played ${same.map(g => g === 'attack' ? `${hb[g] === 'expansive' ? 'an' : 'a'} ${hb[g]} attack` : `a ${hb[g]} ruck`).join(' and ')} for weeks now. Rivals will have noticed, and some will prepare for it.</p>` : ''}
    ${r.likely.length ? `<p class="sub">Likely side: ${esc(r.likely.map(id => W.players[id].name.split(' ').slice(1).join(' ') || W.players[id].name).join(', '))}.</p>` : ''}</section>`;
}

// ---------- tactical familiarity ----------
export function famCard(W) {
  const pl = PLAN.ensure(W), c = W.clubs[W.userClub];
  const v = PLAN.famOf(W, c.tac);
  return `<section class="card"><h2>Familiarity</h2><div class="meter" role="img" aria-label="Familiarity ${Math.round(v * 100)}%"><i style="width:${Math.round(v * 100)}%"></i></div>
  <p class="sub">${v >= 0.995 ? 'The squad knows this system inside out.' : `The squad is ${Math.round(v * 100)}% comfortable with this style. It grows each game and training week, faster with an attack, defence or kicking focus. Changing attack, ruck speed, kicking, defence or ruck defence sets it back, but they remember systems they have played.`}</p></section>`;
}

// ---------- half-time team talk ----------
export function talkCard(LM, us, brief) {
  if (LM.phase !== 'ht' || LM.inputs.some(x => x.type === 'talk' && x.side === us)) return '';
  if (brief) return '<button class="link" data-seg="mview" data-v="feed">You have not given a team talk yet</button>';
  const lead = LM.t[us].score - LM.t[1 - us].score;
  return `<section class="card"><h2>Team talk</h2><p class="sub">${lead > 0 ? `You lead by ${lead}.` : lead < 0 ? `You trail by ${-lead}.` : 'Scores are level.'} One word before the second half.</p>
  <ul class="pick">${PLAN.TALKS.map(([k, l, h]) => `<li><button data-talk="${k}"><span class="grow"><b>${esc(l)}</b><span class="sub">${esc(h)}</span></span></button></li>`).join('')}</ul></section>`;
}

// One word with one player. id: the player you have walked over to.
export function shedCard(W, LM, us, id) {
  if (LM.phase !== 'ht') return ''; const said = LM.inputs.find(x => x.type === 'word' && x.side === us);
  if (said) return `<section class="card"><h2>In the sheds</h2><p>${esc(said.line)}</p><p class="fxs"><span class="fx ${said.d > 0 ? 'up' : 'dn'}">${esc(W.players[said.id]?.name || '')}, second half ${said.d > 0 ? '+' : '−'}${Math.abs(Math.round(said.d * 100))}%</span></p></section>`;
  const L = SH.room(W, LM, us); if (!L.length) return ''; const x = L.find(q => q.p.id === id);
  if (x) return `<section class="card"><h2>${esc(x.p.name)}</h2><p>${esc(x.see)}</p><p class="sub">${x.words.length ? `${esc(x.words.join(', '))}. ` : ''}${x.p.age} years old.</p><ul class="pick">${SH.TELLS.map(([k, l, h]) => `<li><button data-shedsay="${k}"><span class="grow"><b>${esc(l)}</b><span class="sub">${esc(h)}</span></span></button></li>`).join('')}</ul><button class="link" data-shed="none">Somebody else</button></section>`;
  return `<section class="card"><h2>In the sheds</h2><p class="sub">There is time for a word with one player.</p><ul class="pick">${L.map(q => `<li><button data-shed="${q.p.id}"><span class="grow"><b>${esc(q.p.name)}</b><span class="sub">${esc(q.see)}</span></span></button></li>`).join('')}</ul></section>`;
}

// ---------- decisions ----------
export function decisionsCard(W) {
  const evs = PE.pending(W); if (!evs.length) return '';
  return `<section class="card ev"><h2>Decisions</h2><ul class="todo">${evs.map(e => `<li><button data-event="${e.id}">${esc(e.title)}<span aria-hidden="true">›</span></button></li>`).join('')}</ul>
  <p class="sub">Decisions left alone for two games take a default outcome.</p></section>`;
}
export function eventSheet(W, ev, minor, hand = () => '') {
  const wait = minor?.has(ev.kind) ? `<button class="link" data-dismiss="data-event=${ev.id}">Dismiss this one</button>` : '';
  if (ev.choices.length === 2) return `<div class="pc"><div class="deck"><p class="eyebrow">Decision</p><h1>${esc(ev.title)}</h1><p>${esc(ev.text)}</p></div>
  ${hand(ev)}${wait}${swipeTip()}${pairButtons(...ev.choices.map(([l, fx], i) => [`data-evc="${ev.id}:${i}"`, esc(l), esc(fx)]))}</div>`;
  return `<div class="pc"><p class="eyebrow">Decision</p><h1>${esc(ev.title)}</h1><p>${esc(ev.text)}</p>${ev.choices.length ? swipeTip(1) : ''}
  <ul class="pick">${ev.choices.map(([l, fx], i) => `<li><button data-evc="${ev.id}:${i}"><span class="grow"><b>${esc(l)}</b><span class="sub">${esc(fx)}</span></span></button></li>`).join('')}</ul>${hand(ev)}${wait}</div>`;
}
export const resultSheet = (O, next, extra = '') => `<div class="pc"><p class="eyebrow">${O.by ? `${esc(O.by.name)}'s call` : 'Decision made'}</p><h1>${O.by ? esc(O.choice) : esc(O.head || 'Done')}</h1><p>${esc(O.text)}</p>${extra}<div class="actions dock">${next ? `<button class="btn" ${next.a}>Next: ${esc(next.cat.toLowerCase())}${next.n > 1 ? ` (${next.n} waiting)` : ''}</button><button class="btn alt" data-close="1">Later</button>` : '<button class="btn" data-close="1">Okay</button>'}</div></div>`;

// ---------- player card pieces ----------
const dotCls = m => (m >= 13 ? 'g' : m >= 10 ? '' : m >= 6 ? 'w' : 'b');
const sgn = v => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}`;
export function playerMood(W, p) {
  const rs = PE.reasons(W, p), role = PE.roleOf(W, p), tw = PE.traitWords(p), pr = PE.ensure(W).promises.filter(x => x.pid === p.id);
  const extra = [];
  if (p.contract.ends <= W.season && !p.next && p.contract.grade !== 'junior') extra.push(['Contract runs out this year', null]);
  if (PE.ensure(W).px[p.id]?.unhappy) extra.push(['Unsettled by a broken promise or refused request', null]);
  return `<section class="card"><h2>Mood and role</h2>
  <p class="mood"><i class="dot ${dotCls(p.morale)}" aria-hidden="true"></i><b>${moraleLabel(p.morale)}</b> <span class="sub">${p.morale.toFixed(1)} out of 20</span></p>
  ${rs.length || extra.length ? `<ul class="reasons">${rs.map(([l, v]) => `<li><span>${esc(l)}</span><b class="${v >= 0 ? 'good' : 'bad'}">${sgn(v)}</b></li>`).join('')}${extra.map(([l]) => `<li><span class="warn">${esc(l)}</span></li>`).join('')}</ul>` : '<p class="sub">Nothing specific lately. Mood drifts back towards normal.</p>'}
  <dl class="kv"><div><dt>Role</dt><dd>${esc(PE.ROLES[role])}${LE.roleName(W, p.id) ? `, ${LE.roleName(W, p.id).toLowerCase()}` : ''}</dd></div><div><dt>Personality</dt><dd>${tw.length ? esc(tw.join(', ')) : 'Even-keeled'}</dd></div></dl>
  <p class="sub">${esc(PE.expects(role))}</p>
  ${pr.length ? `<ul class="news">${pr.map(x => `<li class="warn">Promised: ${esc(PE.promiseText(W, x))}</li>`).join('')}</ul>` : ''}
  <div class="actions"><button class="btn alt" data-talkto="${p.id}">Talk to ${esc(p.name.split(' ')[0])}</button></div></section>`;
}
export function otherTraits(W, p) {
  const k = SC.knowOf(W, p); if (p.contract.clubId === W.userClub || k < 50) return '';
  const tw = PE.traitWords(p);
  return `<p class="sub">Personality: ${tw.length ? esc(tw.join(', ')) : 'even-keeled'}. Your scouts know enough to say.</p>`;
}
export function talkSheet(W, p, O) {
  const can = PE.canTalk(W, p);
  return `<div class="pc"><p class="eyebrow">One-to-one</p><h1>Talk to ${esc(p.name)}</h1>
  <p class="sub">Morale ${moraleLabel(p.morale)}. ${PE.roleOf(W, p) === 'key' || PE.roleOf(W, p) === 'first' ? 'Expects to play.' : 'Not expecting first grade.'} What you say matters, and so does who you say it to.</p>
  ${O.msg ? (O.ok ? `<section class="card ev" role="status"><p class="good"><b>${esc(O.msg)}</b></p></section>` : `<div class="alert" role="status">${esc(O.msg)}</div>`) : ''}
  ${!can.ok && !O.msg ? `<div class="alert" role="status">${esc(can.why)}</div>` : ''}
  ${can.ok ? swipeTip(1) : ''}<ul class="pick">${PE.TALKS.map(([k, l, h]) => `<li><button data-dotalk="${k}" ${!can.ok ? 'disabled' : ''}><span class="grow"><b>${esc(l)}</b><span class="sub">${esc(h)}</span></span></button></li>`).join('')}</ul>
  <div class="actions"><button class="btn alt" data-close="1">Done</button></div></div>`;
}

// ---------- the dressing room ----------
export function moodView(W, extra = '', open) {
  const s = PE.summary(W), pl = PE.ensure(W), roles = PE.roleMap(W);
  const ps = squadOf(W, W.userClub).filter(p => p.contract.grade !== 'junior').sort((a, b) => a.morale - b.morale);
  const row = p => `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(PE.ROLES[roles[p.id]])}${PE.traitWords(p).length ? ' · ' + esc(PE.traitWords(p).join(', ')) : ''}</span></span><span class="mood"><i class="dot ${dotCls(p.morale)}" aria-hidden="true"></i>${moraleLabel(p.morale)}</span></button></li>`;
  return `<section class="card"><h2>Dressing room</h2><p class="mood"><i class="dot ${dotCls(s.avg)}" aria-hidden="true"></i><b>${moraleLabel(s.avg)}</b> <span class="sub">average ${s.avg.toFixed(1)} out of 20</span></p>
    <p class="sub">${s.low.length ? `${s.low.length} player${s.low.length > 1 ? 's are' : ' is'} unhappy.` : 'Nobody is unhappy.'} Talk to a player from their card. Wins, game time and promises kept lift the mood. Defeats, being left out and broken promises drag it down.</p></section>
  ${s.low.length ? `<section class="card"><h2>Unsettled</h2><ul class="pick">${s.low.slice(0, 8).map(p => `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(PE.whyLow(W, p))}</span></span><span class="mood"><i class="dot ${dotCls(p.morale)}" aria-hidden="true"></i>${moraleLabel(p.morale)}</span></button></li>`).join('')}</ul></section>` : ''}
  <section class="card"><h2>Promises</h2>${pl.promises.length ? `<ul class="news">${pl.promises.map(x => `<li>${esc(PE.promiseText(W, x))}</li>`).join('')}</ul>` : '<p class="empty">You have not promised anyone anything.</p>'}</section>
  ${extra}${pl.done.length ? `<section class="card"><h2>Recent decisions</h2><ul class="news">${pl.done.slice(0, 5).map(d => `<li><b>${esc(d.title)}</b><span class="sub">${esc(d.text)}</span></li>`).join('')}</ul></section>` : ''}
  <details class="fold" data-fold="moodall" ${open ? 'open' : ''}><summary><span class="grow"><b>Whole squad</b><span class="sub">${ps.length} players, least happy first</span></span><i aria-hidden="true"></i></summary><ul class="pick">${ps.map(row).join('')}</ul></details>`;
}

// ---------- the playbook, marking and late plans ----------
const opt = (attr, g, map, cur) => `<div class="seg" role="group" aria-label="${g}">${Object.entries(map).map(([k, v]) => `<button data-${attr}="${g}" data-v="${k}" aria-pressed="${(cur || Object.keys(map)[0]) === k}">${v[0]}</button>`).join('')}</div><p class="sub">${esc((map[cur] || Object.values(map)[0])[1])}</p>`;
export function planBar(W) {
  const pl = PLAN.ensure(W), t = W.clubs[W.userClub].tac, P = pl.plans || [null, null, null];
  return `<div class="plans">${[0, 1, 2].map(i => { const p = P[i], on = PLAN.samePlan(p, t); return `<div><button class="chip2" data-plan="${i}" aria-pressed="${on}" ${p ? '' : 'disabled'}><b>Plan ${'ABC'[i]}</b><span class="sub">${p ? on ? 'In use' : `${Math.round(PLAN.famOf(W, p) * 100)}% learned` : 'Empty'}</span></button><button class="link" data-saveplan="${i}">${p ? 'Replace' : 'Save here'}</button></div>`; }).join('')}</div>`;
}
export function playbookCard(W, opp) {
  const t = W.clubs[W.userClub].tac, on = t.plays || [], foe = opp && PLAN.reportLevel(W, opp) >= 1 ? W.clubs[opp].tac : null;
  return `<section class="card"><h2>Set plays</h2><p class="sub">Pick up to two. They grow with games and an attack focus, but rivals study the tape, so rest a play before it goes stale.</p><ul class="pick plays">${Object.entries(PLAYS).map(([k, p]) => {
    const kn = Math.round(PLAN.known(W, k) * 100), tp = PLAN.tape(W, k), s = PLAN.suits(W, k), who = PLAN.runner(W, k).map(x => x.name.split(' ').slice(1).join(' ') || x.name);
    const tag = foe ? foe[p.beats[0]] === p.beats[1] ? '<span class="tag go">Suits this week</span>' : foe[p.fails[0]] === p.fails[1] ? '<span class="tag">They defend it well</span>' : '' : '';
    return `<li><button data-play="${k}" aria-pressed="${on.includes(k)}"><span class="ck" aria-hidden="true">${on.includes(k) ? '✓' : ''}</span><span class="grow"><b>${p.n}</b> ${tag}<span class="sub">${esc(p.d)}</span><span class="sub">${who.length ? `${esc(who.join(', '))}: ${s >= 15.5 ? 'made for it' : s >= 13 ? 'can do it' : 'not a natural fit'}. ` : ''}${kn}% learned${tp >= 0.5 ? ', <span class="warn">rivals have seen it</span>' : tp >= 0.25 ? ', on some tapes' : ''}</span></span></button></li>`; }).join('')}</ul></section>`;
}
const markWord = g => (g >= CONFIG.match.mark.worth[1] ? 'Head and shoulders above the rest, so well worth marking.' : g >= CONFIG.match.mark.worth[0] ? 'A cut above, so marking roughly breaks even.' : 'Not far enough above the rest. Marking would cost you more than it saves.');
export function lateCard(W, opp, tac, attr = 'tac') {
  const who = opp && tac.mark && tac.mark !== 'none' && PLAN.reportLevel(W, opp) >= 1 ? PLAN.markTarget(W, opp, tac.mark, true) : null;
  return `<section class="card"><h2>Danger man</h2>${opt(attr, 'mark', MARK, tac.mark)}${who ? `<p>This week: <b>${esc(who.p.name)}</b>, ${esc(W.clubs[opp].short)}. ${markWord(who.gap)}</p>` : ''}</section>
  <section class="card"><h2>Last 20 minutes</h2><div class="tacrow"><span class="fl">When in front</span>${opt(attr, 'lead', LEAD, tac.lead)}</div><div class="tacrow"><span class="fl">When behind</span>${opt(attr, 'chase', CHASE, tac.chase)}</div></section>
  <section class="card"><h2>Attacking kicks</h2>${opt(attr, 'kstyle', KSTYLE, tac.kstyle)}</section>`;
}
const revList = L => `<ul class="news rev">${L.map(([g, t]) => `<li><span class="${g > 0 ? 'good' : g < 0 ? 'bad' : 'sub'}" aria-label="${g > 0 ? 'Worked' : g < 0 ? 'Problem' : 'Note'}">${g > 0 ? '▲' : g < 0 ? '▼' : '•'}</span> ${esc(t)}</li>`).join('')}</ul>`;
export function reviewCard(W, m) {
  if (m) { const L = PLAN.review(W, m); return L.length ? `<section class="card"><h2>What worked</h2>${revList(L)}</section>` : ''; }
  const r = PLAN.ensure(W).rev; if (!r?.L?.length || !W.clubs[r.opp]) return '';
  return `<section class="card"><h2>Last match review</h2><p class="sub">${esc(W.clubs[r.opp].short)}, ${r.us > r.them ? 'won' : r.us < r.them ? 'lost' : 'drew'} ${r.us}–${r.them}</p>${revList(r.L)}</section>`;
}
