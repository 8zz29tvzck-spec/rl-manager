// What reporters ask after a match, what you can say back, and what each answer does.
// Questions come from what actually happened: the score, the run you are on, who played well, who is off contract.
// Effects are plain data, so the text under each answer and the result always match. No DOM here.
// Memory of recent lines lives in w.pl.tone: { k, n: how often you repeated a line, u: recently used texts }.
import { MORE, TOPICS } from './data/pressmore.js?v=20261224183736';
import { CONFIG } from './config.js?v=20261224183736';
import { rng } from './rng.js?v=20261224183736';
import { ensurePl, noteMood } from './pers.js?v=20261224183736';
import { squadOf, rating } from './club.js?v=20261224183736';
import { ladderOf, posIn } from './season.js?v=20261224183736';
import * as UNI from './universe.js?v=20261224183736';
import { isDerby } from './hooks.js?v=20261224183736';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
const num = v => `${v > 0 ? '+' : '−'}${Math.abs(r1(v))}`;
export const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');

// ---------- effects ----------
// [kind, value, target]: mor (player id), grp (list of ids, with a name), sq (everyone but juniors), conf (board), fans.
const seniors = w => squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior');
export function applyFx(w, fx, label) {
  for (const [k, v, t] of fx || []) {
    if (k === 'conf' && w.board) w.board.conf = clamp(w.board.conf + v, 0, 100);
    else if (k === 'fans' && w.uni) w.uni.fans = clamp((w.uni.fans ?? 55) + v, 0, 100);
    else for (const p of k === 'mor' ? [w.players[t]] : k === 'grp' ? t.map(id => w.players[id]) : k === 'sq' ? seniors(w) : []) {
      if (!p) continue;
      p.morale = clamp(r1(p.morale + v), 1, 20); noteMood(w, p, label, v);
    }
  }
}
export function describe(w, fx) {
  const out = (fx || []).filter(x => r1(x[1])).map(([k, v, t, name]) => (k === 'conf' ? `Board confidence ${num(v)}` : k === 'fans' ? `Fans ${num(v)}` : k === 'sq' ? `Whole squad morale ${num(v)}` : k === 'mor' ? `${w.players[t]?.name} morale ${num(v)}` : `${name[0].toUpperCase() + name.slice(1)} (${t.length}) morale ${num(v)}`));
  return out.length ? `${out.join('. ')}.` : 'No effect.';
}

// ---------- saying the same thing every week ----------
const toneOf = w => { const pl = ensurePl(w); return pl.tone || (pl.tone = { k: '', n: 0 }); };
export const wornBy = (w, choice) => { const t = toneOf(w), W = CONFIG.board.wear; return W[Math.min(W.length - 1, t.k === choice ? t.n : 0)]; };
export function said(w, k) { const t = toneOf(w); Object.assign(t, t.k === k ? { n: t.n + 1 } : { k, n: 1 }); }
// A line that has not been heard for a while, if there is one.
function fresh(w, r, tag, list) {
  const t = toneOf(w), u = t.u || (t.u = []), free = list.map((x, i) => i).filter(i => !u.includes(tag + i)), i = r.pick(free.length ? free : list.map((x, j) => j));
  t.u = [tag + i, ...u.filter(x => x !== tag + i)].slice(0, 160); return list[i];
}

// What each kind of answer does. x: the facts of the match.
const TONE = {
  praise: x => [['grp', 0.6, x.played, 'everyone who played'], ...(x.m <= 0 ? [['conf', -1]] : [])],
  demand: x => [['conf', 1.5], ...(x.low.length ? [['grp', -0.6, x.low, 'players who struggled']] : [])],
  fix: x => [['conf', 1], ...(x.low.length ? [['grp', -0.3, x.low, 'players who struggled']] : [])],
  calm: () => [],
  blame: () => [['conf', 1]],
  star: x => [['mor', 1.2, x.star.id], ['grp', -0.1, x.played.filter(i => i !== x.star.id), 'the others who played']],
  shield: x => [['mor', 1.2, x.worst.id], ['conf', -0.5]],
  call: x => [['mor', -1.5, x.worst.id], ['conf', 1.5]],
  ref: x => [['grp', 0.4, x.played, 'everyone who played'], ['conf', -1.5]],
  fans: () => [['fans', 2]],
  joke: () => [['fans', 1]],
  kids: x => [['grp', 0.7, x.kids, 'players 22 and under who played']],
  bold: () => [['fans', 2], ['sq', 0.2], ['conf', -1]],
  want: x => [['mor', 1.2, x.deal.id]],
  value: x => [['conf', 1.5], ['mor', -1, x.deal.id]],
};
const OK = { star: x => x.star, shield: x => x.worst, call: x => x.worst, kids: x => x.kids.length, want: x => x.deal, value: x => x.deal };

