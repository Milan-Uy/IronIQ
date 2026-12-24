import { Page } from "@/components/page";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <Page>
      <Skeleton className="mb-2 h-8 w-52" />
      <Skeleton className="mb-8 h-4 w-72 max-w-full" />
      <Skeleton className="h-40" />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}
      </div>
    </Page>
  );
}
