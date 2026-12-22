// Transfers: players in the last year of a deal, rival bids, pre-agreements for next season,
// free agents, and the off-season when deals end and moves happen.
import { past } from './universe.js?v=20261222005448';
import { CONFIG } from './config.js?v=20261222005448';
import { rng } from './rng.js?v=20261222005448';
import { rating, squadOf, capInfo, capNext, capNextAll, asking, money, marketWage, fkOf, fkOfClub } from './club.js?v=20261222005448';

const MK = CONFIG.market, F = CONFIG.finance;
// Clubs that sign players: every club with its own list (not reserve sides), same gender.
const signers = (w, g) => Object.values(w.clubs).filter(c => !c.parent && c.gender === g);
// Players drop at most about one tier (NRL to Super League, Super League to the Championship); veterans may drop further.
const fitsMove = (w, p, to) => { const from = w.clubs[p.contract.clubId]; return !from || p.age >= 31 || (to.level || 0) >= (from.level || 0) - 2.5; };
const fin = p => F[fkOf(p)] || F[p.gender];
const lastRound = () => Math.max(...Object.keys(CONFIG.season.rounds).map(c => (CONFIG.season.offset[c] || 0) + CONFIG.season.rounds[c]));
const first = p => p.name.split(' ')[0];
const pron = p => (p.gender === 'F' ? 'she' : 'he');
export const offContract = (w, p) => p.contract.ends <= w.season && w.clubs[p.contract.clubId] && p.contract.grade !== 'junior';
export const deadline = w => (CONFIG.season.deadline[w.clubs[w.userClub].comp] ?? 17) + (CONFIG.season.offset[w.clubs[w.userClub].comp] || 0);
// Mid-season signings (free agents) close after the deadline round and during finals.
export const windowOpen = w => w.phase === 'pre' || w.phase === 'post' || (w.phase === 'season' && w.round <= deadline(w));

// How a contract a player signs now is dated: before the season ends, this year counts as year one.
const endsFor = (w, years) => w.season + years - (w.phase === 'post' ? 0 : 1);

// ---------- your side: approaching a rival's off-contract player ----------
export function canApproach(w, p) {
  const c = w.clubs[w.userClub];
  return !!p && p.gender === c.gender && p.contract.clubId !== c.id && offContract(w, p) && !p.next;
}
export function rivalAsk(w, p) {
  const a = asking(p, { w, c: w.clubs[w.userClub] });
  return { wage: Math.max(F[fkOfClub(w.clubs[w.userClub])].minWage, a.wage), years: a.years };
}
// Offer a pre-agreement: they join you next season.
export function approach(w, p, wage, years) {
  const c = w.clubs[w.userClub], a = rivalAsk(w, p), cap = capNext(w, c.id);
  const mf = F[fkOfClub(c)];
  if (wage < mf.minWage) return { ok: false, msg: `The minimum wage is ${money(mf.minWage)}.` };
  if (cap.room - wage < 0) return { ok: false, msg: `That puts you ${money(wage - cap.room)} over next season's cap.` };
  if (cap.topCount >= cap.topMax) return { ok: false, msg: `Your top ${cap.topMax} list for next season is full.` };
  if (Math.abs(years - a.years) > 1) return { ok: false, msg: `They want a ${a.years}-year deal, give or take a year.` };
  if (wage < a.wage * (1 - F.acceptSlack)) return { ok: false, msg: `${first(p)}'s manager says no. To leave ${w.clubs[p.contract.clubId].short} ${pron(p)} wants about ${money(a.wage)}.` };
  p.next = { clubId: c.id, wage, years, grade: 'top30' }; p.offer = null;
  return { ok: true, msg: `${p.name} agrees to join ${c.name} in ${w.season + 1} on ${money(wage)} a season for ${years} year${years > 1 ? 's' : ''}.` };
}

