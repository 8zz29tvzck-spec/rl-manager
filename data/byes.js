// A week without a game, for the coach (town.js). Same layout as data/town.js: {g} your ground, {c} your club, {p} one of your players. from: 'UK' or 'AU' if it only fits there.
export const BYES = [
  { id: 'golfday', t: 'No game, no plan', x: 'There is no game this week. The players have found out, and {p} has already booked a golf course.', ch: [
    ['Let them play all eighteen', { all: 0.7, legs: -1 }, 'Four balls in the lake, one buggy in the lake. {p} says the two are not connected.'],
    ['Nine holes, then the gym', { all: 0.3, legs: 2 }, 'They hit the ball a long way. Very little of it is forwards.'],
    ['Cancel it and train', { legs: 3, all: -0.6, board: 1 }, 'It is a good, hard session. {p} trains in golf shoes.']] },
  { id: 'phones', t: 'Four days off', x: 'The senior players would like four days off, and nobody to ring them. That includes you.', ch: [
    ['Four days. See you Thursday', { p: 0.8, all: 0.8, legs: 3, bad: { all: 0.6, legs: -3 } }, 'They come back rested. {p} has learned to make bread.', 'They come back very happy, a little sunburnt, and about two kilos heavier each.'],
    ['Two days, phones on', { all: 0.3, legs: 2 }, 'You ring {p} once, to check. {p} was asleep, which was the idea.'],
    ['Nobody goes anywhere', { all: -0.6, board: 2 }, 'You are all at training. Nobody is in the mood to be at training.']] },
  { id: 'bush', from: 'AU', t: 'The long way out', x: 'A small town eight hours away has asked if some of the team could visit. They lost their club in the drought, and they still have the posts.', ch: [
    ['Take the whole squad', { fans: 6, all: 0.5, legs: -2, cash: -0.04 }, 'Six hundred people, in a town of four hundred. {p} signs a sheep, with permission.'],
    ['Send {p} and three others', { fans: 3, all: 0.1 }, 'They were meant to stay an hour. They ring the next day to say they have been given a cow.'],
    ['Send a box of jerseys', { fans: 1 }, 'A photo comes back. The whole school is wearing them, and so is the dog.']] },
  { id: 'amateur', from: 'UK', t: 'Sunday morning', x: 'An amateur club down the road needs coaches for Sunday\'s under-nines. There are a hundred and forty under-nines.', ch: [
    ['Send twelve players', { fans: 5, all: 0.4, legs: -1 }, '{p} is taught a new step by somebody aged eight. It is in the playbook now.'],
    ['Go yourself, with a flask', { fans: 3, board: 1 }, 'You say you are only there to watch. By ten o\'clock you are lying in the mud showing a child how to play the ball.'],
    ['Wish them well', { legs: 1 }, 'They find twelve grandads. It goes very well, and very slowly.']] },
  { id: 'swap', t: 'Everybody swap', x: 'For the last session before the days off, {p} wants the backs to play as forwards, and the forwards as backs.', ch: [
    ['Full contact', { p: 0.6, all: 0.8, bad: { all: 0.5, legs: -4 } }, 'A prop throws a cut-out pass and it is perfect. Nobody will ever hear the end of it.', 'It is the best session of the year, and eleven people need ice.'],
    ['Touch only', { all: 0.5 }, 'The forwards all want to kick. All of them. Every time.'],
    ['Do some video instead', { board: 1, all: -0.2 }, 'You turn the lights on after an hour. Nine of them blink.']] },
  { id: 'paint', t: 'The ground is empty', x: 'With no game at {g} this week, the ground staff want to know if there is anything you would like done to the dressing room.', ch: [
    ['Let the players paint it', { all: 0.6, cash: -0.03 }, 'There is a mural. It is either the team, or a flood.'],
    ['Better showers', { cash: -0.15, all: 0.7 }, 'The hot water now lasts for all seventeen. The last player out used to be {p}, who cries a little.'],
    ['Hire the ground out for a concert', { cash: 0.3, p: 0.6, bad: { cash: 0.3, legs: -2 } }, 'It is a brass band. The grass does not mind at all.', 'It is not a brass band. The far corner is now a beach, and you train on it.']] },
  { id: 'dressup', t: 'Family day', x: 'The players\' families have been asked in for the week off. It is meant to be a barbecue. There are now three jumping castles.', ch: [
    ['Get on the jumping castle', { all: 0.7, fans: 2, board: -1 }, 'You are on it for ninety minutes. The chairman arrives in the middle of a somersault.'],
    ['Run the barbecue', { all: 0.5 }, 'You burn most of it. {p}\'s nan takes the tongs off you without a word.'],
    ['Give a short speech', { board: 2, all: 0.1 }, 'It is not short. A small child in the front row lies down.']] },
  { id: 'watch', t: 'Watching the others', x: 'Every other coach is working this weekend. You have two days, a couch, and a very long list of games you could watch.', ch: [
    ['Watch them all', { board: 2, legs: 1 }, 'You fill a notebook. You also find a crisp packet from last season.'],
    ['Watch them with the players', { p: 0.65, all: 0.6, bad: { all: -0.2 } }, '{p} calls every play before it happens. You start writing it down.', 'Forty people, one couch, and a fight over the remote.'],
    ['Turn it off and go for a walk', { all: 0.3 }, 'You come back calmer. Everybody notices, and nobody says anything in case it stops.']] },
];