// ---------- the questions ----------
// id: [weight, when, questions, answers]. {o} opponent, {c} your club, {S}/{s} best player, {L}/{l} worst, {D}/{d} off contract, {n} run, {p} ladder place.
const Q = {
  big: [3, x => x.m >= 13, ['That was a dominant display against {o}. Is this side a genuine contender?', '{f} points on {o}. Is that as good as you can play?', 'You never looked like losing that. When did you know?'],
    { praise: ['Credit to the players. They did everything we asked.', 'I just enjoyed watching it. They earned that.'], demand: ['We can be a lot better. I want more next week.', 'We took our foot off. Good sides do not do that.'], joke: ['When the bus turned up on time. We never do that.', 'I will know when I stop feeling sick. Try me on Tuesday.'] }],
  bigstar: [2.5, x => x.m >= 13 && x.star, ['{S} ran the show today. How good can {s} be?', 'Everyone will be talking about {S}. What did you see?'],
    { star: ['{s} was the best player on the ground by a distance.', 'I would pay to watch {s} play like that.'], praise: ['{s} will tell you it was the other sixteen who made it easy.', 'It starts with the forwards. {s} knows that.'], calm: ['Ask me at the end of the season.', 'One good game. {s} knows there is another next week.'] }],
  tight: [2.5, x => x.m > 0 && x.m < 13, ['A tight one against {o}. What got you over the line?', '{f}–{a}. How did you hold on?', 'You had to work for that one against {o}. What does it say about the group?'],
    { praise: ['They kept turning up for each other. That is all I ask.', 'Effort. Nobody looked for a way out.'], fix: ['We made it hard for ourselves. There is plenty to work on.', 'We won it, and we will still be watching some ugly tape on Monday.'], calm: ['Two points. We move on.', 'They do not ask how, they ask how many.'] }],
  ugly: [2.5, x => x.m > 0 && x.f <= 18, ['Not your prettiest win. Are you happy with that?', 'Only {f} points today. Is the attack a worry?'],
    { praise: ['I loved it. We defended like it mattered.', 'You win some with the ball and some without it. That was all heart.'], demand: ['No. We left points out there and I have told them so.', 'I am happy with the ladder. I am not happy with the footy.'], joke: ['If you want pretty, the ballet is on at the Opera House.', 'My mum called it ugly too, and she likes me.'] }],
  come: [5, x => x.m > 0 && x.htU < x.htT, ['You were behind {hu}–{ht} at half-time. What did you say in the sheds?', 'That looked gone at the break. Where did the second half come from?'],
    { praise: ['Not much. They sorted it out themselves.', 'They looked around the room and decided. I only held the door.'], blame: ['I told them I had the plan wrong, and we changed it.', 'The first half was my doing. The second half was theirs.'], demand: ['I would rather not need a comeback. We start games too slowly.', 'We cannot keep giving sides a head start.'] }],
  shut: [4, x => x.m > 0 && x.a <= 8, ['Only {a} points against. Is defence the story of this side?', '{o} barely had a look. How pleased are you with the defence?'],
    { praise: ['Defence is attitude, and theirs was outstanding.', 'They scrambled for each other all day. You cannot coach that.'], star: ['Watch {s} without the ball. That is where it starts.', '{s} set the standard and the rest had to follow.'], calm: ['It was good. We will need it again next week.', 'They will find holes if we stop working.'] }],
  streak: [4, x => x.run >= 3, ['That is {n} wins in a row. How far can this go?', '{n} straight. Are people allowed to get excited now?'],
    { fans: ['Our fans can dream as big as they like. They have waited long enough.', 'Get excited. Bring a friend next week.'], demand: ['Streaks end when you start counting them. Back to work.', 'We have not won anything yet, and I will remind them.'], praise: ['They have earned every one of them.', 'This group likes winning together. It shows.'] }],
  top: [3, x => x.m > 0 && x.pos <= 4 && x.gp >= 6, ['You are sitting {p}. Is this a premiership side?', '{p} on the ladder. Has the target changed?'],
    { bold: ['Yes. Why would I say anything else?', 'We are here to win it. I am not going to whisper it.'], calm: ['Nobody hands out trophies this week.', 'I look at the ladder when it stops moving.'], praise: ['That is down to the players. They have been terrific.', 'They work as hard as any group I have had.'] }],
  upset: [5, x => x.m > 0 && x.opos && x.pos - x.opos >= 5, ['Not many people picked you today. Did you?', '{o} were well above you on the ladder. What did you see that we did not?'],
    { praise: ['I did. More importantly, they did.', 'They read everything you write. Keep it up.'], bold: ['I expected it, and I expect it again.', 'Nobody should be surprised by us any more.'], calm: ['It is one game against a very good side.', 'They had an off day. We were ready for it.'] }],
  fade: [4, x => x.m > 0 && x.htU - x.htT >= 10 && x.m <= 8, ['You were cruising at half-time and nearly lost it. What happened?', 'From {hu}–{ht} up to hanging on. Is fitness an issue?'],
    { demand: ['We switched off, and that is not acceptable.', 'Some of them thought it was over. We will be talking about that.'], praise: ['They hung on when it got hard. I will take that.', '{o} are a good side. We held them when it counted.'], blame: ['I used the bench badly. That one is mine.', 'I made my changes too early. I will wear it.'] }],
  kid: [4, x => x.m > 0 && x.kids.length >= 2, ['{k} of your side are 22 or under. Is the future here already?', 'The young ones stood up today. How do you keep their feet on the ground?'],
    { kids: ['They were terrific. They do not know what they are not meant to do yet.', 'I would pick them again tomorrow. They earned it.'], calm: ['They carry the gear bags on Monday like always.', 'We keep the phones away from them for a day.'], demand: ['They have shown us they can do it. Now they have to do it every week.', 'Age is not an excuse here, and it is not a prize either.'] }],
  derby: [5, x => x.derby, ['Derby day. Does this one mean more?', 'You and {o} do not like each other. How heated did it get?'],
    { fans: ['It means everything to our people, so it means everything to us.', 'You heard that crowd. You tell me.'], calm: ['It is worth the same as any other game.', 'We shook hands. Most of us, anyway.'], joke: ['I have an auntie who follows {o}. Christmas is ruined either way.', 'It was very polite. Nobody bit anybody.'] }],
  final: [9, x => x.final && x.m > 0, ['You are still alive in the finals. What is the mood in there?', 'Finals footy, and you got it done. What was the difference?'],
    { praise: ['They were calm. I was the only one panicking.', 'They wanted it for each other. You could see it.'], demand: ['The job is not done. Nobody celebrates in the middle.', 'We have not won anything. Recovery starts tonight.'], bold: ['We believe we can win the whole thing.', 'I would not want to play us next week.'] }],
  draw: [9, x => x.m === 0, ['A draw with {o}. A point gained or a point lost?', '{f}-all. How do you sum that up?'],
    { praise: ['A point gained. They never stopped.', 'I am proud of them. That was a hard afternoon.'], demand: ['A point lost. We had it in our hands.', 'We had enough chances to win two of those.'], joke: ['Ask my family. I have been told to stop shouting about it.', 'One point is better than a lecture from my chair.'] }],
  close: [3, x => x.m < 0 && x.m > -13, ['So close against {o}. Where did it slip away?', 'A narrow loss. What was the difference in the end?', '{f}–{a}. How hard is that one to take?'],
    { praise: ['I back this group. The effort was there.', 'I cannot fault how hard they worked.'], demand: ['Close is not good enough. We need to be smarter.', 'We knew what was coming and still let it happen.'], blame: ['I got a couple of calls wrong. It is on me.', 'I will take that one. It is on me.'] }],
  close2: [5, x => x.m < 0 && x.m > -13 && x.narrow, ['Another narrow loss. Is the pressure building?', 'You keep losing the close ones. Is it in their heads?'],
    { praise: ['We are one play away. I will not change what we believe in.', 'They keep putting themselves in it. It will turn.'], fix: ['We are not executing in the last ten minutes, and we will train it.', 'It is about composure. We will work on it until it is boring.'], joke: ['It is in my head, certainly. I have stopped sleeping.', 'I have aged about six years since round one.'] }],
  hiding: [3.5, x => x.m <= -13, ['That was a hiding from {o}. What went wrong?', '{a} points conceded. How do you explain that?', 'How quiet is it in there right now?'],
    { demand: ['That is not good enough. Changes are coming.', 'Some of them will not enjoy the review, and neither will I.'], praise: ['I will not walk away from them after one bad day.', 'They are hurting. I am not going to kick them.'], blame: ['I had them underprepared. It is on me.', 'If you want someone to blame, I am sitting right here.'] }],
  fansup: [3, x => x.m <= -13, ['Fans are frustrated after that result. What do you say to them?', 'There were boos at the end. Did you hear them?'],
    { fans: ['They are right to be upset. They pay good money and they deserve better.', 'I heard them. I would have booed too.'], praise: ['Stick with this group. They will repay you.', 'I would ask them to get behind the players. They need it.'], demand: ['The players know they let people down. They will hear it from me as well.', 'Words will not fix it. Nor will feeling sorry for ourselves.'] }],
  collapse: [6, x => x.m < 0 && x.htU - x.htT >= 6, ['You led {hu}–{ht} at half-time. How did you lose that?', 'Two very different halves. Which one is the real {c}?'],
    { blame: ['I did not adjust when they did. That is coaching.', 'I got the bench wrong. Put it on me.'], demand: ['We stopped doing the hard things. That is a choice.', 'You cannot play for forty minutes and expect to be paid for eighty.'], praise: ['The first half is who we are. I am holding on to that.', 'For forty minutes we were the better side. We build from there.'] }],
  slump: [6, x => x.run <= -3, ['That is {n} losses in a row. Have you lost the dressing room?', '{n} straight defeats. What changes from here?'],
    { praise: ['Come and watch us train. Then ask me that again.', 'They are still fighting for each other. I see it every day.'], demand: ['Places are up for grabs. All of them.', 'If you are not performing, someone else gets a turn.'], blame: ['It is my job to fix it, and I will.', 'The coach answers for a run like this. That is me.'] }],
  job: [6, x => x.m < 0 && x.conf < 35, ['There is talk about your future. Do you still have the board behind you?', 'Are you worried about your job?'],
    { blame: ['I am responsible for the results. I know how this works.', 'Judge me on the results. I do.'], fans: ['I worry about the people who drove three hours to watch that.', 'My job matters less than what this club means to its people.'], joke: ['My lawn could do with the attention, but not yet.', 'I still have a car space. I checked this morning.'] }],
  ref: [5, x => x.m < 0 && x.m > -13 && x.binned, ['You had a player in the bin, and it cost you. Were you happy with the officials?', 'That sin bin changed the game. Was it the right call?'],
    { ref: ['No. I will probably get a letter for saying so, but no.', 'I have watched it four times. I still cannot find it.'], calm: ['The referee has a hard job. I have enough trouble with mine.', 'They called what they saw.'], demand: ['It was dumb, and we talked all week about being smart.', 'Do not give them the chance to make the call.'] }],
  kick: [6, x => x.m < 0 && x.miss >= 2 && x.miss * 2 >= -x.m && x.kicker, ['{K} missed {x} kicks, and you lost by {m}. Is that the game?', 'You left points on the tee. Will you change your goal kicker?'],
    { kshield: ['{k1} will win us games with the boot. I am not blaming anybody.', 'We should not have needed them. {k1} is my kicker.'], fix: ['We will do extra goal kicking this week. A lot of extra.', 'It is an area to fix, and we will fix it.'], joke: ['I offered to have a go. Nobody laughed.', 'The posts look wider from up in the box.'] }],
  low: [3.5, x => x.m < 0 && x.worst, ['{L} had a tough afternoon. Is {l} under pressure for a spot?', '{o} went after {L} all day. Did you think about a change?'],
    { shield: ['{l} is a quality player who had a bad day. We all have them.', 'I have got {l} covered. Pick on me instead.'], call: ['{l} knows that was not up to standard.', 'Everyone plays for their spot, and that includes {l}.'], calm: ['I will not talk about individuals after a loss.', 'We win as a team and we lose as a team.'] }],
  bright: [2.5, x => x.m < 0 && x.star && x.starR >= 7.5, ['{S} was a rare bright spot. How good was {s} today?', 'If everyone played like {S}, you win that. Agree?'],
    { star: ['{s} never gave up on a single play. That is the example.', '{s} deserved to be on the winning side.'], call2: ['Yes. That is exactly what I have just told them.', 'If {s} can do it, so can the rest.'], calm: ['{s} would swap all of it for the two points.', 'Nobody is handing out awards in our sheds.'] }],
  leak: [3, x => x.m < 0 && x.a >= 30, ['{a} points against. Where has the defence gone?', 'You missed tackles all over the park. Is that attitude or system?'],
    { fix: ['Bit of both. We go back to basics on Monday.', 'We were passive. That can be trained, and it will be.'], demand: ['Attitude. I am not going to dress it up.', 'If you do not want to tackle, you will not be in the side.'], blame: ['System. I asked them to do something they were not ready for.', 'I changed a few things this week and it did not work. My fault.'] }],
  hurt: [3, x => x.inj >= 5, ['You have {i} players out injured. How are you filling a side?', '{i} names on the injury list. Is that an excuse?'],
    { praise: ['The ones who came in were outstanding. I am proud of them.', 'Nobody in there is making excuses, so I will not.'], calm: ['Every club has injuries. We get on with it.', 'We will see who can walk on Monday.'], joke: ['I had a look at the bus driver. Good size.', 'My boots are in the car if it comes to that.'] }],
  deal: [2.2, x => x.deal, ['{D} is off contract at the end of the year. Can you tell the fans {d} is staying?', 'Rival clubs are asking about {D}. Where is it up to?'],
    { want: ['We want {d} here. It is as simple as that.', '{d} is a big part of what we are building.'], value: ['There is a number, and we will not go past it.', 'Nobody is bigger than the salary cap.'], calm: ['I will talk about the game, if anyone saw it.', 'That is private, and it will stay that way.'] }],
  rival: [2.2, x => x.rc, ['{R} said before the game that your side can be got at. Any reply?', '{R} seemed to enjoy the build-up. Did it bother you?'],
    { joke: ['I have not read it. My dog has, and he was not impressed.', '{R}? Lovely coach. Talks a lot for this time of year.'], bold: ['We will remember it. We play them again some day.', 'We pinned it to the wall. Thank you to {o}.'], calm: ['I have a lot of respect for {R}.', 'We worry about ourselves.'] }],
  exit: [9, x => x.final && x.m < 0, ['A finals loss. What do you say to the players right now?', 'It hurts today. How do you look back on that performance?'],
    { praise: ['I told them I was proud to coach them.', 'They gave me everything they had this year.'], demand: ['Remember how this feels. That is what I said to them.', 'We were not good enough when it mattered.'], fans: ['I am sorry for the fans. They were unbelievable.', 'To everyone who followed us around: thank you.'] }],
  // your club's own journalist has favourite subjects
  jfriend: [1.6, x => x.jk === 'friend', ['Take us inside the group. Who do people underrate in there?', 'What has made you proudest about this side so far?'],
    { star: ['{s}. People outside have no idea what {s} does for us.', 'I will embarrass {s} here: nobody prepares better.'], praise: ['How they treat each other. It is a good room to walk into.', 'All of them. I mean that.'], calm: ['I will save that for the book.', 'Ask me in October.'] }],
  jcynic: [1.6, x => x.jk === 'cynic', ['We have seen this side start well before. Why is this year different?', 'Be honest: are you any better than you were a month ago?'],
    { bold: ['Because I am telling you it is. Write it down.', 'Yes, and you will be the last to notice.'], fix: ['In places. We still have a list of things to sort out.', 'Not enough. We are working on it.'], joke: ['You are the reason I drink decaf.', 'Good to see you too.'] }],
  jhunter: [1.6, x => x.jk === 'hunter', ['We are hearing not everyone is happy in there. True?', 'A source tells me there were words in the sheds. What happened?'],
    { praise: ['I trust that group completely. Print that.', 'There are always words. They care about each other.'], demand: ['There should be words when standards drop.', 'If somebody is unhappy, my door is open. So is the exit.'], calm: ['Say hello to your source for me.', 'I have nothing for you on that.'] }],
  jstats: [1.6, x => x.jk === 'stats', ['By my numbers the average rating in your side today was {v}. Fair?', 'The numbers say you are {p} for a reason. What do they miss?'],
    { calm: ['I only count to two. Two points, or none.', 'I will leave the calculator to you.'], praise: ['They miss how hard these players work for each other.', 'You cannot put a number on heart.'], fix: ['I look at the same numbers, and there are two I do not like.', 'Some of them are fair. We are working on it.'] }],
};
Object.assign(Q, TOPICS);
for (const [k, [qs, as]] of Object.entries(MORE)) { Q[k][2].push(...qs); for (const [t, L] of Object.entries(as)) (Q[k][3][t] || (Q[k][3][t] = [])).push(...L); }
// The odd ones out: they need a particular person.
TONE.kshield = x => [['mor', 1.2, x.kicker.id], ['conf', -0.5]];
TONE.call2 = x => [['mor', 0.8, x.star.id], ['conf', 1], ['grp', -0.4, x.low, 'players who struggled']];
OK.kshield = x => x.kicker; OK.call2 = x => x.star && x.low.length;

