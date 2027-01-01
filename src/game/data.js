// Concise RPG world data, biomes, snappy NPC dialogues, quests, charms, and 15 Lore Tokens

export const BIOMES = {
  meadow: {
    id: 'meadow',
    name: 'Prompt Meadow',
    center: { x: 0, z: 0 },
    fogColor: 0xd4e6e8,
    fogDensity: 0.0052,
    mapColor: '#7eb379',
  },
  teaGarden: {
    id: 'teaGarden',
    name: 'Tea Garden',
    center: { x: 58, z: 2 },
    fogColor: 0xe6e5d5,
    fogDensity: 0.0056,
    mapColor: '#8eb68c',
  },
  embeddingForest: {
    id: 'embeddingForest',
    name: 'Embedding Forest',
    center: { x: 0, z: 58 },
    fogColor: 0xc2dfd8,
    fogDensity: 0.0064,
    mapColor: '#4d9281',
  },
  contextCanyon: {
    id: 'contextCanyon',
    name: 'Context Canyon',
    center: { x: -58, z: 2 },
    fogColor: 0xd9dfd2,
    fogDensity: 0.0062,
    mapColor: '#c9b385',
  },
  queensCourt: {
    id: 'queensCourt',
    name: 'Crimson Court',
    center: { x: 0, z: -64 },
    fogColor: 0xe6d6cf,
    fogDensity: 0.0054,
    mapColor: '#c26b64',
  },
};

export function detectBiome(x, z) {
  if (z < -30) return BIOMES.queensCourt;
  if (x > 29) return BIOMES.teaGarden;
  if (x < -29) return BIOMES.contextCanyon;
  if (z > 29) return BIOMES.embeddingForest;
  return BIOMES.meadow;
}

export const TEMPERATURE_MODES = [
  {
    id: 'cool',
    value: '0.2',
    label: 'T=0.2 · Sharp',
    badgeClass: 'temp-cool',
    boltCount: 1,
    boltDamageMul: 1.25,
    boltSpeedMul: 1.35,
    jumpMul: 1.0,
    boltColor: 0x3ba6d9,
  },
  {
    id: 'balanced',
    value: '0.7',
    label: 'T=0.7 · Balanced',
    badgeClass: 'temp-balanced',
    boltCount: 1,
    boltDamageMul: 1.0,
    boltSpeedMul: 1.05,
    jumpMul: 1.0,
    boltColor: 0xe8ad3c,
  },
  {
    id: 'creative',
    value: '1.3',
    label: 'T=1.3 · Triple & High Jump',
    badgeClass: 'temp-creative',
    boltCount: 3,
    boltDamageMul: 0.55,
    boltSpeedMul: 0.95,
    jumpMul: 1.22,
    boltColor: 0xe8613c,
  },
];

// Option 1 Storybook Porcelain Illustrated Portraits for Dialogue Boxes
const PORTRAIT_FILES = {
  rabbit: ['rabbit-portrait.jpg', 'White Rabbit'],
  hatter: ['hatter-portrait.jpg', 'Mad Hatter'],
  cheshire: ['cheshire-portrait.jpg', 'Cheshire Cat'],
  caterpillar: ['caterpillar-portrait.jpg', 'Caterpillar'],
  tweedles: ['tweedles-portrait.jpg', 'Tweedle Twins'],
  queen: ['queen-portrait.jpg', 'Queen of Weights'],
};

const makePortraitImg = (file, alt) =>
  `<img src="./assets/characters/${file}?v3" alt="${alt}" class="portrait-img" loading="eager" />`;

export const PORTRAITS = Object.fromEntries(
  Object.entries(PORTRAIT_FILES).map(([k, [file, alt]]) => [k, makePortraitImg(file, alt)])
);

if (typeof window !== 'undefined') {
  for (const [file] of Object.values(PORTRAIT_FILES)) {
    const pre = new Image();
    pre.src = `./assets/characters/${file}?v3`;
  }
}