// ---------- free agents ----------
export function faAsk(w, p) {
  const uc = w.clubs[w.userClub], f = F[fkOfClub(uc)], a = asking(p, { w, c: uc });
  return { wage: Math.max(f.minWage, Math.round(a.wage * 0.85 / 5000) * 5000), years: Math.min(a.years, 2) };
}
export function signFree(w, p, wage, years) {
  const c = w.clubs[w.userClub], g = fkOfClub(c), sz = CONFIG.squad[g], a = faAsk(w, p);
  if (p.contract.clubId !== 'FA') return { ok: false, msg: 'They are not a free agent.' };
  if (!windowOpen(w)) return { ok: false, msg: 'Signings are closed until the season ends.' };
  const sq = squadOf(w, c.id), dev = sq.filter(x => x.contract.grade === 'dev').length;
  const devDeal = p.age <= 22 && dev < sz.dev && wage <= F[g].devWage * 1.5 && marketWage(p, g) <= F[g].minWage * 1.2;
  if (!devDeal) {
    const cap = w.phase === 'post' ? capNext(w, c.id) : capInfo(w, c.id);
    if (cap.topCount >= cap.topMax) return { ok: false, msg: `Your top ${cap.topMax} list is full. Release someone first.` };
    if (cap.room - wage < 0) return { ok: false, msg: `That puts you ${money(wage - cap.room)} over the cap.` };
    if (wage < Math.max(F[g].minWage, a.wage * (1 - F.acceptSlack))) return { ok: false, msg: `${first(p)} wants about ${money(a.wage)} a season.` };
  }
  Object.assign(p.contract, { clubId: c.id, grade: devDeal ? 'dev' : 'top30', wage: devDeal ? F[g].devWage : wage, ends: endsFor(w, years) });
  p.morale = Math.max(p.morale, 13); p.fitness = Math.min(p.fitness ?? 90, 90);
  w.trialled = (w.trialled || []).filter(x => x !== p.id); w.trials = (w.trials || []).filter(x => x !== p.id);
  return { ok: true, msg: `${p.name} signs ${devDeal ? 'a development deal' : `for ${money(p.contract.wage)} a season`} through ${p.contract.ends}.` };
}

// ---------- the rest of the competition, each week of the season ----------
// Returns { news: [...], media: [...] } (news is about your club).
export function marketWeek(w) {
  const r = rng(`${w.seed}|market|${w.season}|${w.round}`), news = [], media = [];
  const user = w.userClub, uc = w.clubs[user];
  // rival bids for your off-contract players
  for (const p of squadOf(w, user)) {
    if (p.offer && w.round >= p.offer.until) {
      const rival = w.clubs[p.offer.clubId];
      p.next = { clubId: rival.id, wage: p.offer.wage, years: p.offer.years, grade: 'top30' };
      news.push(`${p.name} has accepted ${rival.name}'s offer and will leave at the end of the season.`);
      media.push(`${p.name} confirms ${w.season + 1} move to ${rival.short}`);
      p.offer = null; continue;
    }
    if (p.offer || p.next || !offContract(w, p) || p.contract.grade !== 'top30' || w.phase !== 'season' || w.round >= lastRound()) continue;
    const ca = rating(p); if (ca < MK.rivalMinCa) continue;
    if (!r.chance(MK.rivalChance * (1 + 0.4 * past(w, 'dealer')) * (ca - MK.rivalMinCa + 2) / 4)) continue;
    const cross = r.chance(MK.crossShare);
    const bidders = signers(w, uc.gender).filter(c => c.id !== user && (cross ? c.comp !== uc.comp && fitsMove(w, p, c) : c.comp === uc.comp))
      .map(c => [c.id, capNext(w, c.id), asking(p, { w, c }).wage]).filter(([id, c, ask]) => c.room > ask && c.topCount < c.topMax && needs(w, id, p));
    if (!bidders.length) continue;
    const [rid, , ask] = r.pick(bidders), bump = MK.rivalBump[0] + r.next() * (MK.rivalBump[1] - MK.rivalBump[0]);
    const wage = Math.round(Math.max(ask, asking(p).wage) * bump / 5000) * 5000;
    const until = Math.min(w.round + MK.respondRounds, lastRound());
    p.offer = { clubId: rid, wage, years: asking(p).years, until };
    news.push(`${w.clubs[rid].name} have offered ${p.name} ${money(wage)} a season from ${w.season + 1}. Match it within ${until - w.round} round${until - w.round === 1 ? '' : 's'} or ${pron(p)} goes.`);
    media.push(`${w.clubs[rid].short} make a play for ${uc.short}'s ${p.name}`);
  }
  // other clubs settle their off-contract players
  const caps = capNextAll(w);
  for (const comp of w.comps) {
    if (comp.kind === 'reserve') continue;
    const pool = comp.clubs.filter(id => id !== user).flatMap(id => squadOf(w, id)).filter(p => offContract(w, p) && !p.next);
    const n = Math.ceil(pool.length * MK.aiShare);
    for (const p of pool.sort(() => r.next() - 0.5).slice(0, n)) {
      const res = aiDecide(w, r, p, true, caps);
      if (p.next) { const o = caps[p.next.clubId]; o.spend += p.next.wage; o.room -= p.next.wage; o.topCount++; }
      if (res?.moved && (rating(p) >= (comp.gender === 'M' ? 13 : 12) || (w.clubs[p.next.clubId].comp !== comp.id && rating(p) >= 11.5))) media.push(`${p.name} signs with ${w.clubs[p.next.clubId].short}${w.clubs[p.next.clubId].comp !== comp.id ? ` (${w.clubs[p.next.clubId].comp})` : ''} from ${w.season + 1}`);
      else if (res?.kept && rating(p) >= (comp.gender === 'M' ? 14.5 : 13.5)) media.push(`${w.clubs[p.contract.clubId].short} re-sign ${p.name} until ${w.season + p.next.years}`);
      if (res?.moved && (w.short || []).includes(p.id)) news.push(`${p.name}, on your shortlist, has agreed to join ${w.clubs[p.next.clubId].name} next season.`);
    }
  }
  return { news, media };
}

