// Be a pro: match decisions that lead to other decisions. Words and numbers only; the rules are in pro.js.
// Moments use the layout in prolife.js and promoments.js. A choice can carry a ninth item that says what comes next:
// { ok: id, no: id } straight away, when it works or when it does not. { okL: [id, minutes], noL: [id, minutes] } later in the same game.
// Results 'on' (the play stays alive) and 'loose' (it goes wrong, but it is not over) only make sense with a next step.
const HALF = ['HB', 'FE'], BACK = ['FB', 'WG', 'CE'], PACK = ['PR', 'SR', 'LK'], ALL = [...BACK, ...HALF, 'HK', ...PACK];

// Moments that open a longer play. These come up like any other moment.
export const OPENERS = [
  { id: 'p_line', who: [...HALF, 'HK', 'FB', 'LK'], on: 'a', t: 'A quick play-the-ball, and their line is bent. You have the ball, and about one second.', ch: [
    ['Go through the gap', ['acc', 'agi'], 1.4, 'on', 'held', 'You are through. Nothing but grass and one man.', 'The gap shuts on you.', null, { ok: 'p_line_fb' }],
    ['Chip it over the top', ['kickGen', 'vis'], 1.6, 'on', 'turnover', 'It sits up beautifully. Now you have to get there first.', 'It goes straight to {foe}.', null, { ok: 'p_line_chip' }],
    ['Hold it and call the set move', ['lead', 'dec'], 0, 'on', 'held', 'Everyone knows the call. {mate} is already moving.', 'Nobody hears the call.', null, { ok: 'p_line_set' }]] },
  { id: 'p_yard', who: [...PACK, 'CE', 'WG'], on: 'a', t: 'You take a carry off your own line, and {foe} comes in to hit you.', ch: [
    ['Bump {foe} off and keep going', ['str', 'run'], 1.4, 'on', 'held', '{foe} is on the ground, and there is space in front of you.', 'Stopped in your tracks.', null, { ok: 'p_yard_free', noL: ['p_foe', 18] }],
    ['Get an arm free', ['offl', 'hand'], 1.3, 'on', 'error', 'The arm is out. {mate} is calling for it.', 'The ball comes loose.', null, { ok: 'p_yard_arm' }],
    ['Hit the ground and play it fast', ['ptb', 'stam'], -0.8, 'metres', 'held', 'Up in a flash. Their line is still walking back.', 'They hold you down.']] },
  { id: 'p_air', who: BACK, on: 'a', t: 'A kick is coming down on their line. {foe} is under it, and so are you.', ch: [
    ['Jump for it', ['jump', 'hand'], 1.6, 'on', 'nothing', 'You get a hand to it first. The ball is still in the air.', '{foe} takes it cleanly over your head.', null, { ok: 'p_air_tap' }],
    ['Wait, and hit {foe} on landing', ['tack', 'ant'], 1.0, 'on', 'nothing', '{foe} comes down, and you are there. The ball spills.', '{foe} steps out of it.', null, { ok: 'p_air_loose' }],
    ['Stay out and guard the kick back', ['dec', 'work'], -0.8, 'metres', 'nothing', '{foe} is trapped on the line. Good pressure.', 'They get out easily.']] },
  { id: 'p_edge', who: ['CE', 'WG', 'SR', 'FE', 'FB'], on: 'a', t: 'You get the ball out wide with {mate} outside you and two of them coming across.', ch: [
    ['Fix the first one, then decide', ['dec', 'comp'], 0.6, 'on', 'held', 'The first defender stops dead. One left.', 'You wait too long, and both arrive.', null, { ok: 'p_edge_two' }],
    ['Put {mate} away early', ['pass', 'hand'], 1.2, 'on', 'error', '{mate} is off down the touchline, and looking back for you.', 'It goes behind {mate} and into touch.', null, { ok: 'p_edge_support' }],
    ['Take them both on', ['agi', 'str'], 3.2, 'try', 'held', 'In, out, and over in the corner.', 'Two against one, and two wins.']] },
  { id: 'p_short', who: [...PACK, 'HK'], on: 'a', t: 'Three metres out, and you have the ball in both hands. The whole line is on you.', ch: [
    ['Drive the legs and see', ['str', 'work'], 1.0, 'on', 'held', 'You are still on your feet, and still going forward.', 'They wrap you up short.', null, { ok: 'p_short_push' }],
    ['Spin out of the tackle', ['agi', 'run'], 2.8, 'try', 'held', 'Around, down, and over. The big ones can dance.', 'You spin straight into the next one.'],
    ['Drop it back to {mate}', ['pass', 'dec'], 1.0, 'on', 'error', 'Everyone was watching you. {mate} has it with room.', '{mate} was not expecting it.', null, { ok: 'p_edge_support' }]] },
  { id: 'p_scramble', who: ALL, on: 'd', t: '{foe} breaks through the line. It is a race, and you are the closest.', ch: [
    ['Chase and dive at the ankles', ['pace', 'tack'], 1.4, 'loose', 'concede', '{foe} goes down a metre short. They are playing it quickly.', 'You get a boot, and nothing else.', null, { ok: 'p_goal_line' }],
    ['Cut off the pass, and leave {foe} to the fullback', ['ant', 'dec'], 0.8, 'loose', 'concede', '{foe} has nobody to pass to. The cover arrives, and so do you.', '{foe} never needed the pass.', null, { ok: 'p_goal_strip' }],
    ['Slow {foe} down and wait for help', ['tack', 'str'], 0, 'save', 'pressure', 'You hang on for ten metres, and four of you finish it.', 'They get it away, and keep coming.']] },
  { id: 'p_wall', who: [...PACK, 'HK', 'CE', 'FE'], on: 'd', t: 'Third set in a row on your line. {foe} is lining you up.', ch: [
    ['Fly out and hit {foe} first', ['tack', 'ant'], 1.4, 'loose', 'concede', 'You meet {foe} behind the line, and the ball is loose on the grass.', '{foe} steps, and you have left a hole.', [{ mates: 1 }, {}], { ok: 'p_loose' }],
    ['Hold the line and talk', ['lead', 'team'], 0.4, 'save', 'pressure', 'Everyone moves up together. No way through.', 'They roll forward again.'],
    ['Go low, and let {mate} take the ball', ['tack', 'work'], 0.6, 'loose', 'pressure', '{foe} is stopped, and {mate} has hold of the ball.', '{foe} falls forward, one metre short.', null, { ok: 'p_goal_strip' }]] },
  { id: 'p_kickback', who: ['FB', 'WG'], on: 'd', t: 'A long kick bounces towards your corner. Two chasers are ten metres away.', ch: [
    ['Take it on the full and run', ['hand', 'acc'], 0.9, 'on', 'pressure', 'You beat the first one. There is a lot of field in front of you.', 'You are caught on your own line.', null, { ok: 'p_yard_free' }],
    ['Let it roll dead', ['dec', 'ant'], 0.6, 'steal', 'pressure', 'It creeps over the line. Your ball, twenty metres out.', 'It stops. It just stops.'],
    ['Flick it to {mate} and wrap around', ['pass', 'vis'], 1.5, 'on', 'concede', 'They are both looking at you. {mate} is away.', 'It hits the ground on your own line, and they fall on it.', null, { ok: 'p_edge_support' }]] },
  { id: 'p_war', who: ALL, on: 'x', t: '{foe} stands over you after a tackle, and says something about your last game. The referee is looking the other way.', ch: [
    ['Smile and get up', ['comp', 'team'], -0.4, 'rest', 'flat', '{foe} does not know what to do with that.', 'You smile. It bothers you all the same.', [{ coach: 1 }, {}], { okL: ['p_foe', 15] }],
    ['Say something back', ['lead', 'comp'], 0.6, 'lift', 'flat', '{mate} hears it, and is still laughing two plays later.', 'It is not your best line.', [{ mates: 2, fans: 1 }, {}], { okL: ['p_foe', 12], noL: ['p_foe', 12] }],
    ['Stand up, chest to chest', ['str', 'comp'], 0.8, 'lift', 'penalty', 'The whole side comes in behind you.', 'The referee turns around at the worst moment.', [{ mates: 3 }, { coach: -2 }], { okL: ['p_foe', 10], noL: ['p_bin', 8] }]] },
  { id: 'p_plan', who: ALL, on: 'x', when: c => c.min < 60, t: 'At a stoppage, {mate} grabs your jersey. "Their left side is asleep. Shall we go there?"', ch: [
    ['"Next set. You and me."', ['dec', 'vis'], 0, 'lift', 'flat', '{mate} nods. You both know what is coming.', 'The set breaks down before you get there.', null, { okL: ['p_left', 5] }],
    ['"Not yet. Make them wait."', ['ant', 'comp'], 0.6, 'rest', 'flat', 'You run two plays the other way, and watch them drift.', 'The chance may be gone.', null, { okL: ['p_left2', 14] }],
    ['"Stick to the plan."', ['team', 'work'], -0.8, 'rest', 'flat', 'You keep it simple. The coach nods from the box.', '{mate} shrugs and walks off.', [{ coach: 1.5 }, { mates: -1 }]]] },
  { id: 'p_sore', who: ALL, on: 'x', when: c => c.min < 62, t: 'You come up holding your shoulder. The trainer runs out. "Can you go on?"', ch: [
    ['"Strap it. I am staying."', ['natFit', 'comp'], 0.4, 'lift', 'flat', 'Three rolls of tape, and you are back in the line.', 'It hurts more with tape on.', [{ coach: 2, mates: 2, body: -3 }, { body: -4 }], { okL: ['p_target', 10], noL: ['p_target', 10] }],
    ['Take two minutes to test it', ['dec', 'natFit'], -0.6, 'rest', 'flat', 'It loosens up. You feel better than before.', 'It is stiff, but it moves.'],
    ['Hide it from the trainer', ['comp', 'team'], 0.8, 'rest', 'flat', '"All good," you say. It nearly is.', 'The trainer has seen that face before.', [{ body: -2 }, { coach: -2, body: -2 }], { okL: ['p_target', 14] }]] },
  { id: 'p_late', who: ALL, on: 'late', t: 'Everyone is spent. Your side needs somebody to want the ball.', ch: [
    ['Call for it', ['comp', 'lead'], 0.6, 'on', 'nothing', 'It comes straight to you. The whole ground is standing.', 'It goes the other way.', [{ fans: 1 }, {}], { ok: 'p_late_ball' }],
    ['Send {mate} at them and follow', ['ant', 'stam'], 0.8, 'on', 'held', '{mate} is held up, looking for you, arm free.', '{mate} is buried.', null, { ok: 'p_late_off' }],
    ['Slow it all down', ['dec', 'team'], -0.4, 'metres', 'nothing', 'You walk to the play, and make them wait. Good metres follow.', 'The referee tells you to hurry up.']] },
];

