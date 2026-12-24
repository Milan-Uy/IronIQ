import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TryDemoButton } from "@/components/auth/try-demo-button";
import { Logo } from "@/components/logo";
import { LinkButton } from "@/components/ui/link-button";
import { cn } from "@/lib/utils";

const REPO = "https://github.com/Milan-Uy/IronIQ";

const FEATURES = [
  {
    title: "Log a set in one tap",
    body: "Last time's numbers are already filled in. Tap the check to repeat them, or type over them to go heavier. The rest timer starts by itself.",
    image: "/screens/workout-mobile.png",
    alt: "A workout in progress on a phone, with sets checked off and a rest timer running",
    phone: true,
  },
  {
    title: "A coach that asks before it edits",
    body: "It has read your program and your recent sets. When it wants to change something, you see exactly what, and nothing happens until you approve.",
    image: "/screens/coach.png",
    alt: "The coach proposing to swap barbell bench press for dumbbell bench press, with Approve and Decline buttons",
    phone: false,
  },
  {
    title: "See whether it's working",
    body: "Estimated one-rep max for each lift, weekly volume, and how your sets are spread across muscle groups.",
    image: "/screens/insights.png",
    alt: "The insights page with a strength trend, weekly volume and muscle balance",
    phone: false,
  },
];

const BUILD = [
  {
    title: "Tool calls with human approval",
    body: "The model can create programs and edit exercises through typed tools. Each write pauses the stream until the user approves it, and ownership is checked again on the server.",
  },
  {
    title: "Row-level security on user data",
    body: "Postgres policies in Supabase decide who can read or write each program, workout and chat message. The demo gives every visitor their own anonymous account.",
  },
  {
    title: "Context instead of guesswork",
    body: "Every question goes to the model with the active program, recent volume, latest records and the last workout, plus passages retrieved from a small training knowledge base.",
  },
];

const STACK = ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Supabase", "Vercel AI SDK", "Gemini", "pgvector"];

export default function LandingPage() {
  return (
    <div className="overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
          <Link href="/" aria-label="IronIQ home">
            <Logo />
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
            <a href="#built" className="hidden px-3 py-2 text-sm text-muted-foreground hover:text-foreground sm:block">
              How it&apos;s built
            </a>
            <a href={REPO} className="hidden px-3 py-2 text-sm text-muted-foreground hover:text-foreground sm:block">
              GitHub
            </a>
            <LinkButton href="/login" variant="ghost">Sign in</LinkButton>
            <LinkButton href="/signup" variant="outline">Sign up</LinkButton>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative">
          <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10" />
          <div className="mx-auto max-w-6xl px-4 pt-16 md:px-8 md:pt-24">
            <h1 className="tight-hero animate-rise max-w-4xl text-5xl text-balance leading-[1.02] font-light md:text-7xl">
              Train like you have a coach.
            </h1>
            <p className="animate-rise mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              IronIQ plans your week, logs every set, and answers questions with your own training in front of it.
            </p>
            <div className="animate-rise mt-8 flex flex-wrap items-center gap-3">
              <TryDemoButton size="lg" />
              <LinkButton href="/signup" size="lg" variant="outline">Create an account</LinkButton>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              The demo opens with eight weeks of sample training. No sign-up.
            </p>
            <Image
              src="/screens/dashboard.png"
              alt="The IronIQ dashboard with the next workout, weekly stats, a volume chart and recent records"
              width={1440}
              height={900}
              priority
              sizes="(min-width: 1152px) 1088px, 100vw"
              className="mt-14 h-auto w-full rounded-xl border border-input shadow-[var(--shadow-stripe-deep)]"
            />
          </div>
        </section>

        <section aria-label="Features" className="mx-auto max-w-6xl space-y-24 px-4 py-24 md:space-y-32 md:px-8 md:py-32">
          {FEATURES.map((f, i) => (
            <div key={f.title} className={cn(
                "grid items-center gap-10 lg:gap-16",
                i % 2 === 1 ? "lg:grid-cols-[1.5fr_1fr]" : "lg:grid-cols-[1fr_1.5fr]"
              )}>
              <div className={cn(i % 2 === 1 && "lg:order-2")}>
                <h2 className="tight-display text-3xl font-light md:text-4xl">{f.title}</h2>
                <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
              {f.phone ? (
                <div
                  className="flex h-[440px] justify-center overflow-hidden rounded-xl border border-border bg-card px-6 pt-10 md:h-[520px]"
                  style={{ background: "var(--gradient-hero), var(--card)" }}
                >
                  <Image
                    src={f.image}
                    alt={f.alt}
                    width={780}
                    height={1688}
                    sizes="320px"
                    className="h-auto w-[300px] self-start rounded-t-[28px] border border-input"
                  />
                </div>
              ) : (
                <Image
                  src={f.image}
                  alt={f.alt}
                  width={1100}
                  height={720}
                  sizes="(min-width: 1024px) 640px, 100vw"
                  className="h-auto w-full rounded-xl border border-input"
                />
              )}
            </div>
          ))}
        </section>

        <section id="built" className="scroll-mt-16 border-y border-border bg-card/50">
          <div className="mx-auto max-w-6xl px-4 py-20 md:px-8 md:py-24">
            <h2 className="tight-display text-3xl font-light md:text-4xl">How it&apos;s built</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
              IronIQ is a personal project, designed and built end to end. The code is public.
            </p>
            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {BUILD.map((b) => (
                <div key={b.title} className="border-t border-input pt-5">
                  <h3 className="font-medium">{b.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.body}</p>
                </div>
              ))}
            </div>
            <ul aria-label="Tech stack" className="mt-12 flex flex-wrap gap-2">
              {STACK.map((s) => (
                <li key={s} className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground">
                  {s}
                </li>
              ))}
            </ul>
            <a href={REPO} className="mt-8 inline-flex items-center gap-1.5 text-sm text-primary-tint hover:underline">
              Read the source on GitHub <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-24 text-center md:px-8 md:py-32">
          <h2 className="tight-hero mx-auto max-w-2xl text-4xl font-light md:text-5xl">Take it for a set.</h2>
          <p className="mt-4 text-muted-foreground">You get your own copy of the demo, so change anything you like.</p>
          <div className="mt-8 flex justify-center">
            <TryDemoButton size="lg" />
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground md:px-8">
          <Logo />
          <p>A personal project. Not medical advice.</p>
          <a href={REPO} className="hover:text-foreground">GitHub</a>
        </div>
      </footer>
    </div>
  );
}
