// "New in this version": shown once on Home to someone who already has a career, and always to be found under Help.
// Kept on this device (localStorage rlm.new.coach and rlm.new.pro). To announce something, add to the top of NEWS and raise its number.
import { esc } from './lifeui.js?v=20261224170210';

const KEY = 'rlm.new';
// both: either game. coach, pro: only that one.
const NEWS = [{ id: 1, both: [
  ['More than one career', 'Put a career away, start another, and swap whenever you like. Up to six in each game.'], ['A picture to share', 'A premiership or a whole career on one picture. Look under Your story, or on your Career page as a pro.'], ['Trophy room', 'Everything you win, in any career and either game, is kept.'], ['Power rankings', 'Who is really playing well, and their chance of making the finals.'], ['Big days and cups', 'Las Vegas, Magic Round, Anzac Day, the Challenge Cup and the World Club Challenge.'], ['No signal needed', 'The game now opens and plays with no connection.'],
], coach: [
  ['Player draft', 'Start a new coaching career by picking your whole squad. Every club does the same.'], ['Scenarios', 'Take over a match that is already under way. Nine to beat and a new one every day, under More.'], ['Coach a state or a country', 'Build a name and Origin or a national side may call.'], ['Loans', 'Send a young player to a club where they will play. Players up to 23 now improve faster when they get a game.'], ['Challenge careers', 'Six of them, on the sheet where you take a new job.'], ['Compare', 'Put two players side by side from any player card.'],, ['Contract talks', 'Promise a game, pick a length they like, or make a final offer and hope.'], ['Pre-season camp', 'The army, the sea, the mountains or skills school. One a year.'], ['The academy', 'See what the youth coach thinks, pick what each junior works on, and send two to train with the first team.'], ['Presentation night', 'At the end of the season, pick your player of the year and the coach\'s award, then survive your own speech.']
], pro: [
  ['Origin and Tests', 'Get picked, and play them yourself.'], ['Kick for goal', 'If you are the kicker, you take the shot.'], ['Ask for what you want', 'More money, cash up front, another year or a fair go. Clubs can say no, or walk away.'], ['Your own podcast', 'After 15 first-grade games. Pick the guest, then how hard to push.'], ['Your money', 'Homes, gifts, a café, a clothing label and savings. On your You page.'], ['Drills', 'Six small games between matches. The first run each week teaches you something.'], ['Take up coaching', 'Retire, and carry on in the same world as a coach.'], ['More games', 'Reserve football at every club, and State games before the NRLW.'],
] }];
const seen = mode => { try { return +(localStorage.getItem(`${KEY}.${mode}`) || 0); } catch { return Infinity; } };
export function done(mode) { try { localStorage.setItem(`${KEY}.${mode}`, NEWS[0].id); } catch {} }
const list = (n, mode, most = 99) => `<ul class="news">${[...n[mode], ...n.both].slice(0, most).map(([t, x]) => `<li><b>${esc(t)}.</b> ${esc(x)}</li>`).join('')}</ul>`;
export const card = (mode, tap) => (seen(mode) >= NEWS[0].id ? '' : `<section class="card"><h2>New in this version</h2>${list(NEWS[0], mode, 3)}<p class="sub">The whole list is under ${mode === 'coach' ? 'More, then Help' : 'More'}.</p><div class="actions"><button class="btn alt" ${tap}>Got it</button></div></section>`);
export const page = mode => `<section class="card"><h2>New in this version</h2>${list(NEWS[0], mode)}</section>`;
