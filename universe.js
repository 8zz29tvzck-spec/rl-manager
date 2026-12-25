// The universe: everything that makes one career different from the next. No DOM here.
// Rolled from the career's seed: hidden potential, club form each season, the season's theme, rival coaches,
// club situations, the job you walk into, and the people around your club. State lives in w.uni.
import * as RB from './rulebook.js?v=20261225001303';
import { CONFIG, ATTRS } from './config.js?v=20261225001303';
import { rng } from './rng.js?v=20261225001303';
import { rateAt, nameFor } from './gen.js?v=20261225001303';

const U = CONFIG.universe;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const P1 = v => Math.round(v * 10) / 10;
const rate = p => rateAt(p, p.pos[0]);
export const own = n => n + (/s$/.test(n) ? "'" : "'s");
export const MODES = U.modes;

// ---------- the world at kick-off ----------
// Moves a player's ability by d rating points without changing their shape.
export function shift(p, d) { for (const a of ATTRS) if (a !== 'injProne') p.attr[a] = P1(clamp(p.attr[a] + d, 1, 20)); }

// mode: 'real' (ratings as listed), 'open' (everyone drifts a little) or 'wild'. Potential is rolled in all three.
export function rollWorld(w, mode) {
  const m = MODES[mode] || MODES.open, r = rng(`${w.seed}|universe`), byClub = {};
  for (const p of Object.values(w.players)) (byClub[p.contract.clubId] || (byClub[p.contract.clubId] = [])).push(p);
  for (const id of Object.keys(w.clubs)) {
    const cr = r.fork(id), sq = byClub[id] || [], tide = cr.normal(0, m.club);
    for (const p of sq) {
      const d = clamp(tide + cr.normal(0, m.ca), -m.ca * 2 - m.club, m.ca * 2 + m.club);
      if (d) shift(p, d);
      if (p.age <= 24) { // nobody knows who makes it: most land near their billing, a few boom or bust
        const swing = cr.normal(0, m.pa) + (cr.chance(0.06) ? cr.int(2, 4) : 0) - (cr.chance(0.08) ? cr.int(1, 3) : 0);
        p.pa = P1(clamp(p.pa + d + swing, rate(p), 20));
      } else p.pa = P1(clamp(p.pa + d, rate(p), 20));
    }
  }
}

// ---------- season themes ----------
// One a year. Numbers multiply the match engine's chances.
export const THEMES = {
  none: ['A normal year', 'No big changes to how the game is refereed.', {}, 3],
  wet: ['La Niña winter', 'Forecasters expect a wet winter. More slippery nights, more errors, shorter kicks.', { wet: 2 }, 2],
  dry: ['A dry, fast year', 'Hard grounds are forecast. Few wet games and more points.', { wet: 0.3, lb: 1.1 }, 2],
  ruck: ['Ruck crackdown', 'Referees have been told to clean up the ruck. Expect more penalties and six-agains.', { pen: 1.35, six: 1.6 }, 2],
  high: ['High-tackle crackdown', 'Contact with the head means the sin bin this year. Teams will play short more often.', { bin: 2.2 }, 2],
  flow: ['Let it flow', 'Referees will put the whistle away. Fewer penalties and longer passages of play.', { pen: 0.65, six: 0.8 }, 2],
  bunker: ['Bunker under scrutiny', 'The Bunker is checking everything. More tries will be taken off the board.', { video: 2.2 }, 1],
  attack: ['Year of the attack', 'New interpretations favour the side with the ball. Defences will be stretched.', { lb: 1.18, off: 1.2 }, 2],
};
export const themeOf = w => THEMES[w.uni?.sea?.theme] || THEMES.none;
export const themeX = (w, k) => themeOf(w)[2][k] ?? 1;
export const wetChance = w => CONFIG.match.wetChance * themeX(w, 'wet');

