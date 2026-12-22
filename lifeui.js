// Club life screens: training, the report on your next opponent, half-time talks, the dressing room and decisions.
// Pure functions that return markup. app.js owns state and clicks.
import { CONFIG } from './config.js?v=20261222005448';
import { TAC_UI } from './matchui.js?v=20261222005448';
import * as PLAN from './plan.js?v=20261222005448';
import * as PE from './people.js?v=20261222005448';
import * as SC from './scout.js?v=20261222005448';
import { moraleLabel, squadOf } from './club.js?v=20261222005448';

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

// ---------- the report on your next opponent ----------
export function reportCard(W, oppId, fix, trial) {
  const r = PLAN.report(W, oppId, trial ? null : fix), me = W.clubs[W.userClub];
  const head = `<p class="sub">${r.level >= 2 ? 'A scout has been watching them. This is the full report.' : 'Part of the picture. Send a scout to watch them for the rest.'}</p>`;
  if (!r.level) return `<section class="card"><h2>Their report</h2><p class="sub">You have no scouts, so all you can see is their form. Hire one in Scouting, and have them follow your next opponent for the full picture.</p>${r.wet !== undefined ? `<p><b>Forecast:</b> ${r.wet ? 'wet.' : 'dry.'}</p>` : ''}</section>`;
  const t = r.tac, kv = (l, v) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`;
  const rows = [kv('Attack', tacName('attack', t.attack)), kv('Defence', tacName('defence', t.defence)), kv('Ruck speed', tacName('tempo', t.tempo))];
  if (r.level >= 2) rows.push(kv('Kicking', tacName('kicking', t.kicking)), kv('Ruck defence', tacName('ruck', t.ruck)), kv('Attacking edge', tacName('edge', t.edge)));
  const k = PLAN.counters(me.tac, t, r.level);
  return `<section class="card"><h2>Their report</h2>${head}
    <dl class="kv">${rows.join('')}</dl>
    ${r.threats.length ? `<h3 class="h2pad">Watch out for</h3><ul class="news">${r.threats.map(x => `<li><b>${esc(W.players[x.id].name)}</b> <span class="sub">${esc(W.players[x.id].pos[0])} · ${esc(x.why)}</span></li>`).join('')}</ul>` : ''}
    ${r.wet !== undefined ? `<p><b>Forecast:</b> ${r.wet ? 'wet. Handling errors go up, kicks go shorter, and goal kicking suffers.' : 'dry.'}</p>` : ''}
    ${k.hit.length ? `<h3 class="h2pad">Working for you</h3><ul class="news">${k.hit.map(x => `<li class="good">${esc(x)}.</li>`).join('')}</ul>` : ''}
    ${k.idea.length ? `<h3 class="h2pad">Ideas</h3><ul class="news">${k.idea.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${r.likely.length ? `<p class="sub">Likely side: ${esc(r.likely.map(id => W.players[id].name.split(' ').slice(1).join(' ') || W.players[id].name).join(', '))}.</p>` : ''}</section>`;
}

// ---------- tactical familiarity ----------
export function famCard(W) {
  const pl = PLAN.ensure(W), c = W.clubs[W.userClub];
  const sigNow = ['attack', 'tempo', 'kicking', 'defence', 'ruck'].map(g => c.tac?.[g] || 'balanced').join('/');
  const v = pl.fam.sig === sigNow ? pl.fam.v : CONFIG.life.famStart;
  return `<section class="card"><h2>Familiarity</h2><div class="meter" role="img" aria-label="Familiarity ${Math.round(v * 100)}%"><i style="width:${Math.round(v * 100)}%"></i></div>
  <p class="sub">${v >= 0.995 ? 'The squad knows this system inside out.' : `The squad is ${Math.round(v * 100)}% comfortable with this style. It grows each game and training week, faster with an attack, defence or kicking focus. Changing attack, ruck speed, kicking, defence or ruck defence resets it.`}</p></section>`;
}

// ---------- half-time team talk ----------
export function talkCard(LM, us) {
  if (LM.phase !== 'ht' || LM.inputs.some(x => x.type === 'talk' && x.side === us)) return '';
  const lead = LM.t[us].score - LM.t[1 - us].score;
  return `<section class="card"><h2>Team talk</h2><p class="sub">${lead > 0 ? `You lead by ${lead}.` : lead < 0 ? `You trail by ${-lead}.` : 'Scores are level.'} One word before the second half.</p>
  <ul class="pick">${PLAN.TALKS.map(([k, l, h]) => `<li><button data-talk="${k}"><span class="grow"><b>${esc(l)}</b><span class="sub">${esc(h)}</span></span></button></li>`).join('')}</ul></section>`;
}

// ---------- decisions ----------
export function decisionsCard(W) {
  const evs = PE.pending(W); if (!evs.length) return '';
  return `<section class="card ev"><h2>Decisions</h2><ul class="todo">${evs.map(e => `<li><button data-event="${e.id}">${esc(e.title)}<span aria-hidden="true">›</span></button></li>`).join('')}</ul>
  <p class="sub">Decisions left alone for two games take a default outcome.</p></section>`;
}
export function eventSheet(W, ev) {
  return `<div class="pc"><p class="eyebrow">Decision</p><h1>${esc(ev.title)}</h1><p>${esc(ev.text)}</p>
  <ul class="pick">${ev.choices.map(([l, fx], i) => `<li><button data-evc="${ev.id}:${i}"><span class="grow"><b>${esc(l)}</b><span class="sub">${esc(fx)}</span></span></button></li>`).join('')}</ul></div>`;
}
export const resultSheet = O => `<div class="pc"><p class="eyebrow">Decision made</p><h1>Done</h1><p>${esc(O.text)}</p><div class="actions"><button class="btn" data-close="1">Okay</button></div></div>`;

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
  <dl class="kv"><div><dt>Role</dt><dd>${esc(PE.ROLES[role])}</dd></div><div><dt>Personality</dt><dd>${tw.length ? esc(tw.join(', ')) : 'Even-keeled'}</dd></div></dl>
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
  <ul class="pick">${PE.TALKS.map(([k, l, h]) => `<li><button data-dotalk="${k}" ${!can.ok ? 'disabled' : ''}><span class="grow"><b>${esc(l)}</b><span class="sub">${esc(h)}</span></span></button></li>`).join('')}</ul>
  <div class="actions"><button class="btn alt" data-close="1">Done</button></div></div>`;
}

// ---------- the dressing room ----------
export function moodView(W) {
  const s = PE.summary(W), pl = PE.ensure(W), roles = PE.roleMap(W);
  const ps = squadOf(W, W.userClub).filter(p => p.contract.grade !== 'junior').sort((a, b) => a.morale - b.morale);
  const row = p => `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(PE.ROLES[roles[p.id]])}${PE.traitWords(p).length ? ' · ' + esc(PE.traitWords(p).join(', ')) : ''}</span></span><span class="mood"><i class="dot ${dotCls(p.morale)}" aria-hidden="true"></i>${moraleLabel(p.morale)}</span></button></li>`;
  return `<section class="card"><h2>Dressing room</h2><p class="mood"><i class="dot ${dotCls(s.avg)}" aria-hidden="true"></i><b>${moraleLabel(s.avg)}</b> <span class="sub">average ${s.avg.toFixed(1)} out of 20</span></p>
    <p class="sub">${s.low.length ? `${s.low.length} player${s.low.length > 1 ? 's are' : ' is'} unhappy.` : 'Nobody is unhappy.'} Talk to a player from their card. Wins, game time and promises kept lift the mood. Defeats, being left out and broken promises drag it down.</p></section>
  ${s.low.length ? `<section class="card"><h2>Unsettled</h2><ul class="pick">${s.low.slice(0, 8).map(p => `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(PE.whyLow(W, p))}</span></span><span class="mood"><i class="dot ${dotCls(p.morale)}" aria-hidden="true"></i>${moraleLabel(p.morale)}</span></button></li>`).join('')}</ul></section>` : ''}
  <section class="card"><h2>Promises</h2>${pl.promises.length ? `<ul class="news">${pl.promises.map(x => `<li>${esc(PE.promiseText(W, x))}</li>`).join('')}</ul>` : '<p class="empty">You have not promised anyone anything.</p>'}</section>
  ${pl.done.length ? `<section class="card"><h2>Recent decisions</h2><ul class="news">${pl.done.slice(0, 5).map(d => `<li><b>${esc(d.title)}</b><span class="sub">${esc(d.text)}</span></li>`).join('')}</ul></section>` : ''}
  <section class="card"><h2>Whole squad</h2><ul class="pick">${ps.map(row).join('')}</ul></section>`;
}
