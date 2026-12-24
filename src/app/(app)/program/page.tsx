import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Page, PageHeader, SectionTitle } from "@/components/page";
import { LinkButton } from "@/components/ui/link-button";
import { ProgramCard } from "@/components/workout/program-card";
import { TemplateCard } from "@/components/workout/template-card";
import { getUserPrograms } from "@/lib/supabase/programs";
import { getUser } from "@/lib/supabase/server";
import { getAllTemplates } from "@/lib/templates";

export const metadata: Metadata = { title: "Programs" };

export default async function ProgramPage() {
  const user = await getUser();
  if (!user) return null;

  const programs = (await getUserPrograms(user.id)).toSorted((a, b) => Number(b.is_active) - Number(a.is_active));
  const hasPrograms = programs.length > 0;

  return (
    <Page>
      <PageHeader
        title="Programs"
        description={
          hasPrograms
            ? "Your active program decides which workout comes next"
            : "Pick a template and start training, or build your own"
        }
        actions={
          <LinkButton href="/program/new" variant={hasPrograms ? "default" : "outline"}>
            <Plus aria-hidden /> New program
          </LinkButton>
        }
      />
      {hasPrograms ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {programs.map((program) => (
              <ProgramCard key={program.id} program={program} />
            ))}
          </div>
          <Link
            href="/program/templates"
            className="mt-6 inline-block text-sm text-primary-tint hover:underline"
          >
            Browse templates
          </Link>
        </>
      ) : (
        <>
          <SectionTitle>Templates</SectionTitle>
          <TemplateGrid />
        </>
      )}
    </Page>
  );
}

function TemplateGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {getAllTemplates().map((template) => (
        <TemplateCard key={template.key} template={template} />
      ))}
    </div>
  );
}
