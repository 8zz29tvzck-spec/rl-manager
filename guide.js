// Help that stays out of the way: an optional tour, and one-line hints that point at things you have not used yet.
// What you have used or seen is remembered on this device (localStorage rlm.guide), not in the career.
import { CONFIG } from './config.js?v=20261224225409';
import * as MG from './mentors.js?v=20261224225409';
import { squadOf, dayIds } from './club.js?v=20261224225409';

const KEY = 'rlm.guide', $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let M = null, ctx = null, open = null, tour = -1, timer = 0, session = 0;
function mem() {
  if (!M) { try { M = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { M = {}; } M.used = M.used || {}; M.seen = M.seen || {}; M.n = M.n || 0; M.at = M.at ?? 0; M.skip = M.skip || 0; try { if (localStorage.getItem('rlm.swipeTip')) M.seen.swipe = 1; } catch {} }
  return M;
}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch {} };
export const hintsOn = () => !mem().off;
export function setHints(on) { if (on) delete mem().off; else mem().off = 1; keep(); if (!on) hide(); }

// ---------- things worth knowing about ----------
// sel: the control a hint points at. used: a tap that counts as using it. has: already used in this career.
// when: only worth saying now. go: where "Show me" takes you, and to: what it points at there (sel if left out).
const go = o => S => Object.assign(S, { more: null }, o);
const at = (w, k) => w.clubs[w.userClub].tac?.[k];
const FEATURES = [
  { k: 'sim', t: 'Sim ahead', d: 'Play several weeks in one go. You choose what it stops for.', sel: '[data-simto]', used: d => d.simgo, go: go({ tab: 'home' }) },
  { k: 'tac', t: 'Tactics', d: 'Set how you attack, kick and defend. Small changes can win a match-up.', sel: '[data-seg="teamView"][data-v="tactics"]', used: d => d.tac || d.idea, go: go({ tab: 'team', teamView: 'sheet' }) },
  { k: 'idea', t: 'Action idea', d: 'One tap applies the change your scouts suggest. You can undo it.', sel: '[data-idea]', used: d => d.idea, where: 'In the report before a match, when a scout has watched your opponent.' },
  { k: 'loan', t: 'Loans', d: 'Send a young player to a club where they will get a game, and they improve faster.', sel: '[data-loans]', used: d => d.loans || d.loan, go: go({ tab: 'squad', squadView: 'players' }) },
  { k: 'fresh', t: 'Pick freshest', d: 'Your side is tired. This rests players when the backup is close.', about: 'Rests tired players when the backup is close.', sel: '[data-act="autofresh"]', used: d => d.act === 'autofresh', when: w => { const l = dayIds(w).map(id => w.players[id]).filter(Boolean); return l.length && l.reduce((s, p) => s + p.fitness, 0) / l.length < 88; }, go: go({ tab: 'team', teamView: 'sheet' }) },
  { k: 'scout', t: 'Scout your next opponent', d: 'Have a scout follow your next opponent, and you get a full report before every match.', sel: '[data-assign]', used: d => d.assignnext, has: w => (w.scouts || []).some(s => s.as?.next), when: w => w.phase === 'season', go: go({ tab: 'scout', scView: 'scouts' }) },
  { k: 'duty', t: 'Let your staff decide', d: 'Your staff can take the small decisions, like injuries and media. Hand them over under More.', about: 'Hand small decisions, like injuries and media, to your staff.', sel: '#tabs [data-tab="more"]', used: d => d.duty && d.v, has: w => Object.keys(w.pl?.dg?.on || {}).length, when: (w, c) => c.todo >= 5, go: go({ tab: 'more', more: 'staff', staffView: 'who' }), to: '#duties h2' },
  { k: 'train', t: 'Weekly training', d: 'Pick a focus for the week. It can sharpen the team for the next match.', sel: '[data-act="training"]', used: d => d.train, has: w => w.pl?.train && (w.pl.train.focus !== 'balanced' || w.pl.train.int !== 'normal'), go: go({ tab: 'home' }), fold: 'week' },
  { k: 'mentor', t: 'Mentoring groups', d: 'Pair a senior player with your youngsters. Their habits and skills rub off.', sel: '[data-mentors]', used: d => d.mentorset || d.act === 'mentorfill', has: w => w.pl?.mg?.g?.length, when: w => MG.youngsters(w).length, go: go({ tab: 'squad', squadView: 'players' }) },
  { k: 'pos', t: 'Position training', d: 'Teach a player a second position. They hold a separate rating in each.', sel: '[data-poslist]', used: d => d.postrain, has: w => squadOf(w, w.userClub).some(p => p.lt?.to || p.lt?.k), go: go({ tab: 'squad', squadView: 'players' }) },
  { k: 'talk', t: 'Talk to a player', d: 'This player is not happy. A word from you can help, if you pick the right one.', about: 'A word from you can lift an unhappy player, if you pick the right one.', sel: '#overlay [data-talkto]', used: d => d.talk, when: (w, c) => (w.players[c.O?.id]?.morale ?? 20) < 9, where: 'On the card of any of your players.' },
  { k: 'shout', t: 'Shouts and called plays', d: 'Shout from the sideline, or call the next play, while you watch a match.', sel: '[data-box="shout"]', used: d => d.shout || d.call, where: 'In a live match, above the speed buttons.' },
  { k: 'lead', t: 'Leadership group', d: 'Your senior players run the dressing room. Call a meeting when something needs fixing.', sel: '[data-seg="squadView"][data-v="leaders"]', used: d => d.leadagenda, when: w => w.phase === 'season', go: go({ tab: 'squad', squadView: 'leaders' }), to: '[data-act="leadmeet"]' },
  { k: 'plays', t: 'Set plays', d: 'Pick two plays to practise. They get better with every game.', sel: '[data-seg="tacView"][data-v="plays"]', used: d => d.play, has: w => at(w, 'plays')?.length, go: go({ tab: 'team', teamView: 'tactics', tacView: 'style' }) },
  { k: 'design', t: 'Design a play', d: 'Pick who runs, which way and who fools the defence. Your side will use it.', sel: '[data-design="new"]', used: d => d.design, has: w => w.pl?.mine?.length, go: go({ tab: 'team', teamView: 'tactics', tacView: 'plays' }) },
  { k: 'plan', t: 'Saved game plans', d: 'Save your tactics as a plan, then switch back to them in one tap.', sel: '[data-saveplan]', used: d => d.saveplan, has: w => w.pl?.plans?.some(Boolean), when: w => (w.pl?.gp || 0) >= 4, go: go({ tab: 'team', teamView: 'tactics' }) },
  { k: 'short', t: 'Shortlist', d: 'Shortlist a player and you hear about it when their future changes.', sel: '#overlay [data-short]', used: d => d.short, has: w => w.short?.length, go: go({ tab: 'scout', scView: 'search' }), to: '#q', where: 'On the card of any player at another club.' },
  { k: 'dof', t: 'Director of football', d: 'A lot of contracts are running out. Your director can handle the talks for you.', about: 'Your director can handle contract talks, inside limits you set.', sel: '[data-seg="squadView"][data-v="contracts"]', used: d => d.duty === 'con' && d.v, has: w => w.pl?.dg?.on?.con, when: w => squadOf(w, w.userClub).filter(p => p.contract.ends <= w.season && !p.next && p.contract.grade === 'top30').length >= 6, go: go({ tab: 'more', more: 'staff', staffView: 'who' }), to: '[data-duty="con"][data-v="1"]' },
  { k: 'works', t: 'Building projects', d: 'Spend spare money on a better training centre, academy or stadium.', sel: '[data-page="board"]', used: d => d.build, has: w => w.fin?.on || Object.values(w.fin?.lv || {}).some(Boolean), go: go({ tab: 'more', more: 'club' }), to: '#works' },
  { k: 'race', t: 'Medal race', d: 'The best three in every match earn votes. See who leads, and who tops the league for tries and tackles.', about: 'Votes for the best three in every match, and the league leaders for tries, tackles and more.', sel: '[data-gomore="race"],[data-page="race"]', used: d => d.gomore === 'race' || d.page === 'race' || d.act === 'night', when: w => w.phase === 'season', go: go({ tab: 'more', more: 'race' }) },
  { k: 'skill', t: 'Coaching skills', d: 'Games and targets earn you experience. Each level teaches you a skill you keep at any club.', sel: '[data-act="skill"],[data-page="coach"]', used: d => d.skill || d.page === 'coach', has: w => w.uni?.co?.own.length, go: go({ tab: 'more', more: 'coach' }) },
  { k: 'cup', t: 'Challenge Cup', d: 'The cup is midweek knockout football, on top of the league. Follow the draw and the winners here.', about: 'Knockout football on top of the league, for clubs in the UK, and the World Club Challenge.', sel: '[data-gomore="cup"],[data-page="cup"]', used: d => d.gomore === 'cup' || d.page === 'cup', when: w => w.cup?.cc?.length && w.phase === 'season', go: go({ tab: 'more', more: 'cup' }) },
  { k: 'compare', t: 'Compare players', d: 'Put any two players side by side, from your squad, your lists or the last few you looked at.', sel: '[data-cmp]', used: d => d.cmp, where: 'Near the top of any player card.' },
  { k: 'trophies', t: 'Trophy room', d: 'What you win in any career, in either mode, is kept here. Challenge careers are on the sheet where you take a new job.', about: 'Everything you have won in any career, and what is left to win.', sel: '[data-page="trophies"]', used: d => d.page === 'trophies', go: go({ tab: 'more', more: 'trophies' }) },
  { k: 'repjob', t: 'Coach a state or a country', d: 'You have been asked to coach a representative side as well as your club.', about: 'Build a name and a state or a country may ask you to pick their side and coach it.', sel: '[data-act="repoffer"],[data-act="repcamp"],[data-page="rep"]', used: d => d.act === 'repoffer' || d.act === 'repcamp', has: w => w.rep?.job, when: w => w.rep?.offer || w.rep?.job, go: go({ tab: 'more', more: 'rep' }) },
  { k: 'find', t: 'Find anything', d: 'Type a surname, a club or a page. It also lists every page in the game.', sel: '[data-act="find"]', used: d => d.act === 'find', go: go({ tab: 'home' }) },
  { k: 'swipe', t: 'Swipe between pages', d: 'Swipe left or right to move between pages.', sel: '#tabs', used: () => false, when: (w, c) => c.swipe && matchMedia('(pointer: coarse)').matches, quiet: true },
  { k: 'shelf', t: 'More than one career', d: 'Put this career away, start another, and swap whenever you like.', sel: '[data-shelf]', used: d => d.shelf, go: go({ tab: 'more', page: 'settings' }) },
  { k: 'scn', t: 'Scenarios', d: 'Take over a match that is already under way. A new one every day.', sel: '[data-act="scenarios"]', used: d => d.scn, go: go({ tab: 'more' }) },
];
const BY = Object.fromEntries(FEATURES.map(f => [f.k, f]));
const isUsed = (f, w) => !!mem().used[f.k] || !!f.has?.(w);
export const untried = w => FEATURES.filter(f => !f.quiet && !isUsed(f, w));
export const tried = w => FEATURES.filter(f => !f.quiet && isUsed(f, w));

