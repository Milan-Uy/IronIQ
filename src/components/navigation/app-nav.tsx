"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ClipboardList, Dumbbell, LayoutDashboard, MessageSquare, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { LinkButton } from "@/components/ui/link-button";
import { cn } from "@/lib/utils";

const TABS = [
  { name: "Dashboard", short: "Home", href: "/dashboard", icon: LayoutDashboard },
  { name: "Train", short: "Train", href: "/track", icon: Dumbbell },
  { name: "Coach", short: "Coach", href: "/coach", icon: MessageSquare },
  { name: "Programs", short: "Programs", href: "/program", icon: ClipboardList },
  { name: "Insights", short: "Insights", href: "/insights", icon: BarChart3 },
] as const;

export interface NavUser {
  name: string;
  detail: string;
  initials: string;
  isGuest: boolean;
}

function Avatar({ user, className }: { user: NavUser; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-medium text-primary-tint",
        className
      )}
    >
      {user.initials}
    </span>
  );
}

export function AppNav({ user }: { user: NavUser }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  // A live workout gets the whole phone screen; its header has its own way out.
  const inWorkout = pathname.startsWith("/track/session/");

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <Link href="/dashboard" className="flex h-16 items-center px-5" aria-label="IronIQ dashboard">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex flex-1 flex-col gap-1 px-3 py-2">
          {TABS.map(({ name, href, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent font-medium text-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                )}
              >
                <Icon className={cn("size-4", active && "text-primary-tint")} aria-hidden />
                {name}
              </Link>
            );
          })}
        </nav>
        {user.isGuest && (
          <div className="mx-3 mb-3 rounded-xl border border-border bg-card p-3.5">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Sparkles className="size-3.5 text-primary-tint" aria-hidden /> Guest demo
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              This account is private to you. Change anything.
            </p>
            <LinkButton href="/profile/upgrade" size="sm" variant="secondary" className="mt-3 w-full">
              Save my account
            </LinkButton>
          </div>
        )}
        <Link
          href="/profile"
          aria-current={isActive("/profile") ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 border-t border-sidebar-border px-5 py-4 transition-colors hover:bg-sidebar-accent/60",
            isActive("/profile") && "bg-sidebar-accent"
          )}
        >
          <Avatar user={user} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{user.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{user.detail}</span>
          </span>
        </Link>
      </aside>

      {!inWorkout && (
        <>
          {/* Phone header */}
          <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur md:hidden">
            <Link href="/dashboard" aria-label="IronIQ dashboard">
              <Logo />
            </Link>
            <Link href="/profile" aria-label={`${user.initials}, your profile`} className="-mr-1.5 p-1.5">
              <Avatar user={user} />
            </Link>
          </header>

          {/* Phone tab bar */}
          <nav
            aria-label="Main"
            className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur md:hidden"
          >
            <div className="mx-auto flex h-16 max-w-lg items-stretch px-1">
              {TABS.map(({ short, href, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                      active ? "text-primary-tint" : "text-muted-foreground"
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                    {short}
                  </Link>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </>
  );
}
