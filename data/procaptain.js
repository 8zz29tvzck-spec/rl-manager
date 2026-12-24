// Be a pro: being captain. Moments in a match and stories between them, only for a captain. Same layouts as promoments.js and prolife.js.
const ALL = ['FB', 'WG', 'CE', 'FE', 'HB', 'HK', 'PR', 'SR', 'LK'];
export const CAP_MOMENTS = [
  { id: 'cp_ref', who: ALL, on: 'x', when: c => c.cap, t: 'Third penalty in a row against you. The referee waves you over, and the whole ground is listening.', ch: [
    ['Ask what the player should do next time', ['lead', 'comp'], 0, 'lift', 'flat', 'You get an answer, and no more penalties for a while.', 'You get an answer, and another penalty.', [{ mates: 2, coach: 1 }, { mates: 1 }]],
    ['Say your players are being held down', ['lead', 'team'], 1.2, 'steal', 'flat', 'The next one goes your way. {foe} cannot believe it.', '"Thank you, captain," says the referee, in the voice teachers use.', [{ mates: 3, coach: 2 }, { coach: -1 }]],
    ['Nod, and walk away slowly', ['dec', 'comp'], -1.4, 'rest', 'flat', 'It is the slowest walk in the league. Everybody gets their breath back.', 'The referee has seen that one before.', [{ mates: 1 }, {}]]] },
  { id: 'cp_posts', who: ALL, on: 'x', when: c => c.cap && c.m < 0, t: 'They have scored again. You are standing under the posts, and nobody will look at anybody.', ch: [
    ['One job each, and say it out loud', ['lead', 'dec'], 0.2, 'lift', 'flat', 'Thirteen small promises. The next set is the best of the day.', 'By the ninth promise, the kick has gone over.', [{ mates: 3, coach: 1 }, { mates: 1 }]],
    ['Take the next hit-up yourself', ['str', 'run'], 0.8, 'metres', 'flat', 'Four of them stop you. Your side is standing up straight again.', 'Four of them stop you, and it takes a while to get up.', [{ mates: 3, fans: 2 }, { body: -1 }]],
    ['Tell a joke', ['comp', 'team'], 0.8, 'lift', 'flat', 'It is a terrible joke. {mate} laughs so hard that the other side looks worried.', 'Nobody laughs. A long way off, a child does.', [{ mates: 4 }, { mates: -1 }]]] },
  { id: 'cp_two', who: ALL, on: 'x', when: c => c.cap && Math.abs(c.m) <= 6, t: 'Penalty, thirty metres out. The kicker is holding the ball, and wants to know what you want to do.', ch: [
    ['Tap it, and go', ['dec', 'lead'], 1.4, 'break', 'flat', 'They were waiting for the tee. You are through before they turn around.', 'They were not waiting for the tee.', [{ mates: 2, fans: 3 }, { coach: -2 }]],
    ['Find touch, and set up', ['vis', 'dec'], 0, 'metres', 'nothing', 'Ten metres out with six to come. That will do.', 'It does not find touch.', [{ coach: 2 }, { coach: -1 }]],
    ['Ask who still has legs', ['team', 'lead'], 0.4, 'lift', 'flat', 'Eleven hands go up. You had better use one.', 'Two hands go up. One of them is scratching a nose.', [{ mates: 3 }, {}]]] },
  { id: 'cp_kid', who: ALL, on: 'x', when: c => c.cap, t: 'The youngest in the side has just dropped one, and is staring at the grass.', ch: [
    ['Give them the next carry', ['lead', 'team'], 0.4, 'metres', 'flat', 'They run as if the ball owes them money.', 'They drop that one too. You put an arm around them anyway.', [{ mates: 4 }, { mates: 2, coach: -2 }]],
    ['Tell them about your worst one', ['comp', 'team'], -0.6, 'lift', 'flat', 'They look up. Yours was much worse.', 'They were there. They have seen the clip.', [{ mates: 3 }, { mates: 1 }]],
    ['Stand next to them on defence', ['tack', 'lead'], 0.6, 'steal', 'flat', 'The next runner comes straight at them, and meets both of you. The ball comes out.', 'The next runner goes the other way.', [{ mates: 3, coach: 1 }, { mates: 1 }]]] },
  { id: 'cp_blue', who: ALL, on: 'x', when: c => c.cap, t: '{mate} has {foe} by the collar. The touch judge is running on.', ch: [
    ['Step between them', ['str', 'lead'], 0.4, 'lift', 'flat', 'It costs you a button, and saves you a player.', 'You get an elbow from each side.', [{ mates: 3, coach: 2 }, { body: -2, mates: 1 }]],
    ['Lead {mate} away, still talking', ['team', 'comp'], 0, 'rest', 'flat', 'By halfway {mate} is laughing. You wish you knew why.', '{mate} goes back for one more word.', [{ mates: 2, coach: 1 }, { coach: -1 }]],
    ['Join in', ['str', 'comp'], 1.4, 'lift', 'flat', 'Everyone feels better, except their coach.', 'You are the captain. It looks terrible.', [{ mates: 4, fans: 3, coach: -1 }, { coach: -4, fans: 1 }]]] },
];
export const CAP_EVENTS = [
  { id: 'cp_speech', w: 4, gap: 9, when: c => c.on && c.f.captain, t: 'The captain says a few words', x: 'Two hundred sponsors, one microphone, and nobody told you until dessert.', ch: [
    ['Thank the people who wash the jerseys', { fans: 3, mates: 3, coach: 1 }, 'The two of them stand up. The whole room does too.'],
    ['Tell the story about {mate} and the goat', { need: ['comp', 13], mates: 5, fans: 4, bad: { mates: -3, coach: -2 } }, 'You do the voice. You do the goat. A tyre company doubles its money.', 'You leave out the part that makes it funny.'],
    ['Read the menu, with feeling', { fans: 5, coach: -1 }, 'The chicken gets a standing ovation.']] },
  { id: 'cp_bonus', w: 4, gap: 12, when: c => c.on && c.f.captain, t: 'A word upstairs', x: 'The players want a couch that does not have a spring in it. They have voted. You are the one who has to ask.', ch: [
    ['Take the old couch to the meeting', { p: 0.6, mates: 7, fans: 2, bad: { mates: 2, coach: -3 } }, 'The chair sits on it. There is a new one by Friday.', 'It gets stuck in the lift. So does the chair.'],
    ['Put the numbers in a folder', { need: ['dec', 13], mates: 5, coach: 2, bad: { mates: -1 } }, 'It has a graph in it. Nobody can argue with a graph.', 'Somebody asks a question about the graph.'],
    ['Buy it yourself', { cash: -2500, mates: 6 }, 'It is green. Opinions are divided, but not about you.']] },
  { id: 'cp_rookie', w: 4, gap: 9, when: c => c.on && c.f.captain, t: 'First jersey', x: 'A young player makes their debut on the weekend, and {k} wants you to hand over the jersey.', ch: [
    ['Get their first junior coach to do it', { mates: 6, fam: 1, fans: 2 }, 'Nobody in the room is any use for ten minutes.'],
    ['Write them a letter', { mates: 4, coach: 2, cap: { lead: 0.2 } }, 'They keep it in their boot bag. They think you have not noticed.'],
    ['Sew a fish into the collar', { p: 0.6, mates: 7, bad: { mates: 3, coach: -3 } }, 'They play the whole game wondering who smells like that.', 'You sewed it into the wrong jersey. It was yours.']] },
  { id: 'cp_mate', w: 4, gap: 10, when: c => c.on && c.f.captain, t: 'Between you and me', x: '{mate} has been dropped, and asks you to talk to {k}.', ch: [
    ['Talk to {k}', { need: ['lead', 14], mates: 6, coach: 1, bad: { coach: -4, mates: 1 } }, '{k} listens, and gives {mate} a month to prove it.', '"I pick the side," says {k}. "You lead it."'],
    ['Offer to do extra training together', { mates: 4, fit: -2, cap: { lead: 0.2 } }, 'Six in the morning, every day, in the rain. {mate} is back in three weeks.'],
    ['Say {k} is right', { mates: -2, coach: 4 }, 'It is honest. It is a quiet drive home.']] },
  { id: 'cp_toss', w: 3, gap: 14, when: c => c.on && c.f.captain, t: 'Heads', x: 'You have lost six coin tosses in a row, and somebody has started a graph.', ch: [
    ['Let a young fan call it', { fans: 6, mor: 0.5 }, 'They call "side". It lands on heads. They are happy anyway.'],
    ['Practise', { mates: 3, mor: 0.5 }, 'Two hundred tosses in the car park. You win ninety-nine.'],
    ['Call tails for once', { p: 0.5, mates: 3, fans: 2, bad: { mates: 2, mor: -0.3 } }, 'Tails. The bench goes off as if you had won a final.', 'Heads. Of course it is heads.']] },
  { id: 'cp_group', w: 3, gap: 12, when: c => c.on && c.f.captain && !c.lost, t: 'Going too well', x: 'You are winning, and the room is getting comfortable. There was cake on Tuesday.', ch: [
    ['Take away the cake', { coach: 4, mates: -2, form: 0.4 }, 'They train angry. It is what you wanted.'],
    ['Eat the cake, then talk', { need: ['lead', 13], mates: 4, coach: 2, bad: { coach: -2 } }, 'You wait until everyone has a mouthful. It is the only way to be heard.', 'They only remember the cake.'],
    ['Leave them alone', { mates: 3 }, 'It is good cake.']] },
];