// The steps that follow. They only come up because of something you did.
export const STEPS = [
  { id: 'p_line_fb', on: 'a', t: 'You are in the clear, and only the fullback is left. {mate} is coming up on your right.', ch: [
    ['Step the fullback', ['agi', 'acc'], 2.4, 'try', 'held', 'Left foot, right foot, gone. You slide in under the posts.', 'A hand grabs your jersey, and holds.'],
    ['Draw and pass to {mate}', ['pass', 'dec'], 1.6, 'assist', 'error', 'Two on one, done properly. {mate} walks in.', 'The pass is a fraction late, and goes down.'],
    ['Take the tackle and play it fast', ['ptb', 'dec'], -0.6, 'on', 'nothing', 'Their line is not back. You look up, and see it.', 'It is slow. The chance goes.', null, { ok: 'p_line_set' }]] },
  { id: 'p_line_chip', on: 'a', t: 'The ball bounces once, and up. {foe} is turning. You are at full speed.', ch: [
    ['Catch it on the run', ['hand', 'pace'], 2.6, 'try', 'error', 'Fingertips. You do not even break stride.', 'It slips through, forward. So close.'],
    ['Kick it on again', ['kickGen', 'acc'], 3.0, 'try', 'turnover', 'Off the outside of the boot, over the line, and you fall on it.', 'Too hard. It runs dead.'],
    ['Tap it back to {mate}', ['hand', 'vis'], 2.0, 'assist', 'nothing', 'One hand, over your shoulder. {mate} cannot believe it.', 'Nobody is there.']] },
  { id: 'p_line_set', on: 'a', t: 'Two runners in front of you, {mate} out the back. The defence has to choose.', ch: [
    ['Out the back to {mate}', ['pass', 'vis'], 2.0, 'assist', 'error', 'They all go for the runners. {mate} strolls over.', 'It hits a runner in the back.'],
    ['Short to the runner', ['pass', 'comp'], 1.0, 'break', 'held', 'The runner is through a hole as wide as a door.', 'The runner is folded in half.'],
    ['Keep it', ['acc', 'dec'], 2.6, 'try', 'held', 'Everyone went with somebody. Nobody went with you.', 'One of them did not believe you.']] },
  { id: 'p_yard_free', on: 'a', t: 'Open field. {mate} is on your inside, and {foe} is coming across.', ch: [
    ['Pin the ears back', ['pace', 'stam'], 3.0, 'try', 'held', 'You run until there is no field left.', 'Caught from behind, sixty metres later.'],
    ['Fend and look for {mate}', ['str', 'offl'], 2.0, 'assist', 'error', 'One hand in the chest, the other finds {mate}. Gone.', 'The pass goes to nobody.'],
    ['Get to the ground safely', ['hand', 'dec'], -1.0, 'metres', 'held', 'A forty-metre carry, and you still have the ball.', 'You are thrown back a few metres.']] },
  { id: 'p_yard_arm', on: 'a', t: 'Two of them are hanging off you. {mate} is right there, and so is the easy option.', ch: [
    ['Throw it over the top', ['offl', 'vis'], 1.8, 'break', 'error', 'It should not work. {mate} is through a gap that was not there.', 'It lands on the wrong side.'],
    ['Pop it to {mate}, short', ['hand', 'pass'], 0.8, 'metres', 'error', 'Simple, and it buys fifteen metres.', '{mate} cannot hold it.'],
    ['Tuck it under and fight on', ['str', 'work'], 0, 'metres', 'held', 'Three more metres, with half their pack on your back.', 'They push you back.']] },
  { id: 'p_air_tap', on: 'a', t: 'The ball is hanging above the line. You land, and so does everyone else.', ch: [
    ['Dive on it', ['ant', 'acc'], 2.4, 'try', 'nothing', 'You get there with your chin. It counts.', '{foe} knocks it dead.'],
    ['Bat it back to {mate}', ['hand', 'vis'], 1.8, 'assist', 'nothing', '{mate} catches it standing still, and falls over the line.', 'It goes past everybody.']] },
  { id: 'p_air_loose', on: 'a', t: 'The ball is on the grass, and {foe} is still on the ground.', ch: [
    ['Pick it up and go', ['hand', 'acc'], 2.4, 'try', 'error', 'One hand, one step, and over.', 'You knock it on. The groan is enormous.'],
    ['Fall on it', ['dec', 'team'], -1.0, 'metres', 'nothing', 'Your ball, five metres out, six more tackles.', '{foe} got there first.'],
    ['Toe it over the line', ['kickGen', 'ant'], 2.6, 'try', 'nothing', 'A little nudge, a long slide, and it is a try.', 'It runs dead by a metre.']] },
  { id: 'p_edge_two', on: 'a', t: 'One defender left, and they are looking at {mate}, then at you, then at {mate}.', ch: [
    ['Show it and go', ['agi', 'comp'], 2.4, 'try', 'held', 'They buy it. You are gone before they turn around.', 'They do not buy it.'],
    ['Give it to {mate}', ['pass', 'dec'], 1.6, 'assist', 'error', 'Right on time. {mate} dives in at the corner.', 'Knocked down by a stray hand.'],
    ['Kick it along the ground', ['kickGen', 'vis'], 2.4, 'assist', 'nothing', 'It rolls into the corner, and {mate} rolls after it. Try.', 'Into touch.']] },
  { id: 'p_edge_support', on: 'a', t: '{mate} is running out of room, and looking inside. You can see the ball coming.', ch: [
    ['Race up on the inside', ['stam', 'pace'], 2.4, 'try', 'held', 'You catch it at full speed, and nobody catches you.', 'You are a metre behind it.'],
    ['Yell for the kick inside', ['lead', 'ant'], 2.8, 'try', 'nothing', '{mate} kicks, it bounces, and it lands in your arms.', 'It is a good kick. For them.'],
    ['Tell {mate} to hold on to it', ['team', 'dec'], -0.8, 'metres', 'nothing', '{mate} takes the tackle. You have them on the back foot.', '{mate} is pushed into touch.']] },
  { id: 'p_short_push', on: 'a', t: 'Four of them are holding you up. The line is one metre away, and {mate} is behind you.', ch: [
    ['Reach out for the line', ['str', 'comp'], 2.2, 'try', 'error', 'An arm as long as a street. The ball touches the paint.', 'It comes out as you reach.'],
    ['Get {mate} to push', ['team', 'work'], 1.6, 'try', 'held', '{mate} hits the pile, and all of you fall over the line together.', 'Held up. So close.'],
    ['Get down and play it', ['ptb', 'dec'], -0.8, 'metres', 'nothing', 'Quick ball, one metre out. They are in trouble.', 'They take their time getting off.']] },
  { id: 'p_goal_line', on: 'd', t: 'They have the ball one metre out, and there is no time to set the line.', ch: [
    ['Shoot at the first receiver', ['tack', 'acc'], 1.2, 'save', 'concede', 'You are there before the pass is. Five metres back.', 'The pass goes behind you.'],
    ['Fill the gap next to the ruck', ['ant', 'work'], 0.4, 'save', 'concede', 'They come straight at you, and you hold.', 'They go the other way.'],
    ['Lie on the ball and hope', ['comp', 'dec'], 1.0, 'save', 'penalty', 'Three long seconds. The line is back.', 'The arm goes up straight away.']] },
  { id: 'p_goal_strip', on: 'd', t: '{foe} is held up, and you can see the ball. The referee has not called held.', ch: [
    ['Rip it out', ['str', 'ant'], 1.4, 'steal', 'penalty', 'It is in your hands. You are not sure how.', 'You had a teammate in the tackle. Penalty.'],
    ['Push {foe} back over the line', ['str', 'team'], 1.2, 'steal', 'pressure', 'Four of you drive, and {foe} goes with it. Your ball.', '{foe} finds the ground.'],
    ['Just finish the tackle', ['tack', 'work'], -0.8, 'save', 'pressure', 'Nothing fancy. Held.', '{foe} gets a quick play away.']] },
  { id: 'p_loose', on: 'd', t: 'The ball is on the ground, between you and {foe}.', ch: [
    ['Dive on it', ['ant', 'acc'], 0.4, 'steal', 'pressure', 'It is yours. {mate} dives on you.', '{foe} gets there first.'],
    ['Pick it up and run', ['hand', 'pace'], 1.6, 'steal', 'pressure', 'You scoop it up on the run, and the field opens.', 'It bounces away from you.', null, { ok: 'p_yard_free' }],
    ['Kick it downfield', ['kickGen', 'comp'], 1.0, 'steal', 'pressure', 'Fifty metres, and your side is chasing hard.', 'You miss it completely.']] },
  { id: 'p_foe', on: 'x', t: 'Here comes {foe} again, straight at you. This one is personal, and everyone knows it.', ch: [
    ['Meet it head on', ['tack', 'str'], 1.0, 'lift', 'flat', 'The sound goes around the ground. {foe} gets up slowly.', '{foe} wins that one, and lets you know.', [{ fans: 3, mates: 2 }, { fans: -1 }]],
    ['Use the feet, and make {foe} miss', ['agi', 'ant'], 1.0, 'lift', 'flat', '{foe} hits nothing but air. The crowd loves it.', '{foe} was ready.', [{ fans: 3 }, {}]],
    ['Let {mate} handle it', ['team', 'dec'], -0.8, 'rest', 'flat', '{mate} puts {foe} on the ground, and winks at you.', '{mate} was looking at you.', [{ mates: 1 }, { mates: -1 }]]] },
  { id: 'p_foe_ball', on: 'a', t: 'You take the ball to the line, and {foe} has left the others to come and find you.', ch: [
    ['Run over the top of {foe}', ['str', 'run'], 1.4, 'metres', 'held', '{foe} goes backwards, and you go forwards.', 'Neither of you gives a centimetre.', [{ fans: 3, mates: 1 }, {}]],
    ['Pass at the last moment', ['pass', 'comp'], 1.0, 'break', 'error', '{foe} hits you, and {mate} is already gone.', '{foe} gets a hand on the ball as well as on you.', [{ mates: 2 }, {}]],
    ['Step off the other foot', ['agi', 'acc'], 1.6, 'break', 'held', '{foe} is still sliding when you get past.', '{foe} has watched your games too.', [{ fans: 3 }, {}]]] },
  { id: 'p_foe_high', on: 'a', t: 'High kick. {foe} is looking up at the ball, and has not seen you coming.', ch: [
    ['Get up above {foe}', ['jump', 'hand'], 1.6, 'steal', 'nothing', 'Knees, elbows and one clean catch. Yours.', '{foe} takes it, and grins at you from the ground.', [{ fans: 4 }, {}]],
    ['Hit {foe} the second they land', ['tack', 'ant'], 1.2, 'steal', 'penalty', 'The ball goes one way and {foe} goes the other.', 'Half a second early. The whistle goes.', [{ fans: 2, mates: 1 }, { coach: -1 }]],
    ['Block the way out', ['work', 'dec'], -0.8, 'metres', 'nothing', '{foe} is tackled where they landed.', '{foe} beats the first one anyway.']] },
  { id: 'p_foe_word', on: 'x', t: '{foe} says something as the scrum packs down. {mate} heard it too, and winces.', ch: [
    ['Point at the scoreboard', ['comp', 'lead'], 0.6, 'lift', 'flat', 'It does not matter what it says. {foe} looks.', 'It says the wrong thing.', [{ fans: 1, mates: 1 }, { mates: -1 }]],
    ['Ask {foe} about the weekend', ['comp', 'team'], 0.2, 'lift', 'flat', '{foe} starts to answer, and misses the play.', 'You get a very short answer.', [{ mates: 2 }, {}]],
    ['Say nothing. Tackle harder', ['work', 'comp'], -0.4, 'rest', 'flat', 'You save the breath for later.', 'It gets under your skin a bit.']] },
  { id: 'p_foe_edge', on: 'd', t: 'They have sent {foe} to your side of the field on purpose. Here comes the pass.', ch: [
    ['Rush up and hit {foe}', ['tack', 'acc'], 1.4, 'steal', 'pressure', 'Ball and {foe} arrive together, and so do you. It spills.', '{foe} slips a pass around you.', [{ fans: 3, mates: 1 }, {}]],
    ['Steer {foe} to the touchline', ['ant', 'dec'], 0.4, 'save', 'pressure', 'One more step, and {foe} is in touch.', '{foe} cuts back inside you.'],
    ['Call {mate} in to help', ['team', 'tack'], -0.6, 'save', 'pressure', 'Two on one. {foe} goes nowhere.', 'You both go low, and {foe} gets the arm free.', [{ mates: 1 }, {}]]] },
  { id: 'p_left_again', on: 'a', t: 'You talked about this one before the game. {mate} catches your eye and taps their wrist: now.', ch: [
    ['Hit {mate} on the run', ['pass', 'vis'], 1.6, 'break', 'error', '{mate} takes it at full speed and is through.', '{mate} is one step ahead of the pass.', [{ mates: 2 }, { mates: -1 }]],
    ['Fake it, and kick behind them', ['kickGen', 'dec'], 1.8, 'assist', 'turnover', 'Their edge has rushed up. {mate} wins the race to the ball.', 'Their fullback reads it.', [{ mates: 2 }, {}]],
    ['Not yet. One more hit-up', ['comp', 'work'], -1.0, 'metres', 'nothing', 'Ten good metres, and the play is still in your pocket.', 'The chance goes by.']] },
  { id: 'p_left_help', on: 'a', t: 'Your play is on, but {foe} is standing right where {mate} wants to run.', ch: [
    ['Drag {foe} in, then pass', ['pass', 'str'], 1.0, 'break', 'held', '{foe} has to take you, and {mate} walks through the hole.', '{foe} stays put, and {mate} has nowhere to go.', [{ mates: 3 }, {}]],
    ['Swap roles with {mate}', ['vis', 'agi'], 2.4, 'try', 'held', '{foe} follows {mate}, and you go through untouched.', 'You both end up in the same place.'],
    ['Call it off', ['dec', 'comp'], -1.0, 'metres', 'nothing', 'Good decision. You take the tackle and keep the ball.', 'Half the side did not hear you.']] },
  { id: 'p_bin', on: 'x', t: 'The referee calls you over. "One more from you, and you are off for ten."', ch: [
    ['Apologise and mean it', ['comp', 'team'], -0.8, 'rest', 'flat', 'The referee nods. Clean slate.', 'The referee has heard it before.', [{ coach: 1 }, {}]],
    ['Ask what the line is', ['lead', 'dec'], 0.4, 'lift', 'flat', 'You get a straight answer, and pass it on to the others.', '"The line is that you stop talking."', [{ mates: 1 }, {}]],
    ['Walk away while they are talking', ['comp'], 1.4, 'lift', 'penalty', 'The crowd roars. The referee lets it go.', 'Ten metres back, and a long look.', [{ fans: 3 }, { coach: -3 }]]] },
  { id: 'p_left', on: 'a', t: 'This is the set. {mate} is on your left, and their edge has not moved.', ch: [
    ['Do it exactly as you said', ['team', 'pass'], 1.8, 'assist', 'error', 'Just as you drew it up. {mate} points at you all the way back.', '{mate} goes early.'],
    ['Pretend, and go yourself', ['vis', 'acc'], 2.4, 'try', 'held', 'Even {mate} thought you were passing.', 'One of them woke up.', [{ mates: -0.5 }, { mates: -1 }]],
    ['Call it off', ['dec', 'comp'], -1.0, 'metres', 'nothing', 'They were waiting. You go the other way and make good metres.', 'It fizzles out.']] },
  { id: 'p_left2', on: 'a', t: 'You waited, and it worked. Their left side is standing ten metres too narrow.', ch: [
    ['Long ball to {mate}', ['pass', 'comp'], 1.2, 'assist', 'error', 'It hangs for a week, and nobody is near it. {mate} scores.', 'Too long, by one row of seats.'],
    ['Run at the space', ['pace', 'agi'], 2.0, 'try', 'held', 'You had time to look around. Nobody was there.', 'The cover comes from nowhere.']] },
  { id: 'p_target', on: 'x', t: 'They have seen the tape. Three carries in a row come at your bad shoulder.', ch: [
    ['Hit with the other one', ['tack', 'agi'], 0.8, 'lift', 'flat', 'They stop running at you after that.', 'You are a step late each time.', [{ mates: 3, coach: 2 }, { body: -2 }]],
    ['Swap sides with {mate}', ['team', 'dec'], -0.4, 'rest', 'flat', '{mate} says nothing, and does your work for ten minutes.', 'They swap sides too.'],
    ['Grit your teeth', ['natFit', 'comp'], 0.8, 'lift', 'flat', 'All three go down. So do you, but you get up.', 'It really hurts.', [{ fans: 3, mates: 2, body: -3 }, { body: -4 }]]] },
  { id: 'p_late_ball', on: 'late', t: 'You have it, twenty metres out. {foe} is in front of you, {mate} is to your right, and the noise is unbelievable.', ch: [
    ['Take {foe} on', ['agi', 'str'], 1.4, 'try', 'held', 'You go through {foe}, and into every highlight reel in the country.', '{foe} hangs on.'],
    ['Trust {mate}', ['pass', 'comp'], 0.8, 'assist', 'error', 'They were all looking at you. {mate} scores.', 'It goes to ground. Silence.'],
    ['Drop goal', ['kickGen', 'comp'], 1.0, 'fieldgoal', 'nothing', 'It wobbles, and it goes over.', 'It wobbles, and it does not go over.']] },
  { id: 'p_late_off', on: 'late', t: 'The ball comes out of the tackle and into your hands. You are already moving.', ch: [
    ['Straight for the line', ['acc', 'run'], 1.4, 'try', 'held', 'Nobody has the legs to stop you.', 'You run out of legs.'],
    ['Look for one more pass', ['vis', 'pass'], 1.0, 'assist', 'error', 'One more pass, and it is a walk-in.', 'One pass too many.']] },
];

