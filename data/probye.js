// Be a pro: a week off in the season. Sent by pro.js when your club has the bye, never dealt at random.
export const BYE_EVENTS = [
  { id: 'bye_sleep', w: 0, t: 'Nothing on', x: 'It is Saturday, and there is no game. You are standing in the kitchen in your boots, out of habit.', ch: [
    ['Go back to bed', { body: 5, fit: 1 }, 'You sleep for thirteen hours. {mum} rings twice, and then rings {k}.'],
    ['Do a session on your own', { coach: 3, body: -2, form: 0.4 }, 'The gate is locked. So you climb it. {k} is already inside, for the same reason.'],
    ['Clean the kitchen', { mor: 1, fam: 1 }, 'There is a second bench under there. You had no idea.']] },
  { id: 'bye_home', w: 0, t: 'Home for the weekend', x: '{mum} has seen that you have the week off. Your old room is ready, and so is a list of jobs.', ch: [
    ['Do the whole list', { fam: 8, body: -1 }, 'The gutters are done. So are the gutters next door, and the ones next door to that.'],
    ['Eat, and avoid the list', { fam: 5, fit: -2, mor: 1.5 }, 'Four roast dinners in three days. {dad} does the gutters, and looks at you through the window.'],
    ['Say you have rehab', { p: 0.4, body: 3, bad: { fam: -4 } }, 'You rest, and you feel only slightly bad about it.', '"That\'s odd," says {mum}. "{k} said you were free."']] },
  { id: 'bye_park', w: 0, t: 'Down at the park', x: 'Your old junior club has a game this morning. You go to watch. They are one short, and everybody has turned round to look at you.', ch: [
    ['Run the water', { fans: 5, mor: 1 }, 'You are very good at it. A parent tells you that you should have played.'],
    ['Referee', { p: 0.5, fans: 7, bad: { fans: 2, mor: -0.5 } }, 'You get every call right. Both coaches shake your hand, which has never happened to a referee before.', 'You give one forward pass. It was not forward. You are told about it at the shops for a year.'],
    ['Coach the bench', { fans: 3, cap: { lead: 0.4 } }, 'There are two of them. One wants to be a prop, and the other wants a sausage.']] },
  { id: 'bye_couch', w: 0, t: 'Watching it on the couch', x: 'It is strange, watching everybody else play. {mate} has come round, with a lot of food and even more opinions.', ch: [
    ['Take notes on the next side you play', { coach: 4, cap: { ant: 0.3 } }, 'Their winger always looks before a kick. You write it down, and then you underline it.'],
    ['Argue with the referee through the screen', { mates: 5, mor: 0.5 }, 'You were both wrong. The referee cannot hear this, and never finds out.'],
    ['Turn it off at half-time', { body: 3, mor: 1 }, 'You go outside. There is weather, and birds. You had forgotten.']] },
  { id: 'bye_trip', w: 0, t: 'Four of you and a van', x: '{mate} has borrowed a van. There is a beach, about three hours away. There is one tent.', ch: [
    ['Drive through the night', { mates: 8, body: -3 }, 'You see the sun come up. Then you all fall asleep, and miss the rest of the beach.'],
    ['Go, but take your own tent', { mates: 4, body: 1, cash: -300 }, 'It rains. By midnight there are four people in your tent.'],
    ['Stay home and stretch', { body: 5, mates: -2 }, 'You get photos all weekend. In most of them, somebody is holding a cardboard cut-out of you.']] },
  { id: 'bye_school', w: 0, t: 'Show and tell', x: 'A teacher has asked you to talk to a class of six-year-olds. You have half an hour, and no idea what to say.', ch: [
    ['Answer questions', { p: 0.6, fans: 7, bad: { fans: 4, mor: -0.5 } }, '"Do you cry when you lose?" You say yes. It is the best answer anybody has ever given them.', 'The first question is "are you old?" The second is "why?"'],
    ['Teach them to tackle a beanbag', { fans: 6, body: -1 }, 'The beanbag is destroyed. So, briefly, is the teacher\'s faith in you.'],
    ['Take {mate}', { fans: 3, mates: 3 }, '{mate} is asked nothing but questions about dinosaurs, and knows all the answers.']] },
  { id: 'bye_body', w: 0, t: 'A list of small things', x: 'The physio has a free hour, and a list of everything that is slightly wrong with you. It has a second page.', ch: [
    ['Work through all of it', { body: 7, mor: -0.5 }, 'It hurts more than the games did. On Monday you can touch your toes.'],
    ['Just the shoulder', { body: 4 }, 'It clicks, and then it stops clicking. You both listen to the silence for a while.'],
    ['Say you are fine', { mor: 0.5, coach: -1 }, 'The physio writes something down. It is quite a long word.']] },
  { id: 'bye_cook', w: 0, t: 'Dinner for the team', x: 'You have told {mate} that you can cook. {mate} has told everybody. Nineteen people are coming, and you own one pan.', ch: [
    ['Cook it properly', { p: 0.5, mates: 9, bad: { mates: 5, cash: -400 } }, 'It is good. It is really good. Two props ask for the recipe and one asks to move in.', 'The fire brigade are very nice about it. They stay for the pizzas.'],
    ['Buy it, and hide the boxes', { p: 0.6, mates: 6, cash: -600, bad: { mates: 3, cash: -600 } }, 'They love it. You are asked how you did the rice. You say "slowly".', '{star} finds the boxes. They are pinned to your locker on Monday.'],
    ['Everyone brings something', { mates: 5, fit: -1 }, 'Eighteen people bring bread.']] },
];
