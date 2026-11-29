// Main app — timer, UI state, example texts, keystroke tracking

(function () {
  'use strict';

  const DURATION = 60; // seconds
  let timerInterval = null;
  let secondsLeft = DURATION;
  let keystrokeTimestamps = [];
  let isRunning = false;
  let isRevealed = false;

  const EXAMPLES = [
    {
      title: 'A good day',
      text: `Today was really wonderful. I woke up early and the sun was streaming through the windows. Had a great coffee, walked the dog, and felt genuinely content for the first time in weeks. I'm excited about the project I'm starting tomorrow — there's so much potential and I can't wait to dive in. The team has been incredibly supportive and I feel like we're building something meaningful together. Even the small things felt bright today. I laughed at a silly joke, enjoyed my lunch, and had a surprisingly productive afternoon. Life isn't perfect but today it felt pretty close to it.`
    },
    {
      title: 'Stressed out',
      text: `I'm so overwhelmed right now. The deadline is tomorrow and I'm nowhere near done. My boss keeps piling on more work and I can barely keep up with what I already have. I'm worried I'm going to disappoint everyone. Maybe I should have said something earlier but I was afraid of looking incompetent. The anxiety is making it hard to focus which just makes everything worse. I couldn't sleep last night, kept tossing and turning, thinking about all the things that could go wrong. I hate this feeling of being trapped. I need to find a way out of this cycle but I'm not sure how. I guess I'll just push through somehow.`
    },
    {
      title: 'Mixed feelings',
      text: `I don't really know how I feel today. Part of me is happy because I got the promotion I've been working toward, but another part feels guilty about leaving my old team behind. They were like family. I'm excited about the new challenge but also terrified I won't be good enough. My partner was so proud when I told them, which made me feel loved and grateful. But then I called my mom and she barely reacted, which kind of hurt. It's strange how one piece of good news can stir up so many different emotions. I suppose that's just life — complicated and beautiful and frustrating all at once.`
    }
  ];

  // DOM elements
  const textarea = document.getElementById('input-text');
  const timerDisplay = document.getElementById('timer');
  const timerRing = document.getElementById('timer-ring');
  const startBtn = document.getElementById('start-btn');
  const revealBtn = document.getElementById('reveal-btn');
  const resetBtn = document.getElementById('reset-btn');
  const examplesContainer = document.getElementById('examples');
  const writingPhase = document.getElementById('writing-phase');
  const resultPhase = document.getElementById('result-phase');
  const moodCanvas = document.getElementById('mood-canvas');
  const paceCanvas = document.getElementById('pace-canvas');
  const profileCard = document.getElementById('profile-card');
  const wordCountDisplay = document.getElementById('word-count');

  // Timer ring setup
  const RING_CIRCUMFERENCE = 2 * Math.PI * 44; // radius 44 from SVG
  if (timerRing) {
    timerRing.style.strokeDasharray = RING_CIRCUMFERENCE;
    timerRing.style.strokeDashoffset = 0;
  }

  function init() {
    renderExamples();
    startBtn.addEventListener('click', startWriting);
    revealBtn.addEventListener('click', reveal);
    resetBtn.addEventListener('click', reset);
    textarea.addEventListener('keydown', onKeystroke);
    textarea.addEventListener('input', updateWordCount);
  }

  function renderExamples() {
    EXAMPLES.forEach((ex, i) => {
      const btn = document.createElement('button');
      btn.className = 'example-btn';
      btn.textContent = ex.title;
      btn.addEventListener('click', () => runExample(i));
      examplesContainer.appendChild(btn);
    });
  }

  function runExample(index) {
    const ex = EXAMPLES[index];
    // Simulate keystroke timestamps spread over 60s
    const words = ex.text.split(/\s+/);
    keystrokeTimestamps = [];
    const charsTotal = ex.text.length;
    for (let i = 0; i < charsTotal; i++) {
      keystrokeTimestamps.push((i / charsTotal) * 58000 + Math.random() * 800);
    }

    textarea.value = ex.text;
    updateWordCount();
    doReveal();
  }

  function startWriting() {
    isRunning = true;
    secondsLeft = DURATION;
    keystrokeTimestamps = [];
    textarea.value = '';
    textarea.disabled = false;
    textarea.focus();

    startBtn.classList.add('hidden');
    revealBtn.classList.remove('hidden');
    examplesContainer.classList.add('hidden');
    document.getElementById('examples-label').classList.add('hidden');

    updateTimerDisplay();
    timerInterval = setInterval(tick, 1000);
    updateWordCount();
  }

  function tick() {
    secondsLeft--;
    updateTimerDisplay();

    if (secondsLeft <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      reveal();
    }
  }

  function updateTimerDisplay() {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    timerDisplay.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

    // Update ring
    const fraction = secondsLeft / DURATION;
    if (timerRing) {
      timerRing.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - fraction);
    }

    // Color shift in last 10s
    if (secondsLeft <= 10) {
      timerDisplay.classList.add('urgent');
    } else {
      timerDisplay.classList.remove('urgent');
    }
  }

  function onKeystroke(e) {
    if (!isRunning) return;
    keystrokeTimestamps.push(performance.now());
  }

  function updateWordCount() {
    const words = textarea.value.trim().split(/\s+/).filter(w => w.length > 0);
    wordCountDisplay.textContent = words.length + ' word' + (words.length !== 1 ? 's' : '');
  }

  function reveal() {
    if (isRevealed) return;
    if (textarea.value.trim().length < 10) {
      textarea.setAttribute('placeholder', 'Write a bit more first...');
      return;
    }
    doReveal();
  }

  function doReveal() {
    isRevealed = true;
    isRunning = false;
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    textarea.disabled = true;

    const analysis = MoodAnalyzer.analyzeText(textarea.value, keystrokeTimestamps);

    // Transition
    writingPhase.classList.add('fade-out');
    setTimeout(() => {
      writingPhase.classList.add('hidden');
      resultPhase.classList.remove('hidden');
      resultPhase.classList.add('fade-in');

      // Animate the mood ring
      MoodVisualizer.animateReveal(moodCanvas, analysis, () => {
        // Draw pace sparkline after ring completes
        MoodVisualizer.drawPaceSparkline(paceCanvas, analysis.paceData);
      });

      // Build profile card
      renderProfile(analysis);
    }, 400);
  }

  function renderProfile(analysis) {
    const top3 = analysis.ranked.slice(0, 3);

    let html = '<h3>Mood Profile</h3>';
    html += '<div class="emotion-bars">';
    top3.forEach(em => {
      const pct = Math.round(em.proportion * 100);
      html += `
        <div class="emotion-row">
          <span class="emotion-label" style="color:${em.color}">${em.label}</span>
          <div class="emotion-bar-track">
            <div class="emotion-bar-fill" style="width:${pct}%;background:${em.color}"></div>
          </div>
          <span class="emotion-pct">${pct}%</span>
        </div>`;
    });
    html += '</div>';

    // Energy meter
    const energyPct = Math.round(analysis.energy * 100);
    html += `
      <div class="metric-row">
        <span class="metric-label">Energy</span>
        <div class="metric-bar-track">
          <div class="metric-bar-fill energy-fill" style="width:${energyPct}%"></div>
        </div>
        <span class="metric-value">${energyLabel(analysis.energy)}</span>
      </div>`;

    // Uncertainty meter
    const uncPct = Math.round(analysis.uncertainty * 100);
    html += `
      <div class="metric-row">
        <span class="metric-label">Uncertainty</span>
        <div class="metric-bar-track">
          <div class="metric-bar-fill uncertainty-fill" style="width:${uncPct}%"></div>
        </div>
        <span class="metric-value">${uncertaintyLabel(analysis.uncertainty)}</span>
      </div>`;

    // Stats
    html += `
      <div class="stats-row">
        <span>${analysis.wordCount} words</span>
        <span>${analysis.hedgeCount} hedge${analysis.hedgeCount !== 1 ? 's' : ''}</span>
        <span>${Math.round(analysis.totalWeight * 10) / 10} emotional weight</span>
      </div>`;

    profileCard.innerHTML = html;

    // Animate bars in
    requestAnimationFrame(() => {
      profileCard.querySelectorAll('.emotion-bar-fill, .metric-bar-fill').forEach(bar => {
        const target = bar.style.width;
        bar.style.width = '0%';
        requestAnimationFrame(() => {
          bar.style.transition = 'width 0.8s cubic-bezier(0.22, 1, 0.36, 1)';
          bar.style.width = target;
        });
      });
    });
  }

  function energyLabel(v) {
    if (v > 0.75) return 'High';
    if (v > 0.5) return 'Moderate';
    if (v > 0.25) return 'Calm';
    return 'Low';
  }

  function uncertaintyLabel(v) {
    if (v > 0.6) return 'Very hedged';
    if (v > 0.35) return 'Cautious';
    if (v > 0.15) return 'Some doubt';
    return 'Decisive';
  }

  function reset() {
    isRevealed = false;
    isRunning = false;
    secondsLeft = DURATION;
    keystrokeTimestamps = [];
    textarea.value = '';
    textarea.disabled = false;
    textarea.setAttribute('placeholder', "What's on your mind? Start typing...");

    MoodVisualizer.destroy();

    resultPhase.classList.add('hidden');
    resultPhase.classList.remove('fade-in');
    writingPhase.classList.remove('hidden', 'fade-out');

    startBtn.classList.remove('hidden');
    revealBtn.classList.add('hidden');
    examplesContainer.classList.remove('hidden');
    document.getElementById('examples-label').classList.remove('hidden');

    timerDisplay.textContent = '1:00';
    timerDisplay.classList.remove('urgent');
    if (timerRing) timerRing.style.strokeDashoffset = 0;
    wordCountDisplay.textContent = '0 words';
    profileCard.innerHTML = '';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
