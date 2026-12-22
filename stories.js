// Storylines: branching arcs that run over weeks, cast with the people in your own save. No DOM here.
// Each career shuffles its own deck, so no two run the same arcs in the same order, and most have endings
// that depend on your choices, on who is involved, and on luck. Text comes from templates.
import { CONFIG } from './config.js?v=20261222035045';
import { rng } from './rng.js?v=20261222035045';
import { squadOf, rating, available, money } from './club.js?v=20261222035045';
import { genPlayer } from './gen.js?v=20261222035045';
import { pers, mood, ensurePl, px } from './pers.js?v=20261222035045';
import * as CR from './career.js?v=20261222035045';
import * as STAFF from './staff.js?v=20261222035045';
import * as UNI from './universe.js?v=20261222035045';
import { userFixture } from './season.js?v=20261222035045';
import { SCANDALS } from './scandals.js?v=20261222035045';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cap1 = s => s[0].toUpperCase() + s.slice(1);
const phe = p => (p.gender === 'F' ? 'she' : 'he'), phim = p => (p.gender === 'F' ? 'her' : 'him'), phis = p => (p.gender === 'F' ? 'her' : 'his');
const SCALE = { M: 1, SL: 0.3, F: 0.15, CH: 0.08, QC: 0.05 };
const { he, his, him, surname } = UNI;

function state(w) { const u = UNI.ensureUniverse(w); return u.st || (u.st = { t: 0, n: 0, act: [], used: [], last: -9, past: [] }); }

// Everything a storyline can read or change.
function ctx(w, s, tag) {
  const uc = w.clubs[w.userClub], cast = w.uni.cast, sc = SCALE[uc.fk] || SCALE[uc.gender] || 1, v = s.v;
  const sq = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior');
  return {
    w, v, uc, sq, r: rng(`${w.seed}|story|${s.id}|${s.at}|${tag}`), chair: cast.chair, press: cast.press,
    p: w.players[v.pid], q: w.players[v.qid], z: w.players[v.zid],
    conf: d => { if (w.board) w.board.conf = clamp(w.board.conf + d, 0, 100); },
    fans: d => { w.uni.fans = clamp((w.uni.fans ?? 55) + d, 0, 100); },
    mor: (p, d, l) => { if (p) mood(w, p, d, l); },
    all: (d, l) => sq.forEach(p => mood(w, p, d, l)),
    cash: d => { const a = Math.round(d * sc / 1000) * 1000; if (a >= 0) CR.income(w, a); else CR.payout(w, -a); return money(Math.abs(a)); },
    show: d => money(Math.round(d * sc / 1000) * 1000),
    away: (p, weeks, why) => { p.injury = { type: why, weeks }; },
    fit: (ps, d) => ps.forEach(p => { p.fitness = clamp(Math.round(p.fitness + d), 40, 100); }),
    better: (p, d) => { UNI.shift(p, d); p.pa = Math.max(p.pa, rating(p)); },
    open: f => { if (!s.wait) f(); }, // for things that happen once, when a decision first lands
    media: (h, k = 'news') => CR.headline(w, h, k),
    note: t => UNI.note(w, 'story', t),
    mark: () => { v.g0 = w.uni.tot?.g || 0; v.w0 = w.uni.tot?.w || 0; },
    since: () => ({ g: (w.uni.tot?.g || 0) - (v.g0 || 0), w: (w.uni.tot?.w || 0) - (v.w0 || 0) }),
  };
}
const best = ps => ps.slice().sort((a, b) => rating(b) - rating(a));
const inSeason = w => w.phase === 'season';
const played = w => w.uni.tot?.g || 0;
const deal = (w, p) => p.contract.ends > w.season || p.next?.clubId === w.userClub;

