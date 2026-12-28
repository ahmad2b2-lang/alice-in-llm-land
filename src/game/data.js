// Rich RPG world lore, biomes, branching NPC dialogues, quests, charms, and 15 collectible Lore Tokens

export const BIOMES = {
  meadow: {
    id: 'meadow',
    name: 'Prompt Meadow',
    kicker: 'Central Clearing · [BOS]',
    center: { x: 0, z: 0 },
    fogColor: 0xd4e6e8,
    fogDensity: 0.0052,
    mapColor: '#7eb379',
  },
  teaGarden: {
    id: 'teaGarden',
    name: "Mad Sampler's Tea Garden",
    kicker: 'Eastern Pavilion · Temperature & Top-P',
    center: { x: 58, z: 2 },
    fogColor: 0xe6e5d5,
    fogDensity: 0.0056,
    mapColor: '#8eb68c',
  },
  embeddingForest: {
    id: 'embeddingForest',
    name: 'The Embedding Forest',
    kicker: 'Southern Glade · Vector Constellations',
    center: { x: 0, z: 58 },
    fogColor: 0xc2dfd8,
    fogDensity: 0.0064,
    mapColor: '#4d9281',
  },
  contextCanyon: {
    id: 'contextCanyon',
    name: 'Context Canyon & Marsh',
    kicker: 'Western Chasm · Sliding Window',
    center: { x: -58, z: 2 },
    fogColor: 0xd9dfd2,
    fogDensity: 0.0062,
    mapColor: '#c9b385',
  },
  queensCourt: {
    id: 'queensCourt',
    name: 'Crimson Court of Weights',
    kicker: 'Northern Citadel · Loss Colosseum',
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
    label: 'Cool 0.2',
    badgeClass: 'temp-cool',
    boltCount: 1,
    boltDamageMul: 1.25,
    boltSpeedMul: 1.35,
    jumpMul: 1.0,
    boltColor: 0x3ba6d9,
    desc: 'Crisp piercing bolts (+25% damage, faster flight)',
  },
  {
    id: 'balanced',
    value: '0.7',
    label: 'Balanced 0.7',
    badgeClass: 'temp-balanced',
    boltCount: 1,
    boltDamageMul: 1.0,
    boltSpeedMul: 1.05,
    jumpMul: 1.0,
    boltColor: 0xe8ad3c,
    desc: 'Steady golden bolts with fast recovery',
  },
  {
    id: 'creative',
    value: '1.3',
    label: 'Creative 1.3',
    badgeClass: 'temp-creative',
    boltCount: 3,
    boltDamageMul: 0.55,
    boltSpeedMul: 0.95,
    jumpMul: 1.22,
    boltColor: 0xe8613c,
    desc: 'Triple scatter-bolts & +22% creative leap height!',
  },
];

