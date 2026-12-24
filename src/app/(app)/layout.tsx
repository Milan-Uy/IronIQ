import { redirect } from "next/navigation";
import { AppNav } from "@/components/navigation/app-nav";
import { getProfile, getUser } from "@/lib/supabase/server";
import { getInitials } from "@/lib/utils";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, profile] = await Promise.all([getUser(), getProfile()]);
  if (!user) redirect("/login");

  const isGuest = user.is_anonymous ?? false;
  const name = profile?.display_name || user.email || "Guest";

  return (
    <div className="flex min-h-dvh flex-col md:pl-60">
      <AppNav
        user={{
          name,
          detail: isGuest ? "Guest account" : profile?.display_name ? (user.email ?? "") : "View profile",
          initials: getInitials(name),
          isGuest,
        }}
      />
      <main className="flex flex-1 flex-col pb-20 md:pb-0">{children}</main>
    </div>
  );
}
