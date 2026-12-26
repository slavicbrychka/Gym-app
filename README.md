# Gym-app

A tap-only habit and gym tracker for phones.

```bash
npm install
npm run dev      # develop
npm run build    # one self-contained dist/index.html
```

- `src/store.ts`: all data and tap actions, saved to the browser on every tap
- `src/sync.ts`: optional sync to private storage when run as a Claude artifact
- `src/data/sample.ts`: sample habits and workouts
- `src/screens/`: Today and Setup

Before adding a feature, ask whether it adds work to a normal day. If it does, leave it out.

`src/types`, `src/data/exercises.ts`, `muscles.ts` and `defaultSplits.ts` are from the first
version of the app and are kept for the upcoming split picker and soreness map.
