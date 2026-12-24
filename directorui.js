// Screens for the director of football. Pure functions that return markup; app.js owns state and clicks.
import * as DOF from './director.js?v=20261224164452';
import * as DL from './deals.js?v=20261224164452';
import * as STAFF from './staff.js?v=20261224164452';
import { rating, money, squadOf } from './club.js?v=20261224164452';
import { esc } from './lifeui.js?v=20261224164452';
import { judgement } from './delegate.js?v=20261224164452';

const r1 = v => (Math.round(v * 10) / 10).toFixed(1);
const first = n => esc(n.split(' ')[0]);
const him = p => (p.gender === 'F' ? 'her' : 'him');
const seg = (label, k, opts, cur) => `<h2>${label}</h2><div class="seg" role="group" aria-label="${label}">${opts.map(([v, l]) => `<button data-dof="${k}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div><p class="sub">${opts.find(x => String(x[0]) === String(cur))[2]}</p>`;
const toggle = (W, on, h) => `<div class="seg" role="group" aria-label="Contract talks: who decides"><button data-duty="con" data-v="" aria-pressed="${!on}">Me</button><button data-duty="con" data-v="1" aria-pressed="${on}">${first(h.name)}</button></div>`;
const vacant = '<section class="card"><h2>Director of football</h2><p>The post is empty. Hire someone and they can run your contract talks.</p><button class="link" data-gomore="staff">Backroom staff</button></section>';

// On Squad > Contracts.
export function card(W) {
  const h = DOF.who(W), on = DOF.isOn(W), c = DOF.ensure(W); if (!h) return vacant;
  return `<section class="card" id="dofcard"><h2>Who runs contract talks</h2>${toggle(W, on, h)}
   <p class="sub">${esc(h.name)}, director of football, ${h.a}/20. ${on ? `Re-signs your players inside your limits.${DOF.waiting(W) ? ' Starts next week, so set the limits now.' : c.ask.length ? '' : ' Nothing needs your sign-off.'}` : 'Can run them for you, inside limits you set.'}</p>
   ${asks(W)}<div class="actions"><button class="btn alt" data-act="director">${on ? 'Limits and progress' : 'See the limits'}</button></div></section>`;
}
export function askLine(W, a) {
  const p = W.players[a.pid], m = `${money(a.wage)} for ${a.years} year${a.years === 1 ? '' : 's'}`;
  return a.kind === 'over' ? `Go past the limit for ${p.name}? It would take ${m}.` : a.kind === 'raise' ? `Raise the offer to ${p.name}: ${m}.` : a.kind === 'free' ? `Sign free agent ${p.name}: ${m}.` : a.kind === 'extend' ? `Extend ${p.name} early: ${m}.` : `Offer ${p.name} ${m}.`;
}
const asks = W => { const L = DOF.ensure(W).ask; return L.length ? `<ul class="todo">${L.map(a => `<li><button data-signoff="${a.pid}"><span class="grow"><span class="sub">Needs your sign-off</span>${esc(askLine(W, a))}</span><span aria-hidden="true">›</span></button></li>`).join('')}</ul>` : ''; };

export function sheet(W) {
  const h = DOF.who(W); if (!h) return `<div class="pc"><h1>Director of football</h1>${vacant}</div>`;
  const c = DOF.ensure(W), on = DOF.isOn(W), k = DOF.work(W);
  const row = g => p => { const s = DOF.status(W, p, g); return `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(p.pos.join('/'))} · ${p.age}${g === 'chase' ? ` · ${esc(W.clubs[p.contract.clubId].short)}` : ` · rated ${r1(rating(p))}`}</span><span class="sub ${s[0]}">${esc(s[1])}</span></span><span aria-hidden="true">›</span></button></li>`; };
  const list = (t, L, g, none) => (L.length || none ? `<section class="card"><h2>${t}</h2>${L.length ? `<ul class="pick">${L.map(row(g)).join('')}</ul>` : `<p class="empty">${none}</p>`}</section>` : '');
  const mine = squadOf(W, W.userClub).filter(p => DL.canRace(W, p) && !DOF.handles(W, p) && c.mine[p.id] === W.season);
  return `<div class="pc"><p class="eyebrow">Director of football</p><h1>${esc(h.name)}</h1><p class="sub">${h.a}/20. ${judgement(h.a)}. ${esc(STAFF.effects(W).dof)}</p>
  <section class="card"><h2>Who runs contract talks</h2>${toggle(W, on, h)}${DOF.waiting(W) ? '<p class="sub">Starts next week. Nothing goes out before then, unless you hand over a player yourself.</p>' : ''}</section>
  ${c.ask.length ? `<section class="card"><h2>Waiting for you</h2>${asks(W)}</section>` : ''}
  <section class="card">${seg('You sign off', 'sign', DOF.SIGN, c.sign)}${c.sign === 'big' ? `<p class="sub">At your club that is ${money(DOF.bigWage(W))} a season.</p>` : ''}</section>
  <section class="card">${seg('How hard to push', 'push', DOF.PUSH, c.push)}<p class="sub">Past that, they come to you first.</p></section>
  <section class="card">${seg('Cap room to leave', 'keep', DOF.KEEP, c.keep)}</section>
  <section class="card">${seg('Rival players', 'chase', DOF.CHASE, c.chase)}</section>
  ${on || k.keep.length ? list('Wants to keep', k.keep, 'keep', 'Nobody left to re-sign this season.') : ''}
  ${list('Going after', k.chase, 'chase', '')}
  ${list('Not in the plans', k.pass, 'pass', '')}${k.pass.length ? '<p class="sub">They leave when the season ends. Open a player to have them kept.</p>' : ''}
  ${mine.length ? list('With you', mine, 'mine', '').replace(/<span class="sub ">[^<]*<\/span>/g, '') : ''}
  <div class="actions"><button class="btn" data-close="1">Done</button></div></div>`;
}