// ---------- rival coaches ----------
// Invented people, so every career has its own cast. style drives their tactics; temper drives what they say to you.
export const STYLES = {
  grinder: ['Grinder', 'Completes sets, wins ugly', { attack: 'structured', tempo: 'patient', kicking: 'territory', defence: 'balanced', ruck: 'wrestle' }],
  romantic: ['Entertainer', 'Throws it around from anywhere', { attack: 'expansive', tempo: 'fast', kicking: 'attacking', defence: 'balanced', ruck: 'clean' }],
  wall: ['Defence first', 'Line speed and nothing for free', { attack: 'balanced', tempo: 'balanced', kicking: 'territory', defence: 'rush', ruck: 'wrestle' }],
  mad: ['Mad scientist', 'Strange plans, and sometimes they work', { attack: 'expansive', tempo: 'balanced', kicking: 'attacking', defence: 'rush', ruck: 'balanced' }],
  fox: ['Old fox', 'Has seen every trick and invented some', { attack: 'balanced', tempo: 'patient', kicking: 'balanced', defence: 'drift', ruck: 'wrestle' }],
  mate: ['Players\' coach', 'The dressing room would run through a wall', { attack: 'balanced', tempo: 'fast', kicking: 'balanced', defence: 'drift', ruck: 'clean' }],
};
export const TEMPERS = { gent: 'Gracious', needle: 'Loves to needle', fiery: 'Short fuse', dry: 'Dry wit' };
const nm = (w, r, g, uk) => { for (let i = 0; i < 8; i++) { const n = nameFor(r, uk ? 'ENG' : r.weighted([['AUS', 7], ['NZL', 2], ['ENG', 1]]), g); if (!w._names?.has(n)) return n; } return nameFor(r, 'AUS', g); };
const isUK = c => c.region === 'UK' || c.region === 'FRA';
const senior = c => !c.parent && !c.joins && ['NRL', 'NRLW', 'SL', 'CH'].includes(c.comp);
function makeCoach(w, r, c, lo = 8, hi = 17) {
  const g = r.chance(c.gender === 'F' ? 0.45 : 0.06) ? 'F' : 'M';
  return { n: nm(w, r, g, isUK(c)), g, st: r.pick(Object.keys(STYLES)), tm: r.pick(Object.keys(TEMPERS)), a: clamp(r.int(lo, hi) + Math.round(((c.rep || 12) - 14) / 4), 5, 19), since: w.season - r.weighted([[0, 3], [1, 3], [2, 3], [4, 2], [7, 1]]), heat: 0, rel: 0, w: 0, l: 0 };
}
export const coachOf = (w, id) => w.uni?.coaches?.[id] || null;
export const he = x => (x.g === 'F' ? 'she' : 'he'), his = x => (x.g === 'F' ? 'her' : 'his'), him = x => (x.g === 'F' ? 'her' : 'him');
export const surname = n => n.split(' ').slice(1).join(' ') || n;
// How a coach wants to play. Returns only the settings the style cares about.
export function coachTactics(w, id) { const c = coachOf(w, id); return c ? STYLES[c.st][2] : null; }