// Right on their line, after a play that got you there. No big metres here: a try, or keep the ball.
export const NEAR = [
  { id: 'n_scramble', on: 'a', t: 'Five metres out, and their line is still scrambling back. {foe} is on the ground.', ch: [
    ['Dart over from dummy half', ['acc', 'agi'], 3.2, 'try', 'held', 'Nobody is home at marker. You are over.', 'A hand gets your ankle, a metre short.'],
    ['Flat ball to {mate}', ['pass', 'dec'], 2.8, 'assist', 'error', '{mate} crashes over next to the posts.', '{mate} was already looking at the line.'],
    ['Settle, and go again', ['dec', 'hand'], -0.8, 'metres', 'nothing', 'Quick ball, and they are still backing up.', 'You give them time to set.']] },
  { id: 'n_wide', on: 'a', t: 'Five metres out. {mate} is calling for it out wide, and {foe} is creeping in.', ch: [
    ['Long ball to {mate}', ['pass', 'vis'], 2.8, 'assist', 'error', '{foe} is caught in between. {mate} walks in.', '{foe} gets a hand to it.'],
    ['Step back inside {foe}', ['agi', 'acc'], 3.4, 'try', 'held', '{foe} goes one way. You go the other, and score.', '{foe} was waiting for it.'],
    ['Grubber in behind', ['kickGen', 'vis'], 2.9, 'assist', 'nothing', 'It stops in the corner. {mate} does not.', 'It runs dead.']] },
  { id: 'n_posts', on: 'a', t: 'Five metres out, right in front. Everybody is looking at you.', ch: [
    ['Low and hard at the posts', ['str', 'run'], 3.2, 'try', 'held', 'Three of them hang on. You plant it anyway.', 'Held up. So close.'],
    ['Tip it on to {mate}', ['hand', 'pass'], 2.8, 'assist', 'error', 'Everyone was watching you. {mate} was not.', 'It hits {mate} on the shoulder.'],
    ['Win the ruck', ['ptb', 'str'], -0.4, 'metres', 'held', 'On your front, and up quickly. They are in trouble.', 'They lie all over you.']] },
];

