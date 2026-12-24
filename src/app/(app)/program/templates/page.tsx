import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/page";
import { TemplateCard } from "@/components/workout/template-card";
import { getAllTemplates } from "@/lib/templates";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <Page>
      <PageHeader
        title="Templates"
        description="Proven splits. Adding one gives you your own copy to edit."
        back={{ href: "/program", label: "Programs" }}
      />
      <div className="grid gap-4 md:grid-cols-3">
        {getAllTemplates().map((template) => (
          <TemplateCard key={template.key} template={template} />
        ))}
      </div>
    </Page>
  );
}
