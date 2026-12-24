# IronIQ

Strength training with an AI coach that has read your program and your logged sets.

**[Live demo](https://iron-iq-blond.vercel.app/)**: press *Try the live demo* for a private guest account with eight weeks of sample training. No sign-up.

![The dashboard: next workout, weekly stats, volume and recent records](public/screens/dashboard.png)

| Coach | Workout |
| --- | --- |
| ![The coach proposing an exercise swap, waiting for approval](public/screens/coach.png) | <img src="public/screens/workout-mobile.png" alt="Logging a workout on a phone" width="260"> |

## What it does

- **Plan**: start from a template, build a program by hand, or have the coach draft one.
- **Train**: one tap repeats last time's set. Rest timers, notes and progress are built in, and a workout survives a reload.
- **Review**: estimated one-rep max per lift, weekly volume, muscle balance and personal records.
- **Ask**: the coach can propose changes to your program. You see each change and approve it before anything is saved.

## How it works

- **Approval before writes.** Tools that change data are declared with `needsApproval`, so the stream pauses until the user answers. The server then checks ownership again on top of row-level security. See `src/lib/ai/tools.ts` and `src/app/api/chat/route.ts`.
- **Grounded answers.** Each request carries the profile, active program, recent volume, records and last workout, plus passages retrieved from a small knowledge base with pgvector. See `src/lib/ai/context.ts` and `src/lib/ai/retrieval.ts`.
- **Isolated demos.** Each visitor gets an anonymous Supabase user, seeded through the same row-level security rules as everyone else. See `src/lib/demo/seed.ts`.

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Supabase, the Vercel AI SDK and Gemini.

## Run it locally

1. Create a [Supabase](https://supabase.com) project and run the files in `supabase/migrations` in order.
2. In Supabase, turn on **anonymous sign-ins** (Authentication settings). The demo needs it. Google sign-in is optional.
3. Copy `.env.local.example` to `.env.local` and fill in the keys.
4. Install and start:

```bash
npm install
npm run ingest-kb   # optional: loads the coach's knowledge base
npm run dev         # http://localhost:3000
```

Other commands: `npm run build`, `npm run lint`.
