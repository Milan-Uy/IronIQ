import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/page";
import { NewProgramForm } from "./new-program-form";

export const metadata: Metadata = { title: "New program" };

export default function NewProgramPage() {
  return (
    <Page className="max-w-xl">
      <PageHeader
        title="New program"
        description="Name it and set the split. You'll add days and exercises next."
        back={{ href: "/program", label: "Programs" }}
      />
      <NewProgramForm />
    </Page>
  );
}
