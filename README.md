# Gym-app

A tap-only habit and gym tracker for phones.

```bash
npm install
npm run dev      # develop
npm run build    # one self-contained dist/index.html
```

- `src/store.ts`: all data and tap actions, saved to the browser on every tap
- `src/sync.ts`: optional sync to private storage when run as a Claude artifact
- `src/data/habits.ts`: common habits
- `src/data/workouts.ts`: exercises and ready-made splits
- `src/data/sports.ts`, `src/data/body.ts`, `src/data/figure.ts`: sports, body spots, what works them and the body drawing
- `src/data/themes.ts`: the five colors, each with a light and a dark version
- `src/look.ts`: applies the chosen color and light or dark mode
- `src/splitText.ts`: reads a workout split from typed or imported text
- `src/progress.ts`: calendar, completion and strength numbers
- `src/screens/`: Today, Progress and Setup

Before adding a feature, ask whether it adds work to a normal day. If it does, leave it out.
