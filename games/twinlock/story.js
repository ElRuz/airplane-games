// Words of the temple. Each phone shows only its own line; the two read them aloud in turn.
(function () {
  const TL = window.TL;
  TL.WINGS = [
    { name: 'The Sunken Court', tag: 'Learn to be two halves of one thought', len: '20 to 30 min', lines: [
      ['Once the Sun and the Moon carried a single lamp between them.', 'Every dusk one handed it to the other, and for a breath their hands met.'],
      ['The serpent Umbra cast no shadow, and hated all that did. It swallowed the lamp.', 'It slid beneath the temple of Twinlock and closed every door with two locks.'],
      ['One lock for the day, one lock for the night, so that no one alone could follow.', 'It forgot that keepers come in pairs.'],
      ['The court has drowned since then. The old kings still hold their breath below.', 'They are not angry. They only want to know who is walking overhead.'],
      ['Something was left burning in the last kitchen of the temple.', 'Nobody has eaten here for a thousand years. The pot is still warm.'],
      ['Umbra left a gift on the threshold. It ticks.', 'It was made for two hands that do not trust each other. How little it knows us.']],
      end: ['Behind the first door lay a sliver of glass, still warm.', 'The first shard of the lamp. We carried it by turns.'] },
    { name: 'The Foundry of Winds', tag: 'Words, numbers, liars and blades', len: '25 to 35 min', lines: [
      ['Here the old smiths taught metal to speak.', 'It never learned to spell. Be patient with it.'],
      ['The floor remembers a picture, but a quake has scattered it.', 'You kept the rows, I kept the columns. That is how the smiths wrote letters to each other.'],
      ['The judge of the foundry weighed every heart that came through.', 'She was kind. She always told you half of the answer.'],
      ['The next hall was built to be crossed by someone with a friend.', 'Do not look at your own feet. I will look at them for you.'],
      ['Five doors, and a row of masks that learned manners from Umbra.', 'Some of them lie. They are very polite about it.'],
      ['The serpent has been here. The furnace has a heartbeat now.', 'It is faster than the last one. So are we.']],
      end: ['The second shard lay in the ashes. It knew our voices.', 'When we held both pieces up, there were two shadows on the wall again.'] },
    { name: 'The Eclipse Stair', tag: 'Everything at once, and then Umbra', len: '30 to 40 min', lines: [
      ['The stair climbs into a sky that has not decided what time it is.', 'Hold on. From here on our locks are no longer alike.'],
      ['The old astronomers kept two skies, one for each of us.', 'They hung them on the same levers. Whoever moved the one moved the other.'],
      ['I can hear it breathing through the stone.', 'It can hear us too. It has never heard two people laugh down here.'],
      ['One more hall of blades. Your eyes, my feet.', 'My eyes, your feet.'],
      ['Two idols guard the last floor. They were carved as a pair and set back to back.', 'Each has forgotten its own face. It only remembers the other.'],
      ['Umbra has two heads, and each one watches only one of us.', 'So it has never seen how we do it.'],
      ['The lamp is whole again. It is lighter than I remembered.', 'It is warm. There is room for one hand on it.']],
      end: null }];
  // The seventh room of the last wing: each keeper reads a different whisper and chooses alone.
  TL.WHISPER = ['Umbra is dying, and it speaks only to you: "Your light made this world. The Moon has only ever borrowed it. Hold on to the lamp and nothing you love will ever go dark again."', 'Umbra is dying, and it speaks only to you: "The Sun never once stayed to see the stars. Hold on to the lamp and you will not be left behind at dawn again."'];
  TL.ENDINGS = { '00': ['Dusk', ['We both let go at once, and the lamp hung in the air between us.', 'For a breath, our hands met. There was a dusk, the first in a thousand years. Same time tomorrow?'], 'Neither of you held on.'],
    '10': ['The Long Day', ['I held on. The light stayed, and so did I, and the shadows grew short.', 'I had already opened my hands. I waited at the edge of the sky until you noticed.'], 'The Sun kept the lamp. The Moon had offered it.'],
    '01': ['The Long Night', ['I had already opened my hands. It grew quiet, and very full of stars.', 'I held on. It was beautiful, and there was nobody to show it to.'], 'The Moon kept the lamp. The Sun had offered it.'],
    '11': ['Eclipse', ['We both pulled. The glass remembered where it had broken.', 'In the dark something uncoiled and laughed, using both of our voices.'], 'You both held on. Umbra gets up again.'] };
  // Eclipse pace: a rule for how you may talk in each room. Kept on your honour.
  TL.OMENS = ['Whisper only.', 'Nobody may say the name of a colour.', 'Whoever holds the scroll may only ask questions.', 'Nobody may say yes or no.', 'Close your eyes while you listen, open them to act.', 'Hold hands until the door opens.', 'Every sentence starts with your partner\'s name.', 'Trade phones for this room.'];
  TL.NAMES = { loom: 'The Loom of Fate', web: 'The Star Web', brew: 'The Night Cauldron', echo: 'The Echo Gate', scales: 'The Judging Scales', ferry: 'The Drowned Sea', hall: 'The Hall of Blades', serpent: 'Umbra', thrones: 'The Empty Thrones', mosaic: 'The Broken Mosaic', masks: 'The Honest Liars', relic: 'The Cursed Relic', orrery: 'The Twin Orrery', idols: 'The Twin Idols', lamp: 'The Lamp' };
  // how: what to do. talk / think: two free hints.
  TL.HELP = {
    loom: ['Each of you has a loom. The laws for it are on the other phone.', 'Describe your threads from the lamp post, one by one: colour, then plain, knotted or beaded. Then turn the loom round and say the beast and the candles.', 'When you read laws, ask one question per law, and stop at the first yes. After each cut the counting starts again.'],
    web: ['Tap your signs in the order they are joined on your partner\'s star web.', 'Agree on names first. "The hourglass with a dot under it" beats "the weird one". Say when two of yours look alike.', 'Reading the web: find the burning sign, then follow only lines that lead to another sign your partner has.'],
    brew: ['Turn the brew into the colour of the floating gem. Every bottle changes every colour differently.', 'Say three things: the colour now, the colour you need, and every bottle you have.', 'Reading the book: work backwards. Which bottle ends in the gem\'s colour, and from what?'],
    echo: ['The gate speaks a word and wants one stone in return. Your partner knows its three demands, only you see the stones.', 'Say how the eyes look and spell the word on the gate. Then answer your partner\'s questions stone by stone.', 'Reading the demands: start with the one that rules out most stones, like the number of letters.'],
    orrery: ['Both planets must stand under the gate. The levers are shared: every pull moves both skies.', 'Tell each other two numbers: how far your planet still has to go, and how far each lever moves it. A full circle is 8.', 'List the pulls that work for one sky, then read them out and let the other test each one.'],
    idols: ['Turn the three faces of your idol until they are right. Most of what you need is on the other phone.', 'Read all clues to each other first. "Your" on one phone is "your partner\'s" on the other.', 'Start from the one beast that is certain, then follow same and different from face to face.'],
    lamp: ['One lamp, two keepers. Each of you decides alone.', 'There is nothing to say this time.', 'There is no wrong answer, and no stars to lose.'],
    scales: ['Match the weight of the beasts with your number stones.', 'Turn the scales round: one beast\'s true weight is carved behind. Tell your partner that, and what lies on the left pan.', 'Reading the memory: start from the one weight you were given and work outward, one picture at a time.'],
    ferry: ['Sail to the harbour. You each know half of the reefs.', 'Find an island you both see. Then say "I am two left of the wolf and one down".', 'Plan the whole route first. Each of you calls out the reefs the other cannot see.'],
    hall: ['Run past your gates in order. Only your partner sees when they open.', 'Say the name of the gate you face. Your partner answers with a count and "go".', 'Take turns. One runs while the other only watches, then swap at every gate.'],
    serpent: ['Six blows bring your head down. The answers are in your partner\'s bestiary.', 'Say it always in the same order: eyes, horns, jaw, sign. Your partner stops you as soon as a line is true.', 'Both heads bite at once, so share the time. Whoever has less time left speaks first.'],
    thrones: ['Seat the spirits. Each of you heard different witnesses.', 'Read all your clues to each other before you seat anyone.', 'Start with a clue that has few possible places, like an end, and try both.'],
    mosaic: ['Both of you rebuild the same picture. One has the row counts, the other the column counts.', 'Start with the biggest numbers. "4 in a line of 5" always lights the middle three.', 'After each line, tell your partner which tiles you now know in their lines.'],
    masks: ['Find the safe door. The number of liars is certain, who they are is not.', 'Read your masks to each other. Look for two that cannot both be true: one of those lies.', 'Test each door in turn: if door 1 were safe, how many masks would be lying?'],
    relic: ['Each of you holds a cursed relic. Every lock on yours needs the scroll on the other phone, and both burn at the same time.', 'Take turns: one lock of yours, one of mine. Say which lock you are at before you start.', 'A mistake makes the relic burn faster. Slow is fast.'] };
  TL.CHARMS = { owl: ['Owl', 'Owl Feather', 'The first shown step in each chamber is not a mistake.'], shell: ['shell', 'Turtle Shell', 'Your first mistake in each chamber is forgiven.'], hour: ['hour', 'Slow Hourglass', 'Your lamps and relics burn a quarter longer.'], tooth: ['tooth', 'Serpent Tooth', 'Eight more seconds for every blow against Umbra.'], anchor: ['anchor', 'Cold Anchor', 'Mistakes no longer make your relic burn faster.'], boots: ['boots', 'Wind Boots', 'Blades no longer push you back a gate.'], candle: ['candle', 'Second Candle', 'Once per relic, it burns 40 seconds more instead of bursting.'] };
  TL.RANKS = [[0, 'Strangers in the Dark'], [6, 'Lamp Bearers'], [14, 'Door Whisperers'], [24, 'Keepers of the Court'], [36, 'Voices of the Foundry'], [50, 'Walkers of the Stair'], [68, 'Shadow Tamers'], [90, 'The Two Hands of Dusk'], [120, 'One Mind, Two Phones']];
  TL.LAMPS = [[0, 'Temple light', 0], [1, 'Rose lamp', 0xff7fa8], [3, 'Jade lamp', 0x5fe39a], [5, 'Violet lamp', 0xc79bff], [7, 'White dusk', 0xffffff]];
})();
