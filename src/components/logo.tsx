import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

/** The bolt tile. The only brand mark: use it everywhere instead of drawing a new one. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-lg bg-[linear-gradient(140deg,#6f5ce8,#c084fc)] text-white shadow-[0_0_20px_rgba(111,92,232,0.35)]",
        className
      )}
    >
      <Zap className="size-[54%] fill-current" strokeWidth={0} />
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 text-base font-semibold tracking-tight select-none", className)}>
      <LogoMark />
      <span>
        Iron<span className="text-primary-tint">IQ</span>
      </span>
    </span>
  );
}
