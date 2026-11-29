// Emotion analysis engine — Plutchik's wheel of emotions
// 8 primary emotions, 500+ word lexicon, negation/intensifier handling

const EMOTIONS = {
  joy: { color: '#FFD700', label: 'Joy' },
  trust: { color: '#2ECC71', label: 'Trust' },
  fear: { color: '#1A5632', label: 'Fear' },
  surprise: { color: '#00CED1', label: 'Surprise' },
  sadness: { color: '#4169E1', label: 'Sadness' },
  disgust: { color: '#9B59B6', label: 'Disgust' },
  anger: { color: '#E74C3C', label: 'Anger' },
  anticipation: { color: '#FF8C00', label: 'Anticipation' }
};

// Each entry: [emotion, intensity 0-1]
// Intensity tiers: 0.3 = mild, 0.5 = moderate, 0.7 = strong, 0.9 = intense
const LEXICON = {
  // ── JOY ──
  happy: ['joy', 0.7], happiness: ['joy', 0.7], glad: ['joy', 0.5], joyful: ['joy', 0.8],
  cheerful: ['joy', 0.6], delighted: ['joy', 0.7], elated: ['joy', 0.9], ecstatic: ['joy', 0.95],
  blissful: ['joy', 0.9], content: ['joy', 0.4], satisfied: ['joy', 0.5], pleased: ['joy', 0.5],
  thrilled: ['joy', 0.8], excited: ['joy', 0.7], wonderful: ['joy', 0.7], amazing: ['joy', 0.7],
  fantastic: ['joy', 0.8], great: ['joy', 0.5], good: ['joy', 0.3], nice: ['joy', 0.3],
  lovely: ['joy', 0.6], beautiful: ['joy', 0.6], awesome: ['joy', 0.7], brilliant: ['joy', 0.7],
  excellent: ['joy', 0.7], superb: ['joy', 0.8], perfect: ['joy', 0.8], paradise: ['joy', 0.9],
  celebrate: ['joy', 0.7], celebrating: ['joy', 0.7], laugh: ['joy', 0.6], laughing: ['joy', 0.6],
  smile: ['joy', 0.5], smiling: ['joy', 0.5], grin: ['joy', 0.5], fun: ['joy', 0.5],
  enjoy: ['joy', 0.5], enjoying: ['joy', 0.5], love: ['joy', 0.8], loving: ['joy', 0.7],
  adore: ['joy', 0.8], grateful: ['joy', 0.6], thankful: ['joy', 0.6], blessed: ['joy', 0.7],
  radiant: ['joy', 0.7], sunny: ['joy', 0.4], bright: ['joy', 0.4], warm: ['joy', 0.4],
  heartwarming: ['joy', 0.7], uplifting: ['joy', 0.6], playful: ['joy', 0.5], lively: ['joy', 0.5],
  vibrant: ['joy', 0.6], euphoric: ['joy', 0.95], overjoyed: ['joy', 0.9], jubilant: ['joy', 0.9],
  merry: ['joy', 0.6], gleeful: ['joy', 0.7], chipper: ['joy', 0.5], buoyant: ['joy', 0.6],
  exuberant: ['joy', 0.8], rapture: ['joy', 0.9], bliss: ['joy', 0.9], triumph: ['joy', 0.8],
  victorious: ['joy', 0.8], winning: ['joy', 0.6], succeed: ['joy', 0.6], success: ['joy', 0.6],
  accomplish: ['joy', 0.6], achievement: ['joy', 0.7], proud: ['joy', 0.6], pride: ['joy', 0.6],
  paradise: ['joy', 0.8], heavenly: ['joy', 0.8], magnificent: ['joy', 0.8], splendid: ['joy', 0.7],
  glorious: ['joy', 0.8], terrific: ['joy', 0.7], marvelous: ['joy', 0.7], outstanding: ['joy', 0.7],
  phenomenal: ['joy', 0.8], incredible: ['joy', 0.7], remarkable: ['joy', 0.6],

  // ── TRUST ──
  trust: ['trust', 0.7], believe: ['trust', 0.5], faith: ['trust', 0.7], reliable: ['trust', 0.6],
  dependable: ['trust', 0.6], honest: ['trust', 0.6], loyal: ['trust', 0.7], faithful: ['trust', 0.7],
  devoted: ['trust', 0.7], committed: ['trust', 0.6], dedicated: ['trust', 0.6], sincere: ['trust', 0.6],
  genuine: ['trust', 0.6], authentic: ['trust', 0.6], transparent: ['trust', 0.5], open: ['trust', 0.4],
  safe: ['trust', 0.5], secure: ['trust', 0.5], confident: ['trust', 0.6], certain: ['trust', 0.5],
  sure: ['trust', 0.4], steady: ['trust', 0.4], stable: ['trust', 0.5], solid: ['trust', 0.5],
  support: ['trust', 0.5], supportive: ['trust', 0.6], help: ['trust', 0.4], helpful: ['trust', 0.5],
  kind: ['trust', 0.5], kindness: ['trust', 0.6], compassion: ['trust', 0.7], compassionate: ['trust', 0.7],
  empathy: ['trust', 0.6], understanding: ['trust', 0.5], respect: ['trust', 0.6], admire: ['trust', 0.6],
  admiration: ['trust', 0.6], appreciate: ['trust', 0.5], acceptance: ['trust', 0.5], welcome: ['trust', 0.5],
  comfort: ['trust', 0.5], comfortable: ['trust', 0.5], reassure: ['trust', 0.5], protect: ['trust', 0.6],
  care: ['trust', 0.5], caring: ['trust', 0.6], nurture: ['trust', 0.6], bond: ['trust', 0.6],
  connect: ['trust', 0.5], connection: ['trust', 0.5], together: ['trust', 0.4], team: ['trust', 0.4],
  partner: ['trust', 0.5], friendship: ['trust', 0.6], friend: ['trust', 0.5], ally: ['trust', 0.6],
  cooperate: ['trust', 0.5], collaborate: ['trust', 0.5], unity: ['trust', 0.6], harmony: ['trust', 0.6],

  // ── FEAR ──
  afraid: ['fear', 0.7], fear: ['fear', 0.7], scared: ['fear', 0.7], frightened: ['fear', 0.8],
  terrified: ['fear', 0.95], horrified: ['fear', 0.9], petrified: ['fear', 0.9], panic: ['fear', 0.9],
  panicking: ['fear', 0.9], anxious: ['fear', 0.6], anxiety: ['fear', 0.6], nervous: ['fear', 0.5],
  worried: ['fear', 0.5], worry: ['fear', 0.5], worrying: ['fear', 0.5], dread: ['fear', 0.8],
  dreading: ['fear', 0.8], uneasy: ['fear', 0.4], apprehensive: ['fear', 0.5], tense: ['fear', 0.5],
  stressed: ['fear', 0.5], stress: ['fear', 0.5], overwhelmed: ['fear', 0.7], threatened: ['fear', 0.7],
  insecure: ['fear', 0.5], vulnerable: ['fear', 0.5], helpless: ['fear', 0.7], powerless: ['fear', 0.7],
  trapped: ['fear', 0.7], cornered: ['fear', 0.7], paranoid: ['fear', 0.7], suspicious: ['fear', 0.5],
  creepy: ['fear', 0.5], eerie: ['fear', 0.5], spooky: ['fear', 0.4], haunted: ['fear', 0.6],
  nightmare: ['fear', 0.8], horror: ['fear', 0.8], terror: ['fear', 0.9], alarmed: ['fear', 0.6],
  startled: ['fear', 0.5], shaky: ['fear', 0.5], trembling: ['fear', 0.6], sweating: ['fear', 0.5],
  phobia: ['fear', 0.7], timid: ['fear', 0.4], cowardly: ['fear', 0.5], flinch: ['fear', 0.5],
  wary: ['fear', 0.4], cautious: ['fear', 0.3], hesitant: ['fear', 0.3], uncertain: ['fear', 0.4],
  doubt: ['fear', 0.4], doubtful: ['fear', 0.4],

  // ── SURPRISE ──
  surprised: ['surprise', 0.6], surprising: ['surprise', 0.5], shock: ['surprise', 0.8],
  shocked: ['surprise', 0.8], astonished: ['surprise', 0.8], amazed: ['surprise', 0.7],
  stunned: ['surprise', 0.8], bewildered: ['surprise', 0.6], baffled: ['surprise', 0.6],
  unexpected: ['surprise', 0.6], suddenly: ['surprise', 0.5], abrupt: ['surprise', 0.5],
  whoa: ['surprise', 0.6], wow: ['surprise', 0.6], omg: ['surprise', 0.7], unbelievable: ['surprise', 0.7],
  incredible: ['surprise', 0.6], remarkable: ['surprise', 0.5], extraordinary: ['surprise', 0.6],
  miracle: ['surprise', 0.8], wonder: ['surprise', 0.6], wondering: ['surprise', 0.4],
  curious: ['surprise', 0.4], curiosity: ['surprise', 0.4], peculiar: ['surprise', 0.4],
  strange: ['surprise', 0.4], weird: ['surprise', 0.4], odd: ['surprise', 0.3], bizarre: ['surprise', 0.5],
  mystified: ['surprise', 0.6], perplexed: ['surprise', 0.5], confused: ['surprise', 0.4],
  speechless: ['surprise', 0.7], awestruck: ['surprise', 0.8], dumbfounded: ['surprise', 0.7],
  flabbergasted: ['surprise', 0.8], revelation: ['surprise', 0.7], epiphany: ['surprise', 0.8],
  discover: ['surprise', 0.4], discovered: ['surprise', 0.5], realize: ['surprise', 0.4],
  realized: ['surprise', 0.5], turns: ['surprise', 0.3], twist: ['surprise', 0.5],

  // ── SADNESS ──
  sad: ['sadness', 0.6], sadness: ['sadness', 0.6], unhappy: ['sadness', 0.6], miserable: ['sadness', 0.8],
  depressed: ['sadness', 0.8], depression: ['sadness', 0.8], melancholy: ['sadness', 0.7],
  gloomy: ['sadness', 0.6], somber: ['sadness', 0.5], bleak: ['sadness', 0.6], dreary: ['sadness', 0.5],
  hopeless: ['sadness', 0.8], despair: ['sadness', 0.9], desperate: ['sadness', 0.8],
  heartbroken: ['sadness', 0.9], heartbreak: ['sadness', 0.9], grief: ['sadness', 0.9],
  grieving: ['sadness', 0.9], mourn: ['sadness', 0.8], mourning: ['sadness', 0.8], loss: ['sadness', 0.7],
  lost: ['sadness', 0.5], miss: ['sadness', 0.5], missing: ['sadness', 0.5], lonely: ['sadness', 0.6],
  loneliness: ['sadness', 0.7], alone: ['sadness', 0.5], isolated: ['sadness', 0.6],
  abandoned: ['sadness', 0.8], neglected: ['sadness', 0.7], rejected: ['sadness', 0.7],
  cry: ['sadness', 0.6], crying: ['sadness', 0.7], tears: ['sadness', 0.6], weep: ['sadness', 0.7],
  weeping: ['sadness', 0.7], sob: ['sadness', 0.8], sobbing: ['sadness', 0.8],
  disappointed: ['sadness', 0.5], disappointment: ['sadness', 0.5], regret: ['sadness', 0.6],
  remorse: ['sadness', 0.7], sorry: ['sadness', 0.4], sorrow: ['sadness', 0.7], sorrowful: ['sadness', 0.7],
  painful: ['sadness', 0.6], pain: ['sadness', 0.6], hurt: ['sadness', 0.6], hurting: ['sadness', 0.6],
  suffering: ['sadness', 0.7], ache: ['sadness', 0.5], aching: ['sadness', 0.5],
  empty: ['sadness', 0.6], hollow: ['sadness', 0.6], numb: ['sadness', 0.6], defeated: ['sadness', 0.7],
  broken: ['sadness', 0.7], shattered: ['sadness', 0.8], crushed: ['sadness', 0.8],
  down: ['sadness', 0.3], blue: ['sadness', 0.4], low: ['sadness', 0.3], grim: ['sadness', 0.5],
  wistful: ['sadness', 0.4], nostalgic: ['sadness', 0.4], bittersweet: ['sadness', 0.5],
  forlorn: ['sadness', 0.7], desolate: ['sadness', 0.8], anguish: ['sadness', 0.9],
  disheartened: ['sadness', 0.6], crestfallen: ['sadness', 0.6], woeful: ['sadness', 0.7],

  // ── DISGUST ──
  disgusted: ['disgust', 0.7], disgusting: ['disgust', 0.8], gross: ['disgust', 0.6],
  revolting: ['disgust', 0.8], repulsive: ['disgust', 0.8], repelled: ['disgust', 0.7],
  nauseating: ['disgust', 0.7], nauseous: ['disgust', 0.6], sick: ['disgust', 0.5],
  sickening: ['disgust', 0.7], vile: ['disgust', 0.8], foul: ['disgust', 0.7], nasty: ['disgust', 0.6],
  awful: ['disgust', 0.6], terrible: ['disgust', 0.6], horrible: ['disgust', 0.7], dreadful: ['disgust', 0.6],
  appalling: ['disgust', 0.7], abhorrent: ['disgust', 0.8], loathe: ['disgust', 0.8],
  loathing: ['disgust', 0.8], hate: ['disgust', 0.7], hatred: ['disgust', 0.8], detest: ['disgust', 0.8],
  despise: ['disgust', 0.8], contempt: ['disgust', 0.7], scorn: ['disgust', 0.6], disdain: ['disgust', 0.6],
  repugnant: ['disgust', 0.8], abominable: ['disgust', 0.8], offensive: ['disgust', 0.6],
  unpleasant: ['disgust', 0.4], distasteful: ['disgust', 0.5], yuck: ['disgust', 0.5],
  ugh: ['disgust', 0.5], eww: ['disgust', 0.5], cringe: ['disgust', 0.5], cringeworthy: ['disgust', 0.6],
  toxic: ['disgust', 0.6], corrupt: ['disgust', 0.6], rotten: ['disgust', 0.6], putrid: ['disgust', 0.7],
  filthy: ['disgust', 0.6], dirty: ['disgust', 0.4], sleazy: ['disgust', 0.6], slimy: ['disgust', 0.5],
  wretched: ['disgust', 0.7], pathetic: ['disgust', 0.5], shameful: ['disgust', 0.6],
  embarrassing: ['disgust', 0.5], humiliating: ['disgust', 0.7], degrading: ['disgust', 0.7],

  // ── ANGER ──
  angry: ['anger', 0.7], anger: ['anger', 0.7], mad: ['anger', 0.6], furious: ['anger', 0.9],
  enraged: ['anger', 0.9], outraged: ['anger', 0.8], livid: ['anger', 0.9], irate: ['anger', 0.8],
  infuriated: ['anger', 0.9], seething: ['anger', 0.8], fuming: ['anger', 0.8], raging: ['anger', 0.9],
  rage: ['anger', 0.9], wrath: ['anger', 0.9], hostile: ['anger', 0.7], aggressive: ['anger', 0.7],
  violent: ['anger', 0.8], fierce: ['anger', 0.7], irritated: ['anger', 0.5], annoyed: ['anger', 0.4],
  annoying: ['anger', 0.4], frustrated: ['anger', 0.5], frustrating: ['anger', 0.5],
  frustration: ['anger', 0.5], exasperated: ['anger', 0.6], agitated: ['anger', 0.5],
  provoked: ['anger', 0.6], resentful: ['anger', 0.6], resentment: ['anger', 0.7],
  bitter: ['anger', 0.5], bitterness: ['anger', 0.6], spite: ['anger', 0.6], spiteful: ['anger', 0.6],
  vengeful: ['anger', 0.7], revenge: ['anger', 0.7], grudge: ['anger', 0.6],
  indignant: ['anger', 0.6], offended: ['anger', 0.5], insulted: ['anger', 0.6],
  betrayed: ['anger', 0.7], betrayal: ['anger', 0.8], unfair: ['anger', 0.5], injustice: ['anger', 0.7],
  bullshit: ['anger', 0.7], damn: ['anger', 0.5], hell: ['anger', 0.4], crap: ['anger', 0.4],
  stupid: ['anger', 0.5], idiot: ['anger', 0.6], ridiculous: ['anger', 0.5], absurd: ['anger', 0.5],
  unacceptable: ['anger', 0.6], intolerable: ['anger', 0.7], outrageous: ['anger', 0.7],
  fed: ['anger', 0.3], sick: ['anger', 0.3], tired: ['anger', 0.3], enough: ['anger', 0.3],

  // ── ANTICIPATION ──
  anticipate: ['anticipation', 0.6], expect: ['anticipation', 0.5], expecting: ['anticipation', 0.5],
  hope: ['anticipation', 0.6], hoping: ['anticipation', 0.6], hopeful: ['anticipation', 0.6],
  wish: ['anticipation', 0.5], wishing: ['anticipation', 0.5], dream: ['anticipation', 0.6],
  dreaming: ['anticipation', 0.6], aspire: ['anticipation', 0.6], ambition: ['anticipation', 0.6],
  ambitious: ['anticipation', 0.6], eager: ['anticipation', 0.6], eagerly: ['anticipation', 0.6],
  excited: ['anticipation', 0.6], excitement: ['anticipation', 0.7], looking: ['anticipation', 0.3],
  forward: ['anticipation', 0.3], plan: ['anticipation', 0.4], planning: ['anticipation', 0.5],
  prepare: ['anticipation', 0.4], preparing: ['anticipation', 0.5], ready: ['anticipation', 0.4],
  wait: ['anticipation', 0.4], waiting: ['anticipation', 0.4], soon: ['anticipation', 0.4],
  tomorrow: ['anticipation', 0.4], future: ['anticipation', 0.5], next: ['anticipation', 0.3],
  goal: ['anticipation', 0.5], goals: ['anticipation', 0.5], target: ['anticipation', 0.4],
  vision: ['anticipation', 0.5], imagine: ['anticipation', 0.5], imagining: ['anticipation', 0.5],
  possibilities: ['anticipation', 0.5], potential: ['anticipation', 0.5], opportunity: ['anticipation', 0.5],
  promising: ['anticipation', 0.5], prospect: ['anticipation', 0.5], explore: ['anticipation', 0.4],
  adventure: ['anticipation', 0.6], journey: ['anticipation', 0.5], quest: ['anticipation', 0.6],
  pursue: ['anticipation', 0.5], chase: ['anticipation', 0.5], strive: ['anticipation', 0.6],
  build: ['anticipation', 0.4], building: ['anticipation', 0.4], create: ['anticipation', 0.5],
  creating: ['anticipation', 0.5], start: ['anticipation', 0.4], begin: ['anticipation', 0.4],
  beginning: ['anticipation', 0.5], launch: ['anticipation', 0.5], new: ['anticipation', 0.3],
  change: ['anticipation', 0.4], grow: ['anticipation', 0.4], growing: ['anticipation', 0.5],
  progress: ['anticipation', 0.5], momentum: ['anticipation', 0.6], driven: ['anticipation', 0.6],
  motivated: ['anticipation', 0.6], determined: ['anticipation', 0.6], focused: ['anticipation', 0.5],
  resolute: ['anticipation', 0.6], committed: ['anticipation', 0.5],
  curious: ['anticipation', 0.4], wonder: ['anticipation', 0.5], intrigued: ['anticipation', 0.5],
  yearning: ['anticipation', 0.6], longing: ['anticipation', 0.6], crave: ['anticipation', 0.6],
  hunger: ['anticipation', 0.5], thirst: ['anticipation', 0.5], itch: ['anticipation', 0.4],
  restless: ['anticipation', 0.5], impatient: ['anticipation', 0.5], countdown: ['anticipation', 0.5],

  // ── Additional coverage ──
  peaceful: ['joy', 0.4], serene: ['joy', 0.5], tranquil: ['joy', 0.5],
  cozy: ['trust', 0.4], wholesome: ['trust', 0.5], tender: ['trust', 0.5],
};

