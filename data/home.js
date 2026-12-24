// Life at home for clubs in the NRL, NRLW and Super League (town.js). Same layout as data/town.js. of: the clubs it can happen at (a women's side has the men's id with a W on the end).
// Leave out `of` and it can happen anywhere. {g} your ground, {c} your club, {p} one of your players. cash is in the club's own unit, so keep it small.
export const HOME = [
  { id: 'syd', of: ['SYD'], t: 'Coffee at Bondi', x: 'A café by the beach wants to name a coffee after {p}. It costs eleven dollars, and it is mostly foam.', ch: [
    ['Launch it with the whole team', { fans: 2, cash: 0.03, legs: -1 }, 'The queue goes round the corner. Nobody finishes one.'],
    ['Only if it gets smaller', { all: 0.3 }, 'It is now eleven dollars and tiny. {p} says it is an honour.']] },
  { id: 'sou', of: ['SOU'], t: 'Rabbits, actual ones', x: 'A supporter has brought four live rabbits to training, for luck. There are now nine.', ch: [
    ['Give them the spare pitch', { fans: 3, cash: -0.02 }, 'There are thirty by the weekend. The groundskeeper is learning their names.'],
    ['Find them homes', { p: 0.7, fans: 2, all: 0.2, bad: { all: 0.4 } }, 'Every one goes to a member. There is a waiting list.', 'Eight of them go. {p} is hiding the ninth, and everybody knows.']] },
  { id: 'cby', of: ['CBY'], t: 'The drum section', x: 'The drummers at {g} would like to come to training, to practise. All day.', ch: [
    ['Let them in on Thursday', { fans: 2, p: 0.6, all: 0.4, bad: { fans: 2, all: -0.3 } }, 'You have never seen a defensive line move so well in time.', 'Nobody hears a call for an hour. You run it all again on Friday.'],
    ['Ask them to save it for game day', { fans: -1, legs: 1 }, 'They do save it. The roof moves.']] },
  { id: 'par', of: ['PAR'], t: 'Eels', x: 'There are real eels in the Parramatta River. A ranger offers to bring one in for {p} to hold, for a photo.', ch: [
    ['Say yes', { p: 0.4, fans: 4, bad: { fans: 3, all: 0.4 } }, 'A calm eel, a calm player, and a very good photo.', 'You cannot hold an eel. Everyone now knows this, including {p}, who was wearing a suit.'],
    ['Look at them from the bank', { all: 0.2 }, 'It is the quietest hour of the season.']] },
  { id: 'pen', of: ['PEN'], t: 'Up the mountain', x: 'The Blue Mountains are right there. The fitness staff would like to take the squad up some stairs.', ch: [
    ['All nine hundred of them', { legs: 3, all: -0.3 }, 'Nobody speaks on the way home. There is a lookout. Nobody looked out.'],
    ['Ride the railway instead', { all: 0.5 }, 'It is the steepest railway in the world. {p} had both eyes shut.']] },
  { id: 'man', of: ['MAN'], t: 'The ferry', x: 'Traffic has stopped on every road out. Half your side can see the ferry, and it can see them.', ch: [
    ['Everyone on the ferry', { fans: 2, all: 0.3 }, 'A tour group thinks they are the entertainment. By the harbour bridge, they are.'],
    ['Wait for the bus', { legs: -2 }, 'You wait. You could have swum it.']] },
  { id: 'cro', of: ['CRO'], t: 'A fin', x: 'The recovery swim has stopped. {p} is standing on the sand and says there was a fin.', ch: [
    ['Everyone out', { all: 0.2, legs: -1 }, 'It was a paddleboard. You would do the same again.'],
    ['"You are the Sharks. Get in."', { p: 0.7, legs: 2, fans: 1, bad: { all: -0.3 } }, 'They get in. It turns out to be a dolphin, showing off.', 'They get in as far as the ankles, and stand there in a line.']] },
  { id: 'wst', of: ['WST'], t: 'The hill', x: 'It has rained for a week, and children are sliding down the hill at {g} on cardboard. {p} would like a turn.', ch: [
    ['One turn each', { p: 0.8, all: 0.6, fans: 3, bad: { fans: 3, legs: -2 } }, 'Seventeen turns. Somebody has kept score, and it was not the coaches.', 'There is a fence at the bottom. There was a fence at the bottom.'],
    ['Sign the cardboard instead', { fans: 2 }, 'You sign a hundred boxes. One had a fridge in it.']] },
  { id: 'sti', of: ['STI'], t: 'Two homes', x: 'Kogarah and Wollongong both want the open training day. Both mayors have your number.', ch: [
    ['Kogarah in the morning, Wollongong after lunch', { fans: 4, legs: -3 }, 'Two sausage sizzles, one motorway, and a very quiet Sunday.'],
    ['Toss a coin, live on radio', { p: 0.5, fans: 2, bad: { fans: 1, board: -1 } }, 'It comes down fair, and even the losers enjoy it.', 'The coin rolls under the desk. The inquiry goes on for three days.']] },
  { id: 'new', of: ['NEW'], t: 'Early in the ocean baths', x: 'The recovery session is in the ocean baths at dawn. Forty locals are already in there, and the oldest one is in your lane.', ch: [
    ['Swim with them', { legs: 2, fans: 2 }, '{p} is overtaken by somebody aged eighty-one, twice.'],
    ['Come back at nine', { legs: 1, all: 0.2 }, 'The tide has come back too. {p} is retrieved from the rocks, laughing.']] },
  { id: 'can', of: ['CAN'], t: 'Frost', x: 'The pitch is white and hard, and so are the players. It is minus four at training.', ch: [
    ['Train at noon', { all: 0.3, legs: 1 }, 'It is plus four at noon. Someone takes a glove off.'],
    ['Train now. It is an advantage', { p: 0.5, legs: 3, bad: { all: -0.4 } }, 'By August the visitors are blue, and you are not.', '{p} drops the first ball, and it cracks.']] },
  { id: 'mel', of: ['MEL'], t: 'The other football', x: 'A taxi driver has asked {p} which AFL club they play for. It is the fourth time this week.', ch: [
    ['Hand out free tickets at the taxi rank', { fans: 3, cash: -0.03 }, 'Two hundred drivers come. They want to know why nobody is bouncing the ball.'],
    ['Say Collingwood', { p: 0.5, all: 0.6, bad: { all: 0.3, fans: -1 } }, 'The driver turns the meter off.', 'The driver supports Carlton. {p} walks the rest of the way.']] },
  { id: 'bri', of: ['BRI'], t: 'On the river', x: 'The city wants to put your whole squad on a river ferry, with a band, on a Saturday morning.', ch: [
    ['All aboard', { fans: 4, legs: -1 }, 'There are people on every bridge. {p} steers for a bit, which was not planned.'],
    ['Send the injured ones', { fans: 1, all: 0.2 }, 'It is the best crutch parade that Brisbane has seen.']] },
  { id: 'dol', of: ['DOL'], t: 'End of the jetty', x: 'An old fisherman at Redcliffe says the club will win if {p} catches a fish off the jetty before Saturday.', ch: [
    ['Give them the afternoon off to try', { p: 0.4, all: 0.8, fans: 2, bad: { all: 0.2 } }, 'It is the size of a pen. It counts.', 'Four hours, one crab, and an argument with a pelican.'],
    ['Buy one from the shop', { fans: 1 }, 'The fisherman looks at the price sticker, and says nothing.']] },
  { id: 'gld', of: ['GLD'], t: 'The big one', x: 'A theme park will close its biggest ride for your team, for an hour, if somebody rides it in full kit.', ch: [
    ['Everybody rides', { p: 0.7, all: 0.7, fans: 2, bad: { all: 0.4, legs: -2 } }, '{p} goes eleven times.', 'Lunch was before, and not after. That was your mistake.'],
    ['Just you', { fans: 3 }, 'Your face at the drop is on the side of a bus by Monday.']] },
  { id: 'nql', of: ['NQL'], t: 'Do not use the back field', x: 'There is a crocodile warning on the creek behind the training field. {p} kicked four balls in there yesterday.', ch: [
    ['Buy four new balls', { cash: -0.01 }, 'The cheapest decision you make all year.'],
    ['Ask the ranger to look', { p: 0.6, fans: 2, bad: { fans: 3, cash: -0.02 } }, 'It was a log. The balls are back, and the log is a member.', 'It was not a log. It has kept one of the balls.']] },
  { id: 'nzw', of: ['NZW'], t: 'Up a volcano', x: 'Auckland is built on volcanoes. The players want to take a new signing up Rangitoto, and nobody has mentioned the walk.', ch: [
    ['Go with them', { all: 0.5, legs: 1 }, 'You can see the ground from the top. {p} can see lunch.'],
    ['Send them, and stay on the boat', { all: 0.3, legs: 1, board: -1 }, 'They wave from the top. It takes you a moment to see which kind of wave.']] },
  { id: 'pth', of: ['PTH'], t: 'A quokka selfie', x: 'It is a bonding day on Rottnest Island, and each player has to come back with a photo of a quokka smiling.', ch: [
    ['Winner picks the bus music', { all: 0.6 }, '{p} wins. The quokka was a natural. The music is awful.'],
    ['Make it a race on bikes', { legs: 2, all: 0.3 }, 'Twenty-two kilometres, and one flat tyre. The quokkas watch.']] },
  { id: 'chf', of: ['CHF'], t: 'The whole street', x: 'You planned a light run through Port Moresby. There are now about four thousand people running with you.', ch: [
    ['Keep running', { fans: 5, legs: 1 }, 'It becomes the longest cool-down in history. Nobody wants to stop.'],
    ['Stop and play touch', { fans: 4, all: 0.5 }, 'It is two thousand a side. {p} never gets the ball.']] },
  { id: 'wig', of: ['WIG'], t: 'The pie question', x: 'The nutritionist has banned pies from the canteen. In Wigan. There are people at the gate.', ch: [
    ['Bring back the pie', { fans: 3, legs: -1, all: 0.4 }, 'Order is restored. Somebody hands you one in a barm, and you understand everything.'],
    ['Pies on Mondays only', { fans: 1, legs: 1 }, 'Mondays are now the best-attended training session in the league.']] },
  { id: 'sth', of: ['STH'], t: 'Made of glass', x: 'The glass museum would like {p} to blow a vase for charity.', ch: [
    ['Send {p}', { p: 0.4, fans: 3, bad: { fans: 3, all: 0.4 } }, 'It is a real vase. It holds water and everything.', 'It is a glass potato. It raises more than the vases.'],
    ['Send the club doctor', { fans: 1 }, 'Steady hands, very good lungs, no sense of colour.']] },
  { id: 'lds', of: ['LDS'], t: 'The old stand', x: 'Somebody has carved their name in a seat at Headingley, with a date from before the war. The builders want to replace the seat.', ch: [
    ['Find the family', { p: 0.7, fans: 4, bad: { fans: 1 } }, 'A great-granddaughter comes to the game, and sits in it.', 'Nobody comes forward, but eleven people say it was them.'],
    ['Put it behind glass in the shop', { fans: 1, cash: 0.03 }, 'It is the most popular thing in there, and it is not for sale.']] },
  { id: 'war', of: ['WAR'], t: 'The wire', x: 'A supporter who used to work in a wire factory has made you a life-size wolf. It is two hundred kilos, and in the car park.', ch: [
    ['Put it by the front gate', { fans: 3, cash: -0.02 }, 'Children climb it. So does {p}.'],
    ['Leave it where it is', { board: -1, fans: 2 }, 'It is in the chairman\'s space. The chairman now parks round the corner.']] },
  { id: 'hfc', of: ['HFC'], t: 'Black and white', x: 'The dressing room has been painted. One wall is a slightly red sort of pink, and somebody will have to explain that.', ch: [
    ['Paint it again tonight', { cash: -0.02, all: 0.2 }, 'You and {p} finish at two in the morning. It is very white.'],
    ['Blame the light', { p: 0.4, all: 0.5, bad: { fans: -2 } }, 'Nobody mentions it again.', 'There is a photo of it on the other side of the river within the hour.']] },
  { id: 'hkr', of: ['HKR'], t: 'Early bird', x: 'The robin that lives in the stand at {g} has built a nest in the scoreboard. It is in the middle of the home score.', ch: [
    ['Leave the nest alone', { fans: 3 }, 'You play three weeks without a second digit. Nobody minds, and there are four chicks.'],
    ['Move it, very gently', { p: 0.6, board: 1, fans: 1, bad: { fans: -2 } }, 'She likes the new place better. It has a view of the try line.', 'She moves it back. She is quicker than your electrician.']] },
  { id: 'lei', of: ['LEI'], t: 'Leopard print', x: 'The owner has had an idea about leopard print. It is for the team bus, the tracksuits and possibly the pitch.', ch: [
    ['The bus, yes', { fans: 3, board: 1 }, 'You can see it from the motorway. You can see it from the next motorway.'],
    ['All of it', { p: 0.5, fans: 4, board: 2, bad: { board: 1, all: -0.3 } }, 'You look ridiculous. You also look like nobody else in the league.', '{p} cannot be found on the training field for an hour.']] },
  { id: 'hud', of: ['HUD'], t: 'Where it began', x: 'A guide is leading a tour through the George Hotel, where the game was born in 1895. They have asked if your team could stand still, in the lobby, in big moustaches.', ch: [
    ['Moustaches on', { fans: 3, all: 0.4 }, 'A visitor asks {p} if they are wax.'],
    ['Take the players on the tour', { all: 0.3, board: 1 }, 'It goes quiet in there. Then someone asks where the bar was.']] },
  { id: 'wak', of: ['WAK'], t: 'Rhubarb', x: 'It is rhubarb season. A grower has offered the squad a tour of the dark sheds, where they pick it by candlelight.', ch: [
    ['Take the squad', { all: 0.5, fans: 1 }, 'You can hear it grow. {p} asks to hear it again.'],
    ['Take the crates', { legs: 1 }, 'There are forty crates. It is crumble until April.']] },
  { id: 'cas', of: ['CAS'], t: 'Sweets', x: 'The next town along is famous for its liquorice. A supporter has left a sack of them in the dressing room, before a weigh-in.', ch: [
    ['Two each', { all: 0.3 }, 'Two each, you said. The sack weighs half of what it did.'],
    ['Lock it in your office', { all: -0.1, legs: 1 }, 'You put on a kilo and a half.']] },
  { id: 'cat', of: ['CAT'], t: 'Lunch', x: 'It is Perpignan, and lunch is two hours. A new signing has asked if there is a quicker one.', ch: [
    ['Explain lunch', { all: 0.5, fans: 1 }, 'They stay for three hours. They are one of you now.'],
    ['Bring in a sandwich', { legs: 1, fans: -2 }, 'The cook has taken her coat, and it takes four people to bring her back.']] },
  { id: 'tou', of: ['TOU'], t: 'The other code', x: 'It is a fifteen-a-side city, and your bus is behind their parade. It is moving at walking pace.', ch: [
    ['Get out and join in', { p: 0.6, fans: 3, bad: { fans: 1, all: 0.3 } }, 'You give out two thousand tickets by the river.', 'By the end {p} has been given a flag, and is not sure whose.'],
    ['Take the side streets', { legs: -1, all: 0.2 }, 'The bus is still wedged in one of them.']] },
  { id: 'lon', of: ['LON'], t: 'Mind the gap', x: 'The bus is not coming. The quickest way to {g} is the Underground, with seventeen players, four physios and a scrum machine.', ch: [
    ['Take the train', { p: 0.6, fans: 3, bad: { legs: -1, all: 0.4 } }, 'By the third stop you have sold forty tickets.', '{p} gets off one stop early, with the bag of boots.'],
    ['Walk it', { legs: 1, all: -0.1 }, 'Nobody in London looks up.']] },
  { id: 'bra', of: ['BRA'], t: 'The bowl', x: 'It is snowing at Odsal, sideways, and the pitch is at the bottom of a very large hole. The bus driver will not go down.', ch: [
    ['Walk down', { legs: 1, all: 0.2 }, '{p} goes down on a tea tray and is first to training by six minutes.'],
    ['Train in the car park', { fans: 1, legs: -1 }, 'A traffic warden watches for a while, and then joins the line.']] },
  { id: 'yrk', of: ['YRK'], t: 'Ghosts', x: 'It is the most haunted city in the country. {p} says that there is something in the kit room.', ch: [
    ['Spend the night in there', { p: 0.6, all: 0.6, bad: { all: 0.3, legs: -2 } }, 'It is the boiler. You tell them it was a Roman.', 'It was not the boiler. Nobody slept, and nobody will talk about it.'],
    ['Sell tickets', { cash: 0.04, fans: 2 }, 'Two sold-out tours. The ghost did not turn up for the second.']] },
  // anywhere
  { id: 'naming', t: 'Name the lawnmower', x: 'The new mower at {g} needs a name, and the supporters are voting. Your analyst says this can only go one way.', ch: [
    ['Let the vote stand', { fans: 3, board: -1 }, 'It wins by nine thousand votes. The mower is called {p}.'],
    ['Pick one yourself', { board: 1, fans: -1 }, 'You call it Kevin. It is a fine name. There is a petition.']] },
  { id: 'bee', t: 'Bees', x: 'There are bees in the video room. A great many, and they have settled on the projector.', ch: [
    ['Ring a beekeeper', { cash: -0.01, fans: 1 }, 'The club now has honey. It is sold at the gate, and it is delicious.'],
    ['Cancel the video session', { p: 0.5, all: 0.6, bad: { all: 0.3, board: -1 } }, 'Everybody has already seen the tackle that you were going to show {p}. {p} thanks the bees.', 'You hold it in the corridor, on a phone. Seventeen people watch a tiny tackle.']] },
  { id: 'wax', t: 'It does not look like them', x: 'A local artist has painted {p} on the side of a building, four storeys high. The eyes are looking at different suburbs.', ch: [
    ['Hold a grand opening', { fans: 3, all: 0.3 }, '{p} makes a short speech, and stands so that it only shows one eye.'],
    ['Ask for a small correction', { p: 0.5, fans: 2, bad: { fans: 3 } }, 'Much better. Now it only looks surprised.', 'The eyes are fine. Something has happened to the nose.']] },
  { id: 'lost', t: 'The team sheet', x: 'You left this week\'s team sheet in a café. It has been handed in, with corrections.', ch: [
    ['Read the corrections', { p: 0.4, all: 0.3, legs: 1, bad: { board: -1 } }, 'One of them is very good. You use it.', 'They have dropped you, and put themselves at halfback.'],
    ['Offer them a season ticket and a pen', { fans: 2 }, 'They come every week. They never need the pen, because they bring four.']] },
  { id: 'dogday', t: 'Bring your dog', x: 'Marketing would like a "Bring your dog" game. They have sold nine hundred dog tickets. There is no plan for the ball.', ch: [
    ['Go ahead', { p: 0.6, fans: 5, bad: { fans: 3, cash: -0.03 } }, 'Not one bark during the minute of silence. Humans could learn from it.', 'One dog, one ball, six minutes. It is the best run of the season, and it goes the wrong way.'],
    ['Small dogs only', { fans: 2 }, 'It turns out that small dogs are worse.']] },
];
