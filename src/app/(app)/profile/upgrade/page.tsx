import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { Page, PageHeader } from "@/components/page";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Save your account" };

export default async function UpgradePage() {
  const user = await getUser();
  if (!user?.is_anonymous) redirect("/profile");

  return (
    <Page className="max-w-md">
      <PageHeader
        title="Save your account"
        description="Add a sign-in and keep everything here: programs, workouts and coach chats."
        back={{ href: "/profile", label: "Profile" }}
      />
      <AuthForm mode="upgrade" />
    </Page>
  );
}