// What can follow an ordinary result, by what happened. One is picked at random, and suits the position when `who` is given.
export const FOLLOW = {
  break: [
    { id: 'f_clear', on: 'a', t: 'You are still on your feet, with the cover coming from the left.', ch: [
      ['Back myself to the line', ['pace', 'acc'], 3.4, 'try', 'held', 'They dive, they miss, and you score.', 'Dragged down ten metres short.'],
      ['Find {mate} inside', ['pass', 'vis'], 2.8, 'assist', 'error', '{mate} takes it and does not look back.', 'It goes behind {mate}.'],
      ['Hang on to it', ['hand', 'dec'], -0.8, 'metres', 'nothing', 'Good end to a great run.', 'You are pushed into touch.']] },
    { id: 'f_fast', on: 'a', t: 'Quick, before they are back. Your side is running up, and shouting at you.', ch: [
      ['Play it and go again', ['ptb', 'stam'], 0.8, 'metres', 'held', 'They are offside, they are tired, and you are rolling.', 'They slow you down.'],
      ['Early kick to the far corner', ['kickGen', 'vis'], 2.8, 'assist', 'turnover', '{mate} is the only one there. Try.', 'Into the crowd.'],
      ['Wait for the big men', ['dec', 'lead'], -0.8, 'metres', 'nothing', 'A deep breath, then two strong carries.', 'So do they.']] },
    { id: 'f_foe', on: 'a', t: '{foe} is the last one back, and has you lined up.', ch: [
      ['Fend {foe} away', ['str', 'run'], 3.2, 'try', 'held', 'One hand in the chest. {foe} is still sliding.', '{foe} does not let go.'],
      ['Kick over {foe}', ['kickGen', 'pace'], 3.2, 'try', 'turnover', 'Over the top, one bounce, thank you very much.', '{foe} catches it.'],
      ['Take the contact, win the ruck', ['str', 'ptb'], -0.6, 'metres', 'held', 'You land on your front. They are still running back.', '{foe} buries you.']] },
  ],
  steal: [
    { id: 'f_counter', on: 'a', t: 'You have the ball, and nobody is in position. It is chaos, and chaos is good.', ch: [
      ['Go now', ['acc', 'ant'], 2.8, 'try', 'held', 'Nobody told their edge that you had it.', 'You make it eight metres.'],
      ['Spread it before they set', ['pass', 'vis'], 1.4, 'break', 'error', 'Three quick passes, and {mate} is flying.', 'The second pass hits the grass.'],
      ['Settle everyone down', ['lead', 'dec'], -1.0, 'metres', 'nothing', 'Six tackles to use, and you use them well.', 'It is slow, and they are set.']] },
    { id: 'f_celebrate_steal', on: 'x', free: 1, t: 'Your side is all over you. {foe} is still on the ground.', ch: [
      ['Help {foe} up', ['team', 'comp'], -2, 'rest', 'flat', '{foe} nods. That is worth something.', '{foe} pushes your hand away.', [{ fans: 1 }, {}]],
      ['Pump up the crowd', ['lead', 'comp'], 0, 'lift', 'flat', 'You can feel the noise in your teeth.', 'It is mostly the away end.', [{ fans: 2 }, { fans: -1 }]]] },
  ],
  error: [
    { id: 'f_makeup', on: 'd', t: 'Your mistake, and they have picked it up and gone. You turn around first.', ch: [
      ['Chase it down', ['pace', 'work'], 1.2, 'save', 'concede', 'Forty metres flat out, and you get there. Nobody will talk about the mistake.', 'You do not get there.', [{ coach: 2, mates: 1 }, {}]],
      ['Yell at the others to get back', ['lead', 'ant'], 0.4, 'save', 'pressure', 'Everyone turns and runs. The hole closes.', 'They have already made fifty.'],
      ['Go for the ball', ['ant', 'hand'], 2.0, 'steal', 'concede', 'You get it straight back. As if nothing happened.', 'You miss it, and they do not.']] },
    { id: 'f_head', on: 'x', t: 'You are looking at your hands. {mate} is looking at you.', ch: [
      ['Say "my fault" out loud', ['team', 'lead'], -0.4, 'rest', 'flat', '"Next one," says {mate}. That is all it takes.', 'It does not help much.', [{ mates: 1 }, {}]],
      ['Forget it, and get back in line', ['comp'], 0, 'rest', 'flat', 'Gone. You are already on the next play.', 'It is still in your head.'],
      ['Ask for the very next carry', ['comp', 'work'], 0.8, 'lift', 'flat', 'You take it hard, and hold it with both arms.', 'They give it to somebody else.', [{ coach: 1 }, {}]]] },
  ],
  penalty: [
    { id: 'f_ref', on: 'x', t: 'The referee is still explaining it. The coach is on the phone in the box.', ch: [
      ['Nod and jog back', ['comp', 'team'], -1, 'rest', 'flat', 'You are ready before they are.', 'You are still arguing in your head.'],
      ['Ask politely what you did', ['lead', 'comp'], 0.4, 'lift', 'flat', 'You learn something. So does everyone in earshot.', '"You know what you did."'],
      ['Clap, slowly', ['comp'], 2, 'lift', 'penalty', 'The crowd joins in. Even the referee grins.', 'Another ten metres. Well done.', [{ fans: 2 }, { coach: -2 }]]] },
  ],
  concede: [
    { id: 'f_posts', on: 'x', t: 'Behind the posts, waiting for the kick. Heads are down, and yours is the only one up.', ch: [
      ['Say what everyone needs to hear', ['lead', 'team'], 0.4, 'lift', 'flat', 'Nobody answers, but everyone stands up straighter.', 'It sounds like something from a film.', [{ mates: 2, coach: 1 }, { mates: -1 }]],
      ['Fix the defence for next time', ['dec', 'ant'], 0, 'rest', 'flat', '"You two swap. I will take the inside." Simple.', 'Everyone has a different version of what happened.'],
      ['Say nothing', ['comp'], -1, 'rest', 'flat', 'You breathe, and let it go.', 'The silence is heavy.']] },
  ],
  try: [
    { id: 'f_party', on: 'x', free: 1, t: 'You have just scored. Everyone is looking at you, and there is a camera one metre away.', ch: [
      ['The dance you promised {mate}', ['comp', 'agi'], 0.6, 'lift', 'flat', 'It is terrible, and it is everywhere by midnight.', 'You trip. It is everywhere by midnight.', [{ fans: 4, mates: 1 }, { fans: 1, coach: -1 }]],
      ['Point at whoever set it up', ['team'], -2, 'lift', 'flat', '{mate} jumps on your back.', 'You point at the wrong person.', [{ mates: 3 }, {}]],
      ['Hand the ball back and jog', ['comp', 'dec'], -2, 'rest', 'flat', 'The coach likes that more than the try.', 'You cannot keep the smile off your face.', [{ coach: 2 }, {}]]] },
    { id: 'f_party2', on: 'x', free: 1, t: 'The try is given. There is a kid at the fence with your number on their back.', ch: [
      ['Run over for a high five', ['team', 'comp'], -2, 'lift', 'flat', 'That kid will play football for twenty years because of this.', 'The kid is looking at their ice cream.', [{ fans: 4 }, { fans: 1 }]],
      ['Look for the family in the stand', ['comp'], -2, 'rest', 'flat', 'Somebody up there is crying already.', 'You wave at strangers. They wave back.', [{ fam: 4 }, { fam: 1 }]],
      ['Straight back to halfway', ['work', 'stam'], -2, 'lift', 'flat', '"Again," you say. They hear you.', 'You wait there for two minutes, alone.', [{ coach: 2 }, {}]]] },
    { id: 'f_foeword', on: 'x', free: 1, t: 'You score right in front of {foe}. Now what?', ch: [
      ['Give {foe} a wave', ['comp'], 0, 'lift', 'flat', 'The bench falls apart laughing.', '{foe} will remember that.', [{ fans: 3 }, { fans: 1 }], { okL: ['p_foe', 12], noL: ['p_foe', 8] }],
      ['Shake {foe}\'s hand', ['team', 'comp'], -2, 'rest', 'flat', '"Too good," says {foe}.', '{foe} is not in the mood.', [{ coach: 1, fans: 1 }, {}]]] },
  ],
};

