import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-8">
      <Skeleton className="ml-auto h-12 w-1/2" />
      <Skeleton className="h-28 w-4/5" />
      <Skeleton className="ml-auto h-12 w-2/5" />
      <Skeleton className="h-20 w-3/5" />
    </div>
  );
}