// Called for every tap, before the game acts on it.
export function tapped(d) {
  const m = mem(); let hit = false;
  for (const f of FEATURES) if (!m.used[f.k] && f.used(d)) { m.used[f.k] = 1; hit = true; if (m.seen[f.k]) m.skip = 0; } // hints are landing, so keep the normal pace
  if (hit) keep();
  if (open && d.guide === undefined) hide();
}

// ---------- hints ----------
const C = CONFIG.guide;
// Weeks to leave between hints. It doubles for every few hints in a row that you pass over.
const gap = () => C.gap * 2 ** Math.min(3, Math.floor(mem().skip / C.patience));
const QUIET = ['match', 'press', 'sacked', 'deal', 'you', 'iv', 'event', 'evres', 'confirm', 'simming', 'simres', 'export', 'import', 'offer', 'race', 'trade'];
function onScreen(sel) {
  for (const el of document.querySelectorAll(sel)) {
    if (el.disabled || el.closest('[inert]')) continue;
    const r = el.getBoundingClientRect(); if (!r.width || r.top < 60 || r.bottom > innerHeight) continue;
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (top && (el.contains(top) || top.contains(el))) return el;
  }
  return null;
}
function look() {
  timer = 0; const c = ctx(), m = mem(), w = c.W;
  if (m.off || open || tour >= 0 || !w?.userClub || c.busy || document.hidden || !$('#toast').hidden) return;
  if ($('[data-guide="tour"]') || (c.O && QUIET.includes(c.O.kind)) || document.activeElement?.matches?.('input,textarea')) return;
  if (session && m.n === session) return; // one a week at the very most
  if (m.n < C.first || (m.at && m.n - m.at < gap())) return;
  for (const f of FEATURES) {
    if (m.seen[f.k] || isUsed(f, w) || (f.when && !f.when(w, c))) continue;
    const el = onScreen(f.sel); if (!el) continue;
    m.seen[f.k] = 1; m.at = session = m.n; m.skip++; keep(); show(f, el, false); return;
  }
}
const soon = ms => { clearTimeout(timer); timer = setTimeout(look, ms); };
function show(f, el, asked) {
  open = { f, sel: asked ? f.to || f.sel : f.sel };
  $('#guide').innerHTML = `<div class="hint" role="status"><i class="tip" aria-hidden="true"></i><b>${esc(f.t)}</b><p>${esc(asked && f.about ? f.about : f.d)}</p><div class="hintfoot"><button data-guide="ok">Got it</button>${!asked && f.go && f.to ? `<button data-guide="show" data-v="${f.k}">Show me</button>` : ''}${asked ? '' : '<button class="quiet" data-guide="off">Turn hints off</button>'}</div></div>`;
  place(el);
}
function place(el = open && [...document.querySelectorAll(open.sel)].find(x => x.getBoundingClientRect().width)) {
  const box = $('#guide .hint'); if (!box) return;
  const r = el?.getBoundingClientRect(); if (!r || r.bottom < 40 || r.top > innerHeight - 10) return hide();
  const h = box.offsetHeight, wd = box.offsetWidth, below = r.bottom + h + 20 < innerHeight - 70 || r.top < h + 70, mid = r.left + r.width / 2;
  const x = Math.max(12, Math.min(innerWidth - wd - 12, mid - wd / 2)), y = below ? Math.min(r.bottom + 10, innerHeight - h - 12) : r.top - h - 10;
  Object.assign(box.style, { left: `${x}px`, top: `${y}px` }); box.classList.toggle('up', below);
  box.style.setProperty('--tip', `${Math.max(16, Math.min(wd - 16, mid - x))}px`);
}
function hide() { open = null; if (tour < 0 && $('#guide')) $('#guide').innerHTML = ''; }
function reveal(f) {
  hide(); const c = ctx(); f.go(c.S); c.close(); c.render();
  if (f.fold) { const d = $(`details[data-fold="${f.fold}"]`); if (d) d.open = true; }
  const el = $(f.to || f.sel); if (!el) return;
  el.scrollIntoView({ block: 'center' }); requestAnimationFrame(() => show(f, el, true));
}

