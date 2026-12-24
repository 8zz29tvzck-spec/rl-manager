// Be a pro: what the reporters ask after a match, chosen from what really happened in it.
// when(f): f = { won, lost, drew, by (margin), us, them, t (your tries), rt (your rating), best (best on ground), fg (you kicked a field goal), goals, miss (goals missed), late (a big moment in the
// last ten minutes: 1 worked, -1 did not), blew (led by 12 and lost), back (trailed by 12 and won), bin (sent to the bin), debut, first (first try), games, derby, final, gf (grand final), run (wins in a row, minus for losses),
// drought (games since your last try), wing (you play on the wing, at centre or fullback), old, cap (you are captain), bench, hurt, boast (you promised a win and it has been played) }.
// w: weight. big: asked whenever it fits. {opp} the other club, {us} {them} the score, {t} your tries, {n} your games, {k} the coach, {run} games in a row, {dry} games since a try.
// Answers: [words, effect, what follows]. boast: you promise a win next week, and it comes back.
export const ASKED = [
  { id: 'debut', big: 1, w: 9, when: f => f.debut, q: 'You have just played your first game in first grade. The microphone is shaking, or you are.', ch: [
    ['Thank everyone who drove me to training', { fam: 8 }, 'It takes four minutes. They cut to an ad and you are still going.'],
    ['Say it went by in ten seconds', { fans: 5 }, 'Every old player watching nods at the television.'],
    ['Say I want the jersey for keeps', { coach: 3, mates: -1, mor: 1 }, 'Somebody writes it on your locker. You are not sure if it is a compliment.']] },
  { id: 'firsttry', big: 1, w: 8, when: f => f.first && !f.debut, q: 'Your first try in first grade! They have the ball here, and they want you to hold it.', ch: [
    ['Ask if I can keep it', { mor: 1, fans: 3 }, 'You can. It lives on the passenger seat for a week.'],
    ['Say who gave me the pass', { mates: 6 }, 'The passer says you were meant to give it back.'],
    ['Give it to a kid in the front row', { fans: 9 }, 'The photo of that kid is on every phone in town by Monday.']] },
  { id: 'milestone', big: 1, w: 8, when: f => [50, 100, 150, 200, 250, 300].includes(f.games), q: 'That was game number {n}. "Did you ever think you would get this far?"', ch: [
    ['Say no, and mean it', { fans: 5, mor: 0.5 }, 'You end up telling the story of the bus that broke down on the way to your first trial.'],
    ['Say my body did not', { fans: 4, mates: 2 }, 'The physio gets a mention in the paper and puts it on the wall.'],
    ['Say we should talk about the team', { coach: 3, mates: 2 }, '{k} calls it the most annoying and best answer possible.']] },
  { id: 'gfwon', big: 1, w: 20, when: f => f.gf && f.won, q: 'Premiers! There is ticker tape in your mouth. "What does this mean?"', ch: [
    ['Cry', { fans: 9, mates: 3 }, 'So does the reporter.'],
    ['Name every player in the squad', { mates: 10 }, 'You get 28 of them. The other two bring it up for years.'],
    ['Shout the name of the town', { fans: 12 }, 'They put it on a mural.']] },
  { id: 'gflost', big: 1, w: 20, when: f => f.gf && f.lost, q: 'You can see the other side lifting it over the reporter\'s shoulder.', ch: [
    ['Congratulate them first', { fans: 7, coach: 2 }, 'Two of them come and find you later to say so.'],
    ['Say I will be back here', { mor: 2, fans: 2 }, 'You cut the photo out and put it where you will see it every morning.'],
    ['Say sorry to the fans', { fans: 9, mor: -0.5 }, 'A thousand people are waiting when the bus gets home.']] },
  { id: 'finalwon', big: 1, w: 9, when: f => f.final && !f.gf && f.won, q: '"One step closer. Are you letting yourself think about it yet?"', ch: [
    ['Say of course I am', { fans: 5, mor: 1 }, 'It is the most honest answer of finals week.'],
    ['Say one week at a time', { coach: 4 }, 'The room groans. {k} smiles.'],
    ['Say ask me on the Sunday', { fans: 3, coach: 1 }, 'They write it down, to hold you to it.']] },
  { id: 'finalwon2', big: 1, w: 9, when: f => f.final && !f.gf && f.won, q: '"What did that have that the regular season does not?"', ch: [
    ['Say noise', { fans: 6 }, 'They play you the sound level. It was louder than a chainsaw.'],
    ['Say every tackle hurts twice', { mates: 4, fans: 1 }, 'You count eleven ice packs on the bus.'],
    ['Say {k} in a good mood', { coach: 4 }, 'It lasts until the review on Monday.']] },
  { id: 'finalwon3', big: 1, w: 9, when: f => f.final && !f.gf && f.won, q: '"Who in that room has earned this more than anyone?"', ch: [
    ['Say the oldest one in there', { mates: 6 }, 'They pretend not to have heard, and buy you a coffee.'],
    ['Say the person who washes the jerseys', { fans: 5, mates: 2 }, 'You never have to look for a clean towel again.'],
    ['Say my family, and they are not even in it', { fam: 6 }, 'They are watching. You find out how many times when you get home.']] },
  { id: 'finallost2', big: 1, w: 9, when: f => f.final && !f.gf && f.lost, q: '"There will be people in that shed who have played their last game. What do you say to them?"', ch: [
    ['Say thank you', { mates: 6 }, 'You say it again in the shed, one at a time.'],
    ['Say sorry we did not get them there', { mates: 4, fans: 3 }, 'Someone twice your age tells you to get your chin up.'],
    ['Say that is between us', { mates: 4, fans: -1 }, 'It is, too.']] },
  { id: 'finallost', big: 1, w: 9, when: f => f.final && !f.gf && f.lost, q: 'Season over. "How long does this one take to get over?"', ch: [
    ['Say until February', { fans: 4, mates: 2 }, 'You are the first one back at pre-season training.'],
    ['Say it will not', { fans: 5, mor: -0.5 }, 'Your phone is full of kind messages by midnight.'],
    ['Say there is a lot to be proud of', { mates: 5, coach: 2 }, 'It takes a week before you believe it too.']] },
  { id: 'boastwon', big: 1, w: 30, when: f => f.boast && f.won, q: '"You said you would win this one. You must have been sweating at half-time."', ch: [
    ['Say I never doubted it', { fans: 8, mor: 1 }, 'You doubted it from the second minute. Nobody needs to know.'],
    ['Say please never let me do that again', { fans: 5, mates: 4 }, 'The captain says that is now a club rule.'],
    ['Promise the next one too', { fans: 7, coach: -2, boast: 1 }, 'You hear a groan from the coach\'s box. It is a long way away.']] },
  { id: 'boastlost', big: 1, w: 30, when: f => f.boast && !f.won, q: 'They play the clip of you promising a win. Then they turn the camera back to you.', ch: [
    ['Laugh at myself', { fans: 2, mates: 1 }, 'It takes some of the air out of it. They still run the clip all week.'],
    ['Say sorry to my teammates', { mates: 4, fans: -3 }, 'The bill for lunch is yours, they decide.'],
    ['Say I would do it again', { fans: -5, mor: 1, coach: -2 }, '{k} asks you, very nicely, not to.']] },
  { id: 'hattrick', big: 1, w: 8, when: f => f.t >= 3, q: '{t} tries in one night. "Talk us through them."', ch: [
    ['Say I only ran the last ten metres', { mates: 7 }, 'Every one of them sends you the same photo: a beer, with your name on the bill.'],
    ['Talk them through all of it, with hands', { fans: 8, mates: -1 }, 'It takes longer than the tries did.'],
    ['Ask if anyone got them on video', { fans: 5, mor: 1 }, 'You watch them eleven times in the car park.']] },
  { id: 'nottry', w: 5, when: f => f.wing && f.dry >= 6 && f.t === 0, q: '"That is {dry} games without a try now. Is it getting to you?"', ch: [
    ['Say no', { fans: -1, mor: 0.5 }, 'You say it a little too fast.'],
    ['Say yes, a bit', { fans: 5, coach: 1 }, 'A retired winger rings you and talks about nothing else for an hour. It helps.'],
    ['Say I would swap them all for wins', { mates: 4 }, 'The halves promise to find you next week.']] },
  { id: 'dryover', big: 1, w: 7, when: f => f.over >= 6, q: '"You had gone {over} games without one. What was going through your mind?"', ch: [
    ['Say do not drop it', { fans: 6 }, 'It becomes the caption on every photo of the try.'],
    ['Say finally', { mor: 1.5 }, 'One word. It is all you had left.'],
    ['Thank the one who kept passing to me', { mates: 6 }, 'They say they only did it so you would stop talking about it.']] },
  { id: 'comeback', big: 1, w: 7, when: f => f.back, q: 'You were a long way behind, and you won. "What was said out there?"', ch: [
    ['Say you could not put it on television', { fans: 5, mates: 2 }, 'The lip readers have a very busy evening.'],
    ['Say nobody said anything. We just looked', { mates: 5 }, 'It is nearly true.'],
    ['Say {k} never raised a voice', { coach: 6 }, 'There is a broken whiteboard in the shed that says otherwise.']] },
  { id: 'blew', big: 1, w: 7, when: f => f.blew, q: '"You had that game won. What happened?"', ch: [
    ['Say we stopped playing', { coach: 4, mates: -2 }, 'That is exactly what the video shows, too.'],
    ['Say I wish I knew', { fans: 3 }, 'People like it better than an excuse.'],
    ['Say they were good enough to take it', { fans: 1, mates: 2 }, 'A few of the {opp} players shake your hand on the way past.']] },
  { id: 'fgwin', big: 1, w: 9, when: f => f.fg && f.won && f.by <= 2, q: 'It was your field goal that won it. "Were you ever going to pass?"', ch: [
    ['No', { fans: 7, mor: 1 }, 'The shortest interview of the year, and the most played.'],
    ['Say I was, but nobody was looking', { mates: 5 }, 'Four people claim to have been calling for it.'],
    ['Say I practise that one until dark', { coach: 5 }, 'It is true. The groundskeeper confirms it.']] },
  { id: 'missed', w: 6, when: f => f.miss >= 2 && !f.won && f.by <= 4, q: 'You missed with the boot and lost by {by}. Nobody wants to be the one to bring it up. Then somebody does.', ch: [
    ['Say that one is on me', { mates: 4, fans: 3, mor: -0.5 }, 'Three teammates tell you it is not. You kick until dark on Monday.'],
    ['Say the wind was strange', { fans: -3, mor: 0.5 }, 'Someone finds the weather report. It was a still night.'],
    ['Say I will take the next one as well', { fans: 4, coach: 2 }, 'It is what every kicker has to say. You mean it.']] },
  { id: 'lategood', big: 1, w: 6, when: f => f.late > 0 && f.won && f.by <= 8, q: '"With the game in the balance, you wanted it. Where does that come from?"', ch: [
    ['Say the backyard', { fam: 5, fans: 2 }, 'Your parents tell the neighbours about a broken window from years ago.'],
    ['Say I did not have time to be scared', { fans: 5 }, 'You were scared. It was on your face. Nobody zooms in.'],
    ['Say somebody had to', { coach: 2, mates: 3 }, '{k} plays that bit twice at the next meeting.']] },
  { id: 'latebad', w: 6, when: f => f.late < 0 && !f.won && f.by <= 8, q: '"Would you take that last play again, if you could?"', ch: [
    ['Say every night for a week', { fans: 4, mor: -0.5 }, 'You do, too.'],
    ['Say yes, and do the same thing', { mor: 1, coach: -1 }, 'Half the callers on the radio agree with you. It is a long show.'],
    ['Say the game was not lost there', { mates: 3, fans: -1 }, 'It is true, and it does not sound it.']] },
  { id: 'bin', big: 1, w: 8, when: f => f.bin, q: '"Let us talk about those ten minutes on the sideline."', ch: [
    ['Say the referee got it right', { coach: 2, fans: 3 }, 'The referees\' boss sends you a text message. You had no idea they had your number.'],
    ['Say I had a very good seat', { fans: 5, coach: -2 }, 'The clip does well. {k} has seen it.'],
    ['Say sorry to the ones who covered for me', { mates: 6 }, 'Twelve people hold out their hands for coffee money.']] },
  { id: 'derbywon', big: 1, w: 7, when: f => f.derby && f.won, q: 'You have beaten {opp}. "How does this one feel?"', ch: [
    ['Say it feels like twelve months', { fans: 8 }, 'That is how long they have to listen to it.'],
    ['Say they will be back', { fans: 2, coach: 3 }, 'Your barber, a {opp} fan, says thank you and takes a little too much off the top.'],
    ['Sing', { fans: 6, mates: 3, coach: -1 }, 'You do not know the second verse. The crowd does.']] },
  { id: 'derbylost', big: 1, w: 7, when: f => f.derby && f.lost, q: 'You can hear the {opp} fans from here. The reporter has to shout.', ch: [
    ['Say we let our people down', { fans: 5, mor: -0.5 }, 'You do not buy milk in town until Thursday.'],
    ['Say I have already circled the next one', { fans: 3, mor: 1 }, 'So has everybody else.'],
    ['Say well played, through my teeth', { fans: 1, coach: 2 }, 'They slow it down. You really did say it through your teeth.']] },
  { id: 'flogged', w: 7, when: f => f.lost && f.by >= 28, q: '{them} points. The reporter does not have a question. They just hold up the microphone.', ch: [
    ['Say we owe people an apology', { fans: 5 }, 'The club puts on a sausage sizzle. Attendance is better than expected.'],
    ['Say nobody is pointing fingers', { mates: 5 }, 'You heard two people pointing fingers. You leave it out.'],
    ['Say I would rather be at training right now', { coach: 5, mates: -2 }, 'Your wish is granted at six the next morning.']] },
  { id: 'flogging', w: 6, when: f => f.won && f.by >= 28, q: '"You must have enjoyed that."', ch: [
    ['Say it was the most fun I have had in boots', { fans: 5, mor: 1 }, 'There is grass in your teeth in every photo.'],
    ['Say we let in {them} too many', { coach: 5 }, 'Somewhere in the stand, {k} points at the television.'],
    ['Say I feel for the other side', { fans: 2, mates: 1 }, 'You do. You have been there.']] },
  { id: 'streak', w: 6, when: f => f.run >= 4, q: '"{run} wins in a row. Who is going to stop you?"', ch: [
    ['Say nobody next week, I promise you that', { fans: 7, coach: -2, boast: 1 }, 'It is on a banner by the morning.'],
    ['Say us, if we start listening to that', { coach: 5 }, 'They make it into a poster for the gym. You are pulling a face in it.'],
    ['Say I do not know, but do not tell them', { fans: 4 }, 'It gets a laugh, and it is hard to get in trouble for.']] },
  { id: 'slump', w: 6, when: f => f.run <= -4, q: '"That is {lossrun} in a row. Is the coach still the right one?"', ch: [
    ['Say {k} has all of us', { coach: 8 }, 'The coach never mentions it. There is a coffee on your seat in the morning.'],
    ['Say that is a question for the board', { coach: -6, fans: 2 }, 'It is not wrong. It is also the headline.'],
    ['Say we win next week. Write it down', { fans: 6, mor: 1, boast: 1 }, 'They write it down.']] },
  { id: 'quietwin', w: 3, when: f => f.won && f.rt < 6, q: '"A win, but a quiet one from you?"', ch: [
    ['Say I will take quiet and two points', { coach: 3 }, 'Good answer. {k} still sends you a video with eleven clips in it.'],
    ['Say you were not watching closely', { fans: -2, mor: 1 }, 'They were. They put the numbers up behind you.'],
    ['Say yes, and I am cranky about it', { fans: 4 }, 'People like that you said it.']] },
  { id: 'brave', w: 5, when: f => f.lost && f.rt >= 8, q: '"You did not deserve to lose, the way you played."', ch: [
    ['Say nobody remembers that', { mates: 3, coach: 3 }, 'They do, though. It comes up at medal time.'],
    ['Say thanks. It does not help much', { fans: 4 }, 'You give one-word answers until the bus moves.'],
    ['Say a few of us did not', { mates: -4, fans: 3 }, 'The seat beside you on the bus stays empty.']] },
  { id: 'bestmany', w: 3, when: f => f.best && f.won, q: 'Best on the ground. They give you a small trophy and a voucher for a tyre shop.', ch: [
    ['Give the voucher to the youngest player', { mates: 6 }, 'They do not have a car. They are very polite about it.'],
    ['Say I needed tyres', { fans: 6 }, 'The tyre shop puts you in the window.'],
    ['Give the trophy to the ball kids', { fans: 5, mor: 0.5 }, 'It goes to a different house every week, on a roster.']] },
  { id: 'form', w: 3, when: f => f.rt >= 8 && f.won, q: '"What have you changed? You look like a different player."', ch: [
    ['Say I started eating breakfast', { fans: 5 }, 'A cereal company calls. Then another one.'],
    ['Say the extra sessions', { coach: 5 }, 'Four people turn up to your extra session. It is hard to get a lane.'],
    ['Say the people around me', { mates: 4, fam: 2 }, 'They act like it is nothing, and save the clip.']] },
  { id: 'captain', w: 4, when: f => f.cap && f.lost, q: '"As captain, what do you say in there after that?"', ch: [
    ['Say nothing. I made the tea', { mates: 5 }, 'The tea was terrible. It helped anyway.'],
    ['Say what I say stays in there', { mates: 4, fans: -1 }, 'It does, too.'],
    ['Say I asked them to look at me first', { coach: 4, mates: 3, mor: -0.5 }, 'Nobody does. They look at their boots, and then they train the house down.']] },
  { id: 'benchgood', w: 4, when: f => f.bench && f.rt >= 7, q: '"You changed that game off the bench. Is it time you started?"', ch: [
    ['Say yes', { coach: -2, mor: 1, fans: 4 }, '{k} is asked about it on Monday, and says "we will see".'],
    ['Say I will play wherever they put me', { coach: 5 }, 'It is the right answer. You practise not looking annoyed.'],
    ['Say the seat was warm. I had to get out', { fans: 5, mates: 1 }, 'They sew your name on the cushion.']] },
  { id: 'closeloss', w: 3, when: f => f.lost && f.by <= 4, q: 'Beaten by {by}. "Which moment will you think about tonight?"', ch: [
    ['Say all of them', { fans: 3, coach: 2 }, 'You fall asleep at four, in front of the replay.'],
    ['Say the one I got wrong', { coach: 4, mor: -0.3 }, 'It turns up first in the video. You already know what to say.'],
    ['Say dinner', { mates: 3, fans: -1 }, 'The front row is asked the same thing, and says the same thing.']] },
  { id: 'poor', w: 3, when: f => f.rt <= 4.8, q: '"Where was the real you tonight?"', ch: [
    ['Say good question', { fans: 4 }, 'It is so honest that they do not have a second question.'],
    ['Say I will show you next week', { mor: 1, fans: 1 }, 'You set the alarm for five.'],
    ['Say somewhere warmer', { mates: 3, coach: -2 }, 'It gets a laugh in the shed, and none from {k}.']] },
];