// One choice before kick-off and one at half-time, with no dice: each option helps one thing and costs another, for the rest of the half.
// [label, changes, what happens]. a, d, x, late: chances with the ball, defending, off the ball and late in a tight game. more: extra big moments.
// legs: energy. Feelings (coach, mates, fans, fam, body) change at once. later: [step, minutes]
export const PRE = [
  { id: 'b_mind', t: 'The dressing room is quiet. What is in your head?', ch: [
    ['Get the ball in my hands', { a: 0.06, d: -0.05 }, 'You tell the halves you want it early.'],
    ['Nobody gets past me', { d: 0.06, a: -0.05 }, 'You watch their runners warm up, one by one.'],
    ['Get involved in everything', { more: 1, legs: -10 }, 'You are bouncing on your toes before the bell.']] },
  { id: 'b_mark', t: '{k} points at {foe}\'s name on the whiteboard. "Who wants that one?"', ch: [
    ['"Me."', { d: 0.07, a: -0.05, coach: 2, later: ['p_foe', 20] }, '{k} writes your name next to it and draws a circle.'],
    ['"All of us, together."', { x: 0.05, mates: 2 }, 'There are nods around the room.'],
    ['"They should worry about me."', { a: 0.06, d: -0.05, fans: 1 }, 'Somebody whistles.']] },
  { id: 'b_warm', t: 'The warm-up is on, and the crowd is already in. You have ten minutes.', ch: [
    ['Hard sprints', { a: 0.05, legs: -8 }, 'You are breathing hard, and feeling fast.'],
    ['Slow and loose', { late: 0.06, legs: 6, a: -0.02 }, 'You save it for when it counts.'],
    ['Sign for the kids on the fence', { fans: 4, a: -0.03, d: -0.03 }, 'You sign forty things, and one forehead.']] },
  { id: 'b_plan', t: '{mate} has an idea for tonight, and has drawn it on the back of a strapping box.', ch: [
    ['Try it', { a: 0.05, coach: -2, mates: 3, later: ['p_left', 24] }, 'You both learn it off by heart.'],
    ['Show it to {k}', { coach: 3, mates: -1, a: 0.02 }, '{k} looks at it for a long time. "Hm."'],
    ['Stay with the game plan', { d: 0.03, mates: -1, coach: 1 }, '{mate} puts the box in the bin.']] },
  { id: 'b_talk', t: 'Someone has to speak before you run out. The room has gone quiet.', ch: [
    ['Stand up and speak', { x: 0.06, late: 0.03, mates: 2, d: -0.03 }, 'You keep it to three sentences.'],
    ['Nudge {mate} to do it', { mates: 2, x: 0.02 }, '{mate} tells a story about a dog. Somehow, it works.'],
    ['Stay in my own zone', { a: 0.04, mates: -2 }, 'Headphones on. The world goes quiet.']] },
  { id: 'b_tape', t: 'You are a bit sore from training. The trainer has two rolls of tape and an opinion.', ch: [
    ['Strap everything', { body: 2, a: -0.03, d: 0.02 }, 'You feel like a present.'],
    ['Just the ankles', { a: 0.02 }, 'Enough to feel safe, and not enough to slow you down.'],
    ['No tape. I want to feel free', { a: 0.06, body: -3 }, 'The trainer shakes their head.']] },
  { id: 'b_wet', when: c => c.wet, t: 'It is bucketing down. The ball will be like soap.', ch: [
    ['Hold it tight, run straight', { a: 0.03, more: 0, coach: 1, d: 0.02, fans: -1 }, 'Not a night for heroes.'],
    ['It is just as wet for them', { a: 0.06, d: -0.05 }, 'You slide across the dressing-room floor to prove it.'],
    ['Win it without the ball', { d: 0.07, a: -0.05 }, 'You will tackle anything that moves.']] },
  { id: 'b_final', when: c => c.fin, t: 'Finals football. You can hear the crowd through the wall.', ch: [
    ['Enjoy it', { a: 0.05, x: 0.03, d: -0.03 }, 'You smile. You have waited for this since the backyard.'],
    ['Think of everyone who helped', { fam: 3, late: 0.05, a: -0.02 }, 'You write two names on your wrist tape.'],
    ['Do my job, eighty times', { d: 0.06, a: -0.02 }, 'One play, and then the next one.']] },
  { id: 'b_away', when: c => !c.home, t: 'Their fans are banging on the roof of the bus.', ch: [
    ['Wave at them', { fans: 2, x: 0.05, d: -0.02 }, 'They bang harder.'],
    ['Tell the others to enjoy the noise', { mates: 3, d: 0.02, a: -0.02 }, '"When it goes quiet, we are winning."'],
    ['Use it', { a: 0.05, d: 0.03, legs: -10 }, 'You are wide awake now.']] },
  { id: 'b_bench', when: c => !c.start, t: 'You start on the bench. How do you spend the first half-hour?', ch: [
    ['Study {foe}', { d: 0.07, a: -0.02 }, 'You know which foot, which shoulder and which hand.'],
    ['Keep the legs warm', { a: 0.05, legs: -4 }, 'You run more on the sideline than some do on the field.'],
    ['Be the loudest one there', { mates: 3, coach: 1, a: -0.02 }, 'You have no voice left, and you have not played yet.']] },
  { id: 'b_derby', when: c => c.derby, t: 'Derby day. {k} has pinned up a photo of last time and said nothing at all.', ch: [
    ['Start a fire early', { a: 0.06, d: 0.02, legs: -10, later: ['p_foe', 10] }, 'You hear your own heartbeat in the tunnel.'],
    ['Keep a cool head', { late: 0.05, x: 0.03, a: -0.02 }, 'Let them lose theirs.'],
    ['Do it for the fans', { fans: 4, a: 0.03, d: -0.03 }, 'You run out last, and go straight to the fence.']] },
  { id: 'b_old', when: c => c.old, t: 'Your old club. Half their crowd wants to hug you. The other half has brought signs.', ch: [
    ['Show them what they gave up', { a: 0.07, d: -0.05, fans: 1 }, 'You have read every sign. One had your name spelt wrong.'],
    ['Tell the others what I know', { d: 0.05, mates: 3, a: -0.02 }, 'You know which calls they use close to the line.'],
    ['Say hello to everyone first', { fans: 2, mates: 1, x: 0.03 }, 'The gear steward still has your old mug.']] },
  { id: 'b_riv', when: c => c.riv, t: '{riv} is on the other side today. The cameras follow both of you around the warm-up.', ch: [
    ['Shake hands, and look away first', { x: 0.05, fans: 1 }, 'Friendly. Mostly.'],
    ['Go straight at {riv}', { a: 0.06, legs: -8, d: -0.02 }, 'You have been waiting for this one.'],
    ['Let {mate} mark {riv}', { mates: 2, coach: 2, d: 0.03, a: -0.02 }, '{k} likes that you asked.']] },
  { id: 'b_mile', when: c => c.mile, t: 'Game number {n}. They have put your name on the banner, and your family is on the sideline.', ch: [
    ['Run out with the kids from my junior club', { fam: 3, fans: 3, a: -0.02 }, 'One of them is faster than you.'],
    ['Pretend it is any other game', { d: 0.04, a: 0.02, fans: -1 }, 'You almost believe it.'],
    ['Win it for the photo', { a: 0.06, late: 0.03, legs: -10 }, 'Nobody frames a photo of a loss.']] },
  { id: 'b_first', when: c => c.g === 0, t: 'Your first game in the top grade. {mate} has hidden one of your boots.', ch: [
    ['Laugh, and hide one of theirs', { mates: 4, x: 0.03 }, 'You are one of them now.'],
    ['Find the boot. Find a quiet corner', { d: 0.05, a: -0.02 }, 'Breathe in. Breathe out. Tie both.'],
    ['Ask for the first carry', { a: 0.05, coach: 2, legs: -6 }, '{k} raises an eyebrow, and then nods.']] },
  { id: 'b_slump', when: c => c.form < 8.5, t: 'It has been a rough few weeks. {k} sits down next to you. "What do you need?"', ch: [
    ['"An early touch."', { a: 0.05, more: 1, legs: -6 }, '"The first play is yours."'],
    ['"One simple job."', { d: 0.06, coach: 2, a: -0.03 }, 'Tackle, get up, tackle. You can do that.'],
    ['"Nothing. I am fine."', { late: 0.05, coach: -1 }, 'You are not sure that either of you believes it.']] },
  { id: 'b_hot', when: c => c.form > 12.5, t: 'Everything is coming off for you lately. {foe} has been told to follow you everywhere.', ch: [
    ['Drag {foe} all over the field', { mates: 3, x: 0.04, legs: -6 }, 'It will be a long day for {foe}.'],
    ['Back myself anyway', { a: 0.07, d: -0.05 }, 'When it is going like this, you do not think.'],
    ['Pass more, and surprise them', { a: 0.03, d: 0.02, mates: 1 }, 'They are watching you, so nobody is watching {mate}.']] },
  { id: 'b_old_legs', when: c => c.age >= 31, t: 'The knees take a bit longer to warm up these days. The young ones have started without you.', ch: [
    ['Do it my way', { late: 0.06, legs: 4, a: -0.02 }, 'Twenty minutes with a rubber band. It has worked for years.'],
    ['Race them', { a: 0.05, body: -2, mates: 2 }, 'You win. You will pay for it on Monday.'],
    ['Talk them through the first set', { mates: 3, d: 0.03, a: -0.02 }, 'They all listen, even the one with the headphones.']] },
];
// Something you started comes back in one of several ways, whichever suits who has the ball.
export const TWISTS = { p_foe: ['p_foe', 'p_foe_ball', 'p_foe_high', 'p_foe_word', 'p_foe_edge'], p_left: ['p_left', 'p_left_again', 'p_left_help'] };
export const HALFTIME = [
  { id: 'h_down', when: c => c.m < -5, t: 'Behind at half-time. {k} asks, "Who has got something to say?"', ch: [
    ['"Give me the ball."', { a: 0.08, d: -0.06, mates: -1 }, 'A few eyebrows go up. The halves nod.'],
    ['"We are not tackling."', { d: 0.07, a: -0.03, mates: -1, coach: 1 }, 'It is true, and nobody likes it.'],
    ['"We have come back from worse."', { late: 0.07, mates: 3 }, 'You have not, but nobody checks.']] },
  { id: 'h_up', when: c => c.m > 5, t: 'You are in front, and the room is a bit too happy.', ch: [
    ['Tell them it is nil-all', { d: 0.06, coach: 2, mates: -1 }, 'It goes quiet. Good.'],
    ['Keep the party going', { a: 0.07, d: -0.06, mates: 2 }, 'Somebody turns the music up.'],
    ['Drink, stretch, breathe', { legs: 10, a: -0.02 }, 'You go out fresher than you came in.']] },
  { id: 'h_level', when: c => Math.abs(c.m) <= 5, t: 'Nothing in it. {k} draws two arrows on the board. "Your call."', ch: [
    ['Through the middle', { d: 0.05, a: 0.02, legs: -10 }, 'It will not be pretty.'],
    ['Around the outside', { a: 0.07, d: -0.05 }, 'You can already see the space.'],
    ['Wait, and win it late', { late: 0.09, a: -0.04 }, '"Patience," says {k}. "I like it."']] },
  { id: 'h_sore', t: 'The physio presses on your ribs, and you jump. "How bad?"', ch: [
    ['"Give me the jab."', { a: 0.04, d: 0.04, body: -5 }, 'You feel nothing, which is lovely.'],
    ['"Strap it tight."', { d: 0.03, body: -1, a: -0.02 }, 'It hurts to laugh. You tell {mate} to stop.'],
    ['"I will look after it."', { body: 2, d: -0.04, late: 0.02 }, 'You pick your moments from here.']] },
  { id: 'h_foe', t: 'You have worked out {foe}. There is a habit, and you have seen it three times.', ch: [
    ['Tell the whole side', { d: 0.05, mates: 2, a: -0.02 }, 'Everyone leans in.'],
    ['Keep it for one big moment', { late: 0.07, later: ['p_loose', 16] }, 'You say nothing, and wait.'],
    ['Go after {foe} myself', { a: 0.05, d: 0.03, legs: -8, later: ['p_foe', 6] }, 'This is going to be fun.']] },
  { id: 'h_kid', when: c => c.g >= 25, t: 'The youngest player in the side is staring at the floor.', ch: [
    ['Sit down next to them', { mates: 4, x: 0.04, a: -0.02 }, '"I threw up at half-time in my third game," you say. It helps.'],
    ['Tell {k}', { coach: 2, d: 0.02, mates: -1 }, '{k} changes one thing on the board.'],
    ['Focus on my own game', { a: 0.04, d: 0.02, mates: -2 }, 'They will have to work it out.']] },
  { id: 'h_quiet', when: c => c.tries < 1, t: 'You have not seen much of the ball. {mate} has noticed too.', ch: [
    ['Go looking for it', { more: 1, legs: -12 }, 'If it will not come to you, you will go to it.'],
    ['Ask {mate} for the first pass', { a: 0.05, d: -0.03, mates: 1 }, '"First one is yours."'],
    ['Do the work nobody sees', { d: 0.06, coach: 2, a: -0.03 }, '{k} sees it. {k} always sees it.']] },
  { id: 'h_hot', when: c => c.tries >= 1, t: 'You have a try already, and they are talking about you in the other room.', ch: [
    ['Get another', { a: 0.07, d: -0.06, fans: 1 }, 'Why not?'],
    ['Use yourself as bait', { a: 0.04, mates: 3, fans: -1 }, 'Two of them will follow you, so {mate} will be free.'],
    ['Stay humble, stay switched on', { d: 0.05, coach: 1, a: -0.02 }, 'It is only half-time.']] },
  { id: 'h_wet', when: c => c.wet, t: 'Everyone is soaked. There is one dry jersey in your size.', ch: [
    ['Put it on', { a: 0.05, x: 0.01, mates: -1 }, 'It is dry for about a minute and a half.'],
    ['Give it to {mate}', { mates: 4, d: 0.02 }, '{mate} looks at you like you have handed over a kidney.'],
    ['Ask for more grip on the gloves and boots', { d: 0.05, a: -0.01 }, 'The gear steward has been waiting years for that question.']] },
  { id: 'h_rout', when: c => c.m <= -18, t: 'It is ugly out there. Nobody will look at the scoreboard.', ch: [
    ['Win the second half', { a: 0.05, d: 0.04, legs: -10 }, '"Forty minutes. Nil-all. Go."'],
    ['Stop the bleeding', { d: 0.08, a: -0.05 }, 'Nobody else crosses that line.'],
    ['Crack a joke', { mates: 4, x: 0.02, coach: -2 }, 'It is a very bad joke, and it works.']] },
  { id: 'h_cruise', when: c => c.m >= 18, t: 'This one looks won. {k} is already thinking about next week.', ch: [
    ['Ask to stay on', { a: 0.06, legs: -6, d: -0.02 }, '"Go on, then," says {k}.'],
    ['Let the others have some fun', { mates: 4, a: -0.02 }, 'You spend the half passing to people who never get the ball.'],
    ['Practise what we got wrong', { d: 0.05, coach: 2 }, '{k} writes that down.']] },
  { id: 'h_fin', when: c => c.fin, t: 'Forty minutes of the season left, maybe. The room is dead quiet.', ch: [
    ['Look everyone in the eye', { x: 0.05, late: 0.03, mates: 2 }, 'Nobody says a word, and everybody understands.'],
    ['Ask for the ball when it matters', { late: 0.09, d: -0.03 }, '"If it is close, it is coming to you."'],
    ['Empty the tank now', { a: 0.05, d: 0.05, legs: -16 }, 'There is no next week to save it for.']] },
  { id: 'h_cap', when: c => c.cap, t: 'You are the captain. {k} hands you the pen and steps out of the room.', ch: [
    ['Draw up one play', { a: 0.06, mates: 1, d: -0.02 }, 'It looks like a spider, but everyone gets it.'],
    ['Go around the room, one by one', { mates: 4, x: 0.03 }, 'A word each. It takes three minutes.'],
    ['Give the pen to {mate}', { mates: 2, d: 0.05, a: -0.03 }, '{mate} has been waiting years for that pen.']] },
];

