# Ante

A daily trivia game where you bet on what you know.

Every day there are six categories with six questions each. Before each category you place a chip from 6 to 1, and each chip can be used once. You type your answers with 30 seconds per question and unlimited guesses. Wordle-style letter colors help you close in on the answer. Right answers score 10 on the first guess, 7 on the second, and 5 after that, multiplied by your chip. The best possible day is 1,260 points.

## Current status

Phase 1: a single-page prototype (`index.html`). The questions, percentiles, league and stats are sample data, and answers are checked in the browser.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Roadmap

1. **Static deploy.** Put the prototype on a public URL.
2. **App structure.** Move to Next.js with components, a question bank file and tests.
3. **Backend.** Add a database (Supabase/Postgres) holding the daily puzzles, and check answers on the server so they never reach the browser.
4. **Real players.** Accounts, streaks, stats, and percentiles calculated from that day's actual scores.
5. **Leagues.** Private groups with invite codes.
6. **Content pipeline.** A reviewed question bank tagged by difficulty, with a weekly difficulty curve.
