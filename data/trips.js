// Away trips for the coach (town.js), offered in the week of the game. Same layout as data/town.js, with two more keys:
// to: home clubs it can happen at (a women's side has the men's id with a W on the end), from: where your own club plays, AU (NRL, NRLW) or UK (Super League, Championship).
// {o} is the home club. Effect legs: everyone's fitness, in points.
// stay: only when the ground is far enough away to need a hotel. road: only when you can get there by bus.
// Clubs in the same line are neighbours. A club in no line is a long way from everybody.
export const NEAR = [['SYD', 'SOU', 'CBY', 'PAR', 'PEN', 'MAN', 'CRO', 'WST', 'STI', 'NEW'], ['BRI', 'DOL', 'GLD'], ['BAR', 'WHI', 'WOR'],
  ['WIG', 'STH', 'LEI', 'WAR', 'WID', 'SAL', 'OLD', 'ROC', 'SWI', 'NWC', 'LDS', 'WAK', 'CAS', 'HUD', 'BRA', 'YRK', 'BAT', 'DEW', 'DON', 'FEA', 'HAL', 'HUN', 'KEI', 'SHE', 'GOO', 'HKR', 'HFC']];
export const SEA = ['CAT', 'TOU', 'NZW', 'CHF']; // everybody else has to fly to these, and they have to fly to everybody else
export const TRIPS = [
  { id: 'heat', to: ['NQL'], t: 'Like a warm bath', x: 'It is thirty-one degrees in Townsville, and the air is mostly water. {p} is sweating, and you have not left yet.', ch: [
    ['Fly up two days early', { cash: -0.3, legs: 3 }, 'By game day they have stopped complaining, and started wearing thongs to meetings.'],
    ['Train in the sauna this week', { p: 0.6, legs: 3, all: -0.2, bad: { legs: -3, all: -0.2 } }, 'Everybody hates it. Everybody can breathe on Saturday.', '{p} falls asleep in there. Everybody else is just very pink.'],
    ['Do nothing and pack water', {}, 'You pack a lot of water.']] },
  { id: 'cold', to: ['CAN'], t: 'Bring a coat', x: 'The forecast for Canberra is two degrees, with a wind that comes straight off a mountain. Half your side has packed shorts.', ch: [
    ['Buy coats for everybody', { cash: -0.12, all: 0.4 }, 'They are enormous. The team walks in looking like one long sofa.'],
    ['Tell them that it is all in the mind', { p: 0.4, all: 0.5, bad: { all: -0.4 } }, 'They believe you. Two of them warm up without sleeves.', '"It is in my feet," says {p}.'],
    ['Warm up indoors, for longer', { legs: 2, fans: -1 }, 'The hotel ballroom has lost a chandelier, but nobody pulls a hamstring.']] },
  { id: 'perth', to: ['PTH'], t: 'The long flight', x: 'It is five hours to Perth. The airline has two rows with leg room, and you have thirteen forwards who say they are tall.', ch: [
    ['Forwards get the leg room', { legs: 2, all: -0.1 }, 'The halves fold themselves up like deck chairs.'],
    ['Draw names out of a hat', { p: 0.5, all: 0.4, bad: { all: -0.2, legs: -1 } }, '{p} wins it and gives it to the kit manager. There is applause at thirty thousand feet.', 'The smallest player wins both rows, and lies down.'],
    ['Pay for better seats', { cash: -0.5, legs: 3, board: -1 }, 'They land as fresh as daisies. The board has seen the bill.']] },
  { id: 'passport', to: ['NZW'], t: 'It is a different country', x: 'You are at the airport for the flight to Auckland. {p} is holding a gym card, and has just found out that you need a passport.', ch: [
    ['Send somebody to the house, fast', { p: 0.6, all: 0.4, bad: { cash: -0.15, legs: -1 } }, 'It was in the freezer. Nobody asks. They make it with four minutes to go.', 'The plane goes without them. They come on the next one, by way of two other cities.'],
    ['Put them on a later flight and fine them', { cash: 0.05, board: 1, all: -0.2 }, 'The fine goes to the end-of-season trip. {p} has to carry everyone\'s passport until August.'],
    ['Try the gym card', { p: 0.05, all: 1, bad: { all: 0.2 } }, 'The officer looks at the card, looks at {p}, and says, "Good luck on the weekend." You will never understand how.', 'It does not work. It does get a very good laugh out of the queue.']] },
  { id: 'france', to: ['CAT', 'TOU'], from: 'UK', t: 'Two days in the sun', x: 'You are away in France. {o} have put you in a hotel with a pool, a terrace and a menu that takes an hour to read.', ch: [
    ['Pool in the morning, then early nights', { legs: 2, all: 0.3 }, 'Everybody is relaxed. Everybody is also the same colour as a fire engine.'],
    ['Lock the menu away', { board: 1, legs: 2, all: -0.4 }, 'They eat pasta that you brought from home. The chef stands in the doorway, holding a hat.'],
    ['Let them enjoy it', { p: 0.5, all: 0.8, bad: { all: 0.5, legs: -3 } }, '{p} orders for the whole table in French, and gets most of it right.', '{p} orders for the whole table in French. It is eleven kilos of snails.']] },
  { id: 'jam', road: 1, from: 'UK', t: 'Not moving', x: 'The coach is stuck on the motorway. The game at {o} is in two hours, and the car in front has got its picnic table out.', ch: [
    ['Get changed on the bus', { legs: -1, all: 0.4 }, 'You arrive with nine minutes to spare, already strapped. {p} runs down the steps and straight on to the field.'],
    ['Warm up on the hard shoulder', { p: 0.4, fans: 5, bad: { board: -3 } }, 'Three lanes of cars cheer every catch. It is on the news before you arrive.', 'A police officer would like a word. It is quite a long word.'],
    ['Ring ahead and ask for a late start', { board: 1, legs: 1 }, 'They give you twenty minutes, and a cup of tea each.']] },
  { id: 'bags', stay: 1, t: 'The wrong bag', x: 'You are at the hotel. The kit bag is not. In its place there are forty green shirts that belong to an under-10s side.', ch: [
    ['Drive back for it yourself', { all: 0.5, board: -1 }, 'You are gone for six hours. When you come back there is a sandwich on your pillow, with a thank-you note.'],
    ['Buy plain shirts and a marker pen', { p: 0.6, cash: -0.05, fans: 5, bad: { fans: -2, cash: -0.05 } }, 'The hand-drawn numbers look wonderful. People ask where they can buy one.', 'It rains. By half-time everybody is number eight.'],
    ['Send the kit manager', { legs: 1, all: -0.1 }, 'It is back by morning. So are they, just.']] },
  { id: 'alarm', stay: 1, t: 'Fire alarm, 2 am', x: 'It is the third one tonight. The whole team is in the hotel car park, in pyjamas. There are a lot of {o} fans across the road, and they look pleased.', ch: [
    ['Change hotel, right now', { cash: -0.25, legs: 2 }, 'You walk there. It looks like the slowest, saddest parade in the world.'],
    ['Invite the fans over for a sing', { p: 0.5, all: 0.8, fans: 3, bad: { legs: -3, all: 0.2 } }, 'They know all the words, and so does {p}. By three o\'clock everybody has gone home friends.', 'They know a lot of songs. They know a lot of long songs.'],
    ['Back to bed, and say nothing', { p: 0.5, bad: { legs: -2 } }, 'It does not go off again. You lie awake waiting for it.', 'There is a fourth. There is a fifth.']] },
  { id: 'room', stay: 1, t: 'Who sleeps where', x: 'Nobody will share a room with {p}. The words "chainsaw" and "in a tunnel" have been used.', ch: [
    ['Give {p} a room alone', { cash: -0.04, all: 0.3 }, 'Everybody sleeps. The people on the floor below ring the desk about a motorbike.'],
    ['Take {p} in with you', { all: 0.5, board: -1 }, 'It is worse than they said. At breakfast, the team gives you a round of applause.'],
    ['Draw straws', { p: 0.5, all: 0.3, bad: { legs: -1, all: -0.2 } }, 'The loser turns out to be a very deep sleeper. A great partnership is born.', 'The loser spends the night in the bath, with a pillow over the taps.']] },
  { id: 'shed', t: 'The away sheds', x: '{o} have painted the away sheds pink, turned off the hot water, and left one very small chair.', ch: [
    ['Use it as fuel', { p: 0.6, all: 0.7, bad: { all: -0.3 } }, '{p} sits on the chair for the whole team talk. It is the best talk you have ever given.', 'It is hard to be angry in a pink room. Two of them have a nap.'],
    ['Get changed on the bus', { legs: -1, all: 0.3 }, 'It is warmer, and there are more chairs.'],
    ['Send them flowers to match', { fans: 4, board: 1 }, 'They put them in the home dressing room. You are told that it cheers the place up.']] },
];
