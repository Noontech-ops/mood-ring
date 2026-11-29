# Mood Ring

Type freely for 60 seconds. See what your words reveal.

**[Live Demo →](https://noontech-ops.github.io/mood-ring/)**

## What it does

You get a minute to write about anything — how your day went, what's on your mind, whatever comes out. When time's up, Mood Ring analyzes your word patterns and renders a visual mood ring based on Plutchik's wheel of emotions.

No AI. No server. Everything runs in your browser.

## How it works

- **500+ word emotion lexicon** mapped to 8 primary emotions (joy, trust, fear, surprise, sadness, disgust, anger, anticipation)
- **Negation handling** — "not happy" registers as sadness, not joy
- **Intensifier detection** — "extremely" and "very" amplify emotion scores
- **Hedge detection** — words like "maybe", "I guess", "sort of" increase uncertainty
- **Energy analysis** — sentence length, exclamation marks, and capitalization
- **Typing pace** — keystroke timestamps visualized as a sparkline
- **Canvas mood ring** — segments sized by emotion proportion, animated reveal

## Tech

Static site. Vanilla HTML, CSS, JavaScript. No dependencies. No build step. Dark-mode-first.

## Run locally

Open `index.html` in a browser. That's it.

## Run tests

```bash
node test.js
```

## License

MIT
