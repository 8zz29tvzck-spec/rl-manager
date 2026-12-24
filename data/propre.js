// Be a pro: pre-season. One of these is waiting most weeks before round one. Same shape as the events in prolife.js.
// first: only before your first season, in this order. The rest can come back after two years.
export const PRESEASON = [
  { id: 'ps_door', first: 1, t: 'First day', x: 'The dressing room at seven in the morning. Every seat belongs to somebody, and nobody is telling you whose.', ch: [
    ['Stand until someone points', { mates: 3 }, 'You stand for eleven minutes. {star} finally points at a bucket. It is your bucket now.'],
    ['Sit down like I have been here for years', { p: 0.5, mates: 6, mor: 1, bad: { mates: -4 } }, '{mate} looks at the seat, looks at you, and laughs. It is yours.', 'It is {star}\'s seat. It has been since before you could drive.'],
    ['Go early to the field instead', { coach: 5, mates: -1 }, '{k} is already out there, and does not say anything. You both pretend that is normal.']] },
  { id: 'ps_test', first: 1, t: 'Testing day', x: 'The beep test. The club record is on the wall, and the last three rookies were sick on the same patch of grass.', ch: [
    ['Run my own race', { coach: 2, att: { stam: 0.2 } }, 'Fourth in the group. The trainers write something down, and it takes them a while.'],
    ['Go out hard and stay there', { p: 0.4, coach: 7, fans: 1, att: { stam: 0.3 }, bad: { coach: -1, fit: -5, mates: 3 } }, 'You are the last one running. The old heads start clapping, then stop when they see you noticed.', 'You make it to the same patch of grass. Everyone cheers.'],
    ['Pull {mate} along with me', { mates: 6, att: { team: 0.2 } }, 'You both go two levels higher than either of you ever has.']] },
  { id: 'ps_song', first: 1, t: 'Up on the chair', x: 'New players sing at dinner. The chair is out, the lights are down, and somebody has found a microphone.', ch: [
    ['A ballad, with feeling', { p: 0.55, mates: 7, fans: 1, bad: { mates: 2, mor: -1 } }, 'By the second chorus the props have their arms around each other.', 'You forget the second verse and sing the first one again.'],
    ['The club song, very loudly', { mates: 4, coach: 2 }, 'They have to join in. It is the rules.'],
    ['Pay the fine and sit down', { cash: -500, mates: -3 }, 'You are allowed. It is mentioned at every dinner for a year.']] },
  { id: 'ps_trial', first: 1, t: 'Twenty minutes in a trial', x: 'A country ground, four thousand people and a dog on the field. {k} gives you the last twenty.', ch: [
    ['Do my job and nothing else', { coach: 5 }, 'Nine tackles and no mistakes. "Fine," says {k}, which is a lot.'],
    ['Try something', { p: 0.45, coach: 6, fans: 6, form: 1, bad: { coach: -4 } }, 'It comes off. Four thousand people and one dog go home talking about you.', 'It does not come off. The dog nearly scores.'],
    ['Talk the whole time', { mates: 4, att: { lead: 0.2, team: 0.1 } }, 'You have no voice for two days, and nobody missed a tackle on your side.']] },
  // every other year
  { id: 'ps_sand', w: 3, t: 'The big sand hill', x: 'It is a hundred metres high, and today it is thirty-four degrees. {k} has brought a chair.', ch: [
    ['Lead every run', { coach: 5, mates: 1, body: -4, att: { stam: 0.2 } }, 'You see things at the top that are not there. {k} moves the chair into the shade.'],
    ['Pace it', { coach: 1, att: { natFit: 0.15 } }, 'You finish in the middle, and you can walk the next day.'],
    ['Race {star} on the last one', { p: 0.4, mates: 5, fans: 1, att: { acc: 0.2 }, bad: { mates: 2, fit: -4 } }, 'You get there by a hand. {star} asks for one more, and nobody else does.', '{star} is waiting for you at the top with a drink.']] },
  { id: 'ps_diet', w: 3, t: 'The new dietitian', x: 'The dietitian has a chart, a set of scales and a photo of your fridge.', ch: [
    ['Follow the plan exactly', { body: 5, mor: -1, att: { natFit: 0.2 } }, 'You have never felt better, or thought more about pastry.'],
    ['Mostly follow it', { body: 2 }, 'Six days out of seven. The seventh is a secret between you and a bakery.'],
    ['Cook the plan for the whole house', { fam: 6, body: 3, cash: -800 }, '{mum} calls the lentils "interesting" and asks for the recipe.']] },
  { id: 'ps_jersey', w: 2, t: 'Photo day', x: 'New jerseys, wet hair and a photographer who keeps saying "angrier".', ch: [
    ['Give them angry', { fans: 3 }, 'It goes on the side of a bus. {dad} waits for that bus on purpose.'],
    ['Laugh at the wrong moment', { fans: 2, mates: 3 }, 'They use the laughing one. It is the best photo of the lot.'],
    ['Put a rookie in the front', { mates: 4, att: { lead: 0.15 } }, 'The kid sends the photo to forty people before lunch.']] },
  { id: 'ps_wrestle', w: 3, t: 'Wrestling week', x: 'A champion wrestler has come in for five days. You are first on the mat.', ch: [
    ['Ask to be thrown again until I get it', { body: -3, att: { tack: 0.3 } }, 'You are thrown thirty-one times. On the thirty-second, you are not.'],
    ['Watch the hands and take notes', { att: { ptb: 0.2, ant: 0.1 } }, 'It is all in the wrists. You practise on a couch cushion for a week.'],
    ['Challenge the wrestler to a race instead', { mates: 5, fans: 1 }, 'You win the race. Then you are thrown.']] },
  { id: 'ps_kids', w: 2, t: 'The holiday clinic', x: 'Two hundred kids, eleven footballs and four hours of sunscreen.', ch: [
    ['Join in with the under-7s', { fans: 5, mor: 1, fit: -2 }, 'You are tackled by nineteen of them at once. It is a clean tackle.'],
    ['Run the kicking station', { fans: 3, att: { kickGen: 0.15 } }, 'One of them kicks it further than you. You write down the name.'],
    ['Take the shy one for a kick', { fans: 3, fam: 2, mor: 1 }, 'A letter comes to the club a week later. You keep it in your bag.']] },
  { id: 'ps_new', w: 3, when: c => c.sg >= 15, t: 'The new recruits', x: 'Six new faces, and one of them has sat on the bucket.', ch: [
    ['Tell them about the bucket', { mates: 4 }, 'It is a good story now. It was not at the time.'],
    ['Take them all for a feed', { mates: 7, cash: -1200 }, 'One of them orders for the table, in a language nobody knew they spoke.'],
    ['Say nothing and train harder', { coach: 4, mates: -2, att: { work: 0.15 } }, 'They get the message, and so does {k}.']] },
  { id: 'ps_break', w: 2, when: c => c.sg >= 15, t: 'Three days off', x: 'The last free weekend until the end of the season.', ch: [
    ['Go home to {town}', { fam: 8, mor: 1 }, 'You mow a lawn, fix a gate and sleep for eleven hours in a single bed.'],
    ['Stay and get ahead', { coach: 4, fam: -3, att: { stam: 0.15 } }, 'It is you, a cleaner and a very loud ice machine.'],
    ['Drive until the road runs out', { mor: 2, body: 3 }, 'There is a pub at the end of it, with your picture behind the bar. They have spelt it wrong.']] },
  { id: 'ps_media', w: 2, when: c => c.sg >= 25, t: 'Season preview', x: 'A television crew wants one sentence about how the club will go this year.', ch: [
    ['"We will win it"', { p: 0.5, fans: 7, coach: -2, bad: { fans: 3, coach: -5 } }, 'It is on a banner by Friday. {k} sighs, and buys one.', '{k} plays it to the whole squad on a big screen. Twice.'],
    ['"Ask me in October"', { coach: 3 }, 'It is not much of a sentence, and {k} loves it.'],
    ['Talk about {mate} instead', { mates: 5 }, '{mate} has it framed. It is a joke, and it stays on the wall.']] },
];
