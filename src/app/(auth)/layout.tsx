import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 md:px-10">
        <header className="flex">
          <Link href="/" aria-label="IronIQ home">
            <Logo />
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</main>
      </div>
      <aside
        className="relative hidden overflow-hidden border-l border-border bg-card lg:flex lg:flex-col lg:justify-center"
        style={{ background: "var(--gradient-hero), var(--card)" }}
      >
        <div className="px-14">
          <p className="tight-hero max-w-md text-4xl leading-tight font-light">Train like you have a coach.</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Your program, every set you log, and a coach that has read both.
          </p>
        </div>
        <Image
          src="/screens/dashboard.png"
          alt=""
          width={1440}
          height={900}
          className="mt-12 ml-14 w-[125%] max-w-none rounded-tl-xl border border-input"
          priority
        />
      </aside>
    </div>
  );
}
