import { Briefcase } from "lucide-react";
import { ExperienceCard } from "@/components/ExperienceCard";
import { PageIntro } from "@/components/PageIntro";
import { Panel } from "@/components/Panel";
import { getExperiences } from "@/lib/content";
import type { ExperienceCategory } from "@/lib/types";

export const metadata = { title: "Experience & Activities" };

const categoryOrder: Array<{ key: ExperienceCategory; title: string }> = [
  { key: "professional", title: "Professional Experience" },
  { key: "campus-community", title: "Campus & Community" },
  { key: "hackathons", title: "Hackathons & Competitions" },
  { key: "technical-activities", title: "Technical Activities & Programs" },
];

export default async function ExperiencePage() {
  const { experiences } = await getExperiences();

  const sections = categoryOrder
    .map((category) => ({
      ...category,
      items: experiences.filter((entry) => entry.category === category.key),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <>
      <PageIntro
        description="Professional experiences, campus roles, hackathons, and technical activities documented as they happen."
        eyebrow="Experience log · 05"
        title="Experience & Activities"
      />
      {sections.length ? (
        <div className="experience-sections">
          {sections.map((section) => (
            <Panel key={section.key} title={section.title}>
              <div className="experience-list">
                {section.items.map((entry) => (
                  <ExperienceCard entry={entry} key={entry.id} />
                ))}
              </div>
            </Panel>
          ))}
        </div>
      ) : (
        <Panel>
          <div className="empty-state">
            <Briefcase aria-hidden="true" />
            <p>Experience and activity records will be added here as they are documented.</p>
          </div>
        </Panel>
      )}
    </>
  );
}
