# CLAUDE.md

**IronIQ** — AI-powered fitness tracker and coaching assistant.

## Tech Stack

Next.js 16.2.1 (App Router) · React 19.2.4 · TypeScript · Tailwind CSS 4 · shadcn/ui (base-nova) · Supabase (auth + DB) · Vercel AI SDK 6 (`ai`, `@ai-sdk/react`) · Google Gemini (`@ai-sdk/google`, model set in `lib/ai/provider.ts`) · Recharts · Zod · Lucide icons · Sonner toasts

## Commands

```bash
npm run dev             # Dev server on localhost:3000
npm run build           # Production build
npm run lint            # ESLint
npx shadcn@latest add [component]  # Add shadcn/ui component
```

## Environment

`.env.local` requires:
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `GOOGLE_GENERATIVE_AI_API_KEY` (AI coach + embeddings)
- `SUPABASE_SERVICE_ROLE_KEY` (knowledge-base ingest)

Anonymous sign-ins must be enabled in Supabase for the demo.

## Architecture

```
src/
├── app/
│   ├── page.tsx              # Landing page (uses public/screens/*.png)
│   ├── (app)/                # Signed-in routes, inside the AppNav shell
│   │   ├── dashboard/        # Home: next workout, stats, records
│   │   ├── track/            # "Train": day picker + live session tracker
│   │   ├── coach/            # AI chat (useChat)
│   │   ├── program/          # Programs, days, exercises, templates
│   │   ├── insights/         # Charts, history, session summary
│   │   └── profile/          # Profile form, guest upgrade
│   ├── (auth)/               # Login, signup, seedDemo action
│   ├── auth/callback/        # Supabase OAuth / email callback
│   └── api/chat/route.ts     # Streaming chat endpoint
├── components/
│   ├── page.tsx              # Page, PageHeader, SectionTitle, Panel
│   ├── empty-state / stat-card / confirm-dialog / editable-title / local-date
│   ├── ui/                   # shadcn/ui primitives + LinkButton, OptionGroup, Skeleton
│   ├── navigation/app-nav.tsx  # Sidebar (desktop), top bar + tabs (phone)
│   └── auth/ coach/ insights/ workout/
├── hooks/use-now.ts          # Ticking clock, hydration-safe
├── lib/
│   ├── ai/                   # provider, system-prompt, context, tools, retrieval
│   ├── demo/seed.ts          # Sample training for guest accounts
│   ├── supabase/             # Clients and queries (programs, sessions, insights, chat)
│   ├── training.ts           # Pure logic: 1RM, records, streaks, next day
│   ├── format.ts             # Volume, duration, clock, plural
│   ├── validation/actions.ts # Zod schemas for server actions
│   ├── templates/ exercises.ts rate-limit.ts utils.ts
└── middleware.ts             # Auth guard + session refresh
```

## Key Patterns

- **Auth flow:** Middleware redirects unauthed → `/login`, authed → `/dashboard` (page views only: server actions POST to the current page and must not be redirected). After signing in or out, use `window.location.assign`, not `router.push`: the router keeps pages it prefetched under the old session.
- **Current user:** use the cached `getUser()` / `getProfile()` from `lib/supabase/server.ts` in server components.
- **Supabase clients:** `client.ts` for browser, `server.ts` for RSC/actions. Cookie-based sessions.
- **Server actions:** Each feature folder has `actions.ts`. Validates with Zod (`lib/validation/actions.ts`) then `revalidatePath` + `redirect`.
- **AI chat:** `/api/chat/route.ts` streams with `streamText()`. Client uses `useChat()` from `@ai-sdk/react`. Last 10 messages sent to model; all messages persisted to `chat_messages` table via `lib/supabase/chat.ts`.
- **AI tools:** Defined in `lib/ai/tools.ts` with Zod schemas. Live tool calls arrive as `tool-<name>` parts and stored ones are replayed as `dynamic-tool`; `ToolCard` handles both. Writes use `needsApproval`, and replies are saved only once no approval is pending.
- **Exercise DB:** Static data in `lib/exercises.ts` — not in Supabase. Templates reference exercises by ID.
- **Rate limiting:** `lib/rate-limit.ts` blocks >15 AI requests/min per user (in-memory).

## Design

- Dark theme (forced) · Outfit font · OKLch color space · CSS variables in `globals.css`
- Primary: `#6f5ce8` (violet). For violet text on dark use `text-primary-tint`, which has enough contrast
- Shadow tokens: `--shadow-stripe-standard`, `--shadow-stripe-elevated`, `--shadow-stripe-deep`
- Gradient tokens: `--gradient-hero` (radial), `--gradient-accent` (linear blue→cyan)
- Track page uses a custom `track-surface` theme with golden/cream tones and lavender glow
- Chart colors: 5 variants via `--chart-1` through `--chart-5`

## Gotchas

- The `(app)` layout already pads for the phone tab bar and the desktop sidebar; start pages with `<Page>`
- `vercel.json` pins functions to Tokyo (`hnd1`), next to the Supabase database. Move both together: each query is a round trip
- Format dates with `<LocalDate>`: the server doesn't know the visitor's time zone
- `components.json` is shadcn/ui config, not Supabase
- Path aliases: `@/components`, `@/lib`, `@/types`
- AI context built with `Promise.all()` in `lib/ai/context.ts` — keep Supabase queries parallelized there
