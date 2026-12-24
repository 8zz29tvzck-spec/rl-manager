// Be a pro: more talks before kick-off and at half-time, so that a long career does not hear the same ones every month.
// Same layout as PRE and HALFTIME in propaths.js: [label, plan, what happens]. A plan gives a little and takes a little.
export const PRE_MORE = [
  { id: 'b_socks', t: 'You have worn the same socks for four wins in a row. They have developed a personality.', ch: [
    ['Wear them again', { x: 0.04, mates: -2 }, 'Nobody will sit next to you. Nobody will tackle you, either, with luck.'],
    ['New socks, new day', { d: 0.03, body: 1 }, 'The old ones stay in the bag. They look at you.'],
    ['Lend them to {mate}', { mates: 4, a: -0.02 }, '{mate} accepts. That is friendship.']] },
  { id: 'b_late', t: 'You got stuck in traffic. The bell goes in nine minutes, and you are still in jeans.', ch: [
    ['Skip the warm-up', { late: 0.05, a: -0.03, coach: -2 }, 'You run out last, with one boot untied.'],
    ['Warm up in the tunnel, flat out', { a: 0.05, legs: -9 }, 'A mascot joins in. It is surprisingly fit.'],
    ['Own up to {k}', { coach: 1, d: 0.03 }, '"I was in the same traffic," says {k}. "I left earlier."']] },
  { id: 'b_ref', t: 'The referee is doing the rounds, checking studs. You have a moment together.', ch: [
    ['Ask what they are looking for today', { d: 0.05, a: -0.02, coach: 1 }, '"Hands off the ball on the ground," says the referee. You tell the others.'],
    ['Ask how the family is', { x: 0.03, mates: 1 }, 'Twins, it turns out. Neither of them sleeps.'],
    ['Say nothing and look dangerous', { a: 0.04, d: -0.02 }, '"Your lace is undone," says the referee.']] },
  { id: 'b_video', t: '{k} has put together a video of your best moments, with music. It is a very strange choice of music.', ch: [
    ['Let it get to you', { a: 0.06, d: -0.03 }, 'Pan pipes. And yet you would run through a wall.'],
    ['Watch the tackles, not the tries', { d: 0.06, a: -0.03, coach: 1 }, '{k} notices where you are looking.'],
    ['Ask for {mate}\'s video instead', { mates: 4, x: 0.01 }, 'It is mostly {mate} falling over. The room is in bits.']] },
  { id: 'b_new', when: c => c.g >= 40, t: 'Someone is playing their first game today. They have put their shorts on back to front.', ch: [
    ['Tell them quietly', { mates: 3, x: 0.02 }, '"Everyone does that," you say. Nobody does that.'],
    ['Put yours on back to front as well', { mates: 5, a: -0.03 }, 'By kick-off, six of you have.'],
    ['Go through their first set with them', { d: 0.04, coach: 2, a: -0.02 }, 'They repeat it back to you, word for word, with their eyes shut.']] },
  { id: 'b_wind', t: 'There is a howling wind at one end. A corner post has gone for a walk.', ch: [
    ['Do the hard work into it, early', { d: 0.05, late: 0.04, a: -0.05 }, 'You lean on it like a gate.'],
    ['Attack while it is behind us', { a: 0.06, late: -0.04 }, 'Everything you throw arrives early.'],
    ['Keep the ball on the ground', { more: 1, legs: -9 }, 'Nobody has ever been beaten by the wind along the grass.']] },
  { id: 'b_phone', t: 'Your phone buzzes. Four hundred messages, and one of them is from somebody who says you are finished.', ch: [
    ['Read it out to the room', { mates: 3, x: 0.03, fans: -1 }, 'It has eleven spelling mistakes. {mate} corrects them all.'],
    ['Use it', { a: 0.06, d: -0.04 }, 'You know their username. You will think of it all game.'],
    ['Turn it off', { d: 0.03, late: 0.03 }, 'Quiet. That is better.']] },
  { id: 'b_food', t: 'Something about lunch was not right. Your stomach is making the noise of a small boat.', ch: [
    ['Play, and tell nobody', { x: 0.04, legs: -12 }, 'It turns out there is no better reason to run fast.'],
    ['Tell the doctor', { legs: 4, a: -0.02 }, 'You drink something chalky. The boat reaches the shore.'],
    ['Ask who else had the prawns', { mates: 2, d: 0.01 }, 'Three hands go up, very slowly.']] },
  { id: 'b_anthem', t: 'A brass band is playing on the field, and has no plan to stop. Kick-off is late.', ch: [
    ['Keep moving in the tunnel', { a: 0.04, legs: -5, d: 0.01 }, 'You march on the spot. In time, as it happens.'],
    ['Sit down and save your legs', { legs: 9, a: -0.02 }, 'You very nearly nod off during the trombone.'],
    ['Go out and dance', { fans: 5, coach: -2 }, 'The crowd will talk about it for longer than the game.']] },
  { id: 'b_star', when: c => c.g >= 60 && c.form >= 11, t: 'They have put two players on you in the warm-up drill. They want you to see it.', ch: [
    ['Take it as a compliment', { a: 0.05, d: -0.03 }, 'You wave at them both.'],
    ['Tell {mate} there will be room outside', { mates: 3, d: 0.02, a: 0.02, fans: -1 }, '{mate} has already seen it, and is grinning.'],
    ['Run straight at the smaller one', { x: 0.04, body: -2 }, 'Neither of them is very small.']] },
  { id: 'b_cold', when: c => c.form <= 9, t: 'It has not been going well. Even the person who hands out the towels gives you a sad smile.', ch: [
    ['Do the simple things', { d: 0.05, x: 0.02, a: -0.04 }, 'Catch it. Hold it. Fall forward. Repeat.'],
    ['Try something that nobody expects', { a: 0.08, d: -0.07 }, 'You have an idea. It is either very good or very bad.'],
    ['Ask {k} what you are doing wrong', { coach: 3, d: 0.02, a: -0.01 }, '"You are thinking," says {k}. "Stop it."']] },
  { id: 'b_vet', when: c => c.age >= 31, t: 'It takes you eleven minutes to put your boots on now. The kids have noticed.', ch: [
    ['"Watch and learn"', { late: 0.05, mates: 2, legs: -4 }, 'You groan as you stand up. It rather ruins it.'],
    ['Start stretching', { body: 2, legs: 5, a: -0.02 }, 'Something clicks into place. Something else clicks out.'],
    ['Race one of them to the tunnel', { mates: 3, a: 0.03, legs: -9 }, 'You win. You do not talk again until the kick-off.']] },
];
export const HALF_MORE = [
  { id: 'h_orange', t: 'Somebody has brought back the oranges. Nobody has had an orange at half-time since they were nine.', ch: [
    ['Take three', { legs: 8, d: -0.01 }, 'You give everyone an orange-peel smile. The photographer is thrilled.'],
    ['Hand them round', { mates: 4, x: 0.01 }, 'For a minute, you are all nine years old.'],
    ['Look at the video instead', { d: 0.04, coach: 1, mates: -1 }, 'You find the hole in their line. You also find that you are hungry.']] },
  { id: 'h_shout', when: c => c.m < 0, t: '{k} kicks a bin. It turns out that the bin is full, and heavy, and made of steel.', ch: [
    ['Do not laugh', { d: 0.06, coach: 2, a: -0.02 }, 'It is the hardest thing you have done all day.'],
    ['Laugh', { mates: 4, a: 0.04, coach: -3 }, 'It spreads. In the end, {k} is laughing too, and holding a foot.'],
    ['Fetch some ice', { coach: 4, a: -0.01 }, '{k} gives the rest of the talk sitting down.']] },
  { id: 'h_knock', t: 'You got a knock just before the break. Your ears are ringing the tune of an advert.', ch: [
    ['Tell the doctor straight away', { body: 4, coach: 1, a: -0.03 }, 'They check everything. You are clear. The tune was real: it is on the big screen.'],
    ['Sit in the quiet for five minutes', { legs: 5, late: 0.03, a: -0.02 }, 'Cold towel, dark corner. The world gets its edges back.'],
    ['Ask {mate} to call the plays for a while', { d: 0.03, mates: 2, a: -0.01 }, '"Finally," says {mate}.']] },
  { id: 'h_edge', t: 'Their winger is limping, and hiding it badly.', ch: [
    ['Send everything that way', { a: 0.07, d: -0.05 }, 'It is a hard game. They would do it to you.'],
    ['Kick to that corner', { d: 0.05, late: 0.02, a: -0.02 }, 'Make them turn around, and turn around again.'],
    ['Tell their trainer', { fans: 4, mates: -2, x: 0.01 }, 'The winger comes off. You get a nod from the whole of their bench.']] },
  { id: 'h_ref', when: c => c.m <= 2, t: 'The whistle has gone against you all half, or it feels that way. The dressing room has a lot to say about it.', ch: [
    ['"We are offside. Get back."', { d: 0.06, mates: -1, coach: 2 }, 'It goes quiet, because it is true.'],
    ['"Let us talk to the referee, nicely"', { x: 0.04, a: -0.01 }, 'You call the referee "sir" four times on the way out.'],
    ['Join in', { mates: 3, a: 0.03, d: -0.04 }, 'It feels wonderful, and does not help at all.']] },
  { id: 'h_mud', t: 'You can only find one of your boots. The other one was here a minute ago.', ch: [
    ['Borrow a pair', { a: -0.02, d: 0.04, mates: 1 }, 'They are a size too big, and lucky. They have two tries in them, says {mate}.'],
    ['Turn the room upside down', { legs: -5, a: 0.05 }, 'It was in the ice bath. It is now a very cold boot.'],
    ['Accuse {mate}', { mates: 2, x: 0.02 }, 'It was {mate}. It is always {mate}.']] },
  { id: 'h_dare', when: c => c.m > 12, t: 'You are well in front. {mate} bets you a dinner that you will not throw a flick pass behind your back.', ch: [
    ['You are on', { a: 0.07, d: -0.06, mates: 3, coach: -2 }, 'You wink. {k} sees the wink.'],
    ['"Dinner is on you if we keep them out"', { d: 0.07, mates: 2, a: -0.03 }, 'Now everybody wants to tackle.'],
    ['Ask for a rest', { legs: 14, a: -0.03, coach: 1 }, 'You get an extra five minutes on the bike and a banana.']] },
  { id: 'h_hole', when: c => c.m < -14, t: 'This is a hiding. Somebody has turned the scoreboard off in the dressing room, to be kind.', ch: [
    ['Win the second half', { x: 0.05, mates: 2 }, 'A new game. Nil-all. You shake hands on it.'],
    ['Go down swinging', { a: 0.09, d: -0.08, fans: 2 }, 'If it is on, you are throwing it.'],
    ['Tackle until they get bored', { d: 0.08, a: -0.06, coach: 2 }, 'It is not pretty, but you can look in the mirror after it.']] },
  { id: 'h_stat', t: 'The analyst runs in with a tablet, out of breath. "They have not defended the short side once!"', ch: [
    ['Go down the short side', { a: 0.06, d: -0.03 }, 'You look at the picture for four seconds, and see it.'],
    ['Save it for the last ten minutes', { late: 0.07, a: -0.02 }, 'The analyst does a small dance.'],
    ['Ask what they say about you', { d: 0.05, mates: -1 }, 'The analyst goes red. "You drift in on tackle three," they whisper.']] },
  { id: 'h_mum', when: c => c.home, t: 'A message has reached you through two security guards and a ball kid. It is from your family. It says, "Tuck your shirt in."', ch: [
    ['Tuck it in', { fam: 3, d: 0.02 }, 'You look up at the stand. Two thumbs go up.'],
    ['Leave it out and play for them', { a: 0.05, d: -0.02 }, 'They will forgive you, if you score.'],
    ['Tell the room', { mates: 3, x: 0.01, fam: 1 }, 'Thirteen shirts are tucked in. You all look like a school photo.']] },
  { id: 'h_big', when: c => c.derby || c.riv || c.fin, t: 'You can hear their dressing room through the wall. They are singing already.', ch: [
    ['Sing louder', { x: 0.05, mates: 3, legs: -4 }, 'They stop to listen. Then the ceiling starts to shake.'],
    ['Let everybody hear it', { a: 0.05, d: 0.03, coach: 1, legs: -8 }, '{k} opens the door, and does not say one word.'],
    ['Shut the door and breathe', { late: 0.06, legs: 4, a: -0.03 }, 'Songs are for eighty minutes.']] },
  { id: 'h_spy', t: 'There is somebody you do not know in your dressing room, eating a sandwich and nodding along.', ch: [
    ['Ask who they are', { d: 0.03, coach: 1 }, 'They are here to fix the boiler. They think you should kick more.'],
    ['Ask what they think', { a: 0.05, d: -0.02, mates: 1 }, '"Their number three is asleep," they say, through the sandwich. It is a very good point.'],
    ['Share the sandwich', { mates: 2, legs: 4 }, 'Cheese and pickle. You feel much better.']] },
];
