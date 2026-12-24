/* The school year at Lanternfall, and the questions on its locked doors. Words only, no drawing. */
(function (root) {
  'use strict';
  const INTRO = ['Lanternfall School', 'You arrive at midnight with one bag and a borrowed wand. The moon is missing. Without it, the lanterns that keep the school in the sky go out one by one. The teachers blame the students. Somebody here knows more.'];
  // say = before the first duel, after = when you win, again = from Circle II on
  const LINES = {
    pip: { say: 'You are new too? Nobody told me which end of the wand to hold. Or where the moon went.', after: 'Pip whispers: “I heard stones walking last night. Under the stairs.”', again: 'I practised! I still drop boulders. Bigger ones.' },
    bram: { say: 'I lift boulders. I do not talk about the moon. Oh no. I just talked about it.', after: 'Bramble admits: “I let something in through the cellar. It said please.”', again: 'I asked around and learned a second trick. Two is a lot.' },
    nessa: { say: 'The cold came the night the moon left. I rather like it.', after: 'Nessa points to the floor: “A piece of moon is down there. Something heavy is sitting on it.”', again: 'You are still too warm. This time I brought help.' },
    zuzu: { say: 'You got a moon piece? Give it! I only want to plug it in!', after: 'Zuzu grins: “There is another one in the flooded library. I dropped a sandwich there too.”', again: 'I drank four storms for breakfast!' },
    mirrin: { say: 'I looked in every mirror for the moon, dear. I only found a thief wearing your face.', after: 'Madame Mirrin sighs: “My mirrors saw feathers. Ask the magpie.”', again: 'I know all your habits by now, dear. Do you?' },
    moss: { say: 'I was here before the moon. We never got on.', after: 'Mossbeard yawns: “The library is awake again. It has arms now.”', again: 'You woke me up twice. Nobody does that.' },
    quill: { say: 'I did steal a feather, a spoon and your left sock. Not the moon. It is too heavy.', after: 'Quillon confesses: “I sold the thief a map of the sky. A very hungry customer.”', again: 'I have been admiring your runes. All of them.' },
    comet: { say: 'I sailed past the moon’s old place. There are tooth marks on the sky.', after: 'The captain salutes: “It has wings and it sleeps above the tower. Nobody should go alone.”', again: 'New course! Straight at you!' },
    vesper: { say: 'I like the dark. I did not make it, but I did leave the window open.', after: 'Vesper looks away: “Its name is Nocturne. I used to feed it lanterns. It was small then.”', again: 'I learned a new way to hide. You will not enjoy it.' },
    orrery: { say: 'I asked the sky to eat the moon, so the stars would shine brighter. I was wrong. Show me you can fix it.', after: 'Magus Orrery opens the roof: “Go. Bring it back. I will hold the school up as long as I can.”', again: 'The sky keeps score, and so do I.' },
    golem: { after: 'Under the rubble lies the first piece of the moon, warm as bread.' }, kraken: { after: 'The second piece of the moon floats up, slightly chewed.' },
    dragon: { after: 'Nocturne coughs, and the last piece of the moon rolls out.' }
  };
  const END = 'You put the moon together again. The lanterns light up, the school rises, and a very small dragon with a stomach ache asks if it may stay. It may.';
  const RIDDLES = [['What melts Frost?', 'ember'], ['What cracks a Boulder?', 'frost'], ['What grounds Thunder?', 'boulder'], ['What scatters an Ember?', 'thunder'], ['I am a bubble. One spell pops me.', 'ward'], ['The smallest spell of all.', 'spark'], ['I give your own spell back to you.', 'mirror'], ['I close wounds in three seconds.', 'mend'], ['I am a bird with sticky fingers.', 'pilfer'], ['Nothing hits harder than I do.', 'star'], ['I blow spells back where they came from.', 'gale'], ['A bubble cannot stop me. I slide through.', 'serpent'], ['I purr and throw sparks.', 'familiar'], ['I wash small spells out of the air.', 'tide'], ['I tie a wand in knots.', 'tangle'], ['The dragon is flying. What brings it down?', 'gale'], ['Your rune is frozen. What thaws it?', 'ember'], ['A meteor shower is coming. What saves you?', 'ward']];
  /* one door: {kind, text, runes: [answers in order], show (memory)} */
  function door(known, level, E, last, rnd = Math.random) {
    const pick = l => l[Math.floor(rnd() * l.length)], opts = [];
    opts.push(() => { const id = pick(known); return { kind: 'name', text: 'Draw ' + E.SPELLS[id].name, runes: [id] }; });
    const rd = RIDDLES.filter(q => known.includes(q[1])); opts.push(() => { const q = pick(rd); return { kind: 'riddle', text: q[0], runes: [q[1]] }; }, () => { const q = pick(rd); return { kind: 'riddle', text: q[0], runes: [q[1]] }; });
    const cb = E.COMBOS.filter(q => known.includes(q.a) && known.includes(q.b)); if (cb.length && level > 1) opts.push(() => { const q = pick(cb); return { kind: 'combo', text: E.SPELLS[q.a].name + ', then what? It makes ' + q.name + '.', runes: [q.b] }; });
    if (level > 2) opts.push(...[0, 0].map(() => () => { const n = Math.min(6, 2 + Math.floor(level / 5)), l = []; while (l.length < n) { const r = pick(known); if (r !== l[l.length - 1]) l.push(r); } return { kind: 'memory', text: 'Remember', runes: l, show: 0.5 + n * 0.9 }; }));
    let q; for (let k = 0; k < 9; k++) { q = pick(opts)(); if (!last || q.text !== last) break; }
    q.time = Math.max(3.2, (q.kind === 'name' ? 6 : q.kind === 'memory' ? 3 + q.runes.length * 2.6 : 9) * Math.pow(0.97, level)); return q;
  }
  const Story = { INTRO, LINES, END, RIDDLES, door }; root.Story = Story; if (typeof module !== 'undefined') module.exports = Story;
})(typeof window !== 'undefined' ? window : globalThis);
