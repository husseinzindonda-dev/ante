# Ante

A daily trivia game where you bet on what you know.

Every day there are six categories with six questions each. Before each category you place a chip from 6 to 1, and each chip can be used once. You type your answers with 30 seconds per question and unlimited guesses. Wordle-style letter colors help you close in on the answer. Right answers score 10 on the first guess, 7 on the second, and 5 after that, multiplied by your chip. The best possible day is 1,260 points.

## How it works

- **Daily:** a new puzzle every midnight (local time), numbered from launch day (#1 = 30 Nov 2026). Everyone gets the same questions on the same date. You get one play per day; progress is saved, so refreshing resumes where you left off, and an expired timer still counts as expired.
- **Endless:** random questions from the bank whenever you want more. Today's Daily questions are left out, and Endless games don't count toward stats.
- **Stats:** games played, current and max streak, average, best, and a chart of your Daily scores. Everything is saved in your browser (localStorage). There are no accounts and no server yet.

Live at https://husseinzindonda-dev.github.io/ante/

## Project structure

```
index.html          page markup: header, mode tabs, board, modal
css/style.css       all styles
js/questions.js     question bank: 6 categories x easy/medium/hard tiers
js/daily.js         picks the Daily (date-seeded) and Endless (random) question sets
js/store.js         saves progress, stats and settings in the browser
js/logic.js         answer matching, letter colors, scoring
js/sound.js         Web Audio sound effects
js/main.js          screens, input, timer, modals
tests/              Node tests for the logic, question bank, daily selection and streaks
```

Plain HTML, CSS and JavaScript modules, with no framework and no build step. GitHub Pages serves the repo as is.

## Adding questions

Append to a tier (`e`, `m` or `h`) in `js/questions.js`:

```js
['What is the capital of Kenya?', ['nairobi'], 'Nairobi grew from a railway depot built in 1899.'],
```

Accepted answers must be lowercase letters and digits only, with no spaces (`npm test` checks this). Each Daily uses two questions per tier and walks through the tier without repeating on back-to-back days, so a tier of N questions repeats roughly every N/2 days. More questions means a longer gap between repeats.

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
3. **Daily cycle.** Done: date-seeded Daily, Endless mode, saved progress, real local stats.
4. **Backend.** Add a database (Supabase/Postgres) holding the daily puzzles, and check answers on the server so they never reach the browser.
5. **Real players.** Accounts, streaks, stats, and percentiles calculated from that day's actual scores.
6. **Leagues.** Private groups with invite codes.
7. **Content pipeline.** A reviewed question bank tagged by difficulty, with a weekly difficulty curve.
