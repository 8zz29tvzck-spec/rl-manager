// Screens for the transfer market. Pure functions that return markup; app.js owns state and clicks.
import { coming, signedFor } from './expansion.js?v=20261224123825';
import { CONFIG } from './config.js?v=20261224123825';
import { opinions } from './leadui.js?v=20261224123825';
import * as DL from './deals.js?v=20261224123825';
import * as SC from './scout.js?v=20261224123825';
import * as MK from './market.js?v=20261224123825';
import { rating, squadOf, capInfo, capNext, money, marketWage } from './club.js?v=20261224123825';
import { esc } from './lifeui.js?v=20261224123825';
import * as DOF from './director.js?v=20261224123825';
import { handCard } from './directorui.js?v=20261224123825';
import { pairButtons, swipeTip } from './swipe.js?v=20261224123825';

const r1 = v => (Math.round(v * 10) / 10).toFixed(1);
const he = p => (p.gender === 'F' ? 'she' : 'he'), him = p => (p.gender === 'F' ? 'her' : 'him');
const rate = (W, p) => (p.contract.clubId === W.userClub ? r1(rating(p)) : SC.fmtR(SC.view(W, p).ca));
const weeks = n => `${n} week${n === 1 ? '' : 's'}`;
const clubName = (W, id) => esc(W.clubs[id]?.short || id);
const seg = (name, opts, cur) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-dl="${name}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`;
const pline = (W, p) => `${esc(p.pos.join('/'))} · ${p.age} · rated ${rate(W, p)}`;