export function askSheet(W, O) {
  const a = DOF.ensure(W).ask.find(x => x.pid === O.id), h = DOF.who(W), p = W.players[O.id];
  if (!a || !h) return '<div class="pc"><h1>Already settled</h1><p>This one no longer needs you.</p><div class="actions"><button class="btn" data-close="1">Okay</button></div></div>';
  const x = DL.warOf(W, p.id), next = !['extend', 'free'].includes(a.kind), room = next ? DL.bidRoom(W, p.id).room - a.wage : null, n = x ? Object.keys(x.b).length : 0;
  const why = { open: a.own ? `I want to keep ${him(p)}. This is where I would open.` : `This is where I would open.`, raise: 'We are behind. This should put us in front.', over: `The bidding has gone past the limit you set, ${money(a.lim)}. This should put us in front.`, free: 'Out of contract, and better than what we have.', extend: `Rivals can call ${him(p)} from ${DL.openDay(W)}. Let us get in first.` }[a.kind];
  return `<div class="pc"><p class="eyebrow">Needs your sign-off</p><h1>${esc(p.name)}</h1><p class="sub">${esc(p.pos.join('/'))} · ${p.age} · ${a.own ? `rated ${r1(rating(p))}` : esc(W.clubs[p.contract.clubId]?.short || 'Free agent')} · <button class="link inl" data-player="${p.id}">Player card</button></p>
  <section class="card"><p><b>${esc(h.name)}:</b> “${esc(why)}”</p><div class="facts"><div><b>${money(a.wage)}</b><span>A season</span></div><div><b>${a.years}</b><span>Year${a.years === 1 ? '' : 's'}</span></div><div><b>${a.own ? money(p.contract.wage) : n || 'None'}</b><span>${a.own ? 'Paid now' : 'Clubs bidding'}</span></div></div>
  ${x ? `<p>${esc(DL.whereYouStand(W, x)[1])} ${x.n} week${x.n === 1 ? '' : 's'} left.</p>` : ''}<p class="sub">${next ? `${W.season + 1} cap room after this: <b class="${room < 0 ? 'bad' : ''}">${money(room)}</b>` : 'The new wage counts on your cap straight away.'}</p></section>
  <div class="actions"><button class="btn" data-signans="yes">Approve</button><button class="btn alt" data-signans="no">${['open', 'free'].includes(a.kind) ? 'No deal' : a.kind === 'extend' ? 'Not now' : 'Hold the offer'}</button><button class="btn alt" data-doftake="${p.id}">I'll handle it</button></div></div>`;
}

// One player: leave the talks to the director, or take them back.
export function handRow(W, p) {
  const h = DOF.who(W); if (!h || (p.contract.clubId === W.userClub ? p.contract.grade === 'junior' || p.contract.grade === 'cup' : false) || !DL.canRace(W, p)) return '';
  const run = DOF.handles(W, p), out = run && p.contract.clubId === W.userClub && DOF.work(W).pass.some(q => q.id === p.id);
  return out ? `<button class="btn alt" data-dofgive="${p.id}">Tell ${first(h.name)} to keep ${him(p)}</button>` : '';
}
export function handCard(W, p) {
  const h = DOF.who(W); if (!h || p.next) return '';
  if (!DOF.handles(W, p)) return `<button class="btn alt hand" data-dofgive="${p.id}"><span>Leave it to ${esc(h.name)}</span><span class="sub">Director of football. ${judgement(h.a)}.</span></button>`;
  const own = p.contract.clubId === W.userClub, k = DOF.work(W), g = k.pass.some(q => q.id === p.id) ? 'pass' : 'keep', s = DOF.status(W, p, g);
  return `<section class="card"><h2>${esc(h.name)} is running these talks</h2><p class="${s[0]}">${esc(s[1])}</p><p class="sub">Your limit for ${him(p)} is ${money(DOF.limitOf(W, p))} a season.</p><div class="actions">${g === 'pass' && own ? `<button class="btn alt" data-dofgive="${p.id}">Tell ${first(h.name)} to keep ${him(p)}</button>` : ''}<button class="btn alt" data-doftake="${p.id}">Take over</button></div></section>`;
}
