// Be a pro: living where your club is. One story for each place, once in a career, and only after you have settled in.
// Same layout as LIFE_EVENTS in prolife.js. at(...) takes club ids; a women's side has the men's id with a W on the end.
const at = (...ids) => c => c.on && ids.includes(c.club.length === 4 && c.club.endsWith('W') ? c.club.slice(0, 3) : c.club);
const S = (id, clubs, t, x, ch) => ({ id: 'pl_' + id, w: 7, once: 1, when: at(...clubs), t, x, ch });
export const PLACE_EVENTS = [
  S('bne', ['BRI', 'DOL'], 'Storm at four o\'clock', 'It is thirty-four degrees and the sky over Brisbane has gone green. {k} says there is time for one more drill.', [
    ['Do the drill', { p: 0.6, coach: 4, fit: 1, bad: { coach: 1, body: -2 } }, 'You finish it as the first drop lands. {k} looks up at the sky and nods, like they planned it together.', 'The hail is the size of golf balls. You learn how many people fit under one goalpost pad.'],
    ['Point at the sky', { mates: 4, coach: -1 }, 'Everybody runs. The drill cones are found in the next suburb.'],
    ['Go and move your car', { cash: 1500, coach: -2 }, 'Yours is the only car at the ground without a dent. Nobody will give you a lift ever again.']]),
  S('nql', ['NQL'], 'The pawpaw tree', 'There is a pawpaw tree over your back fence in Townsville. Every bat in the north knows about it, and they hold meetings at 3 am.', [
    ['Pick the lot and take them to training', { mates: 6, fit: -2 }, 'Sixty-one pawpaws. The physio room has not been this sticky since the tape broke.'],
    ['Learn to sleep through it', { need: ['natFit', 12], mor: 1, fit: 2, bad: { fit: -3 } }, 'By the second week you cannot sleep without them.', 'One of them has learned your alarm.'],
    ['Leave a sign: free pawpaws', { fans: 5 }, 'Half the street turns up. A neighbour leaves a jar of chutney with your number on it.']]),
  S('cbr', ['CAN'], 'Minus five', 'Canberra. Six in the morning. The grass crunches, and the ball bounces like a brick.', [
    ['Sleeves up, first out', { coach: 4, body: -2, cap: { work: 0.3 } }, 'You cannot feel your hands. {k} cannot feel theirs either, but writes your name down.'],
    ['Wear everything you own', { mates: 4 }, 'Four jumpers. You are tackled twice and do not notice.'],
    ['Buy the whole team gloves', { cash: -900, mates: 5, coach: -1 }, 'They are pink. It was that or none. Nobody drops a ball all morning.']]),
  S('mel', ['MEL'], 'The other football', 'Your neighbour in Melbourne is very friendly, and has asked three times what team you play for. They mean the other game.', [
    ['Take them to a game', { fans: 5, mor: 1 }, 'They shout "ball!" for eighty minutes. By the end, twelve people around them are doing it as well.'],
    ['Go to one of theirs', { fit: 1, att: { jump: 0.4 } }, 'You do not know the rules. Nor, it turns out, does the person next to you. But look at them jump.'],
    ['Say you work in an office', { mor: 1, fans: -1 }, 'It is peaceful. Then they see you on the news, with an ice pack and a very large trophy.']]),
  S('per', ['PTH'], 'Five hours each way', 'You live in Perth now. Every away game is on the other side of the country, and you have the middle seat.', [
    ['Trade seats with {mate}', { p: 0.5, body: 3, mates: -1, bad: { body: -2 } }, 'You tell {mate} that the middle is the safest. {mate} believes you as far as Adelaide.', '{mate} has heard that one before. {mate} told it to you.'],
    ['Walk the aisle every hour', { body: 3, mates: -1 }, 'You arrive fresh. The person in 14C has your autograph, and asks you to stop.'],
    ['Watch film the whole way', { coach: 3, body: -1, att: { ant: 0.4 } }, 'You land knowing what every one of them does on the fourth tackle. You do not know what day it is.']]),
  S('gld', ['GLD'], 'Four foot and clean', 'The surf is perfect, the whole Gold Coast is in it, and training is in fifty minutes.', [
    ['Six waves, then training', { p: 0.55, mor: 2, fit: 2, bad: { mor: 1, coach: -4 } }, 'You walk in with thirty seconds to spare. There is seaweed on you. Nobody says a word.', 'The seventh was the best one. You are eleven minutes late, and wet.'],
    ['Drive past slowly', { coach: 2, mor: -0.5 }, 'You wind the window down. That is as close as you get. {k} saw you do it, and was doing it too.'],
    ['Ask {k} to move training to the beach', { need: ['lead', 12], mates: 6, coach: 1, bad: { coach: -2 } }, 'Sand sprints. Everybody blames you by the third one, and thanks you by the last.', '"No," says {k}, looking out of the window for a bit too long.']]),
  S('new', ['NEW'], 'Swell in the baths', 'Recovery is at the ocean baths. In Newcastle that means the ocean comes over the wall and joins in.', [
    ['Get in first', { body: 4, fans: 2, mor: -0.5 }, 'A lady of eighty-one swims past you. She does this every morning, and says your left arm is lazy.'],
    ['Challenge {mate} to a lap', { p: 0.5, mates: 4, mor: 1, bad: { mates: 3, mor: -0.5 } }, 'You win by a hand. A pelican sees the whole thing.', '{mate} turns out to have grown up in there.'],
    ['Have a shower and say you went', { body: 1, coach: -2 }, 'Your hair is not salty. {k} sniffs, and walks on.']]),
  S('ill', ['STI'], 'Two home towns', 'One half of your fans is in Wollongong and the other half is in Kogarah. Both have asked you to open their winter fair. It is the same morning.', [
    ['Do both, and drive fast enough', { p: 0.6, fans: 9, body: -1, bad: { fans: 3, body: -2 } }, 'You cut the second ribbon with nine seconds to go. A choir cheers.', 'There is a truck on the pass. Wollongong cuts its own ribbon.'],
    ['Send {mate} to one', { fans: 4, mates: -1 }, '{mate} trips on the ribbon. That town will talk about it for years.'],
    ['Pick the smaller one', { fans: 5, mor: 1 }, 'Forty people and a dog in a hat. They will never forget that you chose them.']]),
  S('syd', ['SYD', 'SOU', 'CBY', 'PAR', 'PEN', 'MAN', 'CRO', 'WST'], 'An hour and ten', 'Your new place is twelve kilometres from training. This is Sydney, so that takes an hour and ten minutes.', [
    ['Start a car pool', { mates: 6, mor: -0.5 }, 'Four players, one small car, and {mate} picks the music. You now know every word of an album about trucks.'],
    ['Take the train', { fans: 5, fit: -1 }, 'A whole carriage helps you with your defence. One of them has drawn a diagram.'],
    ['Leave at five in the morning', { coach: 4, body: -1 }, 'It takes fourteen minutes. You wait two hours in the car park. {k} is already there.']]),
  S('akl', ['NZW'], 'Everybody\'s cousin', 'You have been in Auckland for two months and have been invited to nine barbecues. Six of them are this Sunday.', [
    ['Go to all six', { fans: 6, mates: 4, fit: -3 }, 'You eat for seven hours. By the fourth, people are introducing you as family.'],
    ['Have everyone at yours', { cash: -2500, mates: 6, fans: 3 }, 'Ninety people come. Somebody brings a guitar, and somebody else brings a much better one.'],
    ['Say you are in recovery', { body: 3, fans: -1 }, 'They understand. They bring you a plate. They bring you nine.']]),
  S('png', ['CHF'], 'The whole country', 'You went out for bread in Port Moresby. That was two hours ago. There are now about four hundred people walking home with you.', [
    ['Stop and pass a ball around', { fans: 9, fit: -1, mor: 1 }, 'A kid in bare feet steps you twice. You ask for their name, and give it to the club.'],
    ['Buy everybody bread', { cash: -3000, fans: 8 }, 'The baker shuts early for the first time in thirty years, and frames the last loaf.'],
    ['Go out the back way', { p: 0.4, body: 2, bad: { fans: 4 } }, 'You get home. You have forgotten the bread.', 'There are six hundred people out the back.']]),
  S('hull', ['HKR', 'HFC'], 'Which side of the river', 'You have bought a house in Hull. It is on the wrong side of the river. Nobody told you there was a wrong side.', [
    ['Paint the front door in club colours', { fans: 6, mor: -0.5 }, 'The postman supports the others. Your parcels now arrive in the hedge.'],
    ['Win the street over', { need: ['comp', 12], fans: 5, mor: 1, bad: { mor: -1 } }, 'It takes a month and a lot of cake. They still want you to lose, but only by a little.', 'You knock on every door. Every one of them has the score of the last derby ready.'],
    ['Sell it and cross the river', { cash: -6000, mates: 3, fans: 3 }, 'Your team carries the couch over the bridge. People beep. Not all of it is friendly.']]),
  S('fra', ['CAT', 'TOU'], 'Bonjour', 'You live in the south of France. You have eleven words of French, and four of them are cheese.', [
    ['Take lessons three nights a week', { mates: 6, fans: 3, fit: -1 }, 'After a month you make a joke in French. Nobody laughs, but they correct your grammar, which is love.'],
    ['Do the interview in French anyway', { p: 0.5, fans: 9, bad: { fans: 5, mor: -0.5 } }, 'You thank the fans, the coach and your legs. It is on the back page by morning.', 'You mean to say you are excited. That is not what you say.'],
    ['Point at things', { mor: 1, mates: -1 }, 'It works for bread and for coffee. It does not work for calling a move on the last tackle.']]),
  S('lan', ['WIG', 'STH', 'LEI', 'WAR', 'WID', 'SAL', 'OLD', 'ROC', 'SWI'], 'Gravy', 'You have been asked, in front of a full chip shop, whether you want gravy. You sense that this is not really a question.', [
    ['Yes. On everything', { fans: 6, fit: -2 }, 'The whole shop breathes out. The lady behind the counter calls you "love" for the rest of your life.'],
    ['Ask what is in it', { p: 0.4, fans: 4, mor: 1, bad: { fans: -3 } }, 'It goes quiet. "Nobody has ever asked," she says, and she is moved.', 'Somebody\'s grandad puts down his fork.'],
    ['Just a salad, thanks', { fit: 2, coach: 2, fans: -4 }, 'There is no salad. They make you one. It is a pickled egg.']]),
  S('yor', ['LDS', 'WAK', 'CAS', 'HUD', 'BRA', 'YRK', 'BAT', 'DEW', 'DON', 'FEA', 'HAL', 'HUN', 'KEI', 'SHE', 'GOO'], '"Not bad"', 'A man in a flat cap has watched you train every day since you arrived. Today he spoke. He said, "Not bad."', [
    ['Thank him', { mor: 2 }, 'He nods. {mate} tells you that he has only said it twice before, and one of those was about a dog.'],
    ['Ask what you could do better', { coach: 2, att: { ant: 0.4, dec: 0.3 }, mor: -0.5 }, 'He takes out a notebook. It has a chapter on you.'],
    ['Get it printed on a shirt', { cash: 2000, fans: 5 }, 'It outsells the home jersey. He buys one, and says it is not bad.']]),
  S('cum', ['BAR', 'WHI', 'WOR'], 'The long way round', 'Playing in Cumbria means that everywhere else is four hours away. The bus has one film, and it is in Danish.', [
    ['Do all the voices yourself', { need: ['comp', 12], mates: 7, bad: { mates: 2 } }, 'By Preston you have written a love story and a car chase. Everybody cries at the end.', 'You run out of plot at Penrith, the other one.'],
    ['Learn Danish', { mor: 1, mates: 2, body: -1 }, 'By June you can order a coffee and say who did it.'],
    ['Drive yourself', { cash: -400, body: 2, mates: -2 }, 'You get behind a tractor. The bus overtakes you, and thirty faces wave.']]),
  S('wal', ['NWC'], 'Hymns and arias', 'After training in North Wales somebody starts to sing. Then everybody does, in parts, and they are looking at you.', [
    ['Sing', { p: 0.5, mates: 6, fans: 3, bad: { mates: 4, mor: -0.5 } }, 'It turns out that you are a baritone. You had no idea.', 'It turns out that you are not a baritone. They are very kind about it.'],
    ['Mouth the words', { mates: -1, coach: 1 }, 'The person next to you leans over. "It\'s in Welsh, that bit," they whisper. "You\'re doing the wrong shapes."'],
    ['Conduct', { need: ['lead', 13], mates: 6, bad: { mates: 1, mor: -0.5 } }, 'You wave your arms, and they follow. You feel like the king of something.', 'They were already finished.']]),
  S('soc', ['NCT', 'BIR'], 'The round one', 'The kids at the park here have only ever kicked a round ball. They look at yours as if somebody has sat on it.', [
    ['Teach them to pass it', { fans: 6, fit: -1 }, 'An hour later there are thirty of them. One throws a spiral over a parked van, and goes very quiet.'],
    ['Join in with theirs', { p: 0.5, fans: 5, mor: 1, bad: { fans: 3, body: -1 } }, 'You score with your shin. You do the whole celebration.', 'You tackle a nine-year-old\'s dad. It was a good tackle. It was the wrong game.'],
    ['Leave them the ball', { cash: -100, fans: 4 }, 'You drive past a week later. They have made up their own rules, and some are better.']]),
  S('ldn', ['LON'], 'Mind the gap', 'You are a professional footballer in London, on a train, in full kit, with a ball. Nobody has looked up.', [
    ['Invite the whole carriage', { p: 0.5, fans: 8, bad: { fans: 1, mor: -0.5 } }, 'Eleven of them come. One has never been so happy, and now runs the supporters\' club.', 'Everyone turns a page at the same time.'],
    ['Enjoy the quiet', { mor: 1.5 }, 'In some towns you cannot buy milk. Here you could juggle fire.'],
    ['Ask someone the way', { mates: 2, fit: -1, fans: 1 }, 'They are from Wigan. You talk for nine stops, and both miss yours.']]),
];
