"use client";

import { useHydrated } from "@/hooks/use-now";

const FORMATS = {
  short: { month: "short", day: "numeric" },
  medium: { weekday: "short", month: "short", day: "numeric" },
  long: { weekday: "long", month: "long", day: "numeric", year: "numeric" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

/** A date in the viewer's time zone. Renders UTC on the server, then corrects after hydration. */
export function LocalDate({ iso, format = "medium" }: { iso: string; format?: keyof typeof FORMATS }) {
  const hydrated = useHydrated();
  const text = new Date(iso).toLocaleDateString("en-US", {
    ...FORMATS[format],
    ...(hydrated ? {} : { timeZone: "UTC" }),
  });
  return <time dateTime={iso}>{text}</time>;
}
