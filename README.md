# Ante

A daily trivia game where you bet on what you know.

Every day there are six categories with six questions each. Before each category you place a chip from 6 to 1, and each chip can be used once. You type your answers with 30 seconds per question and unlimited guesses. Wordle-style letter colors help you close in on the answer. Right answers score 10 on the first guess, 7 on the second, and 5 after that, multiplied by your chip. The best possible day is 1,260 points.

## Current status

Live at https://husseinzindonda-dev.github.io/ante/

The questions, percentiles, league and stats are sample data, and answers are checked in the browser.

## Project structure

```
index.html          page markup
css/style.css       all styles
js/questions.js     today's question set (prompt, accepted answers, fun fact)
js/logic.js         pure game logic: answer matching, letter colors, scoring, percentiles
js/sound.js         Web Audio sound effects
js/main.js          screens, input, timer and state
tests/              Node tests for js/logic.js and the question set
```

Plain HTML, CSS and JavaScript modules, with no framework and no build step. GitHub Pages serves the repo as is.

## Run locally

The JavaScript uses ES modules, so open the game through a local server instead of double-clicking `index.html`:

```bash
npm start        # serves the folder at http://localhost:3000
npm test         # runs the logic and question tests (Node 18+)
```

## Deploy

Every push to `main` redeploys GitHub Pages automatically within a minute or two.

## Roadmap

1. **Static deploy.** Done.
2. **Project structure.** Done: split into plain JS modules with tests.
3. **Backend.** Add a database (Supabase/Postgres) holding the daily puzzles, and check answers on the server so they never reach the browser.
4. **Real players.** Accounts, streaks, stats, and percentiles calculated from that day's actual scores.
5. **Leagues.** Private groups with invite codes.
6. **Content pipeline.** A reviewed question bank tagged by difficulty, with a weekly difficulty curve.
