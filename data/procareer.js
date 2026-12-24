// Be a pro: more of life around the game. Stories that belong to one competition, to a goal kicker, to a captain or to a long career,
// and other ways to spend a summer. Same format as EVENTS in prolife.js. Text and numbers only, no logic.
const women = c => c.comp === 'NRLW', uk = c => ['SL', 'CH'].includes(c.comp), old = n => c => c.age >= n;
export const CAREER_EVENTS = [
  // ---------- the women's game ----------
  { id: 'w_job', w: 5, gap: 4, when: c => women(c) && c.cash < 150000, t: 'The other job', x: 'The season is short and the bills are not. The physio clinic where you work wants you on the roster for the week of a big game.', ch: [
    ['Work the shifts', { cash: 6000, fit: -6, coach: -1 }, 'You strap ankles until six, then drive to training to have your own strapped.'],
    ['Swap with someone', { p: 0.65, mates: 1, coach: 2, bad: { cash: -2000, mor: -0.5 } }, 'A colleague takes them for two tickets on halfway.', 'Nobody can. You lose the hours and the goodwill.'],
    ['Quit and back myself', { cash: -9000, att: { stam: 0.3, work: 0.3 }, mor: 1.5 }, 'It is terrifying for a week, and then it is just your job.']] },
  { id: 'w_clinic', w: 4, gap: 4, when: women, t: 'Forty girls and one ball', x: 'A junior club asks if you would come down on Tuesday. Last year they could not fill one side. This year they have three.', ch: [
    ['Run the whole session', { fans: 6, fit: -3, mor: 1, cap: { lead: 0.3 } }, 'You stay until the lights go off. One of them asks what it feels like. You tell the truth.'],
    ['Bring half the team', { mates: 4, fans: 4 }, 'It turns into a game of touch. {mate} is terrible at it.'],
    ['Send a signed jersey', { fans: 1 }, 'It goes up on the clubhouse wall.']] },
  { id: 'w_crowd', w: 3, once: 1, when: c => c.on && women(c) && c.sg >= 5, t: 'Sold out', x: 'For the first time, the ground has no seats left for one of your games. The club asks you to speak to the crowd before kick-off.', ch: [
    ['Thank the ones who played for nothing', { fans: 9, mates: 5, log: 'Spoke to a sold-out ground before kick-off.' }, 'Four former players in the front row stand up. Then everyone does.'],
    ['Keep it short and fire them up', { fans: 5, form: 0.5 }, 'Eleven words. You can hear it from the car park.'],
    ['Ask {star} to do it', { mates: 3, coach: 1 }, 'You would rather let the game do it.']] },
  { id: 'w_boots', w: 3, gap: 5, when: women, t: 'Made for someone else', x: 'The boots you are paid to wear were designed for a different foot. The company asks for feedback.', ch: [
    ['Tell them exactly', { p: 0.6, cash: 12000, body: 4, bad: { cash: -3000 } }, 'They fly out a designer. The new pair has your number inside the tongue.', 'They thank you, and do not renew.'],
    ['Say they are great', { cash: 5000, body: -4 }, 'You tape your heels every morning.'],
    ['Buy my own', { cash: -600, body: 2 }, 'You black out the logo with a marker.']] },
  // ---------- the northern hemisphere ----------
  { id: 'uk_mud', w: 4, gap: 3, when: uk, t: 'Sideways rain', x: 'Training is on, in the way that only a pitch under two inches of water can be on.', ch: [
    ['Dive through every puddle', { mates: 5, fit: -4, fans: 2 }, 'By the end you all look the same. {mate} has lost a boot.'],
    ['Practise the short game', { att: { hand: 0.4, comp: 0.2 } }, 'If you can catch it here you can catch it anywhere.'],
    ['Ask to move indoors', { fit: 3, coach: -2 }, '{k} looks at the sky, then at you, and says nothing.']] },
  { id: 'uk_pie', w: 3, gap: 4, when: uk, t: 'A town that knows you', x: 'The baker has named a pie after you. It is selling well. It is mostly potato.', ch: [
    ['Serve behind the counter for a morning', { fans: 7, mor: 1 }, 'The queue goes round the corner. You burn one tray.'],
    ['Suggest more meat', { fans: 3, p: 0.5, mor: 0.6, bad: { fans: -1 } }, 'The new recipe is the talk of the market.', 'The baker says it was a good recipe for forty years before you.'],
    ['Eat three', { mor: 1.4, fit: -4 }, 'The dietitian finds the photograph.']] },
  { id: 'uk_away', w: 3, gap: 4, when: c => uk(c) && c.on, t: 'The away end', x: 'Four hundred of your fans made a six-hour round trip and are singing in the car park long after a hard afternoon.', ch: [
    ['Go out and join them', { fans: 8, coach: -1, mor: 1 }, 'They have a song about you. Most of it can be printed.'],
    ['Pay for the coaches home', { cash: -4000, fans: 10, mates: 2 }, 'Every seat has a note on it by the time they leave.'],
    ['Wave from the bus', { fans: 1 }, 'They sing louder.']] },
  { id: 'uk_derby', w: 4, gap: 4, when: c => uk(c) && c.age >= 20, t: 'A shirt on the gate', x: 'Somebody has hung a rival club\'s shirt on your front gate, with your number on it.', ch: [
    ['Wear it to training as a rag', { mates: 5, fans: 4 }, '{mate} polishes their boots with it for a month.'],
    ['Post it back, washed and folded', { fans: 5, mor: 0.5 }, 'Even their fans have to admit it was well done.'],
    ['Ring the police', { fans: -3, mates: -2 }, 'The officer supports the other lot.']] },
  // ---------- with the tee ----------
  { id: 'k_yips', w: 5, gap: 4, when: c => c.on && c.kick >= 14, t: 'Three from the right', x: 'You have missed three from the right-hand side. Nobody has mentioned it, and that is how you know everybody has noticed.', ch: [
    ['Kick a hundred a day from there', { att: { kickGoal: 0.6 }, fit: -5 }, 'The groundskeeper starts leaving the gate open for you.'],
    ['Change nothing', { need: ['comp', 14], form: 0.6, bad: { form: -0.5 } }, 'The next one starts outside the post and comes back. They always did.', 'The next one starts outside the post and stays there.'],
    ['Ring an old kicker', { cash: -2500, att: { kickGoal: 0.3, comp: 0.3 } }, '"Look at the ball," they say. "That will be all."']] },
  { id: 'k_kid', w: 3, once: 1, when: c => c.kick >= 13, t: 'Behind the posts', x: 'One child has stood behind the posts at every home game this year, bringing back your practice kicks.', ch: [
    ['Hand over my kicking tee', { fans: 5, mor: 1.2, log: 'Gave a kicking tee to the kid behind the posts.' }, 'You kick off a pile of sand that night. All of them go over.'],
    ['Let them have a shot', { fans: 6, mates: 2 }, 'It goes under the bar. The whole team carries them off.'],
    ['Give them a wave', { fans: 1 }, 'They wave the whole way home.']] },
  // ---------- captain ----------
  { id: 'c_late', w: 5, gap: 4, when: c => c.f.captain, t: 'Late again', x: '{mate} has missed the bus for the third time. The room is waiting to see what the captain does.', ch: [
    ['Deal with it in private', { mates: 4, cap: { lead: 0.3 } }, 'There is something going on at home. You sort out a lift.'],
    ['Drop them from the leaders\' dinner', { need: ['lead', 14], coach: 4, mates: 2, bad: { mates: -5 } }, 'They are first on the bus next week.', 'They stop talking to you. So do two others.'],
    ['Leave it to {k}', { coach: -3 }, '"I was hoping you had this one," {k} says.']] },
  { id: 'c_words', w: 4, gap: 4, when: c => c.on && c.f.captain && c.lost >= 2, t: 'Doors shut', x: 'Another loss. The staff leave the room without being asked. Everyone looks at you.', ch: [
    ['Tell them the truth, starting with me', { need: ['lead', 13], mates: 7, form: 0.5, bad: { mates: -3 } }, 'You go through your own mistakes first. Then nobody can hide.', 'It comes out as a list of other people\'s mistakes.'],
    ['Ask the quietest player to speak', { mates: 5 }, 'It takes a while. It is worth it.'],
    ['Say nothing, stack the chairs', { coach: 2, mates: 2 }, 'One by one they get up and help.']] },
  // ---------- a long career ----------
  { id: 'o_young', w: 5, gap: 3, when: c => c.age >= 28, t: 'Born in the wrong decade', x: 'A new kid in the squad says they had your poster on their wall. They say it in front of everyone.', ch: [
    ['Take them under my wing', { mates: 5, cap: { lead: 0.3 }, fit: -2 }, 'They ask forty questions before lunch. Two are very good.'],
    ['Ask if it was a good photo', { mates: 4, mor: 0.6 }, '"You had more hair," they say.'],
    ['Put them on their back in contact', { coach: 2, mates: -2, form: 0.4 }, 'Nobody mentions the poster again.']] },
  { id: 'o_minutes', w: 5, gap: 3, when: c => c.age >= 31, t: 'Managing the load', x: '{k} wants to give you every Tuesday off. It is kindly meant.', ch: [
    ['Take it', { body: 7, coach: 1 }, 'You find out what people do on a Tuesday. It is mostly shopping.'],
    ['Turn up anyway', { fit: -4, mates: 3, body: -3 }, 'You train in the rain with the under-20s and beat most of them.'],
    ['Use it to coach the juniors', { cap: { lead: 0.4 }, fans: 3, body: 4 }, 'You hear yourself say something your first coach used to say.']] },
  { id: 'o_book', w: 4, once: 1, when: c => c.age >= 30 && c.st.fans >= 50, t: 'The book', x: 'A publisher wants your life story. They would like some of it to be about other people.', ch: [
    ['Tell everything', { cash: 90000, fans: 6, mates: -10, log: 'Published a very honest book.' }, 'It is number one for three weeks. Your phone is very quiet.'],
    ['Tell only my own story', { cash: 40000, fans: 5, fam: 4, log: 'Published a life story.' }, 'Your family read it in one sitting, and dispute two details.'],
    ['Wait until I have finished', { mates: 2 }, 'There may be a better last chapter.']] },
  { id: 'o_doctor', w: 4, gap: 4, when: c => c.age >= 30 && c.st.body < 60, t: 'Somebody else\'s knees', x: 'The surgeon holds your scan up to the light for a long time. "How old did you say you were?"', ch: [
    ['Have the clean-up now', { cash: -8000, body: 14, fit: -14 }, 'You spend a month on a bike that does not go anywhere.'],
    ['Change how I train', { body: 7, att: { stam: -0.3 } }, 'More pool, less grass. The mornings get easier.'],
    ['Ask for the short version', { body: -6, mor: 0.5 }, '"Stop or do not stop," they say. You do not stop.']] },
  { id: 'o_firstclub', w: 4, once: 1, when: c => c.moved && c.age >= 27, t: 'Back where it started', x: 'Your first club is opening a new clubhouse. They have put your name on the board, spelled nearly right.', ch: [
    ['Go, and say nothing about the spelling', { fam: 5, fans: 4, mor: 1 }, 'An old coach straightens your collar without thinking.'],
    ['Pay for the junior jerseys', { cash: -10000, fans: 8, fam: 4, log: 'Paid for the jerseys at a first club.' }, 'A hundred and twelve of them, two sizes too big.'],
    ['Send a video', { fans: 1 }, 'The sound does not work. They clap anyway.']] },
  { id: 'o_media', w: 4, gap: 5, when: c => c.age >= 29, t: 'The other side of the microphone', x: 'A network wants you in the commentary box on your weekend off.', ch: [
    ['Do it properly, with notes', { cash: 9000, fans: 5, att: { vis: 0.2 } }, 'You see things from up there that you never saw from the grass.'],
    ['Say what I really think', { p: 0.5, cash: 9000, fans: 8, bad: { cash: 9000, mates: -5, coach: -3 } }, 'It is the clip of the week.', 'It is the clip of the week, for a different reason. {star} rings.'],
    ['Stay on the couch', { fit: 5 }, 'You shout at the commentators instead.']] },
  // ---------- anyone, any year ----------
  { id: 'a_cook', w: 3, gap: 4, t: 'Team dinner', x: 'It is your turn to cook for the squad. Nineteen people, and {mate} says they are "not fussy".', ch: [
    ['A barbecue, no surprises', { mates: 4 }, 'You go through eleven kilos of sausages.'],
    ['The family recipe', { p: 0.6, mates: 7, fam: 3, bad: { mates: -1, fit: -3 } }, 'Somebody asks for it at their wedding.', 'Three of them miss training. Nobody proves anything.'],
    ['Order in and hide the boxes', { cash: -900, mates: 2 }, 'They find the boxes.']] },
  { id: 'a_dog', w: 3, once: 1, when: old(20), t: 'Four legs', x: 'A dog has followed you home from the training ground three nights running.', ch: [
    ['It lives here now', { cash: -1500, fam: 5, mor: 1.5, log: 'Adopted a dog from the training ground.' }, 'It chases every ball you own and gives back none of them.'],
    ['Make it the club dog', { mates: 5, fans: 4 }, 'It gets a jersey. It gets more fan mail than you do.'],
    ['Find the owner', { fans: 2 }, 'A very relieved nine-year-old opens the door.']] },
  { id: 'a_letter', w: 3, gap: 5, when: c => c.sg >= 15, t: 'A letter, by hand', x: 'A retired nurse writes to you after every game. This one says it will be the last for a while. The hospital does not allow the radio on.', ch: [
    ['Visit', { fans: 4, mor: 1.5, fam: 2, fit: -2 }, 'You talk about football for four minutes and everything else for an hour.'],
    ['Write back', { mor: 1, fans: 2 }, 'You use both sides of the page.'],
    ['Send a radio, and a note for the ward', { cash: -200, fans: 5 }, 'The next letter comes from the whole ward.']] },
  { id: 'a_bus', w: 3, gap: 4, when: c => c.on, t: 'Broken down', x: 'The team bus has stopped, on a hill, forty minutes from the ground. Kick-off is in two hours.', ch: [
    ['Get out and push', { mates: 6, fit: -3 }, 'It turns out seventeen footballers can move a bus.'],
    ['Flag down a farmer', { fans: 4, mates: 3 }, 'You arrive standing up in the back of a cattle truck.'],
    ['Go through the calls again', { att: { dec: 0.2, vis: 0.2 }, coach: 2 }, 'By the time the new bus comes everyone knows the plan backwards.']] },
  { id: 'a_number', w: 3, once: 1, when: c => c.moved, t: 'Somebody else\'s name', x: 'A fan at your new club still has the last player\'s name on their back. They ask you to sign over it.', ch: [
    ['Sign underneath, not over', { fans: 5, mor: 0.6 }, '"Fair enough," they say. "Earn the rest."'],
    ['Buy them a new one', { cash: -150, fans: 4 }, 'They wear both, one on top of the other.'],
    ['Sign right across it', { p: 0.5, fans: 7, bad: { fans: -4 } }, 'It becomes the most photographed jersey in town.', 'That name meant more than you knew.']] },
];
// Other summers. One is dealt each year in turn, so the same question does not come round every December.
export const SUMMERS = [
  { id: 'summer_b', w: 0, t: 'The off-season', x: 'The last boots are in the last locker. Your phone already has four invitations on it.', ch: [
    ['Go home and work with my hands', { body: 12, mor: 1.5, fam: 6, att: { str: 0.3 } }, 'Fences, mostly. You sleep like a child.'],
    ['Run hills with a sprint coach', { cash: -8000, att: { pace: 0.4, acc: 0.4 }, body: -6 }, 'You are sick behind the same tree every morning. Then one morning you are not.'],
    ['Study the tapes of the whole season', { att: { dec: 0.4, ant: 0.4 }, cap: { vis: 0.3 }, fam: -2 }, 'You find one bad habit and spend eight weeks killing it.'],
    ['Play in the charity games', { fans: 9, mates: 3, body: -3 }, 'You mark a comedian. The comedian scores.'],
    ['Do nothing at all', { body: 16, mor: 1, cap: { work: -0.2 } }, 'You are very good at it.']] },
  { id: 'summer_c', w: 0, t: 'The off-season', x: 'A long, empty calendar. The kind you dream about in July.', ch: [
    ['Learn to wrestle from people who mean it', { cash: -9000, att: { tack: 0.5, str: 0.3 }, body: -4 }, 'You lose for six weeks and then you win one.'],
    ['Walk a long way with a tent', { body: 9, mor: 2.5, att: { stam: 0.4 }, fans: -1 }, 'No signal for nineteen days. Nobody dies of it.'],
    ['Coach a camp for kids', { cash: 12000, fans: 6, cap: { lead: 0.4 } }, 'You teach three hundred of them to pass left to right, and one to pass right to left.'],
    ['Two months with a kicking coach', { cash: -10000, att: { kickGen: 0.5, kickGoal: 0.5 } }, 'You wear a hole in the grass exactly the size of your foot.'],
    ['Say yes to every sponsor', { cash: 45000, fam: -7, body: -2, fans: 3 }, 'You are on the side of a bus. It is not your best side.']] },
];