export const LORE_TOKENS = [
  { id: 'tok-bos', token: '<|bos|>', x: 0, z: -10, yOffset: 1.6, biome: 'Prompt Meadow', note: 'Beginning-of-Sequence: every thought starts here.' },
  { id: 'tok-ttft', token: 'TTFT', x: 14, z: 12, yOffset: 1.5, biome: 'Prompt Meadow', note: 'Time to First Token: the Rabbit’s favorite metric.' },
  { id: 'tok-prompt', token: 'SystemPrompt', x: -15, z: -8, yOffset: 1.5, biome: 'Prompt Meadow', note: 'The compass guiding how a model behaves.' },
  { id: 'tok-temp', token: 'Temp=0.7', x: 46, z: -12, yOffset: 2.2, biome: 'Tea Garden', note: 'Balances creative flair with clear logic.' },
  { id: 'tok-topp', token: 'Top-P', x: 69, z: 15, yOffset: 2.8, biome: 'Tea Garden', note: 'Samples only from the top probability nucleus.' },
  { id: 'tok-softmax', token: 'Softmax', x: 58, z: -20, yOffset: 1.6, biome: 'Tea Garden', note: 'Turns raw logits into clean probabilities summing to 1.' },
  { id: 'tok-bpe', token: 'Sub-Word BPE', x: -12, z: 46, yOffset: 1.8, biome: 'Embedding Forest', note: 'Splits big words into reusable sub-word tokens.' },
  { id: 'tok-cosine', token: 'CosineSim', x: 16, z: 62, yOffset: 2.0, biome: 'Embedding Forest', note: 'Measures how closely two meaning-vectors align.' },
  { id: 'tok-latent', token: 'LatentSpace', x: -18, z: 74, yOffset: 1.8, biome: 'Embedding Forest', note: 'Where King − Man + Woman ≈ Queen.' },
  { id: 'tok-kv', token: 'KV-Cache', x: -45, z: 16, yOffset: 1.8, biome: 'Context Canyon', note: 'Caches past attention steps for instant recall.' },
  { id: 'tok-window', token: '128k Window', x: -69, z: -14, yOffset: 2.2, biome: 'Context Canyon', note: 'How far back active memory stretches.' },
  { id: 'tok-rag', token: 'RAG Scroll', x: -56, z: 24, yOffset: 1.7, biome: 'Context Canyon', note: 'Fetches real facts before answering.' },
  { id: 'tok-grad', token: '∇Loss', x: -16, z: -46, yOffset: 1.6, biome: 'Crimson Court', note: 'The downhill slope toward lower error.' },
  { id: 'tok-overfit', token: 'Overfit', x: 16, z: -48, yOffset: 1.6, biome: 'Crimson Court', note: 'Memorizing training roses while failing real tests.' },
  { id: 'tok-eos', token: '<|eos|>', x: 0, z: -84, yOffset: 2.0, biome: 'Crimson Court', note: 'End-of-Sequence: rings when an answer is complete.' },
];

export const CHARMS = [
  {
    id: 'charm-rabbit',
    name: 'Latency Watch',
    effect: '+20% speed & faster Dash',
    unlockedBy: 'White Rabbit',
  },
  {
    id: 'charm-hatter',
    name: 'Brass Spoon',
    effect: '+25% Bolt damage',
    unlockedBy: 'Tea Garden',
  },
  {
    id: 'charm-cheshire',
    name: 'Cosine Compass',
    effect: '+25% Attention regen & XP',
    unlockedBy: 'Embedding Forest',
  },
  {
    id: 'charm-tweedle',
    name: 'KV-Cache Brooch',
    effect: '+35 Max HP & longer Shield',
    unlockedBy: 'Context Canyon',
  },
];