const NEGATORS = new Set([
  'not', "n't", 'no', 'never', 'neither', 'nor', 'nothing',
  'nowhere', 'nobody', 'hardly', 'barely', 'scarcely', "don't",
  "doesn't", "didn't", "won't", "wouldn't", "couldn't", "shouldn't",
  "isn't", "aren't", "wasn't", "weren't", "can't", "cannot"
]);

const INTENSIFIERS = {
  very: 1.4, extremely: 1.6, incredibly: 1.5, really: 1.3,
  absolutely: 1.5, utterly: 1.5, completely: 1.4, totally: 1.4,
  deeply: 1.4, profoundly: 1.5, immensely: 1.5, terribly: 1.4,
  awfully: 1.3, seriously: 1.3, genuinely: 1.2, truly: 1.3,
  especially: 1.3, particularly: 1.2, remarkably: 1.3, exceptionally: 1.4,
  wildly: 1.4, insanely: 1.5, ridiculously: 1.4, unbelievably: 1.5,
  so: 1.2, such: 1.2, quite: 1.1, rather: 1.1, pretty: 1.1,
  super: 1.3, mega: 1.4, ultra: 1.4,
};

const DIMINISHERS = {
  slightly: 0.6, somewhat: 0.7, a_bit: 0.7, a_little: 0.7,
  kind_of: 0.6, sort_of: 0.6, mildly: 0.6, faintly: 0.5,
  barely: 0.4, hardly: 0.4, marginally: 0.5,
};