const last = p => UNI.surname(p.name);
// Wins (+) or losses (-) in a row, this match included, and whether the one before was a narrow loss.
function runOf(w, m) {
  const id = w.userClub, L = (w.fx?.[w.clubs[id].comp] || []).flatMap(rd => rd.filter(g => g[2] && g[1] !== 'BYE' && (g[0] === id || g[1] === id))).map(g => (g[0] === id ? g[2][0] - g[2][1] : g[2][1] - g[2][0]));
  if (w.phase === 'finals') L.push(m);
  const s = Math.sign(m); let n = 0; for (let i = L.length - 1; i >= 0 && s && Math.sign(L[i]) === s; i--) n++;
  const b = L.at(-2); return { run: s * n, gp: L.length, way: L.length / (CONFIG.season.rounds[w.clubs[id].comp] || 24), narrow: b < 0 && b > -13 };
}
function facts(w, res) {
  const R = Object.entries(res.ratings || {}).filter(([id]) => w.players[id]?.contract.clubId === w.userClub).sort((a, b) => b[1] - a[1]), played = R.map(x => x[0]), mt = ensurePl(w).mt || {}, m = res.for - res.against;
  const P = id => w.players[id], top = R[0], bot = R.at(-1), deal = seniors(w).filter(p => p.contract.ends <= w.season && !p.next && rating(p) >= 13 && p.contract.grade === 'top30' && !(p.tags || []).includes('OVS') && ensurePl(w).px[p.id]?.nore !== w.season).sort((a, b) => rating(b) - rating(a))[0];
  return {
    m, f: res.for, a: res.against, o: w.clubs[res.opp].short, c: w.clubs[w.userClub].short, final: !!res.final, cup: !!res.cup, ...runOf(w, m), htU: mt.htU ?? 0, htT: mt.htT ?? 0, miss: mt.miss || 0, kicker: P(mt.kick)?.contract.clubId === w.userClub ? P(mt.kick) : null, binned: (mt.ch || []).length > 0,
    played, low: R.filter(x => x[1] < 6.5).map(x => x[0]), star: top && P(top[0]), starR: top?.[1] || 0, worst: bot && bot[1] < 6.2 && R.length > 1 ? P(bot[0]) : null, avg: R.length ? r1(R.reduce((s, x) => s + x[1], 0) / R.length) : 6,
    kids: played.filter(id => P(id).age <= 22), deal, inj: seniors(w).filter(p => p.injury).length, conf: w.board?.conf ?? 60, pos: posIn(w, w.userClub), seat: posIn(w, w.userClub) / Math.max(1, ladderOf(w, w.userClub).length), opos: w.clubs[res.opp].comp === w.clubs[w.userClub].comp && ladderOf(w, w.userClub).some(r => r.id === res.opp) ? posIn(w, res.opp) : 0,
    derby: isDerby(w, w.userClub, res.opp), rc: UNI.coachOf(w, res.opp)?.n, jk: w.uni?.cast?.press?.k,
  };
}
const fill = (x, s) => s.replace(/\{(\w+)\}/g, (_, k) => ({ o: x.o, c: x.c, f: x.f, a: x.a, m: -x.m, hu: x.htU, ht: x.htT, S: x.star?.name, s: x.star && last(x.star), L: x.worst?.name, l: x.worst && last(x.worst), D: x.deal?.name, d: x.deal && last(x.deal), K: x.kicker?.name, k1: x.kicker && last(x.kicker), x: x.miss, n: Math.abs(x.run), p: ord(x.pos), k: x.kids.length, i: x.inj, R: x.rc, v: x.avg }[k] ?? ''));

