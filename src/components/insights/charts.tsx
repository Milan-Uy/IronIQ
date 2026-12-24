"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

// Recharts measures the DOM, so it only renders in the browser.
export const VolumeChart = dynamic(() => import("./volume-chart").then((m) => m.VolumeChart), {
  ssr: false,
  loading: () => <Skeleton className="h-[220px]" />,
});

export const ProgressionChart = dynamic(
  () => import("./progression-chart").then((m) => m.ProgressionChart),
  { ssr: false, loading: () => <Skeleton className="h-[260px]" /> }
);