// go: [next step, weeks until it]. A step with ch is a decision; one without just happens.
const ARCS = {
  ...SCANDALS,
  farewell: { w: 3, cast(x) { const c = best(x.sq.filter(p => p.age >= 32 && rating(p) >= 11.5 && available(p))); return c[0] && { pid: x.r.pick(c.slice(0, 3)).id }; },
    a: x => ({ t: `${x.p.name} makes up ${phis(x.p)} mind`, x: `${x.p.name}, ${x.p.age}, knocks on your door before training. "This is my last year, coach. I wanted you to hear it first." ${cap1(phe(x.p))} asks how you want to handle it.`, def: 1,
      ch: [['Give ' + phim(x.p) + ' a farewell season', 'Crowds up and a lift for the squad, but every week is about one player.', () => { x.all(0.4, 'Farewell season'); x.fans(6); x.mor(x.p, 2, 'Farewell season'); x.media(`${x.p.name} announces farewell season`); return { say: `The announcement goes out with an old photo and the phones do not stop. ${x.p.name} is retiring at the end of ${x.w.season}.`, go: ['big', 8] }; }],
        ['Keep it between the two of you', 'No fuss. The players will find out eventually.', () => { x.mor(x.p, 1, 'Coach kept my secret'); return { say: `You shake on it. Nobody else needs to know yet.`, go: ['leak', 5] }; }],
        ['Talk ' + phim(x.p) + ' into one more year', cap1(phe(x.p)) + ' may agree, and may resent being asked.', () => { if (x.r.chance(0.35 + pers(x.p).loy * 0.02)) { x.mor(x.p, 1.5, 'Coach wants me to stay'); x.p.attr.injProne = Math.min(20, x.p.attr.injProne + 1); return { say: `Long silence, then a grin. "One more. But you owe me." The body may have other ideas.`, note: `Talked ${x.p.name} out of retirement.` }; } x.mor(x.p, -1.5, 'Pushed to play on'); return { say: `"I asked you to listen, not to sell me something." ${x.p.name} leaves the door open on the way out.`, go: ['leak', 4] }; }]] }),
    leak: x => { x.media(`${x.press.at}: ${x.p.name} to retire at season's end`); x.all(-0.2, 'Found out from the papers'); return { say: `${x.press.n} has the ${x.p.name} retirement story on the back page. The squad read it over breakfast.`, go: ['big', 5] }; },
    big: x => ({ t: `One last thing from ${x.p.name}`, x: x.r.pick([`${x.p.name} has never captained this side. ${cap1(phis(x.p))} family will be in the stand this week, and the players have asked if ${phe(x.p)} can lead them out.`, `The veterans want ${x.p.name} to lead the team out this week, whatever the team sheet says about form.`]), def: 1,
      ch: [['Hand ' + phim(x.p) + ' the captaincy for a week', 'A lift for the whole squad. Your captain steps aside.', () => { ensurePl(x.w).lg && (x.w.pl.lg.guest = x.p.id); x.all(0.7, 'Farewell captaincy'); x.fans(4); return { say: `There is not a dry eye in the sheds. ${x.p.name} leads them out.`, go: ['end', 6] }; }],
        ['Pick on form, no sentiment', 'The board approves. Some players will not.', () => { x.conf(1.5); x.all(-0.3, 'Hard call on a veteran'); return { say: 'You tell the room that nobody is bigger than Saturday. A few heads go down.', go: ['end', 6] }; }]] }),
    end: x => { x.p.tags = [...(x.p.tags || []).filter(t => t !== 'OVS'), 'OVS']; x.p.contract.ends = Math.min(x.p.contract.ends, x.w.season); if (x.p.next) x.p.next = null; const y = STAFF.head(x.w, 'youth'); const joins = x.r.chance(0.5); if (joins && y) { y.a = Math.min(18, y.a + 2); } x.note(`${x.p.name} played out a final season under you.`); return { say: joins ? `${x.p.name} wants to stay in the game. ${cap1(phe(x.p))} has started helping the juniors on Tuesday nights, and your youth coach says the difference is already showing.` : `${x.p.name} tells the players ${phe(x.p)} will not miss the pre-seasons. Contract done at the end of the year.` }; } },

  raid: { w: 3, cast(x) { const c = x.sq.filter(p => p.age <= 24 && (rating(p) >= 13.5 || p.pa >= 16) && !p.offer && !p.next); return c.length && { pid: x.r.pick(best(c).slice(0, 4)).id }; },
    a: x => ({ t: `Another code wants ${x.p.name}`, x: `Rugby union has come knocking for ${x.p.name}, ${x.p.age}. The money is silly and there is a World Cup at the end of it. ${cap1(phis(x.p))} manager calls it "a conversation". ${x.press.n} calls it a done deal.`, def: 2,
      ch: [['Go public: ' + phe(x.p) + ' is the future here', cap1(phe(x.p)) + ' may love it. If ' + phe(x.p) + ' leaves anyway, you look foolish.', () => { x.mor(x.p, 1.5, 'Coach backed me publicly'); x.v.pub = 1; return { say: `You put ${phis(x.p)} name at the centre of the next five years. The headline writes itself.`, go: ['b', 3] }; }],
        ['Dinner with the family', 'Quiet, personal, and takes your evening.', () => { x.mor(x.p, 1, 'Coach came to dinner'); x.v.fam = 1; return { say: `Three hours, two desserts, and not one mention of contracts. ${cap1(phis(x.p))} mother walks you to the car.`, go: ['b', 3] }; }],
        ['Let ' + phim(x.p) + ' decide alone', 'Respectful. Or cold, depending on who you ask.', () => ({ say: `You tell ${phim(x.p)} the door is open either way.`, go: ['b', 3] })]] }),
    b: x => { const c = 0.4 + (pers(x.p).loy - 10) * 0.03 + (x.v.fam ? 0.22 : 0) + (x.v.pub ? 0.1 : 0) + (x.p.morale - 12) * 0.03; if (x.r.chance(clamp(c, 0.1, 0.92))) { x.mor(x.p, 2, 'Chose to stay'); x.better(x.p, 0.4); x.fans(6); x.media(`"I'm a rugby league player": ${x.p.name} turns down union`); x.note(`${x.p.name} turned down rugby union to stay with you.`); return { say: `${x.p.name} calls you first. "I'm staying." ${cap1(phe(x.p))} has trained like a different player since.` }; } x.p.tags = [...(x.p.tags || []), 'OVS']; x.p.contract.ends = x.w.season; x.fans(-5); if (x.v.pub) x.conf(-2); x.media(`${x.p.name} to switch codes at season's end`); x.note(`Lost ${x.p.name} to rugby union.`); return { say: `${x.p.name} has signed with union and leaves at the end of the season. ${cap1(phe(x.p))} says it was the hardest call of ${phis(x.p)} life.` }; } },

  homesick: { w: 3, cast(x) { const c = x.sq.filter(p => p.age <= 23 && available(p)); return c.length && { pid: x.r.pick(c).id }; },
    a: x => ({ t: `${x.p.name} is not right`, x: x.r.pick([`${x.p.name} has been eating alone and ringing home between sessions. The welfare staff think ${phe(x.p)} is badly homesick.`, `${x.p.name}'s training numbers have dropped for three weeks. It turns out a grandparent is unwell and ${phe(x.p)} has told nobody.`]), def: 2,
      ch: [['Send ' + phim(x.p) + ' home for a week', 'Misses the next game.', () => { x.away(x.p, 1, 'Personal leave'); x.mor(x.p, 2.5, 'Coach sent me home'); x.v.k = 0.85; return { say: `You drive ${phim(x.p)} to the airport yourself.`, go: ['b', 5] }; }],
        ['Bring the family here', `Costs about ${x.show(80000)}.`, () => { const m = x.cash(-80000); x.mor(x.p, 2, 'Family is here'); x.v.k = 0.75; return { say: `The club spends ${m} on flights and a rental. There is a barbecue by Sunday.`, go: ['b', 5] }; }],
        ['Tell ' + phim(x.p) + ' everyone goes through it', 'Costs nothing today.', () => { x.mor(x.p, -1.5, 'Told to toughen up'); x.v.k = 0.35; return { say: `${cap1(phe(x.p))} nods and goes back to the gym.`, go: ['b', 5] }; }]] }),
    b: x => { if (x.r.chance(x.v.k)) { x.better(x.p, 0.6); x.mor(x.p, 1, 'Settled'); x.note(`${x.p.name} came through a hard spell and never forgot who helped.`); return { say: `${x.p.name} is the first in and last out these days. "I'd have gone home for good," ${phe(x.p)} tells the club podcast.` }; } px(x.w, x.p).unhappy = true; x.mor(x.p, -1.5, 'Still unsettled'); return { say: `${x.p.name} is going through the motions. ${cap1(phis(x.p))} manager has started asking other clubs questions.` }; } },

  bolter: { w: 4, when: x => inSeason(x.w), cast(x) { const sh = new Set((x.uc.sheet || []).slice(0, 17)); const c = squadOf(x.w, x.w.userClub).filter(p => p.age <= 22 && !sh.has(p.id) && available(p) && p.contract.grade !== 'cup' && rating(p) >= 7.5); return c.length && { pid: x.r.pick(best(c).slice(0, 5)).id }; },
    a: x => ({ t: `${x.p.name} is embarrassing the seniors`, x: `Third week running, ${x.p.name}, ${x.p.age}, has been the best player at training. ${x.r.pick(['The forwards have stopped laughing.', 'Two senior players have asked who the kid is.', 'The assistant wants you to come and see for yourself.'])} First grade might be the making of ${phim(x.p)}, or far too soon.`, def: 1,
      ch: [['Throw ' + phim(x.p) + ' in', 'Name ' + phim(x.p) + ' in your 17 in the next three weeks and see what happens.', () => { x.mor(x.p, 2, 'Told a debut is coming'); x.v.g = x.p.ss?.y === x.w.season ? x.p.ss.g : 0; if (x.p.contract.grade === 'junior') x.p.contract.grade = 'dev'; return { say: `You tell ${phim(x.p)} to ring ${phis(x.p)} parents. ${x.p.name} is eligible for first grade: put ${phim(x.p)} in the 17.`, go: ['b', 4] }; }],
        ['Not yet. Add size first', 'Slower, safer growth.', () => { x.p.weightKg += 2; x.better(x.p, 0.2); return { say: `A gym programme and a promise to talk again next year.` }; }],
        ['Tell the seniors to lift', 'Uses the kid as a stick.', () => { x.r.chance(0.5) ? x.all(0.3, 'Fired up by a rookie') : x.all(-0.3, 'Shown up by a rookie'); return { say: 'The next session is the most physical of the year.' }; }]] }),
    b: x => { const g = (x.p.ss?.y === x.w.season ? x.p.ss.g : 0) - x.v.g; if (g <= 0) { x.mor(x.p, -2.5, 'Promised debut never came'); return { say: `${x.p.name} has stopped checking the team list. You said it was coming.` }; } if (x.r.chance(0.6)) { x.better(x.p, 1 + x.r.next() * 0.8); x.p.pa = Math.min(20, x.p.pa + 1); x.fans(5); x.media(`${x.p.name}: where has ${x.uc.short} been hiding ${phim(x.p)}?`); x.note(`Gave ${x.p.name} a chance at ${x.p.age}, and ${phe(x.p)} took it.`); return { say: `${x.p.name} belongs. ${x.press.n} calls it "the find of the season", and you can see it at training too: ${phe(x.p)} has jumped a level.` }; } x.mor(x.p, -1, 'Overwhelmed by first grade'); return { say: `The speed of first grade has rattled ${x.p.name}. ${cap1(phe(x.p))} will need time, and an arm around the shoulder.` }; } },

  slump: { w: 3, when: x => inSeason(x.w) && played(x.w) >= 3, cast(x) { const c = best(x.sq).slice(0, 8).filter(p => available(p)).sort((a, b) => (a.form ?? 10) - (b.form ?? 10)); return c[0] && { pid: c[0].id }; },
    a: x => ({ t: `${x.p.name} has lost it`, x: `${x.p.name} cannot buy a good touch. ${x.r.pick(['He keeps looking at his hands.', 'The crowd has started to groan.', 'Even warm-ups look hard work.']).replace('He', cap1(phe(x.p))).replace('his', phis(x.p))} The staff cannot find anything physically wrong.`, def: 0,
      ch: [['Keep picking ' + phim(x.p), 'Form usually comes back. Usually.', () => { x.mor(x.p, 1, 'Coach stuck by me'); x.v.k = 0.6; return { say: `"You're playing. Stop thinking." That is the whole meeting.`, go: ['b', 3] }; }],
        ['Bring in a sports psychologist', `About ${x.show(45000)}. Better odds.`, () => { x.cash(-45000); x.v.k = 0.82; return { say: 'Two sessions a week, no notes shared, no questions asked.', go: ['b', 3] }; }],
        ['Send ' + phim(x.p) + ' to surf for a week', 'Misses a game. Works wonders on some people.', () => { x.away(x.p, 1, 'Mental freshen-up'); x.v.k = pers(x.p).pro >= 13 ? 0.45 : 0.85; return { say: `No phone, no football. ${x.p.name} looks at you like it is a trick.`, go: ['b', 3] }; }]] }),
    b: x => { if (x.r.chance(x.v.k)) { x.p.form = 14; x.mor(x.p, 1.5, 'Back in form'); return { say: `Something has clicked. ${x.p.name} is laughing at training again and everything is sticking.` }; } x.p.form = 7; x.mor(x.p, -1, 'Still in a slump'); return { say: `No change. ${x.p.name} looks like ${phe(x.p)} is carrying a piano.` }; } },

  feud: { w: 3, cast(x) { const c = best(x.sq.filter(p => p.age >= 24)).slice(0, 9); if (c.length < 4) return null; const a = x.r.pick(c), b = x.r.pick(c.filter(p => p !== a)); return { pid: a.id, qid: b.id }; },
    a: x => ({ t: `${surname(x.p.name)} against ${surname(x.q.name)}`, x: x.r.pick([`${x.p.name} and ${x.q.name} had words at training. It started over a missed tackle and ended with the session called off.`, `${x.p.name} wants to play faster. ${x.q.name} thinks that is why you leak points. Today they said so, loudly, in front of everyone.`]), def: 2,
      ch: [['Back ' + surname(x.p.name), surname(x.q.name) + ' will take it badly.', () => { x.mor(x.p, 1.5, 'Coach took my side'); x.mor(x.q, -2.5, 'Coach took sides'); x.v.side = 1; return { say: `You tell the room ${surname(x.p.name)} is right. ${surname(x.q.name)} does not look up.`, go: ['b', 4] }; }],
        ['Back ' + surname(x.q.name), surname(x.p.name) + ' will take it badly.', () => { x.mor(x.q, 1.5, 'Coach took my side'); x.mor(x.p, -2.5, 'Coach took sides'); x.v.side = 2; return { say: `You tell the room ${surname(x.q.name)} is right. ${surname(x.p.name)} walks out.`, go: ['b', 4] }; }],
        ['Make them room together', 'Could heal it. Could end in a hotel corridor.', () => { x.v.side = 0; return { say: 'Same room, same bus seat, same gym slot, for a month. You throw the key across the desk.', go: ['b', 4] }; }]] }),
    b: x => { if (x.v.side) { const s = x.v.side === 1 ? x.q : x.p; if (pers(s).tmp <= 9) { px(x.w, s).unhappy = true; x.all(-0.3, 'Camp divided'); return { say: `${s.name} has not let it go. There are two tables at lunch now.` }; } return { say: `${s.name} has quietly got on with it. The room respects that.` }; } if (x.r.chance(0.65)) { x.all(0.6, 'Room pulled together'); x.mor(x.p, 1.5, 'Made peace'); x.mor(x.q, 1.5, 'Made peace'); x.note(`${surname(x.p.name)} and ${surname(x.q.name)} went from not speaking to finishing each other's sentences.`); return { say: `${surname(x.p.name)} and ${surname(x.q.name)} turned up in matching shirts. Nobody will explain why. The room is better than it has been all year.` }; } x.mor(x.p, -1.5, 'Feud'); x.mor(x.q, -1.5, 'Feud'); return { say: `Hotel security was involved. The room experiment is over, and so is any chance of these two being friends.` }; } },

  mole: { w: 3, when: x => inSeason(x.w), cast: x => ({ who: x.r.pick(['asst', 'chair', 'agent', 'nobody']) }),
    a: x => ({ t: 'Someone is talking', x: `For the third week in a row, ${x.press.at} had your team list before the players did. ${x.press.n} will not say where it came from, but ${he(x.press)} was smiling.`, def: 2,
      ch: [['Set a trap', 'Give different people different team lists.', () => ({ say: 'Four versions of the team. Four people. One of them is about to be very embarrassed.', go: ['b', 2] })],
        ['Ask the room straight out', 'Honest, and it puts everyone on edge.', () => { x.all(-0.4, 'Accused of leaking'); return x.r.chance(0.4) ? { say: 'Silence. Then a cough from the back of the room.', go: ['b', 1] } : { say: 'Nobody says a word. The leaks stop, though.' }; }],
        ['Shrug it off', 'It is only a team list.', () => ({ say: 'You have bigger problems. The leaks carry on for a while and then dry up.' })]] }),
    b: x => { const k = x.v.who, a = STAFF.head(x.w, 'asst'); if (k === 'asst' && a) return { t: `It was ${a.n || a.name}`, x: `The version in ${x.press.at} is the one you gave ${a.name}, your assistant. ${a.name} says it was "background, not a leak".`, def: 1, ch: [['Sack on the spot', 'The post is empty until you hire.', () => { STAFF.fire(x.w, a.id); x.conf(1); x.note(`Caught ${a.name} leaking team lists.`); const rv = rivalBench(x); return { say: `${a.name} is gone by lunchtime.${rv ? ' "You\'ll be hearing from me."' : ''}`, go: rv ? ['c', 5] : null, v: { nm: a.name } }; }], ['One last chance', 'Good assistants are hard to find.', () => { a.a = Math.min(20, a.a + 1); return { say: `${a.name} has been first through the gate every day since. Guilt is a great motivator.` }; }], ['Use it', 'Feed the paper nonsense from now on.', () => { x.press && (x.w.uni.cast.press.rel = -2); x.fans(3); return { say: `${x.press.at} runs with your halfback at prop. The players have it printed and framed.` }; }]] };
      if (k === 'chair') { x.conf(4); x.note(`Found out the leak was ${x.chair.n}.`); return { say: `The trap worked too well. The leak is ${x.chair.n}, who "only mentioned it over lunch". Neither of you will speak of this again, and ${he(x.chair)} is suddenly very supportive.` }; }
      if (k === 'agent') { x.all(0.3, 'Leak plugged'); return { say: 'It was a player agent with a very loud speakerphone. The players find this funnier than you do.' }; }
      return { say: 'All four versions turned up in the paper. Either everyone is leaking or somebody has the photocopier code.' }; },
    c: x => { const id = rivalBench(x); if (!id) return { say: `${x.v.nm} has taken a job in television.` }; UNI.installCoach(x.w, id, { n: x.v.nm, g: 'M', rel: -5, tm: 'needle', st: x.r.pick(['fox', 'wall', 'mad']) }); x.media(`${x.w.clubs[id].short} hand top job to ${x.v.nm}, sacked by ${x.uc.short}`); x.note(`${x.v.nm} took over at ${x.w.clubs[id].name}, with a point to prove against you.`); return { say: `${x.v.nm}, who you sacked, is the new head coach of ${x.w.clubs[id].name}. ${cap1(x.r.pick(['the first interview mentions you twice', 'the fixture is already circled', 'nobody is wishing you luck']))}.` }; } },

  protege: { w: 3, cast(x) { const a = STAFF.head(x.w, 'asst'); return a && a.a >= 9 && { nm: a.name, sid: a.id }; },
    a: x => ({ t: `${x.v.nm} has had an offer`, x: `Your assistant has been sounded out about a head coaching job. ${x.v.nm} wants your advice, or maybe your blessing.`, def: 2,
      ch: [['Give your blessing', 'You lose an assistant and gain a friend on a rival bench.', () => { const s = STAFF.ensure(x.w); s.list = s.list.filter(y => y.id !== x.v.sid); const id = rivalBench(x, true); if (id) { UNI.installCoach(x.w, id, { n: x.v.nm, g: 'M', rel: 4, tm: 'gent', st: 'mate', a: 13 }); x.media(`${x.w.clubs[id].short} name ${x.v.nm} head coach`); x.note(`Your assistant ${x.v.nm} became head coach of ${x.w.clubs[id].name}.`); } return { say: `${x.v.nm} is ${id ? `the new coach of ${x.w.clubs[id].name}` : 'off to coach overseas'}. "Everything I know, I pinched from you." You need a new assistant.` }; }],
        ['Offer a pay rise and more say', 'Costs money. Keeps the band together.', () => { const s = STAFF.ensure(x.w), a = s.list.find(y => y.id === x.v.sid); if (a) { a.wage = Math.round(a.wage * 1.3 / 1000) * 1000; a.a = Math.min(20, a.a + 2); } return { say: `${x.v.nm} is running the attack now, and the extra responsibility suits ${x.r.pick(['the whole staff', 'everyone'])}.` }; }],
        ['Say it is too soon', 'Honest. May not be welcome.', () => { const a = STAFF.ensure(x.w).list.find(y => y.id === x.v.sid); if (x.r.chance(0.5)) { if (a) a.a = Math.max(4, a.a - 3); return { say: `${x.v.nm} stays, but something has gone out of ${x.v.nm.split(' ')[0]}'s work.` }; } if (a) a.a = Math.min(20, a.a + 1); return { say: `${x.v.nm} thinks about it overnight and agrees. "One more year with you."` }; }]] }) },

  takeover: { w: 2, once: 1, cast: x => ({ buyer: x.r.pick([['a mining billionaire', 1], ['a streaming company', 0.6], ['a consortium of former players', 0.75], ['a property developer', 0.4], ['a crypto founder', 0.2]]) }),
    a: x => { x.open(() => x.media(`${x.uc.short} in sale talks with ${x.v.buyer[0]}`)); return { t: 'The club might be sold', x: `${cap1(x.v.buyer[0])} wants to buy ${x.uc.name}. ${x.chair.n} is against it. The members vote next month, and both sides want to know where the coach stands.`, def: 2,
      ch: [['Back the sale', 'New money, if it is real. ' + x.chair.n + ' will not forget.', () => { x.v.s = 1; x.conf(-4); return { say: 'You tell the cameras the club needs to think bigger.', go: ['b', 4] }; }],
        ['Stand with ' + x.chair.n, 'Loyalty has its rewards. Usually.', () => { x.v.s = -1; x.conf(5); return { say: `${x.chair.n} shakes your hand for slightly too long.`, go: ['b', 4] }; }],
        ['Stay out of it', 'You coach football.', () => { x.v.s = 0; return { say: '"I pick the team. That\'s hard enough."', go: ['b', 4] }; }]] }; },
    b: x => { const sold = x.r.chance(0.5 + x.v.s * 0.12); if (!sold) { if (x.v.s > 0) { x.conf(-6); return { say: `The members vote no, narrowly. ${x.chair.n} is still the chair, and has a good memory.` }; } x.conf(3); return { say: `The members vote no. ${x.chair.n} stays, and the anthem at the next home game is very loud.` }; }
      const old = x.chair.n, r = x.r, real = r.chance(x.v.buyer[1]), g = r.chance(0.35) ? 'F' : 'M'; x.w.uni.cast.chair = { n: r.pick(g === 'F' ? ['Victoria Lang', 'Priya Raman', 'Helen Marchetti', 'Dana Whitlock'] : ['Marcus Vale', 'Theo Kastrinos', 'Desmond Pike', 'Anton Krige']), g, k: r.pick(['ruthless', 'showman', 'patient', 'miser']) };
      const nc = x.w.uni.cast.chair; if (real) { const m = x.cash(4000000); x.fans(8); x.uc.rep = Math.min(20, (x.uc.rep || 12) + 2); x.conf(x.v.s > 0 ? 8 : x.v.s < 0 ? -8 : 0); x.note(`The club was sold to ${x.v.buyer[0]}. ${nc.n} replaced ${old}.`); return { say: `Sold. ${old} clears the office and ${nc.n} moves in with ${m} and a five-year plan. ${UNI.CHAIRS[nc.k][0]}, by reputation.` }; }
      const m = x.cash(-900000); x.fans(-10); x.note(`The club was sold to ${x.v.buyer[0]}, and the money never arrived.`); return { say: `Sold, and then the first payment does not arrive. ${nc.n} promises it is "a paperwork thing". The club is ${m} worse off and the fans are livid.` }; } },

  heritage: { w: 2.5, when: x => inSeason(x.w), cast: () => ({}),
    a: x => ({ t: 'Take a game to the bush?', x: x.r.pick([`A country council wants to host one of your home games. The ground holds a fraction of ${x.uc.ground}, but the whole town will be there.`, `The club's old suburban ground turns a hundred this year. The members want one last game on it, hill and all.`]), def: 1,
      ch: [['Do it', `Costs about ${x.show(150000)} in gate money. The fans will never forget it.`, () => { x.cash(-150000); x.fans(12); x.all(0.3, 'Heritage game'); x.note('Took a home game back to where the club came from.'); return { say: 'Kids on shoulders, a queue for the pies and a brass band that only knows two songs. Everyone who was there will tell you they were there.' }; }],
        ['Stay at ' + x.uc.ground, 'The board prefers full tills.', () => { x.conf(1); x.fans(-3); return { say: 'The accountants are delighted. The letters page is not.' }; }]] }) },

  sponsor: { w: 2.5, cast: x => ({ k: x.r.pick(['a betting company', 'an energy drink nobody can finish', 'a payday lender', 'a cryptocurrency exchange']) }),
    a: x => ({ t: 'A sponsor with baggage', x: `${cap1(x.v.k)} will pay ${x.show(700000)} to put its logo on the sleeve. ${x.chair.n} wants to know if the football side has any objection.`, def: 1,
      ch: [['Take the money', 'Cash now. Some fans will hate it.', () => { const m = x.cash(700000); x.fans(-7); return { say: `${m} lands in the account. The new jersey is trending, not in a good way.`, go: ['b', 7] }; }],
        ['Turn it down', 'The fans will respect it. The board, less so.', () => { x.fans(8); x.conf(-3); return { say: `"There are things this jersey doesn't need." The supporters' club sends a cake.`, go: x.r.chance(0.35) ? ['c', 4] : null }; }]] }),
    b: x => x.r.chance(0.35) ? (x.cash(-300000), x.fans(-3), x.media(`${x.uc.short} sponsor under investigation`), { say: `Your sleeve sponsor is under investigation and has stopped paying. The club is out ${x.show(300000)} and is unpicking logos.` }) : { say: 'The sleeve sponsor has renewed its interest and the fuss has died down. It usually does.' },
    c: x => { const m = x.cash(450000); return { say: `A family-owned business read about you knocking back the last sponsor and has offered ${m} instead. ${x.chair.n} pretends this was the plan.` }; } },

  wager: { w: 3, when: x => inSeason(x.w), cast(x) { const c = best(x.sq).slice(0, 12); return { pid: x.r.pick(c).id, bet: x.r.pick(['you shave your head', 'you sing at the end-of-season dinner', 'you run the hill session with them', 'you wear the mascot suit for warm-up']) }; },
    a: x => ({ t: 'The players have a proposal', x: `${x.p.name} speaks for the group: win three of the next four and ${x.v.bet}.`, def: 1,
      ch: [['You\'re on', 'A lift now. A bigger one if they win it.', () => { x.mark(); x.all(0.5, 'A bet with the coach'); return { say: 'The deal is written on the whiteboard and signed by everyone, including the bus driver.', go: ['b', 4] }; }],
        ['Raise it: win all four', 'All or nothing.', () => { x.mark(); x.v.all = 1; x.all(0.8, 'A bet with the coach'); return { say: 'A roar goes up. Someone has already bought clippers.', go: ['b', 4] }; }],
        ['Get back to work', 'Professional. A bit joyless.', () => { x.all(-0.3, 'Coach killed the mood'); return { say: 'The whiteboard is wiped.' }; }]] }),
    b: x => { const s = x.since(); if (s.g < 4 && !x.v.wait) { x.v.wait = 1; return { say: null, go: ['b', 1] }; } if (s.w >= (x.v.all ? 4 : 3)) { x.all(x.v.all ? 1.6 : 1, 'Won the bet'); x.fans(5); x.note(`Lost a bet to your players, so ${x.v.bet.replace('you ', 'you had to ')}. Worth it.`); return { say: `${s.w} wins. A deal is a deal, so ${x.v.bet}. The video has more views than the match highlights.` }; } return { say: `${s.w} from ${s.g}. The bet is off, and ${x.p.name} has quietly taken the whiteboard down.` }; } },

  crew: { w: 2, once: 1, cast: () => ({}),
    a: x => ({ t: 'Cameras in the sheds', x: `A production company wants to follow the club all season: "no script, no veto". They will pay ${x.show(500000)}.`, def: 1,
      ch: [['Let them in', 'Money and fame. No control over the edit.', () => { x.cash(500000); x.v.in = 1; return { say: 'There is a microphone in the ceiling of the sheds. The props have started doing their hair.', go: ['b', 9] }; }], ['Keep the doors shut', 'What is said in the sheds stays there.', () => { x.all(0.4, 'Coach protected the sheds'); return { say: 'The players are relieved. Most of them.' }; }]] }),
    b: x => { const s = x.r.next(); if (s < 0.4) { x.fans(12); x.note('A half-time speech of yours went around the world.'); return { say: 'Your half-time speech has been watched four million times. Schoolteachers are quoting it. You have no memory of saying any of it.' }; } if (s < 0.75) { const p = x.r.pick(best(x.sq).slice(0, 12)); x.mor(p, -2.5, 'Embarrassed on television'); return { say: `The trailer shows you telling the staff that ${p.name} "wouldn't tackle a birthday cake". ${cap1(phe(p))} has seen it. So has everybody else.` }; } x.conf(-3); return { say: `Episode one is mostly ${x.chair.n} arguing about parking. ${cap1(he(x.chair))} blames you.` }; } },

  bug: { w: 2.5, when: x => inSeason(x.w), cast(x) { const c = x.sq.filter(available).sort(() => x.r.next() - 0.5).slice(0, x.r.int(5, 9)); return c.length >= 5 && { ids: c.map(p => p.id) }; },
    a: x => { const n = x.v.ids.length, ps = x.v.ids.map(i => x.w.players[i]).filter(Boolean); return { t: 'Half the squad is in bed', x: `A stomach bug has gone through the place. ${n} players are down, including ${ps[0]?.name || 'your captain'}, and there is a game in three days.`, def: 0,
      ch: [['Send everyone home', 'The sick recover. Nobody trains.', () => { x.fit(ps, -10); x.fit(x.sq.filter(p => !ps.includes(p)), 3); return { say: 'The car park is empty by ten. You prepare for the match over video call.' }; }], ['Train through it', 'Some will cope. Others will catch it.', () => { x.fit(ps, -16); const more = x.r.chance(0.5); if (more) x.fit(x.sq, -6); return { say: more ? 'It spreads. The physio is last seen running for the door.' : 'They tough it out, pale and proud.' }; }], ['Blame the caterer', 'Morale matters.', () => { x.fit(ps, -12); x.all(0.4, 'Caterer sacked'); return { say: 'The caterer is let go to a standing ovation. The bug, it turns out, came from the kids\' swimming class.' }; }]] }; } },

  cult: { w: 3, when: x => inSeason(x.w) && played(x.w) >= 2, cast(x) { const sh = new Set((x.uc.sheet || []).slice(0, 13)); const c = x.sq.filter(p => !sh.has(p.id) && available(p) && rating(p) >= 8); return c.length && { pid: x.r.pick(c).id }; },
    a: x => ({ t: `The cult of ${x.p.name}`, x: `Nobody knows how it started, but there are ${x.r.pick(['masks of', 'songs about', 'T-shirts with', 'a petition for'])} ${x.p.name} in the crowd. ${x.w.uni.cast.fans[0]} has asked every day for a fortnight: when does ${phe(x.p)} start?`, def: 2,
      ch: [['Give the people what they want', 'Play ' + phim(x.p) + ' in the next three weeks.', () => { x.v.g = x.p.ss?.y === x.w.season ? x.p.ss.g : 0; x.mor(x.p, 2, 'Cult hero'); x.fans(5); return { say: `You wink at the camera. The internet does the rest. Now ${phe(x.p)} has to actually play.`, go: ['b', 4] }; }], ['Play along, pick on merit', 'Harmless fun.', () => { x.fans(2); x.mor(x.p, 0.6, 'Cult hero'); return { say: `${x.p.name} signs masks of ${phis(x.p)} own face for an hour.` }; }], ['Shut it down', 'A first-grade club is not a circus.', () => { x.fans(-4); x.conf(1); x.mor(x.p, -1, 'Fun stopped'); return { say: 'The masks are confiscated at the gate. They are worth more now.' }; }]] }),
    b: x => { const g = (x.p.ss?.y === x.w.season ? x.p.ss.g : 0) - x.v.g; if (g <= 0) { x.fans(-7); return { say: `You winked at the camera and never picked ${x.p.name}. The masks are now of you, and they are not kind.` }; } if (x.r.chance(0.5)) { x.better(x.p, 0.8); x.fans(8); x.note(`${x.p.name} went from joke to folk hero.`); return { say: `It stopped being a joke. ${x.p.name} is playing out of ${phis(x.p)} skin, and the song has a second verse.` }; } x.fans(3); return { say: `${x.p.name} did fine. Not a star, but nobody who was there cares.` }; } },

  lastchance: { w: 3, cast(x) { return { age: x.r.int(24, 28), why: x.r.pick(['walked away from the game at 21 to work on a fishing boat', 'was the best junior in the country until two knee reconstructions', 'has been playing park football under another name', 'spent three years in a touring band']) }; },
    a: x => { const r = rng(`${x.w.seed}|lastchance|${x.v.age}|${x.v.why}`), pos = r.pick(['FB', 'CE', 'FE', 'HB', 'SR', 'PR', 'LK']); const nm0 = x.v.nm || (x.v.nm = genPlayer(r, { pos, gender: x.uc.gender, region: x.uc.region, clubId: 'FA', ca: 10, pa: 11, age: x.v.age, season: x.w.season }).name); x.v.pos = pos;
      return { t: `${nm0} wants one more go`, x: `${nm0}, ${x.v.age}, ${x.v.why}. Now ${x.uc.gender === 'F' ? 'she' : 'he'} is at your front gate with a pair of boots, asking for a trial.`, def: 1,
      ch: [['Give the kid a contract', 'Minimum money, reserve grade. You will find out in a few weeks.', () => { const hit = x.r.next(), base = 9.5 + (x.uc.rep || 12) * 0.2 + (x.uc.level || 0), ca = clamp(Math.round(base + (hit > 0.75 ? 2.5 : hit > 0.35 ? 0 : -3)), 5, 16); const p = genPlayer(x.r, { pos, gender: x.uc.gender, region: x.uc.region, clubId: x.w.userClub, ca, pa: ca + 1, age: x.v.age, season: x.w.season }); Object.assign(p, { name: nm0, morale: 17, fitness: 72, injury: null, susp: null, isFiller: false, isRegen: true }); p.contract = { clubId: x.w.userClub, ends: x.w.season + 1, grade: 'cup', wage: 60000 * (SCALE[x.uc.fk] || 1) }; x.w.players[p.id] = p; x.v.nid = p.id; x.v.hit = hit; return { say: `${nm0} signs on the bonnet of your car. Look in your squad list.`, go: ['b', 4] }; }], ['Wish them well', 'You are not a charity.', () => ({ say: `${nm0} nods, shoulders the bag and walks back to the station.`, go: x.r.chance(0.3) ? ['c', 7] : null })]] }; },
    b: x => { const p = x.w.players[x.v.nid]; if (!p || p.contract.clubId !== x.w.userClub) return { say: null }; if (x.v.hit > 0.75) { x.note(`Took a punt on ${p.name} at the front gate. Best decision of the year.`); x.media(`Who is ${p.name}? ${UNI.own(x.uc.short)} gate-crasher turns heads`); x.fans(5); return { say: `${p.name} is the real thing. Rated ${rating(p)} already, and still remembering how good ${phe(p)} was.` }; } if (x.v.hit > 0.35) return { say: `${p.name} is a decent reserve-grader and the most popular person in the building.` }; return { say: `The body has gone. ${p.name} knows it too, and thanks you for the chance. ${cap1(phe(p))} would like to stay on and help with the juniors.` }; },
    c: x => { const id = x.r.pick(x.w.comps.find(c => c.id === x.uc.comp).clubs.filter(i => i !== x.w.userClub)); x.media(`${x.w.clubs[id].short} unearth ${x.v.nm}, turned away by ${x.uc.short}`); x.conf(-1.5); x.fans(-3); return { say: `${x.v.nm}, who you sent away, has signed with ${x.w.clubs[id].name}. The story mentions you by name.` }; } },

  brothers: { w: 2.5, once: 1, cast: x => ({ s: x.r.int(1, 9999) }),
    a: x => { const r = rng(`${x.w.seed}|bros|${x.v.s}`), kin = x.uc.gender === 'F' ? 'sisters' : 'brothers', mk = hi => { const pa = hi ? r.int(16, 19) : r.int(8, 12); return { pos: r.pick(['FB', 'HB', 'CE', 'SR', 'HK', 'FE']), ca: r.int(6, 9), pa }; }; const flip = r.chance(0.5), A = mk(flip), B = mk(!flip);
      const add = o => { const p = genPlayer(r, { ...o, gender: x.uc.gender, region: x.uc.region, clubId: x.w.userClub, age: 17, kind: 'regen', season: x.w.season }); Object.assign(p, { morale: 14, fitness: 95, injury: null, susp: null }); p.contract.wage = 0; x.w.players[p.id] = p; return p; };
      const two = (a, b) => { const p = add(a), q = add(b); q.name = `${q.name.split(' ')[0]} ${surname(p.name)}`; return [p, q]; };
      return { t: `Two ${kin}, one spot`, x: `Every club wants the ${kin} from the local high school. They come as a pair, but your recruiter is certain only one of them will make it. ${cap1(x.r.pick(['nobody agrees on which', 'ask three scouts and you get three answers', 'their own mother will not say which']))}.`, def: 2,
      ch: [['Sign the quiet one', 'Trust the training reports.', () => { const p = add(A); return { say: `${p.name} joins your academy. The other signs with a rival. In five years you will know.`, note: `Chose ${p.name} and let the other one go.` }; }], ['Sign the loud one', 'Trust the highlights.', () => { const p = add(B); return { say: `${p.name} joins your academy, talking. The other signs with a rival. In five years you will know.`, note: `Chose ${p.name} and let the other one go.` }; }], ['Sign both', `Costs ${x.show(200000)}. Nobody gets separated.`, () => { x.cash(-200000); const [p, q] = two(A, B); return { say: `${p.name} and ${q.name} both join your academy. Their mother has your number, and uses it.` }; }]] }; } },

  armband: { w: 3, cast(x) { const c = x.sq.filter(p => p.age >= 22).sort((a, b) => b.attr.lead - a.attr.lead).slice(0, 3); const y = best(x.sq.filter(p => p.age <= 25 && !c.includes(p)))[0]; return c.length >= 2 && y && { pid: c[0].id, qid: c[1].id, zid: y.id }; },
    a: x => ({ t: 'Who leads this team?', x: `The leadership vote is a dead heat. ${x.p.name} has the respect, ${x.q.name} has the voice, and the younger players want ${x.z.name}, ${x.z.age}, who has said nothing at all.`, def: 0,
      ch: [[x.p.name, 'The safe choice.', () => pickCap(x, x.p, x.q, 0.8)], [x.q.name, 'Standards will rise. So will voices.', () => pickCap(x, x.q, x.p, 0.6)], [x.z.name, 'Too young, or right on time.', () => pickCap(x, x.z, x.p, 0.5, 1)]] }),
    b: x => { const p = x.w.players[x.v.cid]; if (!p) return { say: null }; if (x.r.chance(x.v.k)) { p.attr.lead = Math.min(20, p.attr.lead + 3); p.attr.comp = Math.min(20, p.attr.comp + 1); if (x.v.kid) x.better(p, 0.5); x.all(0.5, 'Good captain'); x.note(`${p.name} grew into the captaincy.`); return { say: `${p.name} stopped a training drill, sent everyone back to the start, and nobody argued. You chose well.` }; } x.mor(p, -1.5, 'Captaincy weighing heavily'); return { say: `The captaincy is sitting heavily on ${p.name}. ${cap1(phe(p))} is trying to do everyone's job.` }; } },

  flood: { w: 1.5, once: 1, when: x => inSeason(x.w), cast: () => ({}),
    a: x => ({ t: 'The town is under water', x: `The river broke its banks overnight. Some of your members have lost everything. ${x.r.pick(['The captain', 'The kit manager', 'The youngest player in the squad'])} asks whether training is really what you should be doing today.`, def: 0,
      ch: [['Shovels, not footballs', 'Tired legs this week. Worth more than a session.', () => { x.fit(x.sq, -7); x.all(1, 'Flood clean-up'); x.fans(15); x.note('The squad spent a week shovelling mud out of members\' homes.'); return { say: 'Mud to the knees for four days. A woman whose house you emptied turns up on Sunday with a tray of lamingtons and your captain cries.' }; }], ['Train, then help', 'A bit of both.', () => { x.fit(x.sq, -3); x.fans(6); x.all(0.4, 'Flood clean-up'); return { say: 'You finish at noon and head for the showgrounds with the club bus.' }; }], ['Donate the gate', `About ${x.show(250000)}.`, () => { x.cash(-250000); x.fans(9); return { say: `The whole gate goes to the relief fund. ${x.chair.n} signs the cheque without a word.` }; }]] }) },

  hitpiece: { w: 3, when: x => inSeason(x.w) && played(x.w) >= 3, cast: () => ({}),
    a: x => { x.open(() => x.media(`${x.press.at}: "Is this as good as it gets at ${x.uc.short}?"`, 'press')); return { t: `${x.press.n} has a go`, x: `Two thousand words in ${x.press.at}. ${x.press.n} says your selections are ${x.r.pick(['stubborn', 'bewildering', 'ten years out of date'])} and quotes "a senior figure". The players have all read it.`, def: 2,
      ch: [['Ban ' + him(x.press) + ' from the club', 'Feels wonderful. Makes an enemy.', () => { x.w.uni.cast.press.rel = -4; x.all(0.5, 'Coach stood up for us'); return { say: `The accreditation is withdrawn. ${x.press.n} frames the letter.`, go: ['war', 6] }; }], ['Invite ' + him(x.press) + ' to training', 'Let ' + him(x.press) + ' see how it works.', () => { x.w.uni.cast.press.rel = 3; return { say: `${x.press.n} lasts eleven minutes of the conditioning session and leaves with a notebook full of quotes.`, go: ['pal', 5] }; }], ['Say nothing', 'Win on Sunday instead.', () => ({ say: 'You fold the paper and leave it in the recycling, face down.' })]] }; },
    war: x => { if (x.r.chance(0.5)) { x.conf(-4); x.media(`${x.press.at}: inside the ${x.uc.short} bunker`, 'press'); return { say: `${x.press.n} has spent six weeks ringing everyone who ever left the club. Part one of three runs today.` }; } x.fans(4); return { say: `Every other outlet is enjoying the feud, and most of them are on your side. ${x.press.n} has asked for ${his(x.press)} pass back.` }; },
    pal: x => { x.conf(3); x.fans(3); x.media(`${x.press.n}: I was wrong about ${x.uc.short}`, 'press'); x.note(`Turned ${x.press.n} of ${x.press.at} from critic to believer.`); return { say: `"I was wrong," writes ${x.press.n}, in a column your ${x.r.pick(['mother', 'dentist', 'chair'])} has had laminated.` }; } },

  gamble: { w: 2.5, cast(x) { const c = best(x.sq.filter(p => p.injury && p.injury.weeks >= 6 && !/leave/i.test(p.injury.type))); return c[0] && { pid: c[0].id }; },
    a: x => ({ t: `A surgeon rings about ${x.p.name}`, x: `There is a new procedure for ${x.p.name}'s ${x.p.injury ? x.p.injury.type.toLowerCase() : 'injury'}. It could halve the recovery, or set ${phim(x.p)} back months. ${cap1(phe(x.p))} wants to try it.`, def: 1,
      ch: [['Let ' + phim(x.p) + ' do it', 'About two in three it works.', () => { if (!x.p.injury) return { say: `${x.p.name} is already back.` }; if (x.r.chance(0.66)) { x.p.injury.weeks = Math.max(1, Math.round(x.p.injury.weeks / 2)); x.mor(x.p, 1.5, 'Surgery worked'); return { say: `It worked. ${x.p.name} is ${x.p.injury.weeks} week${x.p.injury.weeks > 1 ? 's' : ''} away instead of double that.` }; } x.p.injury.weeks += 7; x.mor(x.p, -1.5, 'Surgery setback'); return { say: `Complications. ${x.p.name} is out for ${x.p.injury.weeks} more weeks, and nobody blames you out loud.` }; }], ['Stick to the plan', 'Boring medicine.', () => { x.mor(x.p, -0.4, 'Told to wait'); return { say: 'The club doctor looks relieved.' }; }]] }) },

  mindgames: { w: 4, when: x => { const f = inSeason(x.w) && userFixture(x.w); return f && !f.bye; }, cast(x) { const f = userFixture(x.w), id = f.home === x.w.userClub ? f.away : f.home, c = UNI.coachOf(x.w, id); return c && { opp: id, cn: c.n, cg: c.g }; },
    a: x => { const c = { g: x.v.cg }, o = x.w.clubs[x.v.opp]; const line = x.r.pick([`"They're a good side for sixty minutes. We'll be there for all eighty."`, `"I've watched the tape. I fast-forwarded most of it."`, `"Lovely club. They always make you feel welcome when you take the two points."`, `"I'd be worried too, if I had that bench."`]); x.open(() => x.media(`${x.v.cn} on ${x.uc.short}: ${line.replace(/"/g, '')}`, 'press'));
      return { t: `${x.v.cn} starts early`, x: `You play ${o.name} next, and their coach has been talking. ${line} Every microphone in town is now pointed at you.`, def: 0,
      ch: [['Laugh it off', 'No oxygen.', () => ({ say: '"Did he say something?"'.replace('he', he(c)) + ' Nobody gets a headline out of you.' })], ['Fire back', 'Lifts your players. Makes a rival.', () => { x.mark(); const rc = UNI.coachOf(x.w, x.v.opp); if (rc) rc.rel = clamp((rc.rel || 0) - 2, -5, 5); x.w.uni.riv[x.v.opp] = (x.w.uni.riv[x.v.opp] || 0) + 1; x.all(0.6, 'War of words'); return { say: `"${surname(x.v.cn)} has been coaching for years. One day it'll show." It is on every screen by dinner.`, go: ['b', 1] }; }], ['Pin it to the wall', 'Say nothing outside. Plenty inside.', () => { x.mark(); x.all(0.4, 'Something to prove'); return { say: 'It is on the dressing-room wall, laminated, at eye level for a prop.', go: ['b', 1] }; }]] }; },
    b: x => { const s = x.since(); if (!s.g) return { say: null }; if (s.w) { x.all(0.4, 'Shut them up'); x.fans(3); return { say: `${x.v.cn} shakes your hand after the loss, briefly.` }; } x.fans(-2); return { say: `${x.v.cn} wins, and is unbearable about it.` }; } },

  petproject: { w: 2.5, cast: () => ({}),
    a: x => { const r = rng(`${x.w.seed}|pet|${x.w.season}`), k = r.pick(['nephew', 'business partner\'s son', 'neighbour\'s kid']).replace('son', x.uc.gender === 'F' ? 'daughter' : 'son').replace('nephew', x.uc.gender === 'F' ? 'niece' : 'nephew'); return { t: `${x.chair.n} has found you a player`, x: `It is ${his(x.chair)} ${k}. "Terrific footballer. Just needs a chance." The recruitment staff have gone very quiet.`, def: 1,
      ch: [['Sign the kid', x.chair.n + ' will be delighted. Everyone else will notice.', () => { const pa = r.chance(0.15) ? 17 : 8; const p = genPlayer(r, { pos: r.pick(['WG', 'CE', 'HB']), gender: x.uc.gender, region: x.uc.region, clubId: x.w.userClub, ca: 6, pa, age: 18, kind: 'regen', season: x.w.season }); Object.assign(p, { morale: 15, fitness: 90, injury: null, susp: null }); p.contract.wage = 0; x.w.players[p.id] = p; x.conf(5); x.all(-0.3, 'Jobs for the family'); return { say: `${p.name} arrives in a very expensive car.${pa > 10 ? ' At training there is an awkward silence: the kid can play.' : ' At training there is an awkward silence.'}` }; }], ['No', 'Principle, at a price.', () => { x.conf(-4); x.all(0.4, 'Coach held the line'); return { say: `${x.chair.n} says ${he(x.chair)} understands. ${cap1(he(x.chair))} does not.` }; }]] }; } },

  camp: { w: 2.5, cast: () => ({}),
    a: x => ({ t: 'The performance staff have an idea', x: x.r.pick(['A week at altitude: thin air, no phones, one bathroom.', 'An army camp: two nights of no sleep and carrying logs.', 'A retreat with a breathing coach who used to be a lawyer.']) + ` It would cost ${x.show(90000)}.`, def: 1,
      ch: [['Book it', 'Could be the making of the year. Could be a hamstring epidemic.', () => { x.cash(-90000); const s = x.r.next(); if (s < 0.5) { x.all(1.2, 'Camp brought us together'); x.fit(x.sq, 6); x.note('The camp everyone laughed about turned the group into a team.'); return { say: 'They come back filthy, sunburnt and inseparable. Something happened on the last night that nobody will discuss.' }; } if (s < 0.8) { x.fit(x.sq, -6); return { say: 'They come back exhausted. It might pay off later. It will not pay off this week.' }; } const p = x.r.pick(x.sq.filter(available)); x.away(p, x.r.int(2, 4), 'Camp injury'); return { say: `${p.name} fell off the log. Out for ${p.injury.weeks} weeks.` }; }], ['Not this year', 'Save the money.', () => ({ say: 'The performance staff look at the brochure one last time.' })]] }) },

  uprising: { w: 5, when: x => (x.w.uni.fans ?? 55) < 34 && inSeason(x.w), cast: () => ({}),
    a: x => ({ t: 'The fans want a word', x: `There is a protest planned for the next home game. ${x.w.uni.cast.fans[0]} has printed the banners. The supporters' club has asked you, not the board, to come and explain yourself.`, def: 2,
      ch: [['Go, alone, and take questions', 'Two hours in a hall with no exits.', () => { const ok = x.r.chance(0.7); x.fans(ok ? 18 : 6); if (ok) x.note('Faced a hall full of angry fans and walked out with their backing.'); return { say: ok ? 'They shout for an hour. Then somebody asks about the halves, and it turns into the best football conversation you have had all year.' : 'Somebody throws a pie. You eat some of it. It helps, a bit.' }; }], ['Send tickets and an apology', `About ${x.show(60000)}.`, () => { x.cash(-60000); x.fans(8); return { say: 'Free entry for members next home game. The banners are smaller.' }; }], ['Focus on the football', 'Winning fixes everything.', () => { x.fans(-6); x.conf(-2); return { say: `The banners make the evening news. ${x.chair.n} asks if you have seen them.` }; }]] }) },

  record: { w: 2, when: x => inSeason(x.w) && played(x.w) >= 5, cast(x) { const c = x.sq.filter(p => p.ss?.y === x.w.season && p.ss.t >= 4).sort((a, b) => b.ss.t - a.ss.t)[0]; return c && { pid: c.id, t0: c.ss.t }; },
    a: x => ({ t: `${x.p.name} is chasing history`, x: `${x.v.t0} tries already. ${x.w.uni.cast.fans[1]} has worked out that ${x.p.name} could break the club record at this rate, and now the whole ground counts out loud. The others have started forcing passes to ${phim(x.p)}.`, def: 1,
      ch: [['Feed the beast', 'Great theatre. Bad for everyone else\'s mood.', () => { x.mor(x.p, 2, 'Chasing the record'); x.fans(5); x.p.form = Math.min(16, (x.p.form ?? 10) + 2); return { say: 'There is a counter on the scoreboard now.', go: ['b', 6] }; }], ['Team first', 'Records are for retirement.', () => { x.all(0.3, 'Team first'); return { say: `${x.p.name} says all the right things and practises ${phis(x.p)} celebration in the car park.`, go: ['b', 6] }; }]] }),
    b: x => { const t = (x.p.ss?.y === x.w.season ? x.p.ss.t : 0) - x.v.t0; if (t >= 4) { x.mor(x.p, 1, 'Record pace'); x.note(`${x.p.name} went on a run of ${t} tries in six weeks.`); return { say: `${t} more tries in six weeks. ${x.p.name} cannot walk down the street.` }; } return { say: `${t || 'No'} more tries in six weeks. The scoreboard counter has been quietly switched off.` }; } },
};
function pickCap(x, p, other, k, kid) { if (x.uc.tac) x.uc.tac.captain = p.id; x.mor(p, 2, 'Named captain'); x.mor(other, -1, 'Passed over as captain'); x.v.cid = p.id; x.v.k = k; x.v.kid = kid; x.media(`${p.name} named ${x.uc.short} captain`); return { say: `${p.name} is your captain.${kid ? ` At ${p.age}. ${cap1(phe(p))} asks if you are sure.` : ''}`, go: ['b', 6] }; }
// A bench for someone leaving your staff: an empty one, or the one under most pressure.
function rivalBench(x, any) {
  const u = x.w.uni, ids = x.w.comps.find(c => c.id === x.uc.comp).clubs.filter(id => id !== x.w.userClub);
  return ids.find(id => u.vac?.[id]) || ids.filter(id => (u.coaches[id]?.heat || 0) > (any ? 6 : 3)).sort((a, b) => u.coaches[b].heat - u.coaches[a].heat)[0] || (any ? null : x.r.pick(ids));
}