// ---------- club situations: what is going on elsewhere ----------
const LOOKS = {
  up: [n => `${n} has come back from the break a different player. The staff can't stop talking about it.`, n => `Something has clicked for ${n}. Nobody at training can get near them.`, n => `${n} has beaten every personal best in the gym this summer.`, n => `The coaches keep replaying one training clip. It is ${n}, and it is very good.`],
  down: [n => `${n} looks a step slower than last year. The staff have noticed.`, n => `${n} has come back heavy, and the test results agree.`, n => `${n} is finishing last in the conditioning runs.`, n => `The old spark is missing from ${n} this summer.`],
};
export const SITS = {
  money: ['New money', (c, i) => [`${c.name} have new owners with deep pockets`, `A billionaire fan has bought into ${c.name}`][i % 2], { rep: 2, mod: 0.008 }],
  crisis: ['In crisis', (c, i) => [`${c.name} are in turmoil: unpaid bills and a boardroom split`, `Emergency meeting at ${c.name} as the money runs short`][i % 2], { rep: -1, mod: -0.014, mor: -3 }],
  golden: ['Golden crop', (c, i) => [`${own(c.name)} academy is said to hold the best crop in a decade`, `Scouts keep turning up to watch the kids at ${c.name}`][i % 2], { crop: 2 }],
  siege: ['Siege mentality', (c, i) => [`${c.name} have closed the doors and circled the wagons`, `Nobody rates us, say ${c.name}, and they seem to enjoy it`][i % 2], { mod: 0.012 }],
  split: ['Dressing-room split', (c, i) => [`Whispers of a dressing-room split at ${c.name}`, `Two senior players are not speaking at ${c.name}, say sources`][i % 2], { mod: -0.012, mor: -2 }],
  hangover: ['Star turn', (c, i) => [`${own(c.name)} senior players have trained the house down all summer`, `${c.name} have been the talk of the pre-season`][i % 2], { mod: 0.01, mor: 2 }],
};
function rollSituations(w, r) {
  const out = {};
  for (const comp of w.comps) {
    const ids = comp.clubs.filter(id => senior(w.clubs[id]) && id !== w.userClub); if (!ids.length) continue;
    const n = Math.min(4, Math.max(2, Math.round(ids.length / 5)));
    for (const id of ids.sort(() => r.next() - 0.5).slice(0, n)) {
      const k = r.weighted([['money', 1], ['crisis', 1.5], ['golden', 1.5], ['siege', 1.5], ['split', 1.5], ['hangover', 1.5]]);
      out[id] = k;
      const fx = SITS[k][2], c = w.clubs[id], sq = Object.values(w.players).filter(p => p.contract.clubId === id);
      if (fx.rep) c.rep = clamp((c.rep || 12) + fx.rep, 8, 20);
      if (fx.mor) sq.forEach(p => { p.morale = clamp((p.morale || 12) + fx.mor, 1, 20); });
      if (fx.crop) sq.filter(p => p.age <= 21).sort((a, b) => b.pa - a.pa).slice(0, 4).forEach(p => { p.pa = P1(Math.min(19.5, p.pa + fx.crop)); });
    }
  }
  return out;
}
// Hidden season-long lift or drag for a rival club: some sides click, others never get going.
function rollSeason(w, prev) {
  const r = rng(`${w.seed}|seasonroll|${w.season}`), m = MODES[w.uni.mode] || MODES.open, mods = {};
  for (const c of Object.values(w.clubs)) if (senior(c)) mods[c.id] = Math.round(clamp(r.normal(0, m.season), -m.season * 2.2, m.season * 2.2) * 1000) / 1000;
  const pool = Object.entries(THEMES).filter(([k]) => k !== prev).map(([k, t]) => [k, t[3]]);
  return { y: w.season, theme: r.weighted(pool), mods };
}
// What a rival club carries into each match. Your own club never gets a hidden number.
export function clubMod(w, id) {
  const u = w.uni; if (!u?.sea || id === w.userClub) return 0;
  const c = u.coaches?.[id], s = SITS[u.sits?.[id]]?.[2];
  return clamp((u.sea.mods?.[id] || 0) + (c ? (c.a - 12.5) * 0.0012 + (c.bounce > 0 ? 0.012 : 0) : 0) + (s?.mod || 0), -0.045, 0.045);
}

// ---------- the job you walk into ----------
// Every club has one waiting for you, rolled per career and shown on the club list before you choose.
export const BRIEFS = {
  split: ['A divided dressing room', 'Two groups who barely speak. Several senior players start the year low.'],
  broke: ['Counting the pennies', 'A major sponsor walked out last month. The bank balance is about half what it should be.'],
  rich: ['Money and impatience', 'A cash injection over summer, and a board that expects a return on it.'],
  golden: ['Something in the academy', 'The juniors here are special. Three of them could go all the way.'],
  wantaway: ['The star wants out', 'Your best player was close to the last coach and is not hiding it.'],
  trial: ['On trial', 'The board could not agree on you. You start with less confidence than most.'],
  honeymoon: ['Everyone is on board', 'The players asked for you by name. Spirits and expectations are high.'],
  knees: ['The star\'s knee', 'Your best player has been managing a chronic injury. Every game is a risk.'],
  restless: ['The fans have had enough', 'Membership is falling and the forums are on fire. Win them back.'],
  sweep: ['A clean sweep', 'The old staff left with the last coach. You inherit weaker people in the backroom, but the wages are lower.'],
  late: ['Late bloomers', 'The fitness staff swear two of your fringe players came back transformed this summer.'],
  drafted: ['Everyone is new', 'Hardly anyone in the room has played together before. Your picks, your team.'],
  calm: ['A steady ship', 'No dramas, no excuses. The club is in decent order.'],
};
export function briefKey(w, id) {
  if (w.uni?.draft?.club === id && w.uni.draft.y === w.season) return 'drafted';
  const r = rng(`${w.seed}|brief|${id}|${w.season}`), g = w.clubs[id]?.gender;
  const k = r.weighted(Object.keys(BRIEFS).filter(x => x !== 'drafted').map(x => [x, x === 'calm' ? 0.6 : 1]));
  return g === 'F' && k === 'late' ? 'golden' : k;
}