// ---------- the tour ----------
const STEPS = [
  { t: 'Home is your week', d: 'Your next match sits at the top, with who you play and how they are going.', go: { tab: 'home' }, sel: '#view .card.next' },
  { t: 'Your inbox', d: 'Decisions land here. Dismiss anything you don\'t care about, and the important ones stay.', go: { tab: 'home' }, sel: '#view .attn' },
  { t: 'Your squad', d: 'Players, contracts, juniors, mood and leaders. Tap any player to see their card.', go: { tab: 'squad', squadView: 'players' }, sel: '#view .pagehead' },
  { t: 'Pick your side', d: 'Tap a jersey to change who wears it, or let the game pick the strongest side.', go: { tab: 'team', teamView: 'sheet' }, sel: '#view [data-act="autopick"]', up: '.actions' },
  { t: 'Set your tactics', d: 'Each setting says what it is good and bad against. Balanced is a safe start.', go: { tab: 'team', teamView: 'tactics', tacView: 'style' }, sel: '#view .tacrow' },
  { t: 'Find players', d: 'Scouts learn about players over time. Search the leagues, bid, or swap here.', go: { tab: 'scout', scView: 'market' }, sel: '#view .pagehead' },
  { t: 'Get some help', d: 'Hand injuries, media and contract talks to your staff if you would rather coach.', go: { tab: 'more' }, sel: '#view [data-page="staff"]' },
  { t: 'Ready to go', d: 'This button always moves you on, and sits at the top of every other page. Lost something? The magnifying glass finds any player, club or page.', go: { tab: 'home' }, sel: '#view .sticky-cta' },
];
export const touring = () => tour >= 0;
function step(i) {
  hide(); tour = i; const s = STEPS[i], c = ctx();
  Object.assign(c.S, { more: null }, s.go); c.close(); scrollTo(0, 0); c.render();
}
function drawStep() {
  const s = STEPS[tour]; let el = $(s.sel); if (s.up) el = el?.closest(s.up);
  if (el && !el.closest('.sticky-cta')) { const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 260) scrollBy(0, r.top - 110); }
  const r = el?.getBoundingClientRect() || { left: 0, top: 0, width: 0, height: 0, bottom: 0 }, n = STEPS.length, p = 6;
  const hL = Math.max(4, r.left - p), hR = Math.min(innerWidth - 4, r.left + r.width + p);
  const hTop = Math.max(0, r.top - p), hBot = Math.min(innerHeight, r.bottom + p), last = tour === n - 1, first = !$('#guide .tour');
  $('#guide').innerHTML = `<div class="scrim"></div><div class="spot" style="left:${hL}px;top:${hTop}px;width:${Math.max(0, hR - hL)}px;height:${Math.max(0, hBot - hTop)}px"></div>
  <div class="tour${first ? ' in' : ''}" role="dialog" aria-modal="true" aria-labelledby="tour-t"><p class="sub">${tour + 1} of ${n}</p><h2 id="tour-t" tabindex="-1">${esc(s.t)}</h2><p>${esc(s.d)}</p><div class="tourfoot">${tour ? '<button class="btn alt" data-guide="back">Back</button>' : '<button class="btn alt" data-guide="end">Skip</button>'}<button class="btn" data-guide="${last ? 'end' : 'next'}">${last ? 'Done' : 'Next'}</button></div>${tour && !last ? '<button class="link" data-guide="end">Skip the rest</button>' : ''}</div>`;
  const box = $('#guide .tour'), h = box.offsetHeight, above = hBot + 20 + h > innerHeight && hTop - 20 - h >= 0;
  const end = above ? hBot : Math.min(hBot, innerHeight - h - 20); // on a small phone, light up as much as fits and never cover it
  $('#guide .spot').style.height = `${Math.max(0, end - hTop)}px`;
  box.style.top = `${above ? hTop - 12 - h : end + 12}px`;
  $('#tour-t').focus({ preventScroll: true });
}
function endTour() { tour = -1; mem().tour = 'done'; keep(); $('#guide').innerHTML = ''; ctx().render(); }