// One question with three answers: { q, by, a: [[key, text, effects in words, effects]], won }. size scales the effects.
export function question(w, res, { size = 1, tag = 'press' } = {}) {
  const r = rng(`${w.seed}|${tag}|${w.season}|${w.round}|${w.fweek || 0}`), x = facts(w, res), t = toneOf(w), u = t.u || (t.u = []);
  const heard = id => { const i = u.indexOf('t' + id); return i < 0 ? 1 : i < 30 ? 0.01 : 0.4; }; // a subject rests for a few weeks
  const id = r.weighted(Object.entries(Q).filter(([, [, when]]) => when(x)).map(([k, [v]]) => [k, v * heard(k)])), [, , qs, as] = Q[id];
  const q = fill(x, fresh(w, r, `${id}q`, qs)), a = [];
  for (const [k, lines] of Object.entries(as)) {
    if (OK[k] && !OK[k](x)) continue;
    const f = wornBy(w, k), fx = TONE[k](x).map(([a0, v, ...z]) => [a0, r1(v * size * (v > 0 ? f : 1)), ...z]).filter(e => e[1] && (e[0] !== 'grp' || e[2].length));
    const good = TONE[k](x).some(e => e[1] > 0);
    a.push([k, fill(x, fresh(w, r, `${id}${k}`, lines)), describe(w, fx) + (good && f < 1 ? (f ? ' You have said it before, so it counts for less.' : ' You keep saying it, so it no longer helps.') : ''), fx]);
  }
  if (a.length < 3 && !a.some(y => y[0] === 'calm')) a.push(['calm', 'We will look at the tape and move on.', 'No effect.', []]);
  t.u = ['t' + id, ...t.u.filter(y => y !== 't' + id)].slice(0, 160);
  const c = w.uni?.cast?.press, by = c && (id[0] === 'j' && id !== 'job' || r.chance(0.6)) ? `${c.n}, ${c.at}` : r.pick(['A voice from the back', 'Radio, front row', 'The local paper', 'Television, by the door', 'A podcast you have never heard of', 'Somebody who has clearly just arrived']);
  return { id, q, by, a, won: x.m > 0 };
}
export function answer(w, P, k) { const a = P.a.find(x => x[0] === k); if (!a) return null; applyFx(w, a[3], 'Press conference'); said(w, k); return a; }