// ---------- the market page ----------
export function marketPage(W, badge) {
  const M = DL.ensure(W), me = W.userClub, left = DL.weeksToDeadline(W), nx = capNext(W, me), br = DL.bidRoom(W);
  const own = M.wars.filter(x => x.club === me), mine = M.wars.filter(x => x.me && x.club !== me), rest = M.wars.filter(x => !x.me && x.club !== me).sort((a, b) => rating(W.players[b.pid]) - rating(W.players[a.pid]));
  const race = x => { const p = W.players[x.pid], s = DL.whereYouStand(W, x), n = Object.keys(x.b).length; return `<li><button data-race="${p.id}">${badge(W.clubs[x.club])}<span class="grow"><b>${esc(p.name)}</b><span class="sub">${pline(W, p)}</span><span class="sub">${x.me || x.club === me ? `<span class="${s[0] === 'lead' ? 'good' : s[0] === 'behind' ? 'warn' : ''}">${s[0] === 'none' ? `${n} club${n === 1 ? '' : 's'} bidding, no offer from you` : esc(s[1])}</span>` : `${n} club${n === 1 ? '' : 's'} in it`}</span></span><span class="when">${weeks(x.n)}</span></button></li>`; };
  const last = DL.lastChance(W), showLast = last.length && (W.phase === 'post' || W.phase === 'finals' || (W.phase === 'season' && W.round >= 18));
  const status = W.phase === 'post' ? `Next: ${DL.openDay(W)}, when rivals can talk to players entering their final year.` : left == null ? `Rivals have been able to talk to final-year players since ${DL.openDay(W)}. Clubs can also trade until ${DL.deadlineDay(W)}.` : left > 0 ? `${weeks(left)} until ${DL.deadlineDay(W)}, the last day a player can change clubs mid-season.` : left === 0 ? `Deadline week. Last chance to move anyone before ${DL.deadlineDay(W)}.` : 'The trade deadline has passed. Deals for next season are still open.';
  return `<section class="card mkt"><p>${esc(status)}</p><div class="facts"><div><b class="${br.room < 0 ? 'bad' : ''}">${money(br.room)}</b><span>Free for ${W.season + 1}, after your offers</span></div><div><b>${nx.topCount}/${nx.topMax}</b><span>Signed for ${W.season + 1}</span></div><div><b class="${capInfo(W, me).room < 0 ? 'bad' : ''}">${money(capInfo(W, me).room)}</b><span>Cap room now</span></div></div></section>
  ${M.tr.length ? `<section class="card"><h2>Offers on your desk</h2><ul class="pick">${M.tr.map(o => { const p = W.players[o.pid]; return `<li><button data-tradein="${o.id}">${badge(W.clubs[o.from])}<span class="grow"><b>${clubName(W, o.from)} want ${esc(p.name)}</b><span class="sub">${offerLine(W, o)}</span></span><span aria-hidden="true">›</span></button></li>`; }).join('')}</ul></section>` : ''}
  ${own.length ? `<section class="card"><h2>Rivals after your players</h2><ul class="pick races">${own.map(race).join('')}</ul></section>` : ''}
  ${showLast ? `<section class="card"><h2>Before ${DL.openDay(W)}</h2><p class="sub">Only you can talk to these players until then. After that, anyone can.</p><ul class="pick">${last.slice(0, 6).map(p => `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${pline(W, p)} · ends ${p.contract.ends}</span></span><span aria-hidden="true">›</span></button></li>`).join('')}</ul></section>` : ''}
  ${mine.length ? `<section class="card"><h2>Your offers</h2><ul class="pick races">${mine.map(race).join('')}</ul></section>` : ''}
  <section class="card"><h2>Open races</h2>${rest.length ? `<ul class="pick races">${rest.map(race).join('')}</ul>` : `<p class="empty">Quiet. ${W.phase === 'post' ? `It all starts again on ${DL.openDay(W)}.` : 'New races open most weeks.'}</p>`}<div class="actions"><button class="btn alt" data-act="offlist">Everyone off contract</button><button class="btn alt" data-act="tradeclub">Swap or early release</button></div></section>
  ${M.block.length ? `<section class="card"><h2>On your trade list</h2><ul class="todo">${M.block.map(id => W.players[id]).filter(Boolean).map(p => `<li><button data-player="${p.id}">${esc(p.name)}<span aria-hidden="true">›</span></button></li>`).join('')}</ul></section>` : ''}
  ${M.dead.some(d => d.c === me) ? `<section class="card"><h2>Still paying</h2><ul class="news">${M.dead.filter(d => d.c === me).map(d => `<li>${esc(d.n)}: ${money(d.amt)} a season until ${d.ends}. It counts on your cap.</li>`).join('')}</ul></section>` : ''}
  ${newClubs(W)}
  <section class="card"><h2>Moves</h2>${M.log.length ? `<ul class="news">${M.log.slice(0, 6).map(l => `<li><span class="sub">${l.s} · ${esc(l.r)}</span>${esc(l.t)}</li>`).join('')}</ul>` : '<p class="empty">No trades yet this career.</p>'}<button class="link" data-act="agents">Agents and how you get on</button></section>`;
}
// A club that has not started yet, and who it has signed so far.
const newClubs = W => coming(W).filter(c => c.comp === W.clubs[W.userClub].comp).map(c => { const L = signedFor(W, c.id); return `<details class="fold" data-fold="xp"><summary><span class="grow"><b>${esc(c.name)} in ${c.joins}</b><span class="sub">${L.length} signed so far</span></span><i aria-hidden="true"></i></summary><ul class="pick">${L.map(p => `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(p.pos.join('/'))} · ${p.age} · ${esc(W.clubs[p.contract.clubId]?.short || 'Overseas')}</span></span><span aria-hidden="true">›</span></button></li>`).join('')}</ul></details>`; }).join('');
export const offerLine = (W, o) => [o.get.length ? `You get ${o.get.map(id => esc(W.players[id].name)).join(' and ')}` : '', o.cash < 0 ? `${o.get.length ? 'plus' : 'You get'} ${money(-o.cash)}` : ''].filter(Boolean).join(' ') + (o.when === 'end' ? `, from ${W.season + 1}` : ', straight away');

