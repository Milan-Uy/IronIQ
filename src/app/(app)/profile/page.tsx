import type { Metadata } from "next";
import { Page, PageHeader, Panel } from "@/components/page";
import { LinkButton } from "@/components/ui/link-button";
import { getProfile, getUser } from "@/lib/supabase/server";
import { ProfileForm } from "./profile-form";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const [user, profile] = await Promise.all([getUser(), getProfile()]);
  if (!user) return null;
  const isGuest = user.is_anonymous ?? false;

  return (
    <Page className="max-w-2xl">
      <PageHeader
        title="Profile"
        description={isGuest ? "You're using a guest account" : user.email}
        actions={<SignOutButton isGuest={isGuest} />}
      />
      {isGuest && (
        <Panel className="mb-4 flex flex-wrap items-center justify-between gap-4 border-primary/40">
          <div>
            <h2 className="text-sm font-medium">Keep what you&apos;ve logged</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              A guest account is gone once you sign out. Add an email or Google to keep it.
            </p>
          </div>
          <LinkButton href="/profile/upgrade">Save my account</LinkButton>
        </Panel>
      )}
      <ProfileForm userId={user.id} profile={profile} />
    </Page>
  );
}
