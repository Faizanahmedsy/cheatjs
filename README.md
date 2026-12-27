# Billu Class

Free visual lessons for software engineers, by [Ustad Billu](https://ustadbillu.in). Live at **https://ustadbillu.in/class**.

DSA, system design, JavaScript and React, operating systems, computer networks, DBMS, OOP, AWS and AI. Every subject follows the same path: see the big picture, learn it, practise it, revise it. No sign up. Progress stays in the visitor's browser.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:9002/class
pnpm typecheck
pnpm build        # also checks the quiz, the exam papers and the visuals
```

A push to `main` goes live through Vercel.

## Where things are

| What | Where |
| --- | --- |
| Menu, subjects and their pages | `src/lib/subjects.ts` |
| Visuals: chapters you can edit | `scripts/birdseye/<series>/NN-name.js` and `scripts/birdseye/series.json` |
| Visuals: older hand-made pages | `public/visual/aiml-*`, `public/visual/backend-*`, their chapter list in `scripts/birdseye/legacy.json` |
| Interview quiz questions | `src/data/interview-quiz/<topic>.ts` |
| AWS exam papers | `src/data/exam-papers/saa-c03/` |
| DSA problems that run line by line | `src/lib/visualizer/problems-*.ts` |
| Notes (AWS, AI, system design, DSA course, CS Core) | `content/` |
| Saved progress in the browser | `src/lib/study.ts`, backup file in `src/lib/backup.ts` |

## Add a visual chapter

1. Copy a file in `scripts/birdseye/os/` and change it. A chapter has a title, 5 or 6 scenes and a few quick questions. Each scene has a simple text, a technical text, a line for the interview, a drawing and its animation. The drawing helpers are in `public/visual/engine/be-kit.js`.
2. Run `pnpm build:visuals`.

That is all. The script writes the page, and the chapter shows up by itself in the menu, the progress page, the sitemap, the search and the flashcards.

## Files made by scripts (do not edit by hand)

`public/visual/<series>/`, `public/visual/billu-chapters.js`, `src/data/visuals.json`, `src/data/visual-cards.json`, `src/data/interview-quiz/counts.json`

## Author

Made by **Faizanahmed Saiyed** (also spelled Faizan Saiyed), a software engineer from Ahmedabad, India, expert in React, Next.js and Claude Code.

- Portfolio: [faizansaiyed.in](https://faizansaiyed.in)
- LinkedIn: [faizanahmed-saiyed](https://www.linkedin.com/in/faizanahmed-saiyed/)
- GitHub: [@Faizanahmedsy](https://github.com/Faizanahmedsy)