// ---------- one race ----------
export function raceSheet(W, O, badge) {
  const p = W.players[O.id], x = DL.warOf(W, p.id), a = DL.agentOf(W, p), k = DL.kindOf(a), mine = p.contract.clubId === W.userClub, can = DL.canRace(W, p), run = can && !p.next && DOF.handles(W, p), ask = can ? DL.askFor(W, p) : null, tw = DL.topWants(W, p), known = mine || SC.view(W, p).k >= 40;
  if (can && !O.wage) Object.assign(O, { wage: x?.me?.wage || ask.wage, years: x?.me?.years || ask.years, pitch: x?.me?.pitch || 'money' });
  const br = DL.bidRoom(W, p.id), sent = x?.me && x.me.t === W.mk.t, L = x ? DL.ranked(W, x) : [];
  return `<div class="pc"><p class="eyebrow">${mine ? 'Your player' : clubName(W, p.contract.clubId)} · deal ends ${p.contract.ends}</p><h1>${esc(p.name)}</h1><p class="sub">${pline(W, p)} · <button class="link inl" data-player="${p.id}">Player card</button></p>
  ${x ? `<section class="card"><h2>The race <span class="sub">${weeks(x.n)} left</span></h2><ul class="pick who">${L.map(([id, b], i) => `<li>${badge(W.clubs[id])}<span class="grow"><b>${id === W.userClub ? 'You' : clubName(W, id)}</b><span class="sub">${id === W.userClub ? `${money(b.wage)} · ${b.years} yr` : `${DL.shownWage(W, x, b)}${id === x.club ? ' · current club' : ''}`}</span></span>${i === 0 && a.rel > -3 ? '<span class="tag">In front</span>' : ''}</li>`).join('')}</ul>
    <p><b>${esc(DL.whereYouStand(W, x)[1])}</b></p>${x.h.length ? `<p class="sub">${x.h.slice(0, 4).map(esc).join(' ')}</p>` : ''}</section>` : ''}
  ${O.done ? '' : !can ? `<p class="empty">${p.next ? 'Already settled.' : 'No talks are possible right now.'}</p>` : DL.blackout(W, p) ? '<p class="empty">NRLW players cannot talk to other clubs during the finals.</p>' : run ? handCard(W, p) : sent ? '<p class="sub">Your offer is with the agent. You can change it next week.</p>' : `<section class="card"><h2>${x?.me ? 'Change your offer' : 'Your offer'}</h2><p class="sub">${esc(a.n)} is talking about <b>${money(ask.wage)}</b> over ${ask.years} year${ask.years > 1 ? 's' : ''}, from ${W.season + 1}.${x ? '' : ' An offer well above that can end it before a race starts.'}</p>
    <div class="stepper" role="group" aria-label="Wage per season"><button data-step="-1" aria-label="Lower the offer">−</button><output aria-live="polite">${money(O.wage)}</output><button data-step="1" aria-label="Raise the offer">+</button></div>
    ${seg('years', [1, 2, 3, 4, 5].map(y => [y, `${y} yr`]), O.years)}
    <span class="fl">What you sell</span><p class="sub">${known ? `${esc(p.name.split(' ')[0])} cares most about <b>${esc(DL.PITCH[tw[0]][0].toLowerCase())}</b>, then <b>${esc(DL.PITCH[tw[1]][0].toLowerCase())}</b>.` : 'Scout this player to 40% to learn what matters to them.'}</p>${seg('pitch', Object.entries(DL.PITCH).map(([v, l]) => [v, l[0].replace('The ', '').replace(/^./, c => c.toUpperCase())]), O.pitch)}<p class="sub">${esc(DL.PITCH[O.pitch][1])} The right pitch is worth more than a small rise.</p>
    <p class="sub">${W.season + 1} cap room left after this: <b class="${br.room - O.wage < 0 ? 'bad' : ''}">${money(br.room - O.wage)}</b></p></section>`}
  <section class="card"><h2>${esc(a.n)}, agent</h2><p><b>${esc(k[0])}.</b> ${esc(k[1])} <span class="sub">${esc(DL.relWord(a))}.${DL.clients(W, a).length ? ` Looks after ${DL.clients(W, a).length} of your players.` : ''}</span></p><p>${known ? `${esc(p.name.split(' ')[0])} cares most about <b>${esc(DL.PITCH[tw[0]][0].toLowerCase())}</b>, then <b>${esc(DL.PITCH[tw[1]][0].toLowerCase())}</b>.` : 'Scout this player to 40% to learn what matters to them.'}</p></section>
  ${O.done || p.next || !can ? '' : opinions(W, mine ? { out: [p.id] } : { in: [p.id] }, mine ? null : p.id).replace('What the leaders think', mine ? 'If you lose ' + (p.gender === 'F' ? 'her' : 'him') : 'What the leaders think')}
  ${!O.done && can && !run && !p.next && !DL.blackout(W, p) ? handCard(W, p) : ''}
  <div class="dock">${O.msg ? `<div class="alert ${O.ok ? 'ok' : ''}" role="status">${esc(O.msg)}</div>` : ''}<div class="actions">${!O.done && can && !run && !sent && !DL.blackout(W, p) ? `<button class="btn" data-act="bid">${x?.me ? 'Change to' : 'Offer'} ${money(O.wage)}, ${O.years} yr</button>` : ''}${x?.me && !run ? '<button class="btn alt danger-text" data-act="pullout">Pull out</button>' : ''}<button class="btn alt" data-close="1">${O.done ? 'Done' : 'Close'}</button></div></div></div>`;
}