// ---------- who you are ----------
export const PASTS = {
  legend: ['Former international', 'Players listen, and boards know the name.', 'Defeats hurt your standing more.'],
  teacher: ['Schoolteacher', 'Players 24 and under improve about 12% faster.', 'Senior players take convincing. A flat start.'],
  analyst: ['Video analyst', 'New tactics bed in faster. Counters work better.', 'Your half-time talks do a bit less.'],
  firebrand: ['Motivator', 'Half-time talks land a third harder.', 'Losing the players\' trust costs more morale.'],
  bush: ['Bush coach', 'Defeats cost less with the board and the fans.', 'Bigger clubs are slower to call.'],
  dealer: ['Former player agent', 'Your players ask for about 4% less to re-sign.', 'Rivals circle your off-contract players more.'],
};
export const past = (w, k) => (w.userClub && w.uni?.you?.past === k ? 1 : 0);

// ---------- the people around your club ----------
export const CHAIRS = {
  patient: ['Patient builder', 'Bad weeks cost you less. Good ones earn a little less too.', { loss: 0.7, win: 0.85 }],
  ruthless: ['Ruthless', 'Every defeat is noted. So is every win.', { loss: 1.3, win: 1.25 }],
  showman: ['Showman', 'Loves big wins and big crowds. Hates being dull.', { loss: 1.05, win: 1, big: 1.5 }],
  miser: ['Penny-counter', 'Watches the bank balance more than the ladder.', { loss: 0.9, win: 0.9, debt: 2 }],
  fan: ['Lifelong fan', 'Rides every result like the rest of the terrace.', { loss: 1.2, win: 1.2 }],
};
export const PRESS = { friend: 'Fair, and likes a good story', cynic: 'Has seen too many false dawns', hunter: 'Lives for a scandal', stats: 'Never knowingly without a number' };
const PAPERS = ['Sideline', 'The Late Mail', 'Sunday League', 'The Play-the-Ball', 'Six Again Daily', 'The Dead-Ball Line'];
const FANS = ['BlueBin_Barry', 'Row Z Rhonda', 'SixAgainSteve', 'TheHillTalks', 'Nan in Bay 14', 'BunkerHater88', 'EdgeForwardEd', 'Dummy Half Deb', 'ScrumFeedSam', 'PieAndSauce', 'FortyTwentyFlo', 'GoldenPointGaz', 'Old Mate Kev', 'CaptainsChallenge', 'TryScorerTess', 'HookerNo9'];
function rollCast(w, r) {
  const c = w.clubs[w.userClub], mk = p => { const g = r.chance(p) ? 'F' : 'M'; return { n: nm(w, r, g, isUK(c)), g }; };
  const fans = FANS.slice().sort(() => r.next() - 0.5).slice(0, 3);
  return { club: c.id, chair: { ...mk(0.35), k: r.pick(Object.keys(CHAIRS)) }, press: { ...mk(0.4), k: r.pick(Object.keys(PRESS)), at: r.pick(PAPERS), rel: 0 }, fans };
}
export const chairX = (w, k) => CHAIRS[w.uni?.cast?.chair?.k]?.[2]?.[k] ?? 1;