// An AI club decides on its off-contract player. inSeason: deals start next season.
function aiDecide(w, r, p, inSeason, caps) {
  const next = id => (caps ? caps[id] : capNext(w, id));
  const club = w.clubs[p.contract.clubId], sq = squadOf(w, club.id);
  const ranked = sq.filter(x => x.contract.grade !== 'junior').sort((a, b) => rating(b) - rating(a));
  const rank = ranked.indexOf(p), age = p.age;
  const wanted = rank < 24 && age <= 33 || rank < 14 && age <= 35;
  const a = asking(p);
  if (wanted && r.chance(MK.aiResign)) {
    const cap = inSeason ? next(club.id) : capInfo(w, club.id);
    const wage = Math.min(a.wage, Math.max(0, cap.room));
    if (wage >= Math.max(fin(p).minWage, a.wage * 0.85)) {
      const pay = Math.round(wage / 5000) * 5000;
      if (inSeason) p.next = { clubId: club.id, wage: pay, years: a.years, grade: 'top30' };
      else Object.assign(p.contract, { wage: pay, ends: w.season - 1 + a.years, grade: 'top30' });
      return { kept: true };
    }
  }
  // looks elsewhere
  if (!inSeason && !wanted && r.chance(0.5)) return null;
  const cross = r.chance(MK.crossShare);
  const opts = signers(w, club.gender).filter(c => c.id !== club.id && c.id !== w.userClub && (cross ? c.comp !== club.comp && fitsMove(w, p, c) : c.comp === club.comp))
    .map(c => [c.id, inSeason ? next(c.id) : capInfo(w, c.id), asking(p, c.comp === club.comp ? undefined : { w, c })])
    .filter(([id, c, ask]) => c.room >= ask.wage && c.topCount < c.topMax && needs(w, id, p));
  if (!opts.length) return null;
  const [nid, , ask] = r.pick(opts);
  if (inSeason) { p.next = { clubId: nid, wage: ask.wage, years: ask.years, grade: 'top30' }; return { moved: true }; }
  Object.assign(p.contract, { clubId: nid, wage: ask.wage, ends: w.season - 1 + ask.years, grade: 'top30' });
  return { moved: true };
}
// Would this player get into their best 24?
function needs(w, clubId, p) {
  const sq = squadOf(w, clubId).filter(x => x.contract.grade !== 'junior' && !(x.next && x.next.clubId !== clubId)).map(rating).sort((a, b) => b - a);
  return rating(p) > (sq[23] ?? 0);
}