const HEDGES = new Set([
  'maybe', 'perhaps', 'possibly', 'probably', 'might', 'could',
  'seems', 'apparently', 'supposedly', 'allegedly', 'arguably',
  'presumably', 'theoretically', 'potentially', 'conceivably',
  'i guess', 'i think', 'i suppose', 'i feel like', 'sort of',
  'kind of', 'more or less', 'in a way', 'to some extent',
  'not sure', 'not certain', 'hard to say', 'who knows',
  'i wonder', 'i mean', 'you know', 'like',
]);

// Opposite emotion pairs for negation
const OPPOSITES = {
  joy: 'sadness', sadness: 'joy',
  trust: 'disgust', disgust: 'trust',
  fear: 'anger', anger: 'fear',
  surprise: 'anticipation', anticipation: 'surprise',
};

function tokenize(text) {
  return text.toLowerCase()
    .replace(/['']/g, "'")
    .replace(/[^\w\s'-]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 0);
}

function analyzeText(text, keystrokeTimestamps) {
  const tokens = tokenize(text);
  const scores = {};
  Object.keys(EMOTIONS).forEach(e => scores[e] = 0);
  let totalWeight = 0;

  // Multi-phrase hedge detection
  const lowerText = text.toLowerCase();
  let hedgeCount = 0;
  HEDGES.forEach(hedge => {
    const re = new RegExp('\\b' + hedge.replace(/\s+/g, '\\s+') + '\\b', 'g');
    const matches = lowerText.match(re);
    if (matches) hedgeCount += matches.length;
  });

  // Walk tokens with lookahead/lookbehind for negation and intensifiers
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const entry = LEXICON[token];
    if (!entry) continue;

    let [emotion, intensity] = entry;
    let negated = false;
    let multiplier = 1;

    // Check previous 1-3 tokens for negators and intensifiers
    for (let j = Math.max(0, i - 3); j < i; j++) {
      const prev = tokens[j];
      if (NEGATORS.has(prev) || NEGATORS.has(prev.replace("'", "'"))) {
        negated = true;
      }
      if (INTENSIFIERS[prev]) {
        multiplier = Math.max(multiplier, INTENSIFIERS[prev]);
      }
      if (DIMINISHERS[prev]) {
        multiplier = Math.min(multiplier, DIMINISHERS[prev]);
      }
    }

    // Also check contractions attached to the word
    if (i > 0) {
      const combined = tokens[i - 1] + " " + token;
      // "not happy" etc
    }

    const finalIntensity = Math.min(1, intensity * multiplier);
    const targetEmotion = negated ? (OPPOSITES[emotion] || emotion) : emotion;

    scores[targetEmotion] += finalIntensity;
    totalWeight += finalIntensity;
  }

  // Normalize scores to proportions
  const proportions = {};
  if (totalWeight > 0) {
    Object.keys(scores).forEach(e => {
      proportions[e] = scores[e] / totalWeight;
    });
  } else {
    // No emotion words found — neutral
    Object.keys(scores).forEach(e => {
      proportions[e] = 1 / 8;
    });
  }

  // Energy analysis
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const avgSentenceLength = sentences.length > 0
    ? sentences.reduce((sum, s) => sum + s.trim().split(/\s+/).length, 0) / sentences.length
    : 0;
  const exclamationCount = (text.match(/!/g) || []).length;
  const capsRatio = text.length > 0
    ? (text.match(/[A-Z]/g) || []).length / Math.max(1, (text.match(/[a-zA-Z]/g) || []).length)
    : 0;
  const questionCount = (text.match(/\?/g) || []).length;

  // Energy score 0-1: longer sentences = higher, more ! = higher, more CAPS = higher
  let energy = 0;
  energy += Math.min(1, avgSentenceLength / 20) * 0.4; // sentence length contribution
  energy += Math.min(1, exclamationCount / 5) * 0.3;    // exclamation contribution
  energy += Math.min(1, capsRatio * 5) * 0.2;           // caps contribution
  energy += Math.min(1, tokens.length / 100) * 0.1;     // volume contribution
  energy = Math.min(1, Math.max(0, energy));

  // Uncertainty score 0-1
  const wordCount = tokens.length || 1;
  let uncertainty = Math.min(1, (hedgeCount / wordCount) * 8);
  // Also factor in question marks
  uncertainty = Math.min(1, uncertainty + (questionCount / Math.max(1, sentences.length)) * 0.3);

  // Pace analysis from keystroke timestamps
  let paceData = [];
  if (keystrokeTimestamps && keystrokeTimestamps.length > 1) {
    const bucketSize = 5000; // 5-second buckets
    const startTime = keystrokeTimestamps[0];
    const buckets = new Map();

    keystrokeTimestamps.forEach(ts => {
      const bucket = Math.floor((ts - startTime) / bucketSize);
      buckets.set(bucket, (buckets.get(bucket) || 0) + 1);
    });

    const maxBucket = Math.floor(60000 / bucketSize); // 12 buckets for 60s
    for (let b = 0; b <= maxBucket; b++) {
      paceData.push(buckets.get(b) || 0);
    }
  }

  // Top emotions sorted by proportion
  const ranked = Object.entries(proportions)
    .sort((a, b) => b[1] - a[1])
    .map(([emotion, proportion]) => ({
      emotion,
      proportion,
      label: EMOTIONS[emotion].label,
      color: EMOTIONS[emotion].color,
    }));

  return {
    proportions,
    ranked,
    energy,
    uncertainty,
    paceData,
    wordCount: tokens.length,
    totalWeight,
    hedgeCount,
  };
}

// Export for use in other files and tests
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { analyzeText, EMOTIONS, LEXICON, NEGATORS, INTENSIFIERS };
} else {
  window.MoodAnalyzer = { analyzeText, EMOTIONS, LEXICON };
}