// ---------- the deck ----------
function deck(w, st) {
  const all = Object.keys(ARCS), round = st.cyc || 0, r = rng(`${w.seed}|deck|${round}`);
  const cards = all.slice().sort(() => r.next() - 0.5).slice(0, Math.ceil(all.length * 0.7)); // about a third of the arcs sit out each run through the deck
  if (cards.filter(k => !st.used.includes(k)).length < 4) { st.cyc = round + 1; st.used = st.used.filter(k => ARCS[k].once || st.act.some(a => a.k === k)); }
  return cards;
}
const gone = (w, s) => ['pid', 'qid', 'zid'].some(k => s.v[k] && w.players[s.v[k]]?.contract.clubId !== w.userClub);

function run(w, s, news) {
  const st = state(w);
  if (gone(w, s)) { finish(st, s, null); return; }
  const x = ctx(w, s, 'step'), res = ARCS[s.k][s.at](x);
  if (res.ch) {
    const pl = ensurePl(w);
    pl.events.push({ id: ++pl.eid, kind: 'story', sid: s.id, title: res.t, text: res.x, choices: res.ch.map(c => [c[0], c[1]]), def: res.def || 0, made: pl.gp, by: pl.gp + 2 });
    s.t = res.t; s.wait = 1; news.push(`A decision is waiting: ${res.t}${/[.?!]$/.test(res.t) ? '' : '.'}`); return;
  }
  settle(w, s, res, news);
}
function settle(w, s, res, news) {
  const st = state(w);
  if (res.v) Object.assign(s.v, res.v);
  if (res.note) UNI.note(w, 'story', res.note);
  if (res.say) { news?.push(res.say); s.last = res.say; }
  if (res.go) { s.at = res.go[0]; s.due = st.t + res.go[1]; s.wait = 0; } else finish(st, s, res.say);
}
function finish(st, s, say) { st.act = st.act.filter(a => a !== s); if (say && s.t) { st.past.unshift({ t: s.t, x: say, s: s.y }); st.past.length = Math.min(st.past.length, 12); } }

