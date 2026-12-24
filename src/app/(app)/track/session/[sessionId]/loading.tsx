import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="track-surface min-h-dvh bg-background">
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-4">
        <Skeleton className="h-12" />
        <Skeleton className="h-56" />
        <Skeleton className="h-56" />
      </div>
    </div>
  );
}
