import { SchoolPageHeader } from "../../components/SchoolPageHeader";
import { PageBody, Section } from "../../components/ui";
import { DEFAULT_MISSION, DEFAULT_VISION } from "../../data/common";
import { useLang } from "../../i18n";
import { useSchool } from "../../schoolContext";

export function VisionMissionPage() {
  const school = useSchool();
  const { t } = useLang();
  const vision = school.vision ?? t(DEFAULT_VISION.en, DEFAULT_VISION.hi);
  const mission = school.mission ?? DEFAULT_MISSION.map((m) => t(m.en, m.hi));
  return (
    <>
      <SchoolPageHeader title={t("Vision & Mission", "लक्ष्य और उद्देश्य")} subtitle={school.name} />
      <PageBody>
        <Section title={t("Our Vision", "हमारा लक्ष्य")}>
          <p className="text-lg leading-relaxed text-slate-700">{vision}</p>
        </Section>
        <Section title={t("Our Mission", "हमारे उद्देश्य")}>
          <ol className="space-y-3">
            {mission.map((m, i) => (
              <li key={m} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-500 text-sm font-bold text-brand-900">{i + 1}</span>
                <span className="pt-0.5 text-slate-700">{m}</span>
              </li>
            ))}
          </ol>
        </Section>
        {school.story && (
          <Section title={t("Objective & Commitment", "उद्देश्य और प्रतिबद्धता")}>
            <p className="text-slate-700">{school.story.objective}</p>
            <p className="mt-3 text-slate-700">{school.story.commitment}</p>
          </Section>
        )}
      </PageBody>
    </>
  );
}
