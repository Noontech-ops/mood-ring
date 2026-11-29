// Tests for the mood-ring analyzer
const { analyzeText, LEXICON, NEGATORS, INTENSIFIERS } = require('./analyzer.js');

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.error(`  ✗ ${label}`);
  }
}

function assertTopEmotion(text, expected, label) {
  const result = analyzeText(text, []);
  const top = result.ranked[0].emotion;
  assert(top === expected, `${label} → top emotion: ${top} (expected ${expected})`);
}

function assertRange(value, min, max, label) {
  assert(value >= min && value <= max, `${label}: ${value.toFixed(3)} in [${min}, ${max}]`);
}

// ── Lexicon coverage ──
console.log('\nLexicon coverage:');
const emotionCounts = {};
Object.values(LEXICON).forEach(([e]) => emotionCounts[e] = (emotionCounts[e] || 0) + 1);
const totalWords = Object.keys(LEXICON).length;
assert(totalWords >= 500, `Lexicon has ${totalWords} words (need ≥500)`);
Object.keys(emotionCounts).forEach(e => {
  assert(emotionCounts[e] >= 30, `${e}: ${emotionCounts[e]} words (need ≥30 per emotion)`);
});

// ── Emotion detection ──
console.log('\nEmotion detection:');
assertTopEmotion('I am so happy and joyful today, everything is wonderful', 'joy', 'Happy text');
assertTopEmotion('I am terrified and anxious about what might happen', 'fear', 'Fearful text');
assertTopEmotion('This is disgusting and revolting, I hate it', 'disgust', 'Disgusted text');
assertTopEmotion('I am furious and outraged at this injustice', 'anger', 'Angry text');
assertTopEmotion('I feel so sad and lonely, everything is hopeless', 'sadness', 'Sad text');
assertTopEmotion('I trust and believe in this team completely', 'trust', 'Trust text');
assertTopEmotion('I was shocked and stunned by the revelation', 'surprise', 'Surprised text');
assertTopEmotion('I am eager and excited about the future plans', 'anticipation', 'Anticipation text');

// ── Negation handling ──
console.log('\nNegation handling:');
const negResult = analyzeText('I am not happy at all', []);
assert(negResult.ranked[0].emotion === 'sadness',
  `"not happy" → top: ${negResult.ranked[0].emotion} (expected sadness)`);

const negResult2 = analyzeText('I am not afraid', []);
assert(negResult2.ranked[0].emotion === 'anger',
  `"not afraid" → top: ${negResult2.ranked[0].emotion} (expected anger, fear's opposite)`);

// ── Intensifier handling ──
console.log('\nIntensifier handling:');
const baseResult = analyzeText('I feel happy', []);
const intensified = analyzeText('I feel extremely happy', []);
assert(intensified.totalWeight > baseResult.totalWeight,
  `"extremely happy" weight (${intensified.totalWeight.toFixed(2)}) > "happy" (${baseResult.totalWeight.toFixed(2)})`);

// ── Energy analysis ──
console.log('\nEnergy analysis:');
const lowEnergy = analyzeText('ok. fine. sure.', []);
const highEnergy = analyzeText('THIS IS AMAZING!!! I CANNOT BELIEVE IT! WOW!!!', []);
assert(highEnergy.energy > lowEnergy.energy,
  `High energy (${highEnergy.energy.toFixed(2)}) > low (${lowEnergy.energy.toFixed(2)})`);

// ── Uncertainty (hedge) detection ──
console.log('\nUncertainty detection:');
const decisive = analyzeText('I will do this. It is the right choice. I am certain.', []);
const hedged = analyzeText('Maybe I should perhaps try this? I guess it could possibly work, sort of.', []);
assert(hedged.uncertainty > decisive.uncertainty,
  `Hedged (${hedged.uncertainty.toFixed(2)}) > decisive (${decisive.uncertainty.toFixed(2)})`);

// ── Pace data from timestamps ──
console.log('\nPace data:');
const timestamps = [];
for (let i = 0; i < 120; i++) timestamps.push(i * 500); // 2 chars per second over 60s
const paceResult = analyzeText('test word happy sad', timestamps);
assert(paceResult.paceData.length > 0, `Pace data has ${paceResult.paceData.length} buckets`);
assert(paceResult.paceData.length === 13, `Expected 13 buckets (5s each for 60s), got ${paceResult.paceData.length}`);

// ── Proportions sum to ~1 ──
console.log('\nProportions:');
const result = analyzeText('I feel happy but also a bit scared and angry', []);
const sum = Object.values(result.proportions).reduce((a, b) => a + b, 0);
assertRange(sum, 0.99, 1.01, 'Proportions sum');

// ── Empty / neutral input ──
console.log('\nEdge cases:');
const empty = analyzeText('the and but or if', []);
assert(empty.ranked.length === 8, 'Neutral text still returns 8 emotions');
assertRange(empty.ranked[0].proportion, 0.1, 0.15, 'Neutral text has even distribution');

// ── Summary ──
console.log(`\n${'─'.repeat(40)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
