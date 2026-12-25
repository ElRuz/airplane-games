/* All words of the game. Second person speaks to the Stranger, who plays the stranger. */
(function () {
  'use strict';
  const TRADES = [
    { name: 'Healer', can: 'treats the sick and hurt' }, { name: 'Mechanic', can: 'repairs machines' }, { name: 'Grower', can: 'makes food grow' },
    { name: 'Scout', can: 'finds safe ways outside' }, { name: 'Sentry', can: 'keeps danger out' }, { name: 'Storyteller', can: 'keeps the peace' }
  ];
  const BAGS = ['Field medicine', 'Roll of tools', 'Tin of seeds', 'Hand-drawn maps', 'Signal flares', 'Old fiddle'];
  const KEEPSAKES = ['a jar of buttons', 'a wedding photograph', 'one red skate', 'a chess queen', 'letters tied with string', 'a tram ticket', 'a child’s drawing', 'a silver spoon', 'a music box that sticks', 'a house key', 'a pressed flower', 'a cinema programme'];
  const QUIZ = [
    [['What do we hang on the door of a fever room?', 'A blue ribbon', 'An empty cup', 'A brass bell'], ['What does a healer say before a stitch?', 'Count the lamps', 'Look at the door', 'Name a river'], ['Where do we write the time of a dose?', 'On the wrist', 'On the wall', 'On the bandage'], ['What did the ward cooks bring at midnight?', 'Barley broth', 'Black tea', 'Stewed plums']],
    [['What do we call a pump that lies about its pressure?', 'A politician', 'A sleeping dog', 'A Sunday clock'], ['What colour tag means “do not switch on”?', 'White', 'Green', 'Yellow'], ['What do we tap three times before a cold start?', 'The fuel line', 'The dial', 'The toolbox'], ['What is a “widow” in a workshop?', 'A lone glove', 'A spare bolt', 'A dead lamp']],
    [['What do we plant in the first tray for luck?', 'Radish', 'Mustard', 'Peas'], ['When do we turn the lamps over the beds?', 'At breakfast', 'At noon', 'At lights-out'], ['What do growers call the last tray?', 'The orphan', 'The tax', 'The king'], ['What do we stir into tired soil?', 'Eggshell', 'Coffee grounds', 'Ash']],
    [['How do we mark a path that is safe only by day?', 'Two stones', 'A split twig', 'A chalk moon'], ['What does a scout never carry?', 'Loose coins', 'A red scarf', 'An apple'], ['What do we call the first hour outside?', 'The deaf hour', 'The long hour', 'The free hour'], ['Which boot do scouts tie first?', 'The left', 'The right', 'The wet one']],
    [['What is the answer to “Who walks?”', 'Only the wind', 'A tired friend', 'Nobody yet'], ['What do sentries leave for the next watch?', 'A warm stone', 'Half a biscuit', 'A lit match'], ['How many knocks mean “open slowly”?', 'Two', 'Four', 'Five'], ['What do we call a quiet night?', 'A borrowed night', 'A white night', 'A fat night']],
    [['How do we end a tale when children are frightened?', 'And the kettle sang', 'And the dog came home', 'And it was Tuesday'], ['What stops a quarrel at table?', 'Swapping seats', 'Passing salt', 'A shared song'], ['Who always gets the first verse?', 'The youngest', 'The cook', 'The newcomer'], ['What must never be in a night story?', 'A mirror', 'A train', 'A twin']]
  ];
  // Real memories. The Stranger sees these only for lines that are true, so a lie has to be made up on the spot.
  const MEM_TRADE = [
    ['You trained on a river ferry turned hospital. A nurse called Oda taught you to work by candle.', 'You once set a baker’s arm with two bread paddles. The baker still sent rolls every Friday.', 'Your first patient was your own teacher, who complained the whole time.', 'You ran a clinic in a school gym. The basketball hoop held the drip bags.'],
    ['You kept a cinema projector running for nine years with parts from a sewing machine.', 'You fixed lifts in a twelve-floor tower and know every joke about being stuck.', 'Your grandmother’s rule: listen to the engine before you touch it.', 'You got a tram moving again on a bridge, in the rain, with a borrowed belt.'],
    ['You grew tomatoes on a hospital roof, forty crates of them, and named the first one.', 'You ran a mushroom cellar under a theatre. The actors came down for soup.', 'Your orchard lost every tree but one. You carry the taste of those pears.', 'You taught a class of ten-year-olds to grow beans in old boots.'],
    ['You walked the coast road twice, counting bridges. Seven stood the first time, four the second.', 'You delivered post in the hills and knew every dog by name.', 'You led eleven people across a rail yard at night, all holding one rope.', 'You find north by the wind on your left ear. It has failed you once.'],
    ['You kept the night gate at a grain store. The worst visitor was a goat.', 'You stood watch in a lighthouse and learned to sleep in ten-minute pieces.', 'You once stopped a crowd at a bridge by asking everyone to sit down.', 'You trained guard dogs. The best one was afraid of umbrellas.'],
    ['You read the evening tales on the radio until the mast came down.', 'You kept two families from fighting over a stove by making them write a song about it.', 'You ran a puppet booth. The fox always won, and children wrote to complain.', 'You called the numbers at a bingo hall and never told the same joke twice.']
  ];
  const MEM_BAG = ['The medicine came from a vet’s cupboard. The labels show a smiling horse.', 'The tools are rolled in a green apron. The smallest wrench is missing.', 'The seed tin once held peppermints and still smells of them.', 'The maps are drawn on the backs of concert posters.', 'There are five flares, wrapped in a yellow raincoat sleeve.', 'The fiddle has three strings. You play around the missing one.', 'You would trade your boots before you traded this.'];
  const TROUBLES = [
    { name: 'Hunted', say: 'Someone they owe is following their tracks.', out: 'The people they owed found the outer hatch and took two crates.' },
    { name: 'Not alone', say: 'A younger brother is hidden under the tarpaulin.', out: 'There was a brother under the tarpaulin. Nobody minds him, but the food was counted for four.' },
    { name: 'Night radio', say: 'They call a lost friend on open radio every night.', out: 'The nightly radio calls gave away the bunker’s position. The mast had to be cut down.' },
    { name: 'Sold a door', say: 'They sold the door code of their last shelter.', out: 'The door code was sold again. Changing the lock cost a week of power.' },
    { name: 'Open flame', say: 'Their cooking fire burned down the last shelter.', out: 'A cooking fire took the storeroom shelves.' },
    { name: 'Broke the line', say: 'They crossed a sealed zone and told nobody.', out: 'They had crossed a sealed zone. Every blanket had to be burned.' },
    { name: 'Light fingers', say: 'They stole the medicine money at the last camp.', out: 'The spare fuel is gone, traded away for something nobody will talk about.' },
    { name: 'Old feud', say: 'They swore revenge on this bunker’s last crew.', out: 'An old grudge ended with a wrench in the air filter.' }
  ];
  /* Twenty-four people. look: skin, hair colour, hair style, extras. "play" helps the Stranger act. */
  const PEOPLE = [
    ['Ilsa Marrow', 61, 'Short sentences. Waits before each answer.', 1, 5, 'bun', 'glasses scarf old'], ['Tomas Bell', 34, 'Too friendly, too fast.', 2, 1, 'curly', 'stubble'],
    ['Wren Okafor', 27, 'Asks a question back every time.', 5, 0, 'puff', 'earring'], ['Dov Lindqvist', 52, 'Complains about the walk.', 0, 3, 'bald', 'beard'],
    ['Nadia Voss', 40, 'Calm. Almost whispers.', 1, 0, 'bob', 'scarf'], ['Emeka Stroud', 45, 'Laughs before bad news.', 5, 0, 'crop', 'beard'],
    ['Pia Castellan', 23, 'Cannot stand still.', 3, 2, 'long', 'cap'], ['Yusuf Harrow', 58, 'Very polite. Uses full names.', 3, 5, 'crop', 'glasses moustache old'],
    ['Lin Ashby', 31, 'Counts things out loud.', 2, 0, 'bob', 'glasses'], ['Greta Moon', 70, 'Has seen worse, and says so.', 0, 5, 'curly', 'old scarf'],
    ['Oskar Finch', 19, 'Mumbles, then blurts it all out.', 0, 4, 'mop', 'freckles'], ['Amara Vale', 36, 'Looks past you at the door.', 4, 0, 'wrap', 'earring'],
    ['Ruben Slate', 49, 'Speaks like a train announcer.', 3, 1, 'side', 'moustache'], ['Hana Brook', 28, 'Apologises for everything.', 2, 0, 'long', 'hood'],
    ['Corin Pike', 42, 'Bargains over every word.', 1, 2, 'cap', 'stubble cap'], ['Zofia Lark', 55, 'Tells you what you want to hear.', 0, 3, 'bun', 'earring'],
    ['Malik Thorne', 33, 'Answers with one word if possible.', 5, 0, 'locs', 'beard'], ['Edda Crane', 47, 'Corrects your grammar.', 1, 4, 'side', 'glasses'],
    ['Jonah Reed', 65, 'Forgets where the story was going.', 4, 5, 'bald', 'beard old'], ['Sable Quinn', 25, 'Tired. No patience left.', 4, 0, 'shave', 'earring'],
    ['Bruno Tallis', 38, 'Hungry. Mentions food often.', 1, 1, 'crop', 'beard hood'], ['Mireille Ode', 60, 'Speaks as if on a stage.', 4, 5, 'puff', 'earring old'],
    ['Kasper Dunn', 29, 'Grins at the wrong moments.', 0, 2, 'mop', 'scarf'], ['Tamsin Fell', 44, 'Practical. Wants this over with.', 2, 4, 'braid', 'freckles']
  ].map(p => ({ name: p[0], age: p[1], play: p[2], skin: p[3], hairc: p[4], hair: p[5], x: p[6] }));
  const TIES = [null,
    ['You met at the gate an hour ago.', 'They shared a match with you.', 'You only know the name.', 'They asked, and you said you would try.'],
    ['They carried your bag for two days.', 'You owe them a meal and a night’s sleep.', 'They taught you a song on the road.', 'They gave you the dry socks.'],
    ['You promised their mother.', 'They pulled you out of the water.', 'Your oldest friend.', 'You have walked together since the first day.']];
  const PRESS = ['What did you eat last, and who cooked it?', 'Describe the last room you slept in, from the door.', 'Tell me your road here, backwards.', 'Who would speak badly of you?', 'What is in your left pocket?', 'What was the weather on your best day of work?', 'Who taught you? What annoyed you about them?', 'What did you leave behind, and where exactly?', 'What was the first sound this morning?', 'Which mistake at work do you still think about?', 'If I refuse you, where do you go?', 'What was on the wall where you worked?', 'Who walked beside you, and on which side?', 'What did your hands smell of after a shift?', 'Tell me something you got wrong today.', 'What would you do first, once inside?', 'What did people at work call you?', 'How would you spend a day off in there?', 'What colour was the door at your last place?', 'What did you say to the last person you left?'];
  /* One crisis per trade for every disaster, then shared ones. */
  const DISASTERS = [
    { name: 'The Long Frost', line: 'The sea froze in one night. It has not let go.', twist: 'No special rule. Just the cold.', c: ['Two people wake with blue fingers.', 'The heater coughs, then stops.', 'Frost has crept into the bean trays.', 'The supply hut is lost under new snow.', 'Something is digging at the outer hatch.', 'Nine days indoors. Nobody is speaking to anybody.'] },
    { name: 'The Rise', line: 'The tide came in and kept coming.', twist: 'People saved what they could. Most bags hold something useful.', c: ['Bad water. Half the beds are full by noon.', 'The bilge pump is choking on reeds.', 'Salt has seeped into the soil trays.', 'The landing stage has drifted off in the dark.', 'A boat without lights is circling the hatch.', 'The dripping keeps everyone awake, and angry.'] },
    { name: 'The Bloom', line: 'Something in the forest learned to travel by air.', twist: 'Hard times. More people than usual have something to hide.', c: ['A cook is sneezing gold dust.', 'Roots have cracked the air filter.', 'The good crops are losing to the strange ones.', 'The path to the well has grown shut.', 'The vines are trying the door handle.', 'Someone swears the flowers are listening. Now everyone does.'] },
    { name: 'The Hush', line: 'They cannot see. They hear a dropped spoon from a mile away.', twist: 'Whisper only. Anyone who speaks aloud must finish the sentence in mime.', c: ['A cough that will not stop, on the worst night for it.', 'The generator has begun to rattle.', 'The hens must be fed something that keeps them quiet.', 'The silent road has a new hole in it.', 'Footsteps, slow, right above the hatch.', 'Two people are about to shout at each other.'] },
    { name: 'The Red Wind', line: 'The desert got up and walked north.', twist: 'News travels badly. The Stranger has overheard only two job answers.', c: ['Red eyes, dry throats, one fall from a ladder.', 'Sand has eaten the fan bearings.', 'The seedlings are buried under a fine red sheet.', 'The way markers have been scoured blank.', 'Raiders are using the storm as cover.', 'The last orange has gone missing. Everyone has a theory.'] },
    { name: 'The Lost Sun', line: 'Morning was due eleven weeks ago.', twist: 'Long queues, long talks. The Stranger has overheard four job answers.', c: ['Nobody can sleep, and nobody can wake.', 'The last lamp circuit is failing.', 'Without light, the lettuces are giving up.', 'The torch party has not come back.', 'Eyes at the edge of the lamplight.', 'Someone has started crossing days off the wrong calendar.'] }
  ];
  // When the same kind of thing breaks twice in one shift.
  const AGAIN = ['A fall on the ladder. That arm looks wrong.', 'Now the water pump has started screaming.', 'Something is eating the seedlings from below.', 'The spare parts are in a depot nobody has mapped.', 'The hatch handle is turning. Slowly. From outside.', 'Somebody has drawn a line across the floor.'];
  const FIXED = ['Steady hands. By morning they are asking for breakfast.', 'One hard thump, one quiet word, and it runs.', 'Two days later there is something green to argue over.', 'Back before the kettle boils, with a marked path.', 'Three calm words through the hatch, and it goes away.', 'By the second verse, somebody laughs.'];
  const FAILED = ['They hold the bandage the wrong way round. Everyone sees it.', 'They pull the wrong lever, twice. Everyone sees it.', 'They water the weeds. Everyone sees it.', 'They walk out, turn left, and come back an hour later. No path.', 'They hide behind the shelves. Everyone sees it.', 'They tell a joke. It makes things much worse.'];
  const NOBODY = 'Nobody goes. The bunker takes the damage and remembers it.';
  const EVENTS = [
    { name: 'Power cut', both: 'The scanner is dead. The Guard cannot check this stranger.' }, { name: 'Loose tongue', both: 'The bunker radio was left on. Everyone hears what will break next.' },
    { name: 'Spare fuel', both: 'The scanner has power to burn. A check on this stranger costs nothing.' }, { name: 'Whispers in the queue', both: 'The queue is talking. The Stranger knows every job answer for this stranger.' },
    { name: 'Hard hour', both: 'The weather turns. Hearts count double if this stranger gets in.' }, { name: 'Amnesty', both: 'A trouble admitted now costs the Guard nothing.' },
    { name: 'Second chance', both: 'Somebody who was turned away is back at the door, with new papers and a new story.' }
  ];
  const WISHES = {
    voice: ['Get somebody in whose trouble you hid.', 'Get two people in with completely true papers.', 'Be checked while telling the truth.', 'Get somebody in with a false job.', 'Get two of your three-heart people in.'],
    keeper: ['Let in somebody who admits a trouble.', 'Catch a lie with a check.', 'Turn away three people.', 'Let in two people who say the same job.', 'Let in somebody with nothing but a keepsake.']
  };
  /* One year later. By trade: a fake who got in, a real one who got in, one who was turned away. */
  const LATER = {
    fake: ['{n} still wears the healer’s armband. Nobody has dared to cough since.', '{n} “repaired” the toaster. It now receives the shipping forecast.', '{n} grew one carrot in twelve months. It has a name and a seat at dinner.', '{n} drew a map of the bunker and got lost using it.', '{n} guards the door bravely, from the inside, with the light on.', '{n} has told the same story every night for a year. People have started to like it.'],
    real: ['{n} delivered twins in the pump room. Both are called Pump.', '{n} fixed the heater, then the lamps, then the squeaky chair nobody had mentioned.', '{n} served the first strawberries. Grown adults cried.', '{n} found a road to the coast, and a working ice cream van.', '{n} has not let in one draught since. Or one salesman.', '{n} started a choir. It is terrible. Nobody has missed a night.'],
    out: ['{n} opened a clinic in a bus. It has better reviews than yours.', '{n} built a bunker next door. It has a lift.', '{n} runs an orchard you can see from your air vent.', '{n} mapped the whole region and left your bunker off it.', '{n} guards another door now. Yours is on a list there.', '{n} tells a very popular story about a rude door.'],
    trouble: ['The debt was settled in tinned peaches.', 'The little brother now runs the kitchen.', 'The lost friend answered the radio one night. They are getting married.', 'The door code has been changed forty-one times.', 'Everybody eats cold food now. Everybody.', 'The burned blankets are still mentioned at every meal.', 'The spare fuel came back at Easter, gift-wrapped.', 'The feud ended over a game of cards, then began again over the same game.']
  };
  window.Words = { AGAIN, WISHES, LATER, TRADES, BAGS, KEEPSAKES, QUIZ, MEM_TRADE, MEM_BAG, TROUBLES, PEOPLE, TIES, PRESS, DISASTERS, FIXED, FAILED, NOBODY, EVENTS };
})();
