// More match moments for Be a pro, added to MOMENTS in prolife.js. Same layout, plus:
// on: 'x' is a moment that is not about field position. when(c): only in this kind of game. c = { m: your margin, min, res: reserve grade,
// fin, wet, kick: your goal kicking, cap: captain, age, g: first-grade games, tries: yours today, start, home, form }
// {mate} a teammate on the field, {foe} their best player on the field, {them} the other club, {us} yours.
// Eighth item of a choice: [feelings if it works, feelings if it does not].
const HALF = ['HB', 'FE'], BACK = ['FB', 'WG', 'CE'], PACK = ['PR', 'SR', 'LK'], SPINE = ['HB', 'FE', 'HK', 'FB'], ALL = [...BACK, ...HALF, 'HK', ...PACK];
export const MORE = [
  // ----- halves and the spine, with the ball
  { id: 'crossfield', who: [...HALF, 'FB'], on: 'a', t: '{mate} is alone on the far wing with an arm in the air. You are the only one who has seen it.', ch: [
    ['Cross-field kick', ['kickGen', 'vis'], 2.8, 'assist', 'nothing', 'It hangs, it drops, and {mate} catches it over the line.', 'A metre too long. {mate} watches it bounce into the crowd.'],
    ['Long pass, no bounce', ['pass', 'comp'], 2.5, 'assist', 'error', 'Twenty-five metres on a string. {mate} does the rest.', 'It is picked off by a hand you never saw.'],
    ['Work it over there in two passes', ['dec', 'pass'], 0.4, 'break', 'held', 'Slower, but there is still room when it arrives.', 'By the time it gets there, so has everyone else.']] },
  { id: 'scrumbase', who: ['HB', 'LK', 'FE'], on: 'a', t: 'Scrum, ten metres out. {mate} winks at you.', ch: [
    ['The move we practised', ['pass', 'team'], 2.2, 'assist', 'error', 'Two decoys, one short ball. {mate} is over untouched.', 'Somebody runs the wrong line, and it hits them in the back.'],
    ['Take on the blind side', ['acc', 'agi'], 3.2, 'try', 'held', 'The blind side was asleep. You are not.', 'Their winger was watching you the whole time.'],
    ['Settle and set up the middle', ['dec', 'lead'], -0.8, 'metres', 'nothing', 'A strong carry under the posts.', 'You lose three metres before anyone notices.']] },
  { id: 'freeplay', who: SPINE, on: 'a', t: 'The whistle stays in the referee\'s mouth but the arm is out. It is a free play.', ch: [
    ['Kick for the winger', ['kickGen', 'vis'], 2.2, 'assist', 'nothing', '{mate} beats everyone to the bounce.', 'It comes to nothing, and you get the ball back anyway.'],
    ['Throw the pass you never dare to', ['pass', 'comp'], 2.4, 'assist', 'nothing', 'Behind the back, through the gap, try. You will see that one again.', 'It lands in row C. No harm done.'],
    ['Run at the slowest man', ['acc', 'ant'], 2.8, 'try', 'nothing', 'He turned his back for one second.', 'He was not as slow as you hoped.']] },
  { id: 'rushup', who: HALF, on: 'a', t: '{foe} has been sprinting out of the line at you all night. Here it comes again.', ch: [
    ['Show and go', ['agi', 'comp'], 2.7, 'try', 'held', '{foe} flies past. The hole left behind is enormous.', '{foe} was waiting for that.'],
    ['Little kick in behind', ['kickGen', 'ant'], 2.5, 'assist', 'turnover', '{mate} runs on to it at full pace.', 'It hits {foe} on the shin.'],
    ['Take the ball deeper', ['dec', 'pass'], 0.6, 'break', 'nothing', 'That extra metre buys you a whole edge.', 'All it buys is a longer way back.']] },
  { id: 'seventackle', who: HALF, on: 'a', t: 'Halfway, last tackle. Their fullback is standing too far to the left.', ch: [
    ['Find the grass on the right', ['kickGen', 'vis'], 1.0, 'metres', 'nothing', 'It rolls and rolls. They start on their own five.', 'It rolls dead. Seven tackles to them.'],
    ['Spiral bomb', ['kickGen', 'comp'], 2.2, 'break', 'nothing', 'It moves twice in the air. The fullback drops it, and you have it back.', 'Taken cleanly, to polite applause.'],
    ['Run and trust the line', ['run', 'acc'], 2.4, 'break', 'turnover', 'Forty metres later you wonder why you do not do it more.', 'You are tackled on halfway, and it is a long walk back.']] },
  { id: 'dummyhalf', who: ['HK'], on: 'a', t: 'Your forwards are winning the ruck. Three quick ones in a row.', ch: [
    ['Go again, straight up the middle', ['acc', 'stam'], 1.2, 'break', 'held', 'Nobody is home. You are at the fullback before anyone reacts.', 'You go once too often.'],
    ['Quick hands to the edge', ['pass', 'vis'], 1.8, 'break', 'error', 'They have not numbered up. Thirty metres.', 'The pass beats everyone, including your own centre.'],
    ['Kick early', ['kickGen', 'ant'], 1.4, 'metres', 'nothing', 'Dead in goal is a metre away when they fall on it.', 'Their fullback says thank you.']] },
  { id: 'fbline', who: ['FB'], on: 'a', t: 'You chime in from the back and the line opens like a gate.', ch: [
    ['Straight through it', ['pace', 'run'], 3.4, 'try', 'held', 'You do not even slow down for the line.', 'The gate shuts on you.'],
    ['Commit the last man, find {mate}', ['pass', 'dec'], 2.0, 'assist', 'held', 'The last man takes you. {mate} takes the points.', 'The last man does not take the bait.'],
    ['Kick past the last man', ['kickGen', 'pace'], 3.0, 'try', 'nothing', 'You toe it on, and you win the race.', 'It sits up for the cover.']] },
  { id: 'taptap', who: [...SPINE, 'LK'], on: 'a', t: 'Penalty, ten metres out. They have turned their backs.', ch: [
    ['Quick tap', ['ant', 'acc'], 2.8, 'try', 'held', 'They are still arguing when you put it down.', 'The referee calls you back. You were ahead of the mark.'],
    ['Point to the posts', ['kickGoal', 'comp'], 0.2, 'pengoal', 'nothing', 'Two points. Nobody complains.', 'It drifts wide. Some people complain.'],
    ['Give it to the big men', ['lead', 'dec'], 0.2, 'metres', 'nothing', 'You are camped on their line.', 'They hold it well.']] },
  // ----- backs with the ball
  { id: 'kickon', who: BACK, on: 'a', t: 'The ball comes loose at your feet with open field in front.', ch: [
    ['Soccer it on', ['agi', 'pace'], 3.4, 'try', 'turnover', 'One touch, two touches, and you fall on it.', 'You kick it straight to {foe}.'],
    ['Scoop it up on the run', ['hand', 'agi'], 2.2, 'break', 'error', 'It sticks. You are away.', 'It does not stick.'],
    ['Fall on it', ['dec', 'hand'], -1.4, 'held', 'error', 'The sensible choice, and nobody will remember it.', 'You fall next to it.']] },
  { id: 'aerial', who: ['WG', 'CE', 'FB'], on: 'a', t: 'The kick is up in your corner. {foe} is underneath it as well.', ch: [
    ['Go up over the top', ['jump', 'hand'], 3.0, 'try', 'error', 'You take it off the top of {foe}\'s head and land over the line.', '{foe} takes it, and you land on your back.'],
    ['Tap it back to {mate}', ['jump', 'vis'], 2.2, 'assist', 'nothing', 'Fingertips. {mate} is exactly where you hoped.', 'You tap it to nobody at all.'],
    ['Wait and tackle them', ['tack', 'ant'], 0.6, 'metres', 'nothing', 'You drag them back towards their own line.', 'They step away from you.']] },
  { id: 'footrace', who: BACK, on: 'a', t: 'You are in the clear with sixty metres to go, and {foe} is coming across.', ch: [
    ['Pin the ears back', ['pace', 'stam'], 3.8, 'try', 'held', 'You hear the footsteps, then you do not.', 'Ankle-tapped, five metres short.'],
    ['Slow down and swerve', ['agi', 'comp'], 3.6, 'try', 'held', 'You change pace once, and {foe} runs right past.', 'You slow down. That was the mistake.'],
    ['Look for {mate} inside', ['vis', 'pass'], 2.0, 'assist', 'error', '{mate} never stopped running.', 'The pass is a metre forward.']] },
  { id: 'offloadwing', who: ['CE', 'SR'], on: 'a', t: 'You are held by two of them, but your right arm is free.', ch: [
    ['Get it away to {mate}', ['offl', 'comp'], 2.4, 'assist', 'error', 'Out of the back of the hand. {mate} strolls in.', 'It hits a knee.'],
    ['Fight for the line', ['str', 'work'], 3.0, 'try', 'held', 'You carry both of them with you.', 'A third one arrives.'],
    ['Tuck it away', ['hand', 'dec'], -1.4, 'metres', 'nothing', 'You get a quick play-the-ball for it.', 'They lie all over you.']] },
  { id: 'wingtouch', who: ['WG'], on: 'a', t: 'It is your first touch in fifteen minutes, on the end of a long movement.', ch: [
    ['Kick infield', ['kickGen', 'vis'], 2.8, 'assist', 'turnover', '{mate} is chasing down the middle, all alone.', 'It bounces up into {foe}\'s hands.'],
    ['Beat them on the outside', ['pace', 'agi'], 3.7, 'try', 'held', 'A metre of room was plenty.', 'A metre of room was not enough.'],
    ['Hit it up like a forward', ['str', 'run'], 0.6, 'metres', 'held', 'You bounce off one and drag two more.', 'You are smothered.']] },
  { id: 'centrefend', who: ['CE', 'WG'], on: 'a', t: 'You and {foe}, one on one, and you have a step on them.', ch: [
    ['Use the fend', ['str', 'run'], 3.0, 'try', 'held', 'Your palm does the talking.', '{foe} chops you down underneath it.'],
    ['Go in and away', ['agi', 'pace'], 3.4, 'try', 'held', 'In. Away. Gone.', 'In was fine.'],
    ['Draw them and release {mate}', ['dec', 'pass'], 1.9, 'assist', 'held', '{foe} never touches either of you.', '{foe} reads your eyes.']] },
  // ----- forwards with the ball
  { id: 'kickoffcarry', who: PACK, on: 'a', t: 'You take the kick-off. {foe} has a thirty-metre run-up.', ch: [
    ['Meet it at full speed', ['str', 'comp'], 1.0, 'metres', 'error', 'The noise makes the front row wince. You win.', 'The noise makes the front row wince. The ball is somewhere else.'],
    ['Step at the last moment', ['agi', 'ant'], 2.2, 'break', 'held', '{foe} hits air. You are through.', '{foe} gets enough of you.'],
    ['Pass to {mate} and block', ['pass', 'team'], 0.4, 'metres', 'penalty', '{mate} gets a free fifteen metres.', 'The referee calls an obstruction.']] },
  { id: 'secondphase', who: [...PACK, 'HK'], on: 'a', t: '{mate} is through a half gap and looking around for help.', ch: [
    ['Get there on the inside', ['stam', 'ant'], 2.4, 'try', 'nothing', 'You were the only one still running. Try!', 'You are two steps short.'],
    ['Call for the ball back', ['hand', 'acc'], 1.6, 'break', 'error', 'It goes through three pairs of hands, and yours twice.', 'It arrives at your bootlaces.'],
    ['Run a decoy', ['vis', 'team'], 0.8, 'break', 'nothing', 'Two of them tackle you without the ball. {mate} runs on.', 'Nobody looks at you.']] },
  { id: 'bigshort', who: PACK, on: 'a', t: 'There is a small half defending in front of you. {mate} has noticed as well.', ch: [
    ['Run right at them', ['str', 'run'], 1.4, 'break', 'held', 'They hang on for ten metres. It does not help.', 'Small, but built like a fire hydrant.'],
    ['Call the ball for {mate}', ['lead', 'vis'], 1.8, 'assist', 'nothing', 'They look at you. {mate} goes through the space.', 'They stay right where they are.'],
    ['Hit and spin', ['agi', 'str'], 2.8, 'try', 'held', 'You spin out of it and fall over the line.', 'You spin into the next one.']] },
  { id: 'heldup', who: [...PACK, 'HK', 'CE'], on: 'a', t: 'You are over the line with three people underneath the ball.', ch: [
    ['Twist and reach', ['str', 'agi'], 2.6, 'try', 'held', 'One fingertip and a blade of grass. The bunker says try.', 'The bunker looks for four minutes, and says no.'],
    ['Drive with the legs', ['str', 'work'], 2.7, 'try', 'held', 'One more push, and it is down.', 'Nobody moves. Held up.'],
    ['Get up fast and play it', ['ptb', 'acc'], 0.4, 'break', 'nothing', 'They are still lying down when the ball goes wide.', 'They make sure you do not get up fast.']] },
  { id: 'tiredmid', who: PACK, on: 'a', when: c => c.min >= 25, t: 'Your lungs are burning, and it is your turn to carry.', ch: [
    ['Take it anyway', ['stam', 'work'], 0.2, 'metres', 'held', 'Nine hard metres. {mate} slaps your back.', 'You are stopped dead.', [{ mates: 1.5 }, {}]],
    ['Wave {mate} through', ['team', 'lead'], -0.8, 'held', 'nothing', '{mate} takes it, and gives you a look.', 'Nobody takes it.', [{ mates: -1 }, { mates: -2 }]],
    ['Play it slow and get everyone set', ['ptb', 'dec'], 0.2, 'rest', 'penalty', 'Ten seconds. It feels like a holiday.', 'The referee says you are wasting time.']] },
  { id: 'ballplayer', who: ['LK', 'PR', 'HK'], on: 'a', t: 'You are first receiver, with a runner on each side.', ch: [
    ['Short side to {mate}', ['pass', 'dec'], 1.6, 'break', 'error', 'It is the wrong option for them, and the right one for you.', 'It goes behind {mate}.'],
    ['Fake both and go', ['run', 'comp'], 2.2, 'break', 'held', 'They split like a curtain.', 'They never looked at the runners.'],
    ['Out the back to the halves', ['pass', 'vis'], 2.0, 'assist', 'nothing', 'Four passes later, {mate} is in the corner.', 'Four passes later, you have lost ten metres.']] },
  // ----- defending
  { id: 'jersey', who: ALL, on: 'd', t: '{foe} is past you. All you have is a handful of jersey.', ch: [
    ['Hang on', ['str', 'work'], 0.6, 'save', 'concede', 'You are dragged for eight metres, and you do not let go.', 'You are left holding nothing.'],
    ['Dive for the ankles', ['tack', 'agi'], 0.8, 'save', 'concede', 'One finger on one boot. Down they go.', 'You get a face full of grass.'],
    ['Leave it to {mate}', ['team', 'ant'], 0.8, 'save', 'concede', '{mate} cleans it up. You owe them one.', '{mate} thought you had it.', [{ mates: 1 }, { mates: -2 }]]] },
  { id: 'kickline', who: [...BACK, ...HALF], on: 'd', t: 'A grubber comes through on your line, and it is anybody\'s ball.', ch: [
    ['Dive on it', ['acc', 'hand'], 0.6, 'nothing', 'concede', 'You curl around it like a cat. Safe.', 'It squirts out from under you.'],
    ['Kick it dead', ['kickGen', 'comp'], -0.6, 'pressure', 'concede', 'Not brave, but nobody scored.', 'You miss it completely.'],
    ['Pick it up and run', ['hand', 'agi'], 2.0, 'metres', 'concede', 'You step one, step two, and get out to the twenty.', 'You step one.']] },
  { id: 'bigfoe', who: ALL, on: 'd', t: '{foe} calls for the ball and points straight at you.', ch: [
    ['Hit low', ['tack', 'comp'], 0.2, 'nothing', 'pressure', 'Textbook. {foe} goes down like a tree.', '{foe} runs over the textbook.'],
    ['Hit hard', ['str', 'tack'], 1.6, 'steal', 'penalty', 'The ball flies out, and the ground shakes a little.', 'Too high. The referee is already walking over.', [{ fans: 1.5, mates: 1 }, { coach: -1.5 }]],
    ['Call {mate} in to help', ['lead', 'team'], -0.4, 'nothing', 'pressure', 'Two of you, one of them. Easy.', 'Nobody hears the call.']] },
  { id: 'markers', who: [...PACK, 'HK', ...HALF], on: 'd', t: 'Their hooker keeps running from dummy half, and it keeps working.', ch: [
    ['Sit at marker and wait', ['ant', 'acc'], 0.8, 'nothing', 'pressure', 'You get them the moment they lift the ball.', 'They go the other way.'],
    ['Go early', ['ant', 'work'], 1.8, 'steal', 'penalty', 'You are on them so fast that they drop it.', 'Offside by a boot.'],
    ['Tell everyone what is coming', ['lead', 'vis'], 0.4, 'nothing', 'pressure', 'It works once more, and then never again.', 'Everyone nods. Nobody moves.']] },
  { id: 'twoonone', who: [...BACK, 'SR'], on: 'd', t: 'Two of them, one of you, twenty metres to the line.', ch: [
    ['Hang off and make them decide', ['ant', 'comp'], 0.8, 'save', 'concede', 'They wait too long. The cover arrives.', 'They decide correctly.'],
    ['Rush the ball carrier', ['acc', 'tack'], 1.2, 'save', 'concede', 'You hit them before the pass is on.', 'The pass was already on.'],
    ['Bait the pass and pounce', ['ant', 'pace'], 3.6, 'try', 'concede', 'You leave the passing lane open, then you shut it. Ninety metres. Try!', 'They throw it earlier than you hoped.']] },
  { id: 'goalpost', who: ALL, on: 'd', when: c => c.min >= 50, t: 'Their fourth set in a row on your line. Nobody can breathe.', ch: [
    ['Make the next tackle, and the one after', ['stam', 'tack'], 0.6, 'save', 'concede', 'Six tackles. You make three of them.', 'There is one tackle too many.', [{ coach: 1.5, mates: 1 }, {}]],
    ['Scream at everyone to get up', ['lead', 'work'], 0.6, 'save', 'concede', 'The line moves as one.', 'You are the only one who goes.'],
    ['Slow it down, and take the risk', ['dec', 'str'], 0.6, 'nothing', 'penalty', 'You buy eight seconds, and it is just enough.', 'Penalty. Here they come again.']] },
  { id: 'kickchase', who: [...BACK, 'SR', 'HK'], on: 'd', t: 'Your kick is up. If you get there with it, they are in trouble.', ch: [
    ['Time the tackle', ['pace', 'tack'], 1.0, 'nothing', 'pressure', 'Man and ball, on their ten.', 'You are there a second early and have to pull out.'],
    ['Compete for it', ['jump', 'hand'], 2.4, 'steal', 'penalty', 'You climb over the pack and bring it down.', 'You take their legs out in the air.'],
    ['Hold the line', ['team', 'dec'], -0.8, 'nothing', 'pressure', 'A flat line, with no way through.', 'A gap opens beside you.']] },
  { id: 'stripcall', who: [...PACK, 'CE', 'WG'], on: 'd', t: '{foe} is carrying the ball in one hand, away from the body.', ch: [
    ['Punch it out', ['ant', 'str'], 2.2, 'steal', 'pressure', 'It pops loose and {mate} falls on it.', 'You punch an elbow. That hurts.'],
    ['Make a normal tackle', ['tack', 'work'], -0.8, 'nothing', 'pressure', 'Down and done.', 'They slip an offload.'],
    ['Hold them up over the ruck', ['str', 'tack'], 1.0, 'steal', 'penalty', 'They never find the ground. Your ball.', 'Penalty for holding too long.']] },
  { id: 'inthelights', who: ['FB', 'WG'], on: 'd', when: c => c.wet, t: 'Rain in your eyes, a greasy ball, and a bomb that has not come down yet.', ch: [
    ['Take it on the chest', ['hand', 'comp'], 0.8, 'metres', 'concede', 'It hits you like a wet brick, and it stays there.', 'It bounces off you and over the line.'],
    ['Let {mate} have it', ['team', 'lead'], 0.8, 'nothing', 'concede', 'A loud, early call. {mate} takes it.', 'You both leave it.'],
    ['Knock it over the dead-ball line', ['jump', 'dec'], -0.4, 'pressure', 'concede', 'Ugly. Dry. Safe.', 'It does not go far enough.']] },
  { id: 'swingback', who: ['SR', 'CE', 'LK', ...HALF], on: 'd', t: 'You have numbered up on the right, and now it is coming back to the left.', ch: [
    ['Sprint across', ['pace', 'work'], 0.6, 'save', 'concede', 'You get there with nothing left, and it is enough.', 'You get there in time to congratulate them.'],
    ['Stay, and trust it will come back', ['ant', 'dec'], 1.2, 'nothing', 'concede', 'It does come back, right to you.', 'It does not come back.'],
    ['Direct traffic', ['lead', 'vis'], 0.6, 'nothing', 'pressure', 'Everyone finds a man.', 'Everyone finds the same man.']] },
  // ----- the weather and the big day
  { id: 'wetball', who: [...SPINE, 'CE'], on: 'a', when: c => c.wet, t: 'It is pouring. The ball is like soap, and their winger does not want to be here.', ch: [
    ['Kick to the unhappy winger', ['kickGen', 'vis'], 1.6, 'break', 'nothing', 'Dropped, of course. Your ball, twenty out.', 'It is the first thing they have caught all night.'],
    ['Skid one along the ground', ['kickGen', 'ant'], 2.2, 'assist', 'turnover', 'It skips off the wet grass and {mate} slides in after it.', 'It stops dead in a puddle.'],
    ['Keep it tight and simple', ['hand', 'dec'], -1.0, 'metres', 'error', 'One pass, one carry. That is wet-weather football.', 'Even simple is slippery.']] },
  { id: 'slide', who: [...BACK, ...PACK], on: 'a', when: c => c.wet, t: 'You are ten metres out on a pitch like an ice rink.', ch: [
    ['Dive early and slide', ['comp', 'pace'], 2.6, 'try', 'held', 'Ten metres on your stomach. Try, and a mouthful of mud.', 'You stop a metre short, looking silly.'],
    ['Keep your feet', ['agi', 'str'], 3.0, 'try', 'error', 'Everyone else falls over.', 'So do you.'],
    ['Pop it to {mate}', ['pass', 'hand'], 2.2, 'assist', 'error', '{mate} takes it with both arms and falls over the line.', 'It goes through {mate}\'s hands.']] },
  { id: 'finalsnerves', who: ALL, on: 'x', when: c => c.fin && c.min <= 30, t: 'It is finals football. The noise is so loud that nobody can hear the calls.', ch: [
    ['Use hand signals', ['vis', 'lead'], 0.6, 'lift', 'flat', 'You look ridiculous, and it works.', 'Nobody knows what you mean.', [{ coach: 2, mates: 2 }, { mates: -1 }]],
    ['Play what is in front of you', ['ant', 'comp'], 0, 'rest', 'flat', 'You stop hearing the crowd at all.', 'You are half a step behind everything.', [{ coach: 1 }, {}]],
    ['Get the crowd even louder', ['comp', 'lead'], 0.8, 'lift', 'flat', 'You wave your arms, and forty thousand people answer.', 'It is the wrong end. They boo.', [{ fans: 5 }, { fans: -2 }]]] },
  { id: 'debutnerves', who: ALL, on: 'x', when: c => !c.res && c.g < 3, t: '{foe} looks at your number, looks at you, and laughs. "Who are you?"', ch: [
    ['"You will find out"', ['comp', 'work'], 0.4, 'lift', 'flat', 'You put {foe} on the ground two minutes later.', '{foe} puts you on the ground two minutes later.', [{ mates: 3, fans: 2 }, { mates: 1 }]],
    ['Smile and say nothing', ['comp', 'dec'], -1.2, 'rest', 'flat', 'You settle. It is only football.', 'It gets in your head a bit.', [{ coach: 1 }, {}]],
    ['Tell {mate}', ['team', 'comp'], -0.6, 'lift', 'flat', '{mate} has a word at the next ruck. It is a firm word.', '{mate} laughs as well.', [{ mates: 3 }, { mates: -1 }]]] },
  { id: 'reservestar', who: ALL, on: 'x', when: c => c.res, t: 'The first-grade coach has just walked in and sat down behind the bench.', ch: [
    ['Do the simple things perfectly', ['dec', 'work'], -0.4, 'rest', 'flat', 'You see a note being written after your next carry.', 'You drop the next one. Of course.', [{ coach: 4 }, { coach: -1 }]],
    ['Try something special', ['agi', 'comp'], 1.6, 'break', 'error', 'You leave three of them on the ground, right in front of the bench.', 'It ends up in row F.', [{ coach: 6, fans: 2 }, { coach: -3 }]],
    ['Talk the whole team up', ['lead', 'team'], 0.4, 'lift', 'flat', 'You can be heard from the back of the stand.', 'It sounds forced, because it is.', [{ coach: 3, mates: 2 }, {}]]] },
  { id: 'emptyground', who: ALL, on: 'x', when: c => c.res, t: 'Three hundred people, two dogs, and one man who has been shouting at you since kick-off.', ch: [
    ['Answer him', ['comp', 'vis'], 0.4, 'lift', 'flat', 'Even the dogs enjoy it.', 'He has clearly done this before.', [{ fans: 3, mates: 2 }, { fans: -1 }]],
    ['Shut him up with a tackle', ['tack', 'str'], 0.6, 'nothing', 'penalty', 'He stands up and claps.', 'A penalty. He is delighted.', [{ fans: 2, coach: 1 }, { coach: -1 }]],
    ['Block it out', ['comp', 'dec'], -1.4, 'rest', 'flat', 'You forget he is there.', 'You do not forget he is there.']] },
  // ----- not about field position
  { id: 'sledge', who: ALL, on: 'x', t: '{foe} has been in your ear for ten minutes. Now it is about your family.', ch: [
    ['Look at the scoreboard, and smile', ['comp', 'dec'], -0.4, 'metres', 'flat', '{foe} loses it and gives away a penalty for your side.', 'It bothers you more than you show.', [{ mates: 2, coach: 1 }, {}]],
    ['Give it straight back', ['comp', 'lead'], 0.6, 'lift', 'penalty', 'Even {foe}\'s teammates laugh.', 'The referee hears only you.', [{ mates: 3, fans: 2 }, { coach: -2 }]],
    ['Wait for the next tackle', ['str', 'tack'], 1.0, 'steal', 'penalty', 'Hard, legal, and the ball comes out.', 'Hard. Not legal.', [{ mates: 2 }, { coach: -3 }]]] },
  { id: 'scuffle', who: ALL, on: 'x', t: '{mate} is hit late, and suddenly everyone is running in.', ch: [
    ['Be first there', ['str', 'comp'], 0.4, 'lift', 'penalty', 'Lots of jersey-pulling. {mate} will not forget it.', 'Third man in. The penalty is against you.', [{ mates: 5, fans: 2 }, { mates: 3, coach: -3 }]],
    ['Pull people out', ['lead', 'str'], 0.2, 'lift', 'flat', 'The referee thanks you by name.', 'You get an elbow for your trouble.', [{ coach: 3 }, { body: -2 }]],
    ['Check on {mate}', ['team', 'comp'], -1, 'rest', 'flat', '{mate} is fine, and glad somebody asked.', 'You miss the penalty being called.', [{ mates: 2 }, {}]]] },
  { id: 'refchat', who: ALL, on: 'x', t: 'The third fifty-fifty call in a row goes against you. The referee is standing right there.', ch: [
    ['Ask politely what you did', ['comp', 'lead'], 0, 'lift', 'flat', '"Fair question," says the referee. The next one goes your way.', '"Get back ten."', [{ coach: 2 }, {}]],
    ['Tell the referee what you think', ['comp', 'dec'], 2.6, 'lift', 'penalty', 'Somehow you get away with it, and the crowd loves it.', 'March back another ten.', [{ fans: 4 }, { coach: -3 }]],
    ['Get on with it', ['work', 'dec'], -1.4, 'rest', 'flat', 'You are set before anyone else.', 'You stew on it.']] },
  { id: 'challenge', who: ALL, on: 'x', when: c => c.chal, t: 'The knock-on is given against you. You are almost certain you never touched it, and your side still has its captain\'s challenge.', ch: [
    ['Swear you did not touch it', ['ant', 'comp'], 0.6, 'steal', 'flat', 'The replay is clear. It came off {foe}. Your ball.', 'The replay is clear. It came off your thumb.', [{ mates: 2, coach: 1 }, { mates: -3, coach: -2 }]],
    ['Admit you are not sure', ['dec', 'team'], -1.2, 'rest', 'flat', 'You keep the challenge, and people trust you more.', 'It turns out you were right after all.', [{ mates: 2 }, {}]]] },
  { id: 'knock', who: ALL, on: 'x', t: 'You take a heavy bump, and for a second there are two footballs.', ch: [
    ['Wave to the trainer', ['dec', 'comp'], -2, 'rest', 'flat', 'You get the all-clear and a breather.', 'You are checked, cleared, and annoyed.', [{ body: 3, fam: 1 }, { body: 2 }]],
    ['Play on', ['str', 'work'], 0.6, 'lift', 'error', 'The fog clears. {mate} never knew.', 'You drop a ball you would catch in your sleep.', [{ coach: 1, body: -2 }, { body: -4 }]],
    ['Ask {mate} to cover for a set', ['team', 'lead'], -0.6, 'rest', 'flat', '{mate} does your job and theirs.', '{mate} is just as tired as you are.', [{ mates: 1, body: 1 }, {}]]] },
  { id: 'brokenboot', who: ALL, on: 'x', t: 'Your boot has split from toe to heel, and the ball is coming your way.', ch: [
    ['Play in one boot', ['agi', 'comp'], 1.8, 'break', 'error', 'One boot, one sock, thirty metres. It will be on every screen tonight.', 'You slip at the worst possible time.', [{ fans: 6, mates: 2 }, { fans: 2 }]],
    ['Change it now', ['dec', 'acc'], -0.8, 'rest', 'pressure', 'Twelve seconds. A pit crew would be proud.', 'They run straight at the place where you should be.'],
    ['Borrow one from {mate}', ['team', 'vis'], 0.6, 'lift', 'flat', 'It is two sizes too big, and everyone is laughing.', 'It is two sizes too small.', [{ mates: 3 }, {}]]] },
  { id: 'debutant', who: ALL, on: 'x', when: c => c.g >= 40, t: 'The kid playing beside you has just dropped a second ball, and cannot look at anyone.', ch: [
    ['Put an arm around them', ['lead', 'team'], 0, 'lift', 'flat', 'They take the next carry themselves.', 'They nod. They are still shaking.', [{ mates: 4, coach: 1 }, { mates: 2 }]],
    ['Tell them to wake up', ['lead', 'comp'], 1.0, 'lift', 'flat', 'It is exactly what they needed.', 'It is not what they needed.', [{ coach: 2 }, { mates: -3 }]],
    ['Take their carries for a while', ['stam', 'work'], 0.6, 'metres', 'flat', 'You do two jobs for ten minutes. They come good.', 'You run out of legs.', [{ mates: 3 }, {}]]] },
  { id: 'huddle', who: ALL, on: 'x', when: c => c.m <= -12, t: 'You are standing behind the posts again. Another try to them. Nobody is talking.', ch: [
    ['Say something', ['lead', 'comp'], 0.8, 'lift', 'flat', 'It is short, and not suitable for television. It works.', 'The words come out wrong.', [{ mates: 4, coach: 2 }, { mates: -1 }]],
    ['Ask for the kick-off carry', ['work', 'str'], 0.4, 'metres', 'held', 'You run it back as if it were nil-all.', 'You are flattened, but everyone saw who asked.', [{ coach: 2, mates: 1 }, { mates: 1 }]],
    ['Keep quiet', ['comp', 'dec'], -1.4, 'rest', 'flat', 'You catch your breath.', 'You are not the only one keeping quiet.', [{}, { mates: -1 }]]] },
  { id: 'cruise', who: ALL, on: 'x', when: c => c.m >= 18, t: 'You are miles in front, and people are starting to throw silly passes.', ch: [
    ['Tell them to respect the ball', ['lead', 'dec'], 0.2, 'lift', 'flat', 'You sound like the coach. The coach agrees.', 'You sound like the coach. {mate} rolls their eyes.', [{ coach: 3 }, { mates: -2 }]],
    ['Join in', ['offl', 'agi'], 1.6, 'break', 'error', 'Between the legs, around the back, sixty metres.', 'Between the legs, off the knee, into touch.', [{ fans: 4 }, { coach: -3 }]],
    ['Do the dirty work', ['work', 'tack'], -0.4, 'rest', 'flat', 'Nobody in the crowd notices. The video session will.', 'You are a bit bored, to be honest.', [{ coach: 2 }, {}]]] },
  { id: 'crowdkid', who: ALL, on: 'x', when: c => c.home, t: 'The ball goes into the crowd, and a small child is hugging it and will not give it back.', ch: [
    ['Swap it for your headgear', ['vis', 'comp'], -0.6, 'lift', 'flat', 'The whole stand goes "aww". The child is now taller than the headgear.', 'You were not wearing headgear.', [{ fans: 6 }, { fans: 2 }]],
    ['Ask for a new ball and play fast', ['ant', 'acc'], 1.0, 'break', 'flat', 'Everyone is watching the child. You are gone.', 'The referee is watching the child too.', [{ coach: 2 }, {}]]] },
  { id: 'shuffle', who: ALL, on: 'x', t: 'Somebody has gone down, and the coach is shouting for you to swap positions.', ch: [
    ['Slot in without a word', ['ant', 'team'], 0.2, 'lift', 'flat', 'You look as if you have played there for years.', 'They find you out straight away.', [{ coach: 4 }, { coach: 1 }]],
    ['Suggest {mate} instead', ['vis', 'lead'], 0.4, 'lift', 'flat', '{mate} is perfect there. Good thinking.', '{mate} has no idea what is going on.', [{ mates: 1, coach: 1 }, { coach: -2 }]],
    ['Ask what to do first', ['dec', 'comp'], -0.8, 'rest', 'pressure', 'Ten seconds of listening saves ten minutes of guessing.', 'They score metres while you are listening.']] },
  { id: 'lastten', who: ALL, on: 'x', when: c => c.min >= 60, t: 'Hands on hips. It is the last stretch, and your calves are cramping.', ch: [
    ['Push through', ['stam', 'work'], 0.6, 'lift', 'flat', 'You find another gear that you did not know was there.', 'You cramp, in front of a full stand.', [{ coach: 2, body: -1 }, { body: -2 }]],
    ['Pick your moments', ['dec', 'ant'], -0.2, 'rest', 'pressure', 'You walk when you can, and sprint when you must.', 'You pick the wrong moment.'],
    ['Signal for a break', ['dec', 'team'], -1.4, 'rest', 'flat', 'Two minutes on the bike and you are back.', 'The bench is empty. You stay on.', [{ body: 1 }, {}]]] },
  { id: 'hattrick', who: [...BACK, ...HALF, 'HK', 'SR'], on: 'a', when: c => c.tries >= 2, t: 'You have two already. {mate} looks at you and nods towards the corner.', ch: [
    ['Go for the third', ['pace', 'agi'], 2.6, 'try', 'held', 'A hat-trick. Hats land on the grass.', 'Three of them go with you. They know as well.'],
    ['Use yourself as the decoy', ['vis', 'pass'], 1.0, 'assist', 'held', 'All of them follow you. {mate} walks over.', 'Not one of them follows you.', [{ mates: 4 }, {}]]] },
  { id: 'coldstart', who: ALL, on: 'x', when: c => !c.start, t: 'You are coming off the bench cold, and the first play is straight at you.', ch: [
    ['Hit it like you mean it', ['tack', 'str'], 0.6, 'steal', 'pressure', 'That is one way to introduce yourself.', 'Your legs are still on the bench.', [{ coach: 3 }, {}]],
    ['Ease into it', ['ant', 'team'], -0.8, 'rest', 'pressure', 'One tackle, one breath, and you are in the game.', 'The game does not ease into you.'],
    ['Bring some noise', ['lead', 'work'], 0.2, 'lift', 'flat', 'The tired ones stand up a bit straighter.', 'They are too tired to hear you.', [{ mates: 3 }, {}]]] },
  { id: 'penaltyshot', who: ALL, on: 'a', when: c => c.kick >= 11, t: 'Penalty, thirty-five out, near the sideline. The regular kicker is limping and holds out the tee to you.', ch: [
    ['Take the shot', ['kickGoal', 'comp'], 1.0, 'pengoal', 'nothing', 'It curls in off the upright. Two points.', 'It never looked like going over.', [{ fans: 2, coach: 1 }, { fans: -1 }]],
    ['Kick for the line', ['kickGen', 'dec'], -0.4, 'break', 'nothing', 'You are ten metres out with a full set.', 'It does not find touch.'],
    ['Tap and go', ['run', 'ant'], 1.6, 'break', 'held', 'They were all lining up for the shot.', 'They were not.']] },
  { id: 'captaincall', who: ALL, on: 'x', when: c => c.cap, t: 'The side is looking at you, captain. Everyone has a different idea about what to do next.', ch: [
    ['Back your forwards', ['lead', 'dec'], 0.4, 'metres', 'nothing', 'Three hard carries, and you are on the front foot.', 'They were tired. You should have seen it.', [{ mates: 2 }, { mates: -1 }]],
    ['Back your own idea', ['vis', 'comp'], 1.4, 'break', 'error', 'It is a play from the under-15s. It still works.', 'It was a play from the under-15s.', [{ coach: 2, fans: 2 }, { coach: -2 }]],
    ['Let the quiet one speak', ['team', 'lead'], 0.6, 'lift', 'flat', '{mate} saw something nobody else did.', '{mate} says, "I dunno."', [{ mates: 4 }, {}]]] },
  // ----- close and late
  { id: 'goldenkick', who: HALF, on: 'late', t: 'Four minutes left, one score in it. Their half and yours are both looking at the posts.', ch: [
    ['One more set, closer in', ['dec', 'comp'], 0.8, 'break', 'nothing', 'You gain thirty metres and stay calm. Nobody else is calm.', 'The set goes nowhere.'],
    ['Kick for the corner', ['kickGen', 'comp'], 2.4, 'assist', 'nothing', '{mate} comes down with it. The place goes mad.', '{foe} comes down with it.'],
    ['Go yourself', ['agi', 'acc', 'comp'], 3.0, 'try', 'turnover', 'A gap, a step, a dive. You are buried under twelve teammates.', 'They were always going to hit you.']] },
  { id: 'lateintercept', who: [...BACK, 'SR', 'LK', 'FE'], on: 'late', t: 'They are throwing it around, and you have seen this pass before.', ch: [
    ['Go for it', ['ant', 'pace'], 3.0, 'try', 'concede', 'Yours. Nobody catches you, and nobody even tries.', 'It was not that pass.'],
    ['Wait for the mistake', ['dec', 'comp'], 0, 'nothing', 'pressure', 'It comes two passes later.', 'It does not come.'],
    ['Hit the receiver', ['tack', 'acc'], 1.2, 'steal', 'pressure', 'Ball, body, everything. {mate} falls on it.', 'You arrive half a second late.']] },
  { id: 'lasthitup', who: [...PACK, 'HK'], on: 'late', t: '{mate} can barely stand. "You take it," {mate} says.', ch: [
    ['Carry it for both of you', ['work', 'str'], 0.8, 'metres', 'held', 'You carry four of them, and {mate} as well, in a way.', 'It is a brave carry. It is not a long one.', [{ mates: 3 }, { mates: 2 }]],
    ['Try to win a penalty', ['ptb', 'comp'], 2.0, 'pengoal', 'nothing', 'They hold on too long. Two points from in front.', 'The referee tells you to get up.'],
    ['Crash at the line', ['run', 'str'], 2.8, 'try', 'held', 'You do not know how you got there. Neither do they.', 'Stopped, with the line right there.']] },
  { id: 'hookerlate', who: ['HK', 'HB', 'FB'], on: 'late', t: 'Their markers are walking back. The clock is running, and nobody is watching you.', ch: [
    ['Go now', ['acc', 'ant'], 2.6, 'try', 'held', 'By the time they shout, you are over.', 'One of them was watching you.'],
    ['Set up the shot', ['pass', 'dec'], 1.6, 'fieldgoal', 'nothing', 'A perfect pass, and the kick comes back to you. Over it goes.', 'The kick is charged down.'],
    ['Milk the clock', ['dec', 'lead'], -0.6, 'metres', 'nothing', 'Every second is worth a metre.', 'The referee tells you to hurry.']] },
];
// A line that sometimes follows a result, by what happened.
export const TAILS = {
  try: ['The bench is on its feet.', 'You hear your name from the stand.', '{mate} gets to you first.', 'You look for your family in the crowd.', 'You forgot to celebrate.', '{foe} is staring at the grass.'],
  assist: ['{mate} points straight at you.', 'The commentators will play it twice.', 'You are first there for the hug.', 'The coach does not smile, but nods.'],
  break: ['The crowd rises with you.', '{them} are scrambling.', 'You are blowing hard, and so are they.', 'Half the bench is running along the sideline.'],
  metres: ['It all adds up.', '{mate} gives you a slap on the back.', 'The coach likes those.'],
  save: ['{mate} pulls you up off the ground.', '{foe} swears at the sky.', 'You are the last to get up, and the first back in line.', 'That is worth as much as a try.'],
  steal: ['{them} cannot believe it.', 'The bench is louder than the crowd.', '{mate} screams in your face, in a good way.'],
  concede: ['You stand behind the posts, hands on knees.', '{mate} says nothing, which is worse.', 'You will see that one again on Monday.', '{foe} runs past you and grins.'],
  error: ['You hear the groan before you see the replay.', '{mate} says to forget it.', 'You clap your hands and get back in line.'],
  held: ['On to the next one.', '{foe} pats you on the head. Lovely.', 'Nothing lost.'],
  penalty: ['The coach has turned away.', '{mate} tells you to calm down.', 'You keep your mouth shut, just.'],
  turnover: ['You jog back without looking at the bench.', 'It is a long run back.'],
};
// Career choices that grow out of matches and match weeks. Same layout as EVENTS in prolife.js.
const reg = c => c.sg >= 5;
export const MORE_EVENTS = [
  { id: 'videoroom', w: 3, gap: 2, t: 'The video room', x: 'Your worst moment of the season is on the big screen, and {k} has pressed pause.', ch: [
    ['Explain what I saw', { need: ['ant', 11], coach: 4, bad: { coach: -2 } }, '{k} nods, and plays it again from your angle.', 'It sounds worse out loud.'],
    ['Laugh at myself first', { mates: 4 }, '{mate} asks for it in slow motion.'],
    ['Stay back and watch the rest', { coach: 3, fit: -2, att: { ant: 0.3 } }, 'You are there until the cleaners come.']] },
  { id: 'nickname', w: 3, once: 1, t: 'The nickname', x: 'The squad has given you a nickname. It is not a kind one, and it is spreading.', ch: [
    ['Put it on my boots', { mates: 6, fans: 4 }, 'It stops being an insult on the spot.'],
    ['Ask them to stop', { p: 0.4, mates: 2, bad: { mates: -3 } }, 'They pick a better one.', 'Now they will never stop.'],
    ['Invent a worse one for {star}', { mates: 4, need: ['vis', 11], bad: { mates: -2 } }, 'The whole bus is crying with laughter.', '{star} does not laugh.']] },
  { id: 'roadtrip', w: 3, gap: 2, t: 'Away trip', x: 'The flight is cancelled. You have six hours in an airport with thirty footballers.', ch: [
    ['Start a card game', { mates: 5, cash: -200 }, 'You lose two hundred dollars to {mate}.'],
    ['Find a quiet corner and sleep', { fit: 5 }, 'You wake up with a drawing on your face.'],
    ['Sign for everyone who asks', { fans: 5, fit: -2 }, 'The queue is longer than the one for coffee.']] },
  { id: 'roommate', w: 2, gap: 4, t: 'Room 412', x: '{mate} snores like a chainsaw, and it is midnight before a game.', ch: [
    ['Sleep in the bath', { fit: -2, mates: 3 }, 'With two pillows, it is not bad.'],
    ['Ask for a new room', { fit: 3, mates: -2 }, 'You sleep beautifully. {mate} finds out.'],
    ['Record it for the group chat', { mates: 4, fit: -4 }, '{mate} has been asked to do a remix.']] },
  { id: 'boots', w: 2, gap: 4, t: 'New boots', x: 'A boot company has sent you a pair that nobody else has. They are not broken in, and the game is tomorrow.', ch: [
    ['Wear them', { p: 0.55, form: 0.5, fans: 2, bad: { form: -0.5, body: -3 } }, 'They feel like slippers.', 'The blisters are the size of coins.'],
    ['Stay with the old pair', { mor: 0.3 }, 'The tape is holding. Just.'],
    ['Raffle them for the juniors', { fans: 5, fam: 2 }, 'They buy a whole set of jerseys.']] },
  { id: 'juniorclub', w: 3, gap: 4, when: reg, t: 'Home ground', x: 'Your junior club is about to fold. There is no money, no canteen, and four teams.', ch: [
    ['Pay for the season', { cash: -20000, fam: 6, fans: 5, mor: 1, log: 'Kept the old junior club alive.' }, 'They paint your name on the canteen. They spell it wrong.'],
    ['Bring the squad for a training day', { mates: 2, fans: 7, fit: -3 }, 'Six hundred kids turn up, and {star} is mobbed.'],
    ['Send my best wishes', { fam: -4 }, 'The gates are locked by spring.']] },
  { id: 'grudge', w: 3, gap: 2, when: reg, t: 'Unfinished business', x: 'The player who ended {mate}\'s season is in the other side this week. The room is quiet, and everyone is thinking the same thing.', ch: [
    ['Say we win first', { need: ['lead', 11], coach: 4, mates: 3, bad: { mates: -2 } }, 'Heads nod, one after another.', 'Somebody mutters something.'],
    ['Promise to square it up', { mates: 5, p: 0.6, bad: { sus: 2, coach: -5, mates: 5 } }, 'One hard, fair hit is all it takes.', 'The match review panel does not think it was fair.'],
    ['Ring {mate}', { mates: 4, mor: 0.5 }, '"Leave it," {mate} says. "Just win."']] },
  { id: 'fine', w: 2, gap: 3, t: 'Late for the bus', x: 'Your alarm did not go off. The bus leaves in four minutes, and you are twelve away.', ch: [
    ['Ring {k} and own up', { coach: -1, cash: -500 }, 'A fine, and no fuss.'],
    ['Ring {mate} to stall', { p: 0.5, mates: 3, bad: { coach: -5, mates: 1 } }, '{mate} pretends to be sick for eight minutes.', '{mate} is a terrible actor.'],
    ['Drive to the ground myself', { coach: -3, fit: -2 }, 'You arrive before the bus. It does not help.']] },
  { id: 'selectors', w: 4, gap: 3, when: c => c.org && c.rt >= 14 && !c.camp && reg(c), t: 'A name on a list', x: 'A newspaper has put you in its Origin side. Reporters are waiting at the gate.', ch: [
    ['Say I want it badly', { fans: 5, mor: 1, coach: -1 }, 'It is the truth, and it reads well.'],
    ['Talk only about {c}', { coach: 4, mates: 2 }, '{k} pins the article up.'],
    ['Name who should be picked ahead of me', { mates: 4, fans: 2 }, 'They ring to say thank you.']] },
  { id: 'derbyweek', w: 9, gap: 2, when: c => reg(c) && c.derby, t: 'Derby week', x: 'Somebody has painted your number on the rival club\'s statue. Everyone thinks it was you.', ch: [
    ['Say nothing, and grin', { fans: 7, coach: -3 }, 'T-shirts are on sale by lunchtime.'],
    ['Turn up with a bucket and sponge', { fans: 4, coach: 3 }, 'Their fans help you clean it.'],
    ['Find out who did it', { mates: 2, need: ['vis', 11], bad: { mates: -2 } }, 'It was the kit man. You take that to your grave.', 'You accuse the wrong person.']] },
  { id: 'streak', w: 4, gap: 3, when: c => c.form >= 13 && reg(c), t: 'In the zone', x: 'You cannot do anything wrong at the moment. You have also eaten the same dinner before every game.', ch: [
    ['Keep eating it', { form: 0.6, mor: 0.5 }, 'Spaghetti again. Nobody dares to say a word.'],
    ['Set bigger goals', { cap: { comp: 0.3, work: 0.3 }, fit: -3 }, 'You write a number on the mirror.'],
    ['Share the credit', { mates: 5, coach: 2 }, 'You name eleven people in one interview.']] },
  { id: 'slump', w: 5, gap: 2, when: c => c.form < 9 && c.sg >= 3, t: 'A bad patch', x: 'It is three quiet games in a row now, and the letters page has noticed.', ch: [
    ['Go back to basics', { form: 0.8, fit: -4, att: { hand: 0.2, tack: 0.2 } }, 'You catch five hundred balls by Thursday.'],
    ['Take two days off', { mor: 1.5, fit: 5, coach: -2 }, 'You go fishing and think about nothing.'],
    ['Ask {star} what they see', { mates: 3, form: 0.5 }, '"You are looking at the ball," {star} says. "Look at the space."']] },
  { id: 'reserves', w: 5, gap: 1, when: c => c.role === 'reserve', t: 'Reserve grade', x: 'It is a cold morning, a half-empty ground, and you are carrying your own bag. {k} has not rung.', ch: [
    ['Play as if it were a grand final', { coach: 3, form: 0.4, fit: -3 }, 'Somebody always tells {k}.'],
    ['Lead the young ones', { mates: 3, cap: { lead: 0.4 } }, 'They start saving you a seat.'],
    ['Ask {k} how close I am', { p: 0.6, coach: 2, mor: 1, bad: { mor: -1 } }, '"Closer than you think."', '"I will let you know."']] },
  { id: 'firstfan', w: 3, once: 1, t: 'Number on the back', x: 'There is a child at the fence wearing your number. It is drawn on with a marker.', ch: [
    ['Give them the real jersey', { fans: 6, mor: 2 }, 'They hold it as if it might break.'],
    ['Sign the drawn one', { fans: 4, mor: 1 }, '"That is better than a real one," they say.']] },
  { id: 'podcast', w: 2, gap: 3, when: reg, t: 'Two hours, no script', x: 'The biggest football podcast in the country wants you. They are famous for getting people to say too much.', ch: [
    ['Go on and be honest', { p: 0.55, fans: 9, bad: { fans: 4, coach: -5 } }, 'You are funny. Who knew?', 'It is one sentence, clipped, and it is everywhere.'],
    ['Go on with {mate}', { fans: 5, mates: 4 }, 'You mostly talk about sandwiches.'],
    ['Pass', { fit: 1 }, 'They get {star} instead.']] },
  { id: 'oldtimer', w: 2, gap: 4, t: 'The man at the bar', x: 'An old player who won everything asks what you are going to do about your left side.', ch: [
    ['Ask for help', { att: { agi: 0.2, pass: 0.3 }, cap: { agi: 0.3 }, fit: -2 }, 'He is at the park at six the next morning. He is seventy-four.'],
    ['Buy him a drink and listen', { mor: 1, cap: { vis: 0.2 } }, 'The stories get longer, and better.'],
    ['Say my left side is fine', { mor: -0.3 }, 'It is not fine.']] },
  { id: 'heatwave', w: 2, gap: 3, t: 'Forty-one degrees', x: 'It is brutal at training, and {k} wants one more set of sprints.', ch: [
    ['Run them all', { coach: 4, fit: -7, att: { stam: 0.3 } }, 'You are second last to finish, and last to sit down.'],
    ['Say that people are going to get hurt', { mates: 6, p: 0.6, coach: 1, bad: { coach: -5 } }, '{k} looks around, and blows the whistle.', '{k} adds two more.'],
    ['Pace myself', { coach: -1, fit: -2 }, 'You learn a lot about shade.']] },
  { id: 'jerseyday', w: 3, gap: 4, when: c => c.sg >= 20, t: 'Heritage round', x: 'The club asks which former player you want to honour on your sleeve.', ch: [
    ['One of my parents', { fam: 9, mor: 1 }, '{dad} pretends there is something in his eye.'],
    ['The first captain of {c}', { fans: 6 }, 'A great-granddaughter writes you a letter.'],
    ['{star}, who is still playing', { mates: 5 }, '"I am not dead," says {star}. The room falls apart.']] },
];
export const MORE_AFTER = {
  star2: ['They are calling your name behind the reporter. How does it feel?', [['Say it is why I play', { fans: 5 }, 'You stay out there until the lights go off.'], ['Say we have to back it up next week', { coach: 4 }, '{k} could have written it for you.'], ['Drag a teammate into the shot', { mates: 5 }, 'They wave at their mum. It is the best part of the interview.']]],
  star3: ['"Was that the best game of your career?"', [['Say the best is still to come', { mor: 1, fans: 2 }, 'You sleep well on that one.'], ['Say ask the coach', { coach: 2, fans: 1 }, 'They do. {k} says "good, not great", and winks.'], ['Say it was a team effort', { mates: 4 }, 'It is what everyone says. This time the team effort was real.']]],
  star4: ['A former great on the panel says you remind them of themselves.', [['Say that is an honour', { fans: 4 }, 'They send you a signed jersey from thirty years ago. It weighs as much as you do.'], ['Joke that I am faster', { fans: 6, mates: -1 }, 'They offer to race you. You are a little bit worried.'], ['Thank my family', { fam: 5 }, 'Your phone rings before you are off the field.']]],
  star5: ['They hand you a microphone, and the crowd goes quiet.', [['Thank everyone who came', { fans: 7 }, 'The roar comes back at you like weather.'], ['Thank the ones who did not get picked', { mates: 6 }, 'Five of them are up in the stand. They stand up and bow.'], ['Keep it to five words', { coach: 2, mor: 0.5 }, '"Thanks. Good win. Bed now."']]],
  bad2: ['"Is your spot in the side in danger?"', [['Say it should be, after that', { coach: 4, mor: -0.5 }, '{k} hears about it, and likes it more than you expected.'], ['Say one game does not change anything', { mor: 0.5 }, 'You are right. You also set the alarm an hour earlier.'], ['Say that is up to the coach', { coach: 1 }, 'It is, and the coach is not saying either.']]],
  bad3: ['Your mistake is playing on a loop behind you.', [['Watch it with them', { fans: 4 }, 'You wince in the right place. People warm to you.'], ['Say it will not happen again', { coach: 2 }, 'You catch a hundred of them on Tuesday.'], ['Ask them to turn it off', { fans: -3, mor: 0.5 }, 'They turn it off. They turn it back on when you leave.']]],
  bad4: ['A young reporter asks what went wrong, and looks more nervous than you.', [['Be kind and give a real answer', { fans: 4, mor: 0.3 }, 'They write to you years later to say thanks for it.'], ['Say we will look at the video', { coach: 2 }, 'You look at the video. It is worse.'], ['Say how long have you got', { mates: 3 }, 'It gets a laugh out of the front row, which is hard.']]],
};