// ---------- set-up ----------
export function initUniverse(w, mode = 'open') {
  w._names = new Set(Object.values(w.players).map(p => p.name));
  w.uni = { mode: MODES[mode] ? mode : 'open', coaches: {}, sits: {}, sea: null, log: [], fans: 55, riv: {} };
  const r = rng(`${w.seed}|coaches`);
  for (const c of Object.values(w.clubs)) if (senior(c)) w.uni.coaches[c.id] = makeCoach(w, r.fork(c.id), c);
  w.uni.sea = rollSeason(w);
  w.uni.sits = rollSituations(w, rng(`${w.seed}|sits|${w.season}`));
  delete w._names;
}
// Careers from before this update get coaches and a cast; their players and this season's conditions are left alone.
export function ensureUniverse(w) {
  if (!w.uni) {
    const names = new Set(Object.values(w.players).map(p => p.name)); w._names = names;
    w.uni = { mode: 'open', coaches: {}, sits: {}, sea: { y: w.season, theme: 'none', mods: {} }, log: [], fans: 55, riv: {}, late: 1 };
    const r = rng(`${w.seed}|coaches`);
    for (const c of Object.values(w.clubs)) if (senior(c)) w.uni.coaches[c.id] = makeCoach(w, r.fork(c.id), c);
    delete w._names;
  }
  if (w.userClub) { delete w.uni.coaches[w.userClub]; if (w.uni.cast?.club !== w.userClub) w.uni.cast = rollCast(w, rng(`${w.seed}|cast|${w.userClub}|${w.season}`)); }
  return w.uni;
}

// ---------- the chronicle: your career, written as it happens ----------
export function note(w, k, t) {
  const u = w.uni; if (!u) return;
  const at = w.phase === 'finals' ? `Finals week ${w.fweek}` : w.phase === 'season' ? `Round ${Math.max(1, w.round - (CONFIG.season.offset[w.clubs[w.userClub]?.comp] || 0))}` : w.phase === 'pre' ? 'Pre-season' : 'Season over';
  u.log.unshift({ s: w.season, r: at, k, t });
  if (u.log.length > 140) { const i = u.log.findLastIndex(x => !['title', 'job', 'chapter'].includes(x.k)); u.log.splice(i < 0 ? u.log.length - 1 : i, 1); }
}

