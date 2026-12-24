// Life at a Championship club (town.js). {g} your ground, {c} your club, {p} one of your players.
// Each choice: [label, effect, what happens, what happens if it goes wrong]. Effect: fans, all (everyone's morale), board, cash (club units, minus is a cost),
// gr: [grading pillar, points], p: odds, bad: the effect if it goes wrong.
export const TOWN = [
  { id: 'snow', t: 'Snow on the pitch', x: 'It snowed all night, and there is a game tomorrow. The groundstaff is one person, and a dog.', ch: [
    ['Ask the town to bring shovels', { fans: 5, all: 0.3, gr: ['com', 0.03] }, 'Two hundred people turn up. One of them has brought soup for everybody.'],
    ['Hire a machine', { cash: -0.15, board: 1 }, 'It clears the pitch in an hour, and the car park by accident.'],
    ['Let the forwards do it', { p: 0.6, all: 0.4, bad: { all: -0.4 } }, 'They build a snowman in the referee\'s spot, and then clear the rest.', 'It turns into a snowball fight. The backs lose, badly.']] },
  { id: 'raffle', t: 'The meat raffle', x: 'The half-time raffle has made more money than the shop this month. The butcher wants a bigger role.', ch: [
    ['Put the butcher on the shirt', { cash: 0.35, fans: 2, gr: ['fin', 0.05] }, 'There is a sausage on your sleeve now. It is the best-selling shirt you have ever had.'],
    ['Have {p} draw the winner every week', { fans: 4 }, '{p} wins it in the first week, and has to give it back.'],
    ['Leave it as it is', { board: 1 }, 'Some things should not be touched.']] },
  { id: 'roof', t: 'The roof', x: 'Part of the old stand\'s roof has blown into the road. Nobody was hurt. A bus is very surprised.', ch: [
    ['Fix it properly', { cash: -0.6, board: 2, gr: ['sta', 0.08] }, 'It does not leak any more. The people underneath say they miss it.'],
    ['Ask supporters who are roofers', { p: 0.65, cash: -0.1, fans: 4, gr: ['sta', 0.05], bad: { cash: -0.3, fans: 2 } }, 'Eleven roofers support {c}. It takes them a morning, and a lot of tea.', 'It turns out that nine of them are plasterers.'],
    ['Call it an open-air stand', { fans: -2 }, 'It rains on Saturday.']] },
  { id: 'film', t: 'Lights, camera', x: 'A film crew wants to use {g} for a story set in 1974. They say they will not need to change a thing.', ch: [
    ['Take the money', { cash: 0.6, fans: 1 }, 'They repaint a wall to look older. You ask them to paint it back. They cannot tell which one it was.'],
    ['Take it, and get the players in it', { cash: 0.4, all: 0.4, fans: 3 }, '{p} has one line, and says it differently every time.'],
    ['Say no', { board: -1, all: 0.1 }, 'They use a bus station.']] },
  { id: 'choir', t: 'The choir', x: 'The town choir needs somewhere to practise on Thursdays. The only big room is your dressing room.', ch: [
    ['Give them the room', { fans: 4, all: 0.2, gr: ['com', 0.03] }, 'Training has never had such good music. {p} has joined as a bass.'],
    ['Swap: they sing before home games', { fans: 5 }, 'They sing the club song in four parts. The away side applauds.'],
    ['Offer them the car park', { fans: -2 }, 'They sing outside your window instead.']] },
  { id: 'mascot', t: 'Mascot wanted', x: 'The person inside the mascot has moved to Spain. The head is on your desk. It is looking at you.', ch: [
    ['Hold auditions', { fans: 5 }, 'Forty people audition. The winner is a retired head teacher who can do a cartwheel.'],
    ['Make {p} do it', { p: 0.6, fans: 4, all: 0.4, bad: { fans: 1, all: -0.2 } }, 'Nobody has laughed so much all year. {p} asks to do it again.', '{p} walks into a goalpost, and then into another one.'],
    ['Retire the mascot', { fans: -4, board: 1 }, 'A child writes to you. You will remember that letter.']] },
  { id: 'board', t: 'The old scoreboard', x: 'The scoreboard has stuck on 8–6. It has said 8–6 for three games.', ch: [
    ['Start a fund for a new one', { fans: 3, gr: ['sta', 0.05] }, 'Somebody gives you a jar with nineteen years of coins in it.'],
    ['Go back to numbers on hooks', { fans: 4 }, 'Two children run it, and have never been late with a try.'],
    ['Try to win 8–6', { p: 0.3, all: 0.6, bad: { all: 0.1 } }, 'You tell the players. They write it on the wall, and hit everything that moves.', 'The players think it is a very good joke. It was not a joke.']] },
  { id: 'fb', t: 'The football club next door', x: 'The football club wants to share {g} next season, and to pay for it.', ch: [
    ['Say yes', { cash: 0.7, fans: -2, gr: ['fin', 0.06] }, 'They leave the goalposts up. {p} runs into one of them.'],
    ['Yes, if they look after the grass', { p: 0.6, cash: 0.5, gr: ['fin', 0.05], bad: { board: -1 } }, 'The grass has stripes. Nobody at {c} has seen stripes before.', 'They go somewhere with better grass.'],
    ['Say no', { fans: 3 }, 'It is your home. The fans make a banner that says so.']] },
];