// A brand new career on a device that has not seen the tour gets a card on Home. Nothing opens by itself.
export function freshCareer() { if (!mem().tour) { mem().tour = 'offer'; keep(); } }
export const offer = w => (mem().tour === 'offer' && w.phase === 'pre' && tour < 0 ? `<section class="card guideoffer"><h2>New here?</h2><p>Take a one-minute look around, or work it out as you go.</p><div class="actions"><button class="btn alt" data-guide="tour">Show me around</button><button class="btn alt" data-guide="no">No thanks</button></div></section>` : '');

// Taps on anything of ours.
export function act(k, v) {
  if (k === 'tour') step(0);
  else if (k === 'next') step(tour + 1);
  else if (k === 'back') step(tour - 1);
  else if (k === 'end') endTour();
  else if (k === 'no') { mem().tour = 'no'; keep(); ctx().render(); }
  else if (k === 'ok') hide();
  else if (k === 'off') { setHints(false); ctx().toast('Hints are off. Turn them back on under More, Help.'); }
  else if (k === 'show' && BY[v]) reveal(BY[v]);
}
export function page(w) {
  const a = untried(w), b = tried(w);
  return `<header class="pagehead"><button class="link back" data-more="">‹ More</button><h1>Help</h1></header>
  <section class="card"><h2>Tour</h2><p>A one-minute look around the main pages.</p><div class="actions"><button class="btn alt" data-guide="tour">Start the tour</button></div></section>
  <section class="card"><h2>Hints</h2>${ctx().seg('hints', [['on', 'On'], ['off', 'Off']], hintsOn() ? 'on' : 'off')}<p class="sub">Now and then, a short note points at something you haven't used. Each one shows once, never during a match, and they get rarer if you ignore them.</p></section>
  <section class="card"><h2>Not tried yet</h2>${a.length ? `<ul class="news tryout">${a.map(f => `<li><div><b>${esc(f.t)}</b><span class="sub">${esc(f.about || f.d)}${f.where ? ` ${esc(f.where)}` : ''}</span></div>${f.go ? `<button class="link" data-guide="show" data-v="${f.k}" aria-label="Show me: ${esc(f.t)}">Show me</button>` : ''}</li>`).join('')}</ul>` : '<p class="empty">You have used everything on the list.</p>'}</section>
  ${b.length ? `<section class="card"><h2>Already used</h2><p class="sub">${b.map(f => esc(f.t)).join(', ')}.</p></section>` : ''}`;
}