// The competition you follow: your club's, or in Be a pro the one you play in.
const homeComp = w => (w.clubs[w.userClub] || w.clubs[w.players.pro?.contract.clubId])?.comp || (w.pro?.g === 'F' ? 'NRLW' : 'NRL');
// ---------- each week around the league ----------
// results: [{comp,h,a,hs,as}]. Returns headlines and tells you when a rival bench changes hands.
export function worldWeek(w, results, { ladder, strength }) {
  const u = ensureUniverse(w), out = { media: [], news: [] }, r = rng(`${w.seed}|world|${w.season}|${w.round}|${w.fweek || 0}`);
  const mine = homeComp(w);
  for (const c of Object.values(u.coaches)) if (c.bounce > 0) c.bounce--;
  // vacancies are filled after a couple of weeks
  for (const [id, until] of Object.entries(u.vac || {})) if (w.round >= until || w.phase !== 'season') { delete u.vac[id]; if (id !== w.userClub && !u.coaches[id]) appoint(w, id, r, out); }
  if (w.phase !== 'season') return out;
  for (const comp of w.comps) {
    if (!comp.clubs.some(id => senior(w.clubs[id]))) continue;
    const groups = comp.groups ? Object.keys(comp.groups) : [undefined];
    for (const g of groups) {
      const L = ladder(w, comp.id, g); if (!L[0] || L[0].p < 6) continue;
      const rank = L.map(x => [x.id, strength(w, x.id)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
      let hot = null;
      L.forEach((row, i) => {
        const c = u.coaches[row.id]; if (!c) return;
        const res = results.find(x => x.comp === comp.id && (x.h === row.id || x.a === row.id)); if (!res) return;
        const won = res.h === row.id ? res.hs > res.as : res.as > res.hs;
        c.heat = clamp(c.heat + (won ? -2.2 : 1.5) + (i - rank.indexOf(row.id)) * 0.3, 0, 30);
        if (c.heat > 13 && (!hot || c.heat > u.coaches[hot].heat)) hot = row.id;
      });
      if (!hot) continue;
      const c = u.coaches[hot], club = w.clubs[hot];
      if (c.heat > 17 && r.chance(0.3) && !(u.sacks?.[comp.id + w.season] >= 3)) {
        (u.sacks || (u.sacks = {}))[comp.id + w.season] = (u.sacks[comp.id + w.season] || 0) + 1;
        (u.pool || (u.pool = [])).unshift({ ...c, from: hot, heat: 0, bounce: 0 }); u.pool.length = Math.min(u.pool.length, 10);
        delete u.coaches[hot]; (u.vac || (u.vac = {}))[hot] = w.round + 2;
        out.media.push(`${club.short} sack ${c.n} after ${L.find(x => x.id === hot).l} losses`);
        if (comp.id === mine) out.news.push(`${club.name} have sacked ${c.n}. The job is open, and boards talk to coaches who apply while a post is empty.`);
      } else if (comp.id === mine && r.chance(0.3)) out.media.push(r.pick([`${c.n} "not looking over ${his(c)} shoulder" as pressure builds at ${club.short}`, `${club.short} board meets with ${c.n}'s future on the table`, `Former players question ${c.n}'s methods at ${club.short}`]));
    }
  }
  return out;
}
// Old players who are learning the job from you: { n, g, st, tm, a, y: since, games }. After two seasons they take a club, and coach the way you do.
export function teach(w, { n, g, lead, games }) {
  const r = rng(`${w.seed}|pupil|${n}`), mine = w.clubs[w.userClub]?.tac || {}, like = k => Object.entries(STYLES[k][2]).filter(([t, v]) => mine[t] === v).length, st = Object.keys(STYLES).map(k => [k, like(k) + r.next() * 0.5]).sort((a, b) => b[1] - a[1])[0][0];
  (w.uni.pupils ||= []).push({ n, g, st, tm: r.pick(Object.keys(TEMPERS)), a: clamp(Math.round(6 + lead * 0.5 + r.int(0, 3)), 8, 18), y: w.season, games });
}
export const pupils = w => w.uni?.pupils || [];
function pupilFor(w, id, r) {
  const L = pupils(w), club = w.clubs[id], i = L.findIndex(p => w.season >= p.y + 2 && (club.gender === 'F' || p.g === 'M') && r.chance(0.6)); if (i < 0 || !senior(club)) return null;
  const { y, games, ...p } = L.splice(i, 1)[0]; return { ...p, rel: 4, w: 0, l: 0, pupil: { y, games } };
}
function appoint(w, id, r, out) {
  const u = w.uni, club = w.clubs[id], pupil = pupils(w).length ? pupilFor(w, id, r.fork('pupil')) : null, i = pupil ? -1 : (u.pool || []).findIndex(p => p.from !== id && r.chance(0.35));
  let c;
  if (pupil) c = pupil; else if (i >= 0) { c = u.pool.splice(i, 1)[0]; delete c.from; } else { w._names = new Set(Object.values(w.players).map(p => p.name)); c = makeCoach(w, r, club, 7, 17); delete w._names; }
  Object.assign(c, { since: w.season, heat: 0, bounce: 5 }); u.coaches[id] = c;
  if (club.tac) Object.assign(club.tac, STYLES[c.st][2]);
  out.media.push(`${club.short} turn to ${c.n}, ${pupil ? 'who learned the job from you' : i >= 0 ? 'back from the wilderness' : `${/^[AEIOU]/.test(STYLES[c.st][0]) ? 'an' : 'a'} ${STYLES[c.st][0].toLowerCase()} in ${his(c)} first big job`}`);
  if (pupil) out.news.push(`${c.n}, who played ${pupil.pupil.games} games for you and then learned to coach at your side, is the new ${club.name} coach. The phone rings: "Any advice?"`);
  else if (club.comp === homeComp(w)) out.news.push(`${c.n} is the new ${club.name} coach. ${STYLES[c.st][1]}.`);
  return c;
}
export const vacant = (w, id) => !!w.uni?.vac?.[id];
// Someone from your story takes a rival bench (an assistant who left you, for example).
export function installCoach(w, id, c) { const u = w.uni; delete u.vac?.[id]; u.coaches[id] = { st: 'fox', tm: 'needle', a: 13, since: w.season, heat: 0, rel: 0, w: 0, l: 0, bounce: 5, ...c }; const t = w.clubs[id]; if (t.tac) Object.assign(t.tac, STYLES[u.coaches[id].st][2]); }

// You changed clubs: your old club hires, and the coach you replaced moves on.
export function changedClub(w, from) {
  const u = ensureUniverse(w), r = rng(`${w.seed}|moved|${w.season}|${w.round}|${from}`), out = { media: [], news: [] };
  delete u.vac?.[w.userClub]; delete u.coaches[w.userClub];
  if (from && from !== w.userClub) { const c = appoint(w, from, r, out); c.bounce = 0; }
  u.fans = 50;
  return out;
}

// ---------- a new season ----------
export function newSeason(w) {
  const u = ensureUniverse(w), prev = u.sea?.theme, news = [], media = [];
  u.sea = rollSeason(w, prev); u.sits = rollSituations(w, rng(`${w.seed}|sits|${w.season}`));
  for (const id of Object.keys(u.vac || {})) { delete u.vac[id]; if (id !== w.userClub && !u.coaches[id]) appoint(w, id, rng(`${w.seed}|vac|${w.season}|${id}`), { news, media }); }
  for (const c of Object.values(w.clubs)) if (senior(c) && c.id !== w.userClub && !u.coaches[c.id]) appoint(w, c.id, rng(`${w.seed}|first|${w.season}|${c.id}`), { news, media }); // a club that has just joined
  { const t = RB.summer(w); if (t) { news.push(`${t}. See the rulebook.`); media.push(t); } }
  const r = rng(`${w.seed}|summer|${w.season}`), comp = homeComp(w);
  // the odd bench changes hands over summer
  for (const [id, c] of Object.entries(u.coaches)) { c.heat = Math.max(0, c.heat - 8); if (r.chance(c.a >= 16 ? 0.03 : 0.07)) { delete u.coaches[id]; appoint(w, id, r, { news: w.clubs[id].comp === comp ? news : [], media: w.clubs[id].comp === comp ? media : [] }); } }
  // players who come back changed: as many fall away as break out, so ratings don't drift
  const B = U.breakout, seen = [];
  for (const p of Object.values(w.players)) {
    if (!w.clubs[p.contract.clubId]) continue;
    const c = p.age <= 27 ? B.up : p.age >= 29 ? B.down : 0; if (!c || !r.chance(c)) continue;
    const d = p.age <= 27 ? B.size[0] + r.next() * (B.size[1] - B.size[0]) : -(B.size[0] + r.next() * (B.size[1] - B.size[0]));
    shift(p, d); if (d > 0) p.pa = P1(clamp(Math.max(p.pa, rate(p) + 0.3), 1, 20));
    if (p.contract.clubId === w.userClub && p.contract.grade !== 'junior') news.push(LOOKS[d > 0 ? 'up' : 'down'][news.length % 4](p.name));
    else if (w.clubs[p.contract.clubId].comp === comp && rate(p) >= 13.5) seen.push(d > 0 ? `${p.name} is tearing it up at ${w.clubs[p.contract.clubId].short} training` : `Has ${p.name} lost a yard?`);
  }
  media.push(...seen.slice(0, 3));
  news.push(...preseasonLines(w)); media.push(...sitLines(w));
  return { news, media };
}
export const sitLines = w => Object.entries(w.uni.sits || {}).filter(([id]) => w.clubs[id].comp === homeComp(w)).map(([id, k], i, all) => SITS[k][1](w.clubs[id], all.slice(0, i).filter(x => x[1] === k).length));
export const preseasonLines = w => { const t = themeOf(w); return w.uni.sea.theme === 'none' ? [] : [`${w.season}: ${t[0]}. ${t[1]}`]; };
