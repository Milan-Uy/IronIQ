import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Page } from "@/components/page";
import { LinkButton } from "@/components/ui/link-button";

export default function AppNotFound() {
  return (
    <Page>
      <EmptyState
        icon={SearchX}
        title="We couldn't find that"
        description="It may have been deleted, or it belongs to another account."
        action={<LinkButton href="/dashboard">Back to dashboard</LinkButton>}
      />
    </Page>
  );
}