// ---------- building a swap or a release ----------
export function tradeSheet(W, O, badge) {
  const d = O.d, c = W.clubs[d.from], pr = DL.problems(W, d), now = d.when === 'now';
  if (O.pick) {
    const side = O.pick, ids = new Set(d[side]), all = squadOf(W, side === 'get' ? d.from : W.userClub).filter(p => DL.tradeable(W, p) && !ids.has(p.id)).sort((a, b) => (side === 'get' ? SC.midR(SC.view(W, b).ca) - SC.midR(SC.view(W, a).ca) : rating(b) - rating(a)));
    return `<div class="pc"><h1>${side === 'get' ? `Who do you want?` : 'Who can go?'}</h1><p class="sub">${esc(side === 'get' ? c.name : W.clubs[W.userClub].name)}</p><ul class="pick">${all.map(p => `<li><button data-tpick="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${pline(W, p)} · ${money(p.contract.wage)} to ${p.contract.ends}${p.next && p.next.clubId !== p.contract.clubId ? ` · joining ${clubName(W, p.next.clubId)}` : ''}</span></span></button></li>`).join('')}</ul></div>`;
  }
  const list = side => `<ul class="todo">${d[side].map(id => { const p = W.players[id], w = pr.cons[id]?.wage; return `<li><button data-tdrop="${id}" aria-label="Remove ${esc(p.name)}"><span class="grow">${esc(p.name)}<span class="sub">${pline(W, p)} · to ${p.contract.ends} · ${money(p.contract.wage)}${side === 'get' && w > p.contract.wage ? `, wants ${money(w)}` : ''}</span></span><span aria-hidden="true">×</span></button></li>`; }).join('')}${d[side].length < 3 ? `<li><button data-dl="pick" data-v="${side}">Add a player<span aria-hidden="true">+</span></button></li>` : ''}</ul>`;
  const cash = Math.abs(d.cash);
  return `<div class="pc"><p class="eyebrow">Swap or early release</p><h1>Deal with ${clubName(W, d.from)}</h1>
  <section class="card"><h2>You get</h2>${list('get')}</section><section class="card"><h2>You send</h2>${list('give')}</section>
  <section class="card"><h2>Terms</h2>${seg('when', [['now', 'Now'], ['end', `From ${W.season + 1}`]], d.when)}
   <div class="stepper" role="group" aria-label="Fee"><button data-tcash="-1" aria-label="Pay less">−</button><output aria-live="polite">${d.cash === 0 ? 'No fee' : d.cash > 0 ? `You pay ${money(cash)}` : `They pay ${money(cash)}`}</output><button data-tcash="1" aria-label="Pay more">+</button></div>
   <p class="sub">Fees left this year: ${money(DL.feesLeft(W))} of ${money(DL.feeLimit(W))}.</p>
   ${d.get.length ? `<span class="fl">They keep paying part of the wage</span>${seg('keep', [[0, 'None'], [0.25, '25%'], [0.5, '50%']], d.keep)}` : ''}
   ${d.give.length ? `<span class="fl">You keep paying part of the wage</span>${seg('eat', [[0, 'None'], [0.25, '25%'], [0.5, '50%']], d.eat)}` : ''}
   <p class="sub">${now ? 'Cap room' : `${W.season + 1} cap room`} after this: <b class="${pr.after < 0 ? 'bad' : ''}">${money(pr.after)}</b>${now ? `. Moves close on ${esc(DL.deadlineDay(W))}.` : ''}</p></section>
  ${O.done ? '' : opinions(W, { in: d.get, out: d.give })}
  <div class="dock">${O.msg ? `<div class="alert ${O.ok ? 'ok' : ''}" role="status">${esc(O.msg)}${O.counter ? '<div class="actions"><button class="btn alt" data-act="takecounter">Add it to the deal</button></div>' : ''}</div>` : pr.out.length && (d.get.length || d.give.length) ? `<div class="alert" role="status">${esc(pr.out[0])}</div>` : ''}
  <div class="actions">${O.done ? '' : `<button class="btn" data-act="proposetrade" ${pr.out.length ? 'disabled' : ''}>Put it to them</button>`}<button class="btn alt" data-close="1">${O.done ? 'Done' : 'Cancel'}</button></div></div></div>`;
}
export function tradeInSheet(W, O, badge) {
  const o = W.mk.tr.find(x => x.id === O.id); if (!o) return `<div class="pc"><h1>${O.msg ? 'Done' : 'Offer gone'}</h1><p>${esc(O.msg || 'They have moved on.')}</p><div class="actions"><button class="btn" data-close="1">Okay</button></div></div>`;
  const p = W.players[o.pid], c = W.clubs[o.from], pr = DL.problems(W, o);
  const row = (q, dir) => `<li><button data-player="${q.id}"><span class="grow"><span class="sub cap">${dir}</span><b>${esc(q.name)}</b><span class="sub">${pline(W, q)} · ${money(q.contract.wage)} to ${q.contract.ends}</span></span><span aria-hidden="true">›</span></button></li>`;
  return `<div class="pc"><div class="deck"><p class="eyebrow">${clubName(W, o.from)} on the phone</p><h1>They want ${esc(p.name)}</h1><p>${esc(o.why)}</p>
  <ul class="pick">${row(p, 'Out')}${o.get.map(id => row(W.players[id], 'In')).join('')}</ul>
  ${o.cash < 0 ? `<p><b>Fee to you: ${money(-o.cash)}</b></p>` : ''}<p class="sub">${o.when === 'now' ? 'Happens straight away' : `Happens at the end of the season`}. Cap room after: <b class="${pr.after < 0 ? 'bad' : ''}">${money(pr.after)}</b>. ${o.n > 1 ? `They want an answer within ${weeks(o.n)}.` : 'They want an answer this week.'}</p>
  ${opinions(W, { in: o.get, out: o.give })}
  ${O.msg ? `<div class="alert" role="status">${esc(O.msg)}</div>` : ''}
  </div><button class="btn alt" data-act="tradecounter">Ask for more</button>${swipeTip()}${pairButtons(['data-act="tradeno"', 'Say no', ''], ['data-act="tradeyes"', 'Accept', ''])}</div>`;
}
export function clubPick(W, O, badge) {
  const p = O.give ? W.players[O.give] : null, comp = W.comps.find(c => c.id === W.clubs[W.userClub].comp);
  const ids = comp.clubs.filter(id => id !== W.userClub).map(id => [id, p ? MK.needs(W, id, p) : 0]).sort((a, b) => b[1] - a[1]);
  return `<div class="pc"><h1>${p ? `Who wants ${esc(p.name)}?` : 'Which club?'}</h1><p class="sub">${p ? 'Clubs where the player would make the top 24 come first.' : 'Ask for one of their players, offer one of yours, or both.'}</p><ul class="pick">${ids.map(([id, n]) => { const cap = capInfo(W, id); return `<li><button data-tradeclub="${id}">${badge(W.clubs[id])}<span class="grow"><b>${esc(W.clubs[id].name)}</b><span class="sub">${n ? '<span class="good">Could use him</span> · '.replace('him', p ? him(p) : 'one') : ''}${cap.room < 300000 ? 'Tight on the cap' : `${money(cap.room)} cap room`}</span></span><span aria-hidden="true">›</span></button></li>`; }).join('')}</ul></div>`;
}