// ---------- wiring ----------
// get() returns { W, S, O, busy, todo, swipe, render, close, toast, seg }.
export function init(get) {
  ctx = get;
  let t = 0; const move = () => { if (open) { cancelAnimationFrame(t); t = requestAnimationFrame(() => open && place()); } else if (tour < 0) soon(900); };
  addEventListener('scroll', move, true); addEventListener('resize', () => (tour >= 0 ? drawStep() : move()));
  document.addEventListener('click', e => { if (open && !e.target.closest('.hint') && !e.target.closest('button')) hide(); }); // a tap anywhere puts it away
  document.addEventListener('keydown', e => { if (e.key !== 'Escape' || (!open && tour < 0)) return; e.stopImmediatePropagation(); if (tour >= 0) endTour(); else hide(); }, true);
}
// After every redraw: count the weeks as they pass, keep the tour in place, and see if a hint fits.
export function after() {
  const c = ctx(), w = c.W; if (!w?.userClub) return;
  if (tour >= 0) return drawStep();
  const m = mem(), k = `${w.season}/${w.phase}/${w.week}/${w.round}/${w.fweek}`;
  if (m.wk !== k) { if (m.wk) m.n++; m.wk = k; keep(); }
  if (open) { if ($(open.sel)) place(); else hide(); } else soon(900);
}