// Once a week. Moves running storylines on and may start a new one.
export function week(w) {
  const news = []; if (!w.userClub) return news;
  const st = state(w), pl = ensurePl(w), r = rng(`${w.seed}|stories|${w.season}|${w.round}|${w.week}|${st.t}`);
  st.t++;
  if (w.phase === 'finals' || w.phase === 'post') return news;
  for (const s of st.act.slice()) if (!s.wait && s.due <= st.t && pl.events.length < 3) run(w, s, news);
  const first = st.t >= 2 && !st.n;
  if (st.act.length < CONFIG.universe.maxStories && pl.events.length < 2 && st.t - st.last >= 2 && (first || r.chance(CONFIG.universe.storyChance))) {
    const cards = deck(w, st).filter(k => !st.used.includes(k)), opts = [];
    for (const k of cards) {
      const s = { id: st.n + 1, k, v: {}, at: 'a', due: st.t, y: w.season }, x = ctx(w, s, 'cast');
      if (ARCS[k].when && !ARCS[k].when(x)) continue;
      const v = ARCS[k].cast(x); if (v) opts.push([{ ...s, v }, ARCS[k].w]);
    }
    if (opts.length) { const s = r.weighted(opts); st.n++; st.used.push(s.k); st.act.push(s); st.last = st.t; run(w, s, news); }
  }
  return news;
}
// Your answer to a storyline decision. Returns the line to show.
export function choose(w, ev, idx) {
  const st = state(w), s = st.act.find(a => a.id === ev.sid);
  if (!s) return 'That moment has passed.';
  if (gone(w, s)) { finish(st, s, null); return 'It was overtaken by events.'; }
  const x = ctx(w, s, 'step'), step = ARCS[s.k][s.at](x), res = (step.ch[idx] || step.ch[0])[2]();
  settle(w, s, res, null);
  return res.say;
}
// Off-season: storylines tied to the season wrap up.
export function newSeason(w) { const st = state(w); st.act = st.act.filter(s => !s.wait); st.act.forEach(s => { s.due = Math.min(s.due, st.t + 2); }); }
export function reset(w) { const st = state(w); st.act = []; ensurePl(w).events = ensurePl(w).events.filter(e => e.kind !== 'story'); }
export const active = w => (w.uni?.st?.act || []).filter(s => s.t && !s.wait);
export const past = w => w.uni?.st?.past || [];
export const count = Object.keys(ARCS).length;
export const _arcs = ARCS;