// ---------- opening day, the full list, agents ----------
export function openSheet(W, O, badge) {
  const { mine, theirs } = DL.openList(W), first = O.day;
  const row = p => { const x = DL.warOf(W, p.id), n = x ? Object.keys(x.b).length : 0; return `<li><button data-race="${p.id}">${badge(W.clubs[p.contract.clubId])}<span class="grow"><b>${esc(p.name)}</b><span class="sub">${pline(W, p)} · worth about ${money(marketWage(p, W.clubs[W.userClub].fk || W.clubs[W.userClub].gender))}</span></span>${n ? `<span class="tag">${n} in</span>` : '<span aria-hidden="true">›</span>'}</button></li>`; };
  return `<div class="pc"><p class="eyebrow">${first ? `${DL.openDay(W)} ${W.season - 1}` : 'Transfer market'}</p><h1>${first ? 'The market is open' : `Off contract in ${W.season}`}</h1><p>${first ? `Everyone in the last year of their deal can now talk to any club about ${W.season + 1}. Phones are already ringing.` : `They can agree to join another club for ${W.season + 1}.`}</p>
  <h2 class="h2pad">Yours to keep or lose</h2>${mine.length ? `<ul class="pick">${mine.map(row).join('')}</ul>` : '<p class="empty">None of your top squad.</p>'}
  <h2 class="h2pad">Best of the rest</h2>${theirs.length ? `<ul class="pick">${theirs.slice(0, first ? 12 : 40).map(row).join('')}</ul>` : '<p class="empty">Everyone is settled.</p>'}
  <div class="actions"><button class="btn" data-close="1">${first ? 'Get to work' : 'Close'}</button></div></div>`;
}
export function agentsSheet(W) {
  const uk = ['SL', 'CH'].includes(W.clubs[W.userClub].comp) ? 1 : 0, all = DL.ensure(W).ag.map(a => [a, DL.clients(W, a).length]).filter(([a, n]) => n || !!a.uk === !!uk).sort((a, b) => b[1] - a[1]);
  return `<div class="pc"><h1>Agents</h1><p class="sub">Invented people. Deals done cleanly warm them up. Lowball offers and pulling out while you lead cool them. Agents who like you share what rivals are offering, and sometimes ring you first.</p><ul class="pick who">${all.map(([a, n]) => `<li><span class="grow"><b>${esc(a.n)}</b><span class="sub">${esc(DL.kindOf(a)[0])}. ${esc(DL.kindOf(a)[1])}</span><span class="sub"><span class="${a.rel >= 1 ? 'good' : a.rel <= -1 ? 'bad' : ''}">${esc(DL.relWord(a))}</span> · ${n} of your players</span></span></li>`).join('')}</ul></div>`;
}
