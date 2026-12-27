# Gym-app

A tap-only habit and gym tracker for phones.

```bash
npm install
npm run dev      # develop
npm run build    # one self-contained dist/index.html, without accounts
npm run build:site   # the public website with accounts and friends, in dist-site/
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
- `src/online.ts`: accounts, syncing and friends on the public website
- `src/share.ts`: what friends see of a day
- `supabase/schema.sql`: the database behind it. Run it in a Supabase project's SQL editor; it is safe to run again
- `src/screens/`: Today, Progress and Setup

## Public website

`build:site` needs the Supabase project's address and publishable key, in `.env.site`. Both are meant to be public.
Never put the secret or `service_role` key there.

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_KEY=<publishable key>
```

Before adding a feature, ask whether it adds work to a normal day. If it does, leave it out.