// ---------- career stories where one decision leads straight to the next ----------
// Same layout as EVENTS in prolife.js. next: an event that follows at once. later: [event, weeks].
const reg = c => c.sg >= 5;
export const STORIES = [
  { id: 's_doc', w: 5, gap: 5, when: reg, t: 'The film crew', x: 'A streaming service wants to follow you for a season. Cameras in the car, the kitchen and the dressing room.', ch: [
    ['Say yes to everything', { cash: 40000, fans: 6, mates: -3, next: 's_doc_room' }, 'They arrive the next morning with eleven suitcases.'],
    ['Yes, but not in the dressing room', { cash: 20000, fans: 3, next: 's_doc_home' }, 'They agree. They look disappointed.'],
    ['No thanks', { coach: 2, mates: 2 }, '{star} buys you a coffee. "Good call."']] },
  { id: 's_doc_room', w: 0, t: 'Rolling', x: '{k} is giving {mate} a serve, and the camera is right there. {mate} looks at you.', ch: [
    ['Put my hand over the lens', { mates: 7, cash: -10000, later: ['s_doc_cut', 6] }, 'The director is furious. {mate} is not.'],
    ['Let them film', { fans: 3, mates: -6, coach: -2, later: ['s_doc_cut', 6] }, 'It is great television. That is the problem.'],
    ['Make a joke to break it up', { need: ['lead', 12], mates: 4, fans: 3, bad: { mates: -2, coach: -3 }, later: ['s_doc_cut', 6] }, 'Even {k} laughs, and it is the best scene in the show.', 'Nobody laughs. The camera is still on.']] },
  { id: 's_doc_home', w: 0, t: 'At the kitchen table', x: 'The crew asks {mum} what you were like as a child. {mum} has a photo album, and is not afraid to use it.', ch: [
    ['Let {mum} talk', { fam: 6, fans: 4, later: ['s_doc_cut', 6] }, 'The bathtub photo makes the trailer.'],
    ['Cut it short', { fam: -4, later: ['s_doc_cut', 6] }, '{mum} closes the album slowly.']] },
  { id: 's_doc_cut', w: 0, t: 'The final cut', x: 'The show is finished. You can see it before anyone else, and ask for one change.', ch: [
    ['Take out the scene with {mate}', { mates: 6, fans: -1 }, '{mate} never finds out. You never say.'],
    ['Take out the scene where I cry', { p: 0.5, fans: 2, bad: { fans: 5, fam: 2 } }, 'They cut it, and it is still a good show.', 'They keep it, and everyone loves you for it.'],
    ['Leave it as it is', { fans: 7, coach: -2 }, 'It goes to number one for a week.']] },
  { id: 's_rookie', w: 4, gap: 5, when: c => c.sg >= 15, t: 'A spare room', x: 'A teenager has just moved here from a town of two hundred people. The club asks if you have a spare room.', ch: [
    ['Take them in', { coach: 4, fam: -2, mates: 2, next: 's_rookie_food' }, 'They arrive with one bag and a fishing rod.'],
    ['Offer to drive them to training', { coach: 2, mates: 1, fit: -1 }, 'They do not say a word for the first two weeks. Then they never stop.'],
    ['Say it is not a good time', { coach: -2, mor: 0.3 }, 'Somebody else puts a hand up.']] },
  { id: 's_rookie_food', w: 0, t: 'Four litres of milk', x: 'Your house guest eats everything, sleeps until noon and is homesick.', ch: [
    ['Set some house rules', { p: 0.65, coach: 2, cap: { lead: 0.3 }, bad: { mates: -2, fam: -2 }, later: ['s_rookie_end', 9] }, 'Bins on Tuesday. Dishes always. It works.', 'You sound like your father. It does not work.'],
    ['Ring their family together', { fam: 3, mates: 3, later: ['s_rookie_end', 9] }, 'The whole town is on the call.'],
    ['Take them fishing', { mor: 1, fit: -2, mates: 2, later: ['s_rookie_end', 9] }, 'It is the first time you have seen them smile.']] },
  { id: 's_rookie_end', w: 0, t: 'First jersey', x: 'Your house guest is making a debut this weekend, and wants you to hand over the jersey.', ch: [
    ['Do it in front of everyone', { mates: 7, fans: 3, cap: { lead: 0.4 } }, 'You get two words out before your voice goes.'],
    ['Do it at home, at the kitchen table', { fam: 5, mates: 4, mor: 1 }, 'They hang it on the fridge.']] },
  { id: 's_feud', w: 5, gap: 4, when: reg, t: 'Not talking', x: '{mate} has been cold to you all week. Today they ignored you when you were wide open.', ch: [
    ['Have it out, right now', { p: 0.5, mates: 2, next: 's_feud_truth', bad: { mates: -5, next: 's_feud_coach' } }, '"Fine," says {mate}. "You want to know?"', 'It gets loud. Then it gets louder.'],
    ['Ask {star} what is going on', { mates: 1, next: 's_feud_truth' }, '{star} sighs, and closes the door.'],
    ['Ignore it', { mates: -3, mor: -0.5, later: ['s_feud_coach', 2] }, 'It does not go away.']] },
  { id: 's_feud_truth', w: 0, t: 'What it is about', x: '{mate} thinks you told {k} about a missed session. You did not.', ch: [
    ['Tell the truth and leave it there', { need: ['team', 11], mates: 6, bad: { mates: -2 } }, 'There is a long silence, and then a handshake.', '"Sure," says {mate}. It is not a good "sure".'],
    ['Find out who did', { p: 0.5, mates: 7, bad: { mates: -3, coach: -2 } }, 'It was the car park camera. Everybody laughs.', 'You ask too many people, and now nobody is happy.'],
    ['Say sorry anyway', { mates: 3, mor: -0.3 }, 'It costs you nothing. Well, almost nothing.']] },
  { id: 's_feud_coach', w: 0, t: 'Both of you, in here', x: '{k} has you and {mate} on the same small couch. "Sort it out. You room together this week."', ch: [
    ['Offer the bed by the window', { mates: 5, coach: 2 }, 'By midnight you are both laughing at the same bad film.'],
    ['Ask for one extra session together', { mates: 4, coach: 4, fit: -4, att: { pass: 0.3 } }, 'After a hundred passes, there is nothing left to argue about.'],
    ['Refuse', { coach: -7, mates: -3 }, '{k} writes something down.']] },
  { id: 's_dog', w: 4, once: 1, t: 'A stray', x: 'There is a dog on the training field. It has your boot.', ch: [
    ['Chase it', { p: 0.4, fans: 3, fit: -2, bad: { fans: 6, fit: -3 }, next: 's_dog_home' }, 'You get the boot back. The dog follows you home.', 'You do not catch it. The video has two million views. The dog follows you home.'],
    ['Feed it', { mor: 1, next: 's_dog_home' }, 'That is it. You have a dog.'],
    ['Ring the shelter', { fam: 1 }, 'They come and get it. You think about it for days.']] },
  { id: 's_dog_home', w: 0, t: 'It needs a name', x: 'The dog is asleep on your couch, on its back, snoring. The squad wants to make it the mascot.', ch: [
    ['Name it after {k}', { mates: 6, p: 0.6, coach: 2, bad: { coach: -3 }, flag: 'dog', later: ['s_dog_show', 8] }, '{k} pretends to be offended, and brings it treats.', '{k} is actually offended.'],
    ['Let the fans vote', { fans: 7, flag: 'dog', later: ['s_dog_show', 8] }, 'It is now called Try Hard.'],
    ['Keep it out of football', { fam: 5, mor: 1, flag: 'dog' }, 'One of you should have a normal life.']] },
  { id: 's_dog_show', w: 0, t: 'On the field', x: 'The dog gets loose during the warm-up, in front of thirty thousand people, and picks up the match ball.', ch: [
    ['Play fetch with it', { fans: 9, coach: -2 }, 'It gets a bigger cheer than you ever have.'],
    ['Tackle it, gently', { p: 0.6, fans: 6, mates: 3, bad: { fans: 8, mor: -0.3 } }, 'Textbook. Around the legs.', 'It steps you. Twice.']] },
  { id: 's_invest', w: 4, gap: 5, when: c => c.cash >= 30000, t: 'A sure thing', x: '{mate} has a cousin who has an idea. It is an app that finds you a car park.', ch: [
    ['Put in $20,000', { cash: -20000, mates: 2, later: ['s_invest_two', 7] }, 'You get a certificate with a gold border.'],
    ['Ask to see the numbers', { need: ['dec', 12], next: 's_invest_num', mates: -1, bad: { mates: -2 } }, 'They send you a spreadsheet with four rows.', 'You ask the wrong question, and they stop returning your calls.'],
    ['Say no', { mates: -2 }, '{mate} says you will regret it.']] },
  { id: 's_invest_num', w: 0, t: 'Four rows', x: 'You read it twice. The idea is good. The cousin is not good with money.', ch: [
    ['Invest, but bring in a proper manager', { cash: -25000, later: ['s_invest_win', 12] }, 'The cousin is relieved, if anything.'],
    ['Walk away', { mor: 0.3 }, 'You sleep well.']] },
  { id: 's_invest_two', w: 0, t: 'One more round', x: 'The app works, mostly. They need another $30,000, or it closes on Friday.', ch: [
    ['Put it in', { p: 0.45, cash: 90000, bad: { cash: -30000, mor: -1 } }, 'A parking company buys the lot. {mate} rings you, screaming.', 'It closes on the following Friday instead.'],
    ['Let it go', { mates: -1 }, 'You still have the certificate.']] },
  { id: 's_invest_win', w: 0, t: 'A phone call', x: 'A big company wants to buy the app. The manager asks you what to do.', ch: [
    ['Sell', { cash: 70000 }, 'You pay off a car, and buy {mum} a new oven.'],
    ['Hold out for more', { p: 0.55, cash: 130000, bad: { cash: 15000 } }, 'They come back within the hour.', 'They buy a different one.']] },
  { id: 's_record', w: 4, gap: 5, when: c => c.st.fans >= 35 && reg(c), t: 'The charity game', x: 'A children\'s hospital asks if you will do something big for them. You can choose what.', ch: [
    ['Run a marathon in the off-season', { fans: 6, body: -6, att: { stam: 0.5 }, later: ['s_record_day', 5] }, 'You have never run more than nine kilometres in your life.'],
    ['Shave my head on live television', { fans: 7, fam: 2, next: 's_record_day' }, 'You had been meaning to get a haircut.'],
    ['Send a cheque, quietly', { cash: -15000, fam: 3, mor: 1 }, 'You ask them not to tell anyone. They tell everyone.']] },
  { id: 's_record_day', w: 0, t: 'The big day', x: 'They are one thousand dollars short of the target, and there are five minutes left on the clock.', ch: [
    ['Pay the rest', { cash: -1000, fans: 4, mor: 1 }, 'The number on the screen turns green.'],
    ['Ring {star}, live on air', { p: 0.7, fans: 7, mates: 2, bad: { fans: 4, mates: -1 } }, '{star} doubles it.', '{star} does not pick up. The crowd passes a hat around instead.'],
    ['Offer up my jersey', { fans: 6 }, 'It goes to a nurse who has never seen a game.']] },
  { id: 's_trick', w: 4, gap: 4, when: c => c.age < 32, t: 'Something new', x: 'You have been working on a trick after training. Nobody has tried it in a real game.', ch: [
    ['Show {k}', { p: 0.55, coach: 3, next: 's_trick_when', bad: { coach: -2 } }, '{k} watches it four times. "Where did you get that?"', '"No," says {k}, and that is the whole review.'],
    ['Practise it with {mate}', { mates: 2, att: { offl: 0.2, hand: 0.2 }, next: 's_trick_when' }, 'It works eight times out of ten.'],
    ['Save it for the backyard', { fam: 2 }, 'The neighbours think you are a genius.']] },
  { id: 's_trick_when', w: 0, t: 'When?', x: 'It is ready. The only question is when to use it.', ch: [
    ['This week', { p: 0.55, form: 0.9, fans: 5, bad: { form: -0.6, coach: -3 } }, 'It comes off, and they show it on the news.', 'It does not come off, and they show it on the news.'],
    ['When we are miles in front', { form: 0.4, fans: 3, coach: 1 }, 'It is a nice way to finish a big win.'],
    ['Teach it to the juniors first', { fans: 4, cap: { lead: 0.2, vis: 0.2 } }, 'By Friday they are better at it than you.']] },
];