// ---------- off-season: called after the season number has moved on ----------
export function offSeason(w) {
  const r = rng(`${w.seed}|offseason|${w.season}`), news = [], media = [], moves = [];
  const user = w.userClub;
  // agreed moves happen
  for (const p of Object.values(w.players)) {
    if (!p.next) continue;
    const from = p.contract.clubId, n = p.next;
    if (w.clubs[n.clubId]) {
      Object.assign(p.contract, { clubId: n.clubId, wage: n.wage, ends: w.season - 1 + n.years, grade: n.grade || 'top30' });
      if (from !== n.clubId) moves.push([p.id, from, n.clubId]);
      if (from === n.clubId) { /* re-signed */ }
      else if (n.clubId === user) news.push(`${p.name} arrives from ${w.clubs[from]?.name || 'the open market'}.`);
      else if (from === user) news.push(`${p.name} has left for ${w.clubs[n.clubId].name}.`);
    }
    p.next = null; p.offer = null;
  }
  // deals that ended
  for (const p of Object.values(w.players)) {
    if (!w.clubs[p.contract.clubId] || p.contract.grade === 'junior' || p.contract.ends >= w.season) continue;
    p.offer = null;
    // OVS tag = already signed overseas from the following season (e.g. PNG Chiefs): the player leaves the game, not the free-agent pool.
    if ((p.tags || []).includes('OVS')) {
      if (p.contract.clubId === user) news.push(`${p.name}'s contract has ended. ${pron(p)[0].toUpperCase() + pron(p).slice(1)} has left for overseas.`);
      p.contract = { ...p.contract, clubId: 'OVS' }; continue;
    }
    if (p.contract.clubId === user) { news.push(`${p.name}'s contract has ended. ${pron(p)[0].toUpperCase() + pron(p).slice(1)} is now a free agent.`); p.contract = { ...p.contract, clubId: 'FA', grade: 'top30', wage: 0 }; continue; }
    const res = aiDecide(w, r, p, false);
    if (!res) p.contract = { ...p.contract, clubId: 'FA', grade: 'top30', wage: 0 };
    else if (res.moved && rating(p) >= 13) media.push(`${p.name} lands at ${w.clubs[p.contract.clubId].short}`);
  }
  // clubs with gaps sign the best free agents they can afford
  for (const comp of w.comps) {
    if (comp.kind === 'reserve') continue;
    const fas = Object.values(w.players).filter(p => p.contract.clubId === 'FA' && p.gender === comp.gender && p.age < 35).sort((a, b) => rating(b) - rating(a));
    for (const id of comp.clubs) {
      if (id === user || w.clubs[id].parent) continue;
      for (let k = 0; k < 4; k++) {
        const cap = capInfo(w, id); if (cap.topCount >= cap.topMax) break;
        const to = { w, c: w.clubs[id] };
        const i = fas.findIndex(p => needs(w, id, p) && asking(p, to).wage <= cap.room); if (i < 0) break;
        const p = fas.splice(i, 1)[0], a = asking(p, to);
        Object.assign(p.contract, { clubId: id, wage: a.wage, ends: w.season - 1 + Math.min(a.years, 2), grade: 'top30' });
        if (rating(p) >= 13) media.push(`${w.clubs[id].short} pick up free agent ${p.name}`);
      }
    }
  }
  // clubs still over the cap let their lowest-rated top-list players go
  for (const id of Object.keys(w.clubs)) {
    if (id === user || w.clubs[id].parent) continue;
    let cap = capInfo(w, id);
    if (cap.room >= 0) continue;
    const top = squadOf(w, id).filter(p => p.contract.grade === 'top30').sort((a, b) => rating(a) - rating(b));
    for (const p of top) { if (cap.room >= 0) break; p.contract = { ...p.contract, clubId: 'FA', grade: 'top30', wage: 0 }; cap = capInfo(w, id); }
  }
  return { news, media, moves };
}