// Illustrated SVG Storybook Portraits for Dialogue
export const PORTRAITS = {
  rabbit: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="38" cy="24" rx="8" ry="22" fill="#fbf7ef" stroke="#7a551c" stroke-width="2.5" transform="rotate(-10 38 24)"/>
    <ellipse cx="38" cy="26" rx="4" ry="15" fill="#efb8b3" transform="rotate(-10 38 26)"/>
    <ellipse cx="62" cy="24" rx="8" ry="22" fill="#fbf7ef" stroke="#7a551c" stroke-width="2.5" transform="rotate(10 62 24)"/>
    <ellipse cx="62" cy="26" rx="4" ry="15" fill="#efb8b3" transform="rotate(10 62 26)"/>
    <circle cx="50" cy="56" r="24" fill="#fbf7ef" stroke="#7a551c" stroke-width="2.5"/>
    <circle cx="41" cy="52" r="3.2" fill="#241d17"/>
    <circle cx="59" cy="52" r="3.2" fill="#241d17"/>
    <circle cx="59" cy="52" r="7" fill="none" stroke="#c49234" stroke-width="2"/>
    <polygon points="47,60 53,60 50,64" fill="#d97d76"/>
    <path d="M44 68 Q50 72 56 68" fill="none" stroke="#7a551c" stroke-width="2" stroke-linecap="round"/>
    <path d="M28 84 Q50 74 72 84 L76 98 L24 98 Z" fill="#b7322e" stroke="#7a551c" stroke-width="2"/>
    <circle cx="74" cy="78" r="10" fill="#f2d179" stroke="#7a551c" stroke-width="2"/>
    <path d="M74 78 L74 72 M74 78 L79 78" stroke="#241d17" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  hatter: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 44 L20 11 L80 11 L74 44 Z" fill="#327368" stroke="#241d17" stroke-width="2.2"/>
    <path d="M26 35 L74 35 L73 43 L27 43 Z" fill="#5b3822"/>
    <rect x="61" y="16" width="14" height="17" rx="1.5" fill="#faf4e6" stroke="#7a551c" stroke-width="1.4" transform="rotate(10 68 24)"/>
    <text x="68" y="28" font-size="11" font-family="Georgia,serif" text-anchor="middle" fill="#241d17">♠</text>
    <circle cx="38" cy="36" r="8" fill="#f7efdc" stroke="#c9963a" stroke-width="2.4"/>
    <path d="M38 36 L41 31" stroke="#b72b28" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="54" cy="37" r="4.5" fill="none" stroke="#d9a94c" stroke-width="2.2" stroke-dasharray="2.5 1.8"/>
    <ellipse cx="50" cy="45" rx="36" ry="6.5" fill="#255950" stroke="#241d17" stroke-width="2"/>
    <circle cx="28" cy="60" r="8" fill="#c25424"/>
    <circle cx="72" cy="60" r="8" fill="#c25424"/>
    <circle cx="50" cy="63" r="19" fill="#f9dbc1" stroke="#7a551c" stroke-width="2"/>
    <circle cx="38" cy="66" r="4.5" fill="#e89182" opacity="0.5"/>
    <circle cx="62" cy="66" r="4.5" fill="#e89182" opacity="0.5"/>
    <circle cx="43" cy="59" r="3.6" fill="#fffdf8" stroke="#241d17" stroke-width="1.2"/>
    <circle cx="43" cy="59" r="2.2" fill="#3b7349"/>
    <circle cx="57" cy="59" r="3.6" fill="#fffdf8" stroke="#241d17" stroke-width="1.2"/>
    <circle cx="57" cy="59" r="2.2" fill="#3b7349"/>
    <path d="M40 69 Q50 79 60 69 Q50 72 40 69 Z" fill="#fffdf8" stroke="#8f4733" stroke-width="1.6"/>
    <path d="M28 98 L33 83 L67 83 L72 98 Z" fill="#8c4b2b" stroke="#241d17" stroke-width="1.8"/>
    <polygon points="36,80 50,86 36,92" fill="#2c756b" stroke="#241d17" stroke-width="1.4"/>
    <polygon points="64,80 50,86 64,92" fill="#2c756b" stroke="#241d17" stroke-width="1.4"/>
    <circle cx="50" cy="86" r="3.5" fill="#235e56"/>
  </svg>`,
  cheshire: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <polygon points="24,42 30,18 44,34" fill="#3a8079" stroke="#241d17" stroke-width="2.2"/>
    <polygon points="76,42 70,18 56,34" fill="#3a8079" stroke="#241d17" stroke-width="2.2"/>
    <ellipse cx="50" cy="56" rx="30" ry="25" fill="#4f9990" stroke="#241d17" stroke-width="2.5"/>
    <path d="M26 49 Q50 42 74 49" fill="none" stroke="#245c56" stroke-width="4" opacity="0.5"/>
    <ellipse cx="38" cy="49" rx="6" ry="5" fill="#f7d259" stroke="#241d17" stroke-width="1.8"/>
    <ellipse cx="62" cy="49" rx="6" ry="5" fill="#f7d259" stroke="#241d17" stroke-width="1.8"/>
    <rect x="37" y="45" width="2.2" height="8" rx="1" fill="#241d17"/>
    <rect x="61" y="45" width="2.2" height="8" rx="1" fill="#241d17"/>
    <path d="M26 62 Q50 84 74 62 Q50 71 26 62 Z" fill="#fffdf6" stroke="#241d17" stroke-width="2"/>
    <line x1="38" y1="67" x2="38" y2="73" stroke="#241d17" stroke-width="1.5"/>
    <line x1="50" y1="68" x2="50" y2="75" stroke="#241d17" stroke-width="1.5"/>
    <line x1="62" y1="67" x2="62" y2="73" stroke="#241d17" stroke-width="1.5"/>
  </svg>`,
  caterpillar: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <circle cx="72" cy="24" r="7" fill="none" stroke="#4799d1" stroke-width="2" opacity="0.7"/>
    <circle cx="80" cy="14" r="5" fill="none" stroke="#4799d1" stroke-width="1.8" opacity="0.5"/>
    <circle cx="50" cy="78" r="16" fill="#2f7a6e" stroke="#241d17" stroke-width="2"/>
    <circle cx="50" cy="60" r="18" fill="#3a9182" stroke="#241d17" stroke-width="2"/>
    <circle cx="50" cy="40" r="17" fill="#51a898" stroke="#241d17" stroke-width="2.2"/>
    <line x1="40" y1="36" x2="47" y2="38" stroke="#241d17" stroke-width="2.5"/>
    <line x1="60" y1="36" x2="53" y2="38" stroke="#241d17" stroke-width="2.5"/>
    <circle cx="43" cy="41" r="2.2" fill="#241d17"/>
    <circle cx="57" cy="41" r="2.2" fill="#241d17"/>
    <path d="M44 48 Q50 46 56 48" fill="none" stroke="#241d17" stroke-width="2"/>
    <path d="M36 26 Q32 16 26 18 M64 26 Q68 16 74 18" fill="none" stroke="#241d17" stroke-width="2"/>
  </svg>`,
  tweedles: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <line x1="20" y1="22" x2="44" y2="22" stroke="#d4a23f" stroke-width="3" stroke-linecap="round"/>
    <line x1="56" y1="22" x2="80" y2="22" stroke="#d4a23f" stroke-width="3" stroke-linecap="round"/>
    <path d="M18 39 Q32 24 46 39 Z" fill="#3574a6" stroke="#241d17" stroke-width="1.8"/>
    <path d="M54 39 Q68 24 82 39 Z" fill="#d49d35" stroke="#241d17" stroke-width="1.8"/>
    <circle cx="32" cy="54" r="17" fill="#fde0c8" stroke="#7a551c" stroke-width="1.8"/>
    <circle cx="68" cy="54" r="17" fill="#fde0c8" stroke="#7a551c" stroke-width="1.8"/>
    <circle cx="22" cy="57" r="4" fill="#eb827c" opacity="0.55"/><circle cx="42" cy="57" r="4" fill="#eb827c" opacity="0.55"/>
    <circle cx="58" cy="57" r="4" fill="#eb827c" opacity="0.55"/><circle cx="78" cy="57" r="4" fill="#eb827c" opacity="0.55"/>
    <circle cx="27" cy="52" r="2.6" fill="#241d17"/><circle cx="37" cy="52" r="2.6" fill="#241d17"/>
    <circle cx="63" cy="52" r="2.6" fill="#241d17"/><circle cx="73" cy="52" r="2.6" fill="#241d17"/>
    <path d="M26 60 Q32 66 38 60" fill="none" stroke="#8c3130" stroke-width="2" stroke-linecap="round"/>
    <path d="M62 60 Q68 66 74 60" fill="none" stroke="#8c3130" stroke-width="2" stroke-linecap="round"/>
    <path d="M14 75 L50 75 L50 96 L14 96 Z" fill="#3876a8"/><rect x="14" y="81" width="36" height="6" fill="#dca93d"/>
    <path d="M50 75 L86 75 L86 96 L50 96 Z" fill="#3876a8"/><rect x="50" y="81" width="36" height="6" fill="#dca93d"/>
    <ellipse cx="32" cy="73" rx="14" ry="4.5" fill="#fbf5e8" stroke="#c8b496" stroke-width="1.3"/>
    <ellipse cx="68" cy="73" rx="14" ry="4.5" fill="#fbf5e8" stroke="#c8b496" stroke-width="1.3"/>
  </svg>`,
  queen: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <polygon points="32,26 36,9 44,19 50,7 56,19 64,9 68,26" fill="#e5b449" stroke="#7a551c" stroke-width="1.8"/>
    <circle cx="50" cy="17" r="2.6" fill="#b7322e"/>
    <circle cx="27" cy="48" r="12" fill="#3b241c" stroke="#241d17" stroke-width="1.6"/>
    <circle cx="73" cy="48" r="12" fill="#3b241c" stroke="#241d17" stroke-width="1.6"/>
    <circle cx="50" cy="40" r="18" fill="#3b241c"/>
    <ellipse cx="50" cy="74" rx="28" ry="11" fill="#fbf4e6" stroke="#c4ad8d" stroke-width="2"/>
    <circle cx="50" cy="52" r="19" fill="#fcf1e6" stroke="#7a551c" stroke-width="1.8"/>
    <path d="M36 45 Q42 40 47 47 M64 45 Q58 40 53 47" fill="none" stroke="#2b1b15" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="42" cy="51" r="3" fill="#fffdf8" stroke="#241d17" stroke-width="1.2"/><circle cx="42" cy="51" r="1.8" fill="#5e3a1f"/>
    <circle cx="58" cy="51" r="3" fill="#fffdf8" stroke="#241d17" stroke-width="1.2"/><circle cx="58" cy="51" r="1.8" fill="#5e3a1f"/>
    <path d="M44 62 Q50 58 56 62 Q50 66 44 62 Z" fill="#b42228"/>
    <path d="M22 97 L30 79 L50 85 L70 79 L78 97 Z" fill="#a62121" stroke="#d4a23f" stroke-width="2"/>
  </svg>`,
};

export const LORE_TOKENS = [
  { id: 'tok-bos', token: '<|bos|>', x: 0, z: -10, yOffset: 1.6, biome: 'Prompt Meadow', note: 'Beginning-of-Sequence: the golden stone ring through which every thought tumbles into LLM Land.' },
  { id: 'tok-ttft', token: 'TTFT', x: 14, z: 12, yOffset: 1.5, biome: 'Prompt Meadow', note: 'Time to First Token: the White Rabbit checks his pocket watch every 12 milliseconds.' },
  { id: 'tok-prompt', token: 'SystemPrompt', x: -15, z: -8, yOffset: 1.5, biome: 'Prompt Meadow', note: 'The hidden compass of the realm. When shattered, every inhabitant improvises their own rules.' },
  { id: 'tok-temp', token: 'Temp=0.7', x: 46, z: -12, yOffset: 2.2, biome: "Mad Sampler's Tea Garden", note: 'Scales logits before softmax. Too low and tea tastes repetitive; too high and teapots recite sonnets to chairs.' },
  { id: 'tok-topp', token: 'Top-P', x: 69, z: 15, yOffset: 2.8, biome: "Mad Sampler's Tea Garden", note: 'Nucleus sampling: invites only the smallest set of tea guests whose probabilities sum to P.' },
  { id: 'tok-softmax', token: 'Softmax', x: 58, z: -20, yOffset: 1.6, biome: "Mad Sampler's Tea Garden", note: 'Turns raw wild scores into polite probabilities that always add up neatly to 1.00.' },
  { id: 'tok-bpe', token: 'Sub-Word BPE', x: -12, z: 46, yOffset: 1.8, biome: 'The Embedding Forest', note: 'Byte-Pair Encoding slices grand words into nimble syllables — just like the Caterpillar blows smoke-rings.' },
  { id: 'tok-cosine', token: 'CosineSim', x: 16, z: 62, yOffset: 2.0, biome: 'The Embedding Forest', note: 'Measures whether two concepts point in the same direction, no matter how tall their vector trees grow.' },
  { id: 'tok-latent', token: 'LatentSpace', x: -18, z: 74, yOffset: 1.8, biome: 'The Embedding Forest', note: 'A forest of 4,096 hidden paths where "King - Man + Woman" strolls right up to "Queen".' },
  { id: 'tok-kv', token: 'KV-Cache', x: -45, z: 16, yOffset: 1.8, biome: 'Context Canyon & Marsh', note: 'Remembering earlier footsteps so you never have to recompute the whole bridge from the start.' },
  { id: 'tok-window', token: '128k Window', x: -69, z: -14, yOffset: 2.2, biome: 'Context Canyon & Marsh', note: 'The sunlit planks beneath Alice’s feet — step too far without anchoring and older tiles fade to mist.' },
  { id: 'tok-rag', token: 'RAG Scroll', x: -56, z: 24, yOffset: 1.7, biome: 'Context Canyon & Marsh', note: 'Retrieval-Augmented Grounding: checking a real library scroll before guessing what lies in the marsh.' },
  { id: 'tok-grad', token: '∇Loss', x: -16, z: -46, yOffset: 1.6, biome: 'Crimson Court of Weights', note: 'The slope down the hill of error. The Card Guards paint every white rose crimson to hide steep gradients.' },
  { id: 'tok-overfit', token: 'Overfit', x: 16, z: -48, yOffset: 1.6, biome: 'Crimson Court of Weights', note: 'Memorizing every tealeaf in the courtyard while forgetting how to greet a stranger.' },
  { id: 'tok-eos', token: '<|eos|>', x: 0, z: -84, yOffset: 2.0, biome: 'Crimson Court of Weights', note: 'End-of-Sequence: the serene brass bell that rings when an answer is complete.' },
];

export const CHARMS = [
  {
    id: 'charm-rabbit',
    name: "Latency Hare's Pocket Watch",
    effect: '+20% movement speed & faster Attention Dash recharge',
    unlockedBy: 'Speak with the White Rabbit',
  },
  {
    id: 'charm-hatter',
    name: "Mad Sampler's Brass Spoon",
    effect: '+25% Ground-Truth Bolt damage & wider Creative fan',
    unlockedBy: "Stabilize the Tea Garden Kettle",
  },
  {
    id: 'charm-cheshire',
    name: "Cheshire's Cosine Compass",
    effect: '+25% Attention regeneration & bonus XP from foes',
    unlockedBy: 'Re-align the Embedding Forest Anchors',
  },
  {
    id: 'charm-tweedle',
    name: 'Tweedle KV-Cache Brooch',
    effect: '+35 Max Coherence & stronger RAG Recall shield',
    unlockedBy: 'Restore the Context Canyon Obelisks',
  },
];

export const QUEST_DEFINITIONS = [
  {
    id: 'q-rabbit',
    title: 'Follow the Latency Hare',
    biome: 'Prompt Meadow',
    description:
      'You tumbled down the Token Well into Prompt Meadow. Speak with the frantic White Rabbit to learn why LLM Land is drifting out of alignment.',
  },
  {
    id: 'q-tea',
    title: 'The Perpetual Tea Party',
    biome: "Mad Sampler's Tea Garden (East)",
    description:
      "The Mad Hatter's Tea Kettle is stuck at Temperature 2.5! Collect 3 Calibration Sugar Cubes (Top-K, Top-P, Min-P) in the East Tea Garden and turn the Kettle Valve to earn the Shard of Coherence.",
  },
  {
    id: 'q-forest',
    title: 'Cosine Constellations',
    biome: 'The Embedding Forest (South)',
    description:
      'Drift Gremlins scrambled the 3 Cosine Anchors in the South Embedding Forest. Purge the corrupted anchors and answer the Hookah Caterpillar’s Tokenizer Riddle to claim the Shard of Meaning.',
  },
  {
    id: 'q-canyon',
    title: 'Bridges of Forgotten Context',
    biome: 'Context Canyon & Marsh (West)',
    description:
      'Tweedle-Encode and Tweedle-Decode lost their Attention Bridge! Activate the 3 Query-Key-Value Obelisks across the West Canyon to earn the Shard of Memory.',
  },
  {
    id: 'q-queen',
    title: 'Court of the Queen of Weights',
    biome: 'Crimson Court of Weights (North)',
    description:
      'Unite all three Shards of the System Prompt, march north to the Crimson Court, and rebalance Her Majesty, the Queen of Weights!',
  },
];

// Dynamic Branching Dialogue Trees based on live game state
export function getDialogueTree(npcId, state) {
  if (npcId === 'rabbit') {
    if (state.queenDefeated) {
      return {
        speaker: 'The White Rabbit',
        role: 'Keeper of Latency',
        portrait: PORTRAITS.rabbit,
        pitch: 560,
        nodes: {
          start: {
            text: "Oh marvelous! Twelve milliseconds flat — not a single dropped token! You've aligned the whole realm, Alice. Do stay and hunt down any remaining Lore Tokens!",
            choices: [{ label: 'Glad to keep your watch ticking, Rabbit.', close: true }],
          },
        },
      };
    }
    if (!state.flags.metRabbit) {
      return {
        speaker: 'The White Rabbit',
        role: 'Keeper of Latency',
        portrait: PORTRAITS.rabbit,
        pitch: 560,
        nodes: {
          start: {
            text: "Oh dear! Oh dear! My Time-to-First-Token is slipping! You — yes, you with the sensible blue pinafore! The Grand System Prompt shattered when the Queen of Weights cranked her training loss into overdrive!",
            choices: [
              { label: 'Where am I? What is LLM Land?', next: 'explain' },
              { label: 'Tell me how to fix the System Prompt!', next: 'mission' },
            ],
          },
          explain: {
            text: "Why, you tumbled right through the [BOS] Token Well! Every meadow, teapot, and mushroom here runs on attention and probability. Without the three Shards of the System Prompt, the East Tea Garden is babbling at Temperature 2.5, the South Forest's vectors point to cabbages, and the West Canyon keeps forgetting its own bridges!",
            choices: [{ label: "I'll recover all three Shards!", next: 'mission' }],
          },
          mission: {
            text: "Splendid! Take my spare Latency Watch Charm — it'll put spring in your heels. Visit the Mad Hatter to the EAST, the Cheshire Cat & Caterpillar to the SOUTH, and the Tweedle Twins to the WEST. Once you hold all three Shards, march NORTH to face the Queen of Weights!",
            onEnter: 'completeRabbitIntro',
            choices: [{ label: 'East, South, West — then North to the Queen. Got it!', close: true }],
          },
        },
      };
    }
    const count = state.shardsCount;
    return {
      speaker: 'The White Rabbit',
      role: 'Keeper of Latency',
      portrait: PORTRAITS.rabbit,
      pitch: 560,
      nodes: {
        start: {
          text:
            count >= 3
              ? "All THREE Shards! My pocket watch is practically purring! Hurry NORTH across the Rose Bridge to the Crimson Court and confront the Queen of Weights!"
              : `Tick-tock! You hold ${count} of 3 Shards so far. Remember: EAST to the Tea Garden, SOUTH to the Embedding Forest, and WEST to Context Canyon. Try pressing [1] to shift your Temperature whenever a puzzle or foe gets tricky!`,
          choices: [
            { label: 'Can you top up my Coherence?', next: 'heal' },
            { label: "I'm on my way!", close: true },
          ],
        },
        heal: {
          text: "A quick sip of Grounded Chamomile — there! Your Coherence and Attention are refreshed. Don't keep the Queen waiting!",
          onEnter: 'fullRestore',
          choices: [{ label: 'Thank you, Rabbit!', close: true }],
        },
      },
    };
  }

  if (npcId === 'hatter') {
    if (state.shards.coherence) {
      return {
        speaker: 'The Mad Hatter',
        role: 'Lord of Temperature',
        portrait: PORTRAITS.hatter,
        pitch: 440,
        nodes: {
          start: {
            text: "Ah, glorious Temperature 0.7! Crisp scones, witty riddles, and not a single purple-banana-telescope spilling from the spout. How does my Brass Spoon Charm feel?",
            choices: [
              { label: 'Why is a raven like a writing desk?', next: 'riddle' },
              { label: 'The tea tastes much better now. Farewell!', close: true },
            ],
          },
          riddle: {
            text: "Because both have high cosine similarity when your temperature is cranked to 2.0 — and Poe wrote on both! Hahaha!",
            choices: [{ label: 'Fair enough, Hatter!', close: true }],
          },
        },
      };
    }
    if (state.teaCubesCollected >= 3) {
      return {
        speaker: 'The Mad Hatter',
        role: 'Lord of Temperature',
        portrait: PORTRAITS.hatter,
        pitch: 440,
        nodes: {
          start: {
            text: "Splendiferous! You found Top-K, Top-P, AND Min-P! Drop them right into the Giant Brass Kettle Valve behind me — or let me stir them in now!",
            choices: [
              { label: 'Stir the 3 Sugar Cubes into the Kettle!', next: 'done' },
            ],
          },
          done: {
            text: "*WHOOSH!* Ah, sweet clarity! Temperature down from 2.5 to a silky 0.7! Take the **Shard of Coherence** and my **Brass Spoon Charm** (+25% Bolt Power). Now you're sampling like a scholar!",
            onEnter: 'completeTeaQuest',
            choices: [{ label: 'Wonderful! One Shard secured.', close: true }],
          },
        },
      };
    }
    return {
      speaker: 'The Mad Hatter',
      role: 'Lord of Temperature',
      portrait: PORTRAITS.hatter,
      pitch: 440,
      nodes: {
        start: {
          text: "CLEAN CUP! MOVE DOWN! Waffles-of-quantum-velvet-42! Forgive me, Alice — my Brass Tea Kettle is jammed at **Temperature 2.5**, so Noise Sprites keep boiling out and scrambling our nouns!",
          choices: [
            { label: 'How can I turn the Temperature down?', next: 'task' },
            { label: 'What does Temperature actually do?', next: 'lore' },
          ],
        },
        lore: {
          text: "At Temperature 0.1, I only say the single dullest predictable word — 'tea, tea, tea.' At Temperature 2.5, every absurd token in the dictionary leaps into the cup! We need **3 Calibration Sugar Cubes** (Top-K, Top-P, Min-P) to balance the brew.",
          choices: [{ label: 'Where are the 3 Sugar Cubes?', next: 'task' }],
        },
        task: {
          text: `Look around the Tea Garden's giant teacups and floating saucers! You've gathered ${state.teaCubesCollected}/3 golden Sugar Cubes. Tip: press [1] to switch to **Creative Temp (1.3)** for higher jumps onto saucers, then return to me or touch the Giant Kettle!`,
          onEnter: 'startTeaQuest',
          choices: [{ label: "I'll hunt down those Sugar Cubes!", close: true }],
        },
      },
    };
  }

  if (npcId === 'cheshire') {
    return {
      speaker: 'The Cheshire Classifier',
      role: 'Oracle of Cosine Space',
      portrait: PORTRAITS.cheshire,
      pitch: 390,
      nodes: {
        start: {
          text: state.shards.meaning
            ? "Mrrrrow... Look how cleanly the constellations align now. Even my grin has a cosine similarity of 0.99 with pure mischief. Head West to the Canyon or North to Her Majesty!"
            : "We're all high-dimensional here, Alice. I'm embedded. You're embedded. Though right now, Drift Gremlins have tangled the **3 Cosine Anchors** in these woods so 'Crown' points straight to 'Turnip'!",
          choices: state.shards.meaning
            ? [{ label: 'See you around, floating grin!', close: true }]
            : [
                { label: 'How do I fix the Embedding Forest?', next: 'guide' },
                { label: 'Which path should I take?', next: 'riddle' },
              ],
        },
        riddle: {
          text: "That depends a good deal on which nearest neighbor you want to reach. If you don't care where you land, any random initialization will do!",
          choices: [{ label: 'Tell me about the 3 Cosine Anchors.', next: 'guide' }],
        },
        guide: {
          text: `Follow the glowing cyan crystal beams deeper into the forest! Touch and purge all **3 Corrupted Cosine Anchors** (${state.forestAnchorsPurged}/3 cleansed), then visit the **Hookah Caterpillar** on the giant crimson mushroom to prove your token wisdom.`,
          onEnter: 'startForestQuest',
          choices: [{ label: "I'll cleanse the Anchors and speak to the Caterpillar.", close: true }],
        },
      },
    };
  }

  if (npcId === 'caterpillar') {
    if (state.shards.meaning) {
      return {
        speaker: 'The Hookah Caterpillar',
        role: 'Chief BPE Tokenizer',
        portrait: PORTRAITS.caterpillar,
        pitch: 280,
        nodes: {
          start: {
            text: "*Puff...* 'Per-fec-tion.' Three clean tokens. Carry the Shard of Meaning with steady attention, Alice.",
            choices: [{ label: 'Thank you, Chief Tokenizer.', close: true }],
          },
        },
      };
    }
    if (state.forestAnchorsPurged < 3) {
      return {
        speaker: 'The Hookah Caterpillar',
        role: 'Chief BPE Tokenizer',
        portrait: PORTRAITS.caterpillar,
        pitch: 280,
        nodes: {
          start: {
            text: "*Puff...* Who... are... Y-O-U? Before I entrust you with the Shard of Meaning, cleanse the **3 Corrupted Cosine Anchors** glowing crimson in these woods. You have restored " + state.forestAnchorsPurged + " of 3.",
            onEnter: 'startForestQuest',
            choices: [{ label: "I'll cleanse the remaining Cosine Anchors first.", close: true }],
          },
        },
      };
    }
    return {
      speaker: 'The Hookah Caterpillar',
      role: 'Chief BPE Tokenizer',
      portrait: PORTRAITS.caterpillar,
      pitch: 280,
      nodes: {
        start: {
          text: "*Puff...* The Cosine Anchors shine golden again. One final test before the Shard of Meaning is yours: **How does a Transformer read a long unfamiliar word like 'unbelievably'?**",
          choices: [
            { label: 'It memorizes every possible English word as one giant symbol.', next: 'wrong' },
            { label: 'It splits it into familiar sub-word tokens (like "un" + "believ" + "ably").', next: 'correct' },
            { label: 'It skips vowels and guesses by alphabetical order.', next: 'wrong' },
          ],
        },
        wrong: {
          text: "*Puff...* Not quite, Alice. Think of the little smoke-rings floating above my mushroom — smaller reusable pieces joined together. Try again!",
          choices: [
            { label: 'It splits words into reusable sub-word tokens (BPE)!', next: 'correct' },
          ],
        },
        correct: {
          text: "*Puff...* Precisely! Sub-word tokenization lets the forest understand even brand-new portmanteaus like 'Jabberwocky'. Accept the **Shard of Meaning** and **Cheshire's Cosine Compass** (+25% Attention Regen & bonus XP)!",
          onEnter: 'completeForestQuest',
          choices: [{ label: 'I claim the Shard of Meaning!', close: true }],
        },
      },
    };
  }

  if (npcId === 'tweedles') {
    if (state.shards.memory) {
      return {
        speaker: 'Tweedle-Encode & Tweedle-Decode',
        role: 'Keepers of the Context Window',
        portrait: PORTRAITS.tweedles,
        pitch: 500,
        nodes: {
          start: {
            text: "ENCODE: 'Our bridge remembers every step!' DECODE: 'Contrariwise, without your KV-Cache Brooch, we'd have forgotten our own hats! Good luck against the Queen!'",
            choices: [{ label: 'Keep those attention heads humming, twins!', close: true }],
          },
        },
      };
    }
    if (state.canyonObelisksLit >= 3) {
      return {
        speaker: 'Tweedle-Encode & Tweedle-Decode',
        role: 'Keepers of the Context Window',
        portrait: PORTRAITS.tweedles,
        pitch: 500,
        nodes: {
          start: {
            text: "ENCODE: 'Query matches Key!' DECODE: 'And Value shines bright! All three Obelisks are humming across the Canyon! Here — take the **Shard of Memory** and our **KV-Cache Brooch** (+35 Max Coherence)!'",
            onEnter: 'completeCanyonQuest',
            choices: [{ label: 'Thank you both! The Shard of Memory is ours.', close: true }],
          },
        },
      };
    }
    return {
      speaker: 'Tweedle-Encode & Tweedle-Decode',
      role: 'Keepers of the Context Window',
      portrait: PORTRAITS.tweedles,
      pitch: 500,
      nodes: {
        start: {
          text: "ENCODE: 'Welcome to Context Canyon! If it was so, it might be cached.' DECODE: 'Contrariwise, the Context Phantoms snuffed out our **3 Query-Key-Value Obelisks**, so the bridge planks vanish behind anyone who lingers!'",
          choices: [
            { label: 'How do I relight the 3 Obelisks?', next: 'task' },
            { label: 'What are Query, Key, and Value?', next: 'lore' },
          ],
        },
        lore: {
          text: "ENCODE: 'Query is what you seek!' DECODE: 'Key is the signpost on each memory, and Value is the treasure you retrieve when Query and Key agree!'",
          choices: [{ label: "I'll light all three Obelisks!", next: 'task' }],
        },
        task: {
          text: `Cross the luminous Sliding-Window stepping stones into the West Canyon and touch all **3 Q-K-V Obelisks** (${state.canyonObelisksLit}/3 lit). Watch out for Context-Rot Phantoms, then return to us for the **Shard of Memory**!`,
          onEnter: 'startCanyonQuest',
          choices: [{ label: 'Onward across the Context Bridge!', close: true }],
        },
      },
    };
  }

  if (npcId === 'queen') {
    if (state.queenDefeated) {
      return {
        speaker: 'The Queen of Weights',
        role: 'Rebalanced Sovereign',
        portrait: PORTRAITS.queen,
        pitch: 330,
        nodes: {
          start: {
            text: "Hmph... I admit, regularized weights feel remarkably peaceful. No more exploding gradients, no more painting roses to hide validation loss. Well played, Alice — LLM Land is forever in your debt.",
            choices: [{ label: 'Long may your weights stay well-generalized, Your Majesty.', close: true }],
          },
        },
      };
    }
    if (state.shardsCount < 3) {
      return {
        speaker: 'The Queen of Weights',
        role: 'Overfit Sovereign of the North',
        portrait: PORTRAITS.queen,
        pitch: 320,
        nodes: {
          start: {
            text: `WHO DARES TREAD ON MY CHECKERBOARD?! You carry only ${state.shardsCount} of 3 System Prompt Shards! Return when you hold Coherence (East), Meaning (South), and Memory (West) — OR I SHALL PRUNE YOUR PARAMETERS ON THE SPOT!`,
            choices: [
              { label: "I'll return once I have all 3 Shards!", close: true },
              { label: 'I challenge you anyway! (Hard Mode Boss)', next: 'duel' },
            ],
          },
          duel: {
            text: "INSOLENCE! OFF WITH HER WEIGHTS! Card Guards, raise the Loss Barrier — let us see how she handles an unregularized Sovereign!",
            onEnter: 'startQueenBoss',
            choices: [{ label: 'Draw the Staff of Grounding!', close: true }],
          },
        },
      };
    }
    return {
      speaker: 'The Queen of Weights',
      role: 'Overfit Sovereign of the North',
      portrait: PORTRAITS.queen,
      pitch: 320,
      nodes: {
        start: {
          text: "STOP EVERYTHING! She carries all THREE Shards of the System Prompt! Do you mean to REGULARIZE ME?! Never! My training accuracy is 100.00% and my roses are painted crimson! **OFF WITH HER WEIGHTS!!**",
          choices: [
            { label: 'Your weights are overfit, Your Majesty — time for Alignment!', next: 'fight' },
          ],
        },
        fight: {
          text: "GUARDS! CRANK THE LEARNING RATE! Let us see if your Ground-Truth Bolts can survive my Crimson Loss Waves!",
          onEnter: 'startQueenBoss',
          choices: [{ label: 'Begin the Alignment Duel!', close: true }],
        },
      },
    };
  }

  return null;
}