export const QUEST_DEFINITIONS = [
  {
    id: 'q-rabbit',
    title: 'White Rabbit',
    biome: 'Center',
    description: 'Talk to the White Rabbit by the Token Well.',
  },
  {
    id: 'q-tea',
    title: 'Tea Garden',
    biome: 'East',
    description: 'Gather 3 Sugar Cubes and cool the Brass Kettle.',
  },
  {
    id: 'q-forest',
    title: 'Embedding Forest',
    biome: 'South',
    description: 'Purge 3 Cosine Anchors & answer the Caterpillar.',
  },
  {
    id: 'q-canyon',
    title: 'Context Canyon',
    biome: 'West',
    description: 'Light the 3 Q-K-V Obelisks across the marsh.',
  },
  {
    id: 'q-queen',
    title: 'Queen of Weights',
    biome: 'North',
    description: 'Bring all 3 Shards North and rebalance the Queen.',
  },
];

// Punchy, low-text branching dialogues
export function getDialogueTree(npcId, state) {
  if (npcId === 'rabbit') {
    if (state.queenDefeated) {
      return {
        speaker: 'White Rabbit',
        portrait: PORTRAITS.rabbit,
        pitch: 560,
        nodes: {
          start: {
            text: "12ms flat—zero dropped tokens! You've aligned LLM Land, Alice!",
            choices: [{ label: 'Happy to help!', close: true }],
          },
        },
      };
    }
    if (!state.flags.metRabbit) {
      return {
        speaker: 'White Rabbit',
        portrait: PORTRAITS.rabbit,
        pitch: 560,
        nodes: {
          start: {
            text: "Oh dear! The Queen shattered the **System Prompt**—every biome is drifting!",
            choices: [
              { label: 'How do I fix it?', next: 'mission' },
              { label: 'Where am I?', next: 'explain' },
            ],
          },
          explain: {
            text: "LLM Land! East Tea is boiling at Temp 2.5, South vectors are tangled, and West Canyon keeps forgetting its bridges.",
            choices: [{ label: "Let's fix it!", next: 'mission' }],
          },
          mission: {
            text: "Take my **Latency Watch** (+speed)! Collect **3 Shards**—East, South, and West—then march **North** to the Queen!",
            onEnter: 'completeRabbitIntro',
            choices: [{ label: 'On my way!', close: true }],
          },
        },
      };
    }
    const count = state.shardsCount;
    return {
      speaker: 'White Rabbit',
      portrait: PORTRAITS.rabbit,
      pitch: 560,
      nodes: {
        start: {
          text:
            count >= 3
              ? "All **3 Shards**! Hurry **North** to the Crimson Court and rebalance the Queen!"
              : `**${count}/3 Shards** so far! Visit East, South, and West—and tap **Temp** for high jumps.`,
          choices: [
            { label: 'Heal me', next: 'heal' },
            { label: 'Got it!', close: true },
          ],
        },
        heal: {
          text: "Chamomile boost—HP & Attention full!",
          onEnter: 'fullRestore',
          choices: [{ label: 'Thanks!', close: true }],
        },
      },
    };
  }

  if (npcId === 'hatter') {
    if (state.shards.coherence) {
      return {
        speaker: 'Mad Hatter',
        portrait: PORTRAITS.hatter,
        pitch: 440,
        nodes: {
          start: {
            text: "Glorious **Temp 0.7**! Crisp scones and zero purple-banana-telescopes.",
            choices: [
              { label: 'Raven & writing desk?', next: 'riddle' },
              { label: 'Bye!', close: true },
            ],
          },
          riddle: {
            text: "High cosine similarity at Temp 2.0—and Poe wrote on both!",
            choices: [{ label: 'Haha!', close: true }],
          },
        },
      };
    }
    if (state.teaCubesCollected >= 3) {
      return {
        speaker: 'Mad Hatter',
        portrait: PORTRAITS.hatter,
        pitch: 440,
        nodes: {
          start: {
            text: "Top-K, Top-P, and Min-P! Ready to cool the Kettle?",
            choices: [{ label: 'Stir them in!', next: 'done' }],
          },
          done: {
            text: "*WHOOSH!* Temp 0.7 restored! Take the **Shard of Coherence** & **Brass Spoon** (+25% Bolt power)!",
            onEnter: 'completeTeaQuest',
            choices: [{ label: 'Claim Shard!', close: true }],
          },
        },
      };
    }
    return {
      speaker: 'Mad Hatter',
      portrait: PORTRAITS.hatter,
      pitch: 440,
      nodes: {
        start: {
          text: "CLEAN CUP! My Kettle is stuck at **Temp 2.5** and spawning Noise Sprites!",
          choices: [
            { label: 'How do I cool it?', next: 'task' },
            { label: "What's Temperature?", next: 'lore' },
          ],
        },
        lore: {
          text: "Too low: dull repeats. Too high: wild gibberish! We need **3 Sugar Cubes** to balance it.",
          choices: [{ label: 'Where are they?', next: 'task' }],
        },
        task: {
          text: `Grab **3 Sugar Cubes** (${state.teaCubesCollected}/3) on the floating saucers—use **Temp 1.3** to jump higher!`,
          onEnter: 'startTeaQuest',
          choices: [{ label: 'On it!', close: true }],
        },
      },
    };
  }

  if (npcId === 'cheshire') {
    return {
      speaker: 'Cheshire Cat',
      portrait: PORTRAITS.cheshire,
      pitch: 390,
      nodes: {
        start: {
          text: state.shards.meaning
            ? "Mrrrrow... Even my grin has 0.99 cosine similarity with mischief now."
            : "We're all high-dimensional here. Drift Gremlins scrambled our **3 Cosine Anchors**!",
          choices: state.shards.meaning
            ? [{ label: 'See ya!', close: true }]
            : [
                { label: 'How do I fix them?', next: 'guide' },
                { label: 'Which way?', next: 'riddle' },
              ],
        },
        riddle: {
          text: "Depends on your nearest neighbor. Any random init works if you don't care!",
          choices: [{ label: 'Tell me the plan', next: 'guide' }],
        },
        guide: {
          text: `Purge the **3 crimson Anchors** (${state.forestAnchorsPurged}/3), then climb the giant mushroom to see the **Caterpillar**.`,
          onEnter: 'startForestQuest',
          choices: [{ label: 'Got it!', close: true }],
        },
      },
    };
  }

  if (npcId === 'caterpillar') {
    if (state.shards.meaning) {
      return {
        speaker: 'Caterpillar',
        portrait: PORTRAITS.caterpillar,
        pitch: 280,
        nodes: {
          start: {
            text: "*Puff...* 'Per-fec-tion.' Three clean tokens. Carry on, Alice.",
            choices: [{ label: 'Thanks!', close: true }],
          },
        },
      };
    }
    if (state.forestAnchorsPurged < 3) {
      return {
        speaker: 'Caterpillar',
        portrait: PORTRAITS.caterpillar,
        pitch: 280,
        nodes: {
          start: {
            text: `*Puff...* Purge all **3 Cosine Anchors** first (${state.forestAnchorsPurged}/3 done).`,
            onEnter: 'startForestQuest',
            choices: [{ label: 'Be right back!', close: true }],
          },
        },
      };
    }
    return {
      speaker: 'Caterpillar',
      portrait: PORTRAITS.caterpillar,
      pitch: 280,
      nodes: {
        start: {
          text: "*Puff...* One riddle for the Shard: **How does an LLM read 'unbelievably'?**",
          choices: [
            { label: 'As one giant word', next: 'wrong' },
            { label: 'Splits into sub-word tokens', next: 'correct' },
            { label: 'Skips all vowels', next: 'wrong' },
          ],
        },
        wrong: {
          text: "*Puff...* Think smaller—reusable pieces joined like smoke-rings. Try again!",
          choices: [{ label: 'Sub-word tokens (BPE)!', next: 'correct' }],
        },
        correct: {
          text: "*Puff...* Exactly! Take the **Shard of Meaning** & **Cosine Compass** (+25% Attention & XP)!",
          onEnter: 'completeForestQuest',
          choices: [{ label: 'Claim Shard!', close: true }],
        },
      },
    };
  }

  if (npcId === 'tweedles') {
    if (state.shards.memory) {
      return {
        speaker: 'Tweedle Twins',
        portrait: PORTRAITS.tweedles,
        pitch: 500,
        nodes: {
          start: {
            text: "ENCODE: 'Bridge remembers every step!' DECODE: 'Go rebalance the Queen!'",
            choices: [{ label: 'See you!', close: true }],
          },
        },
      };
    }
    if (state.canyonObelisksLit >= 3) {
      return {
        speaker: 'Tweedle Twins',
        portrait: PORTRAITS.tweedles,
        pitch: 500,
        nodes: {
          start: {
            text: "ENCODE: 'Query meets Key!' DECODE: 'Value shines! Take the **Shard of Memory** & **KV-Cache Brooch** (+35 HP)!'",
            onEnter: 'completeCanyonQuest',
            choices: [{ label: 'Claim Shard!', close: true }],
          },
        },
      };
    }
    return {
      speaker: 'Tweedle Twins',
      portrait: PORTRAITS.tweedles,
      pitch: 500,
      nodes: {
        start: {
          text: "ENCODE: 'Phantoms snuffed our **3 Q-K-V Obelisks**!' DECODE: 'Contrariwise, our bridge is forgetting!'",
          choices: [
            { label: 'How do I light them?', next: 'task' },
            { label: "What's Q-K-V?", next: 'lore' },
          ],
        },
        lore: {
          text: "ENCODE: 'Query asks, Key signposts—' DECODE: '—and Value returns the memory!'",
          choices: [{ label: "I'll light them!", next: 'task' }],
        },
        task: {
          text: `Cross the glowing planks and light all **3 Q-K-V Obelisks** (${state.canyonObelisksLit}/3), then come back!`,
          onEnter: 'startCanyonQuest',
          choices: [{ label: 'Onward!', close: true }],
        },
      },
    };
  }

  if (npcId === 'queen') {
    if (state.queenDefeated) {
      return {
        speaker: 'Queen of Weights',
        portrait: PORTRAITS.queen,
        pitch: 330,
        nodes: {
          start: {
            text: "Hmph... Regularized weights feel oddly peaceful. Well played, Alice.",
            choices: [{ label: 'Long live balance!', close: true }],
          },
        },
      };
    }
    if (state.shardsCount < 3) {
      return {
        speaker: 'Queen of Weights',
        portrait: PORTRAITS.queen,
        pitch: 320,
        nodes: {
          start: {
            text: `WHO DARES?! You only have **${state.shardsCount}/3 Shards**! Return with all three—or be PRUNED!`,
            choices: [
              { label: "I'll get all 3 first", close: true },
              { label: 'Challenge now! (Hard)', next: 'duel' },
            ],
          },
          duel: {
            text: "INSOLENCE! **OFF WITH HER WEIGHTS!!**",
            onEnter: 'startQueenBoss',
            choices: [{ label: 'Fight!', close: true }],
          },
        },
      };
    }
    return {
      speaker: 'Queen of Weights',
      portrait: PORTRAITS.queen,
      pitch: 320,
      nodes: {
        start: {
          text: "All **3 Shards**?! You dare REGULARIZE my 100% training accuracy?! **OFF WITH HER WEIGHTS!!**",
          choices: [{ label: 'Time for Alignment!', next: 'fight' }],
        },
        fight: {
          text: "GUARDS! CRANK THE LEARNING RATE!",
          onEnter: 'startQueenBoss',
          choices: [{ label: 'Begin Duel!', close: true }],
        },
      },
    };
  }

  return null;
}
