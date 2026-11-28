import { fileUrl } from "../../admin/content";
import { SchoolPageHeader } from "../../components/SchoolPageHeader";
import { Badge, DataTable, PageBody, Section, type Column } from "../../components/ui";
import { displayPhone, principalLabel, schoolAddress } from "../../data/schools";
import { useLang } from "../../i18n";
import { useSchool } from "../../schoolContext";
import type { School } from "../../types/school";

export interface DisclosureRow {
  id: string;
  label: string;
  // Value known from the school data; otherwise the page reads school.disclosure[id].
  value?: (s: School) => string | undefined;
}

type Row = DisclosureRow;

// Sections and rows follow the CBSE mandatory public disclosure format (Appendix IX of the Affiliation Bye-Laws).
export const DISCLOSURE_SECTIONS: { title: string; titleHi: string; rows: Row[] }[] = [
  {
    title: "A. General Information",
    titleHi: "क. सामान्य जानकारी",
    rows: [
      { id: "name", label: "Name of the school", value: (s) => s.name },
      { id: "affiliationNo", label: "Affiliation No. (if applicable)" },
      { id: "schoolCode", label: "School code (if applicable)" },
      { id: "udise", label: "U-DISE code", value: (s) => s.udise },
      { id: "address", label: "Complete address with PIN code", value: (s) => schoolAddress(s) },
      { id: "principal", label: "Principal name", value: (s) => principalLabel(s) },
      { id: "qualification", label: "Principal qualification" },
      { id: "email", label: "School email ID", value: (s) => s.email },
      { id: "phone", label: "Contact details (landline / mobile)", value: (s) => displayPhone(s.hmPhone) },
    ],
  },
  {
    title: "B. Documents and Information",
    titleHi: "ख. दस्तावेज़ और जानकारी",
    rows: [
      { id: "affiliationLetter", label: "Copies of affiliation / upgradation letter and recent extension of affiliation" },
      { id: "society", label: "Copy of societies / trust / company registration or renewal certificate" },
      { id: "noc", label: "Copy of No Objection Certificate (NOC) issued by the State Government" },
      { id: "rte", label: "Copy of recognition certificate under the RTE Act, 2009" },
      { id: "building", label: "Copy of valid building safety certificate as per the National Building Code" },
      { id: "fire", label: "Copy of valid fire safety certificate issued by the competent authority" },
      { id: "deo", label: "Copy of the DEO certificate for affiliation / upgradation or self certification" },
      { id: "water", label: "Copies of valid water, health and sanitation certificates" },
    ],
  },
  {
    title: "C. Result and Academics",
    titleHi: "ग. रिज़ल्ट और पढ़ाई",
    rows: [
      { id: "fees", label: "Fee structure of the school" },
      { id: "calendar", label: "Annual academic calendar" },
      { id: "smc", label: "List of School Management Committee (SMC)" },
      { id: "pta", label: "List of Parents Teachers Association (PTA) members" },
      { id: "results", label: "Last three-year result of the board examination" },
    ],
  },
  {
    title: "D. Staff (Teaching)",
    titleHi: "घ. शिक्षक",
    rows: [
      { id: "principalStaff", label: "Principal", value: (s) => principalLabel(s) },
      { id: "teachers", label: "Total number of teachers", value: (s) => (s.totalTeachers ? String(s.totalTeachers) : undefined) },
      { id: "pgt", label: "PGT" },
      { id: "tgt", label: "TGT" },
      { id: "prt", label: "PRT" },
      { id: "ratio", label: "Teacher section ratio" },
      { id: "specialEducator", label: "Details of special educator" },
      { id: "counsellor", label: "Details of counsellor and wellness teacher" },
    ],
  },
  {
    title: "E. School Infrastructure",
    titleHi: "ङ. स्कूल का भवन व सुविधाएँ",
    rows: [
      { id: "campusArea", label: "Total campus area of the school (in square metres)" },
      { id: "classrooms", label: "Number and size of the classrooms (in square metres)" },
      { id: "labs", label: "Number and size of laboratories, including computer labs (in square metres)" },
      { id: "internet", label: "Internet facility (Yes / No)" },
      { id: "girlsToilets", label: "Number of girls toilets" },
      { id: "boysToilets", label: "Number of boys toilets" },
      { id: "video", label: "Link of YouTube video of the inspection of school covering the infrastructure" },
    ],
  },
];

export function MandatoryDisclosurePage() {
  const school = useSchool();
  const { t } = useLang();
  const answer = (row: Row) => row.value?.(school) ?? school.disclosure?.[row.id];
  const columns: Column<Row>[] = [
    { header: t("Information", "जानकारी"), render: (r) => r.label, className: "w-1/2" },
    {
      header: t("Details", "विवरण"),
      render: (r) => {
        const v = answer(r);
        if (!v) return <Badge tone="amber">{t("To be updated", "अपडेट होना है")}</Badge>;
        const link = v.startsWith("http") ? v : v.startsWith("content/") ? fileUrl(v) : null;
        return link ? (
          <a href={link} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
            {t("View", "देखें")} ↗
          </a>
        ) : (
          v
        );
      },
    },
  ];
  return (
    <>
      <SchoolPageHeader title={t("Mandatory Public Disclosure", "अनिवार्य सार्वजनिक प्रकटीकरण")} subtitle={t("As per the CBSE Affiliation Bye-Laws", "CBSE संबद्धता उपनियमों के अनुसार")} />
      <PageBody>
        {DISCLOSURE_SECTIONS.map((s) => (
          <Section key={s.title} title={t(s.title, s.titleHi)}>
            <DataTable columns={columns} rows={s.rows} rowKey={(r) => r.id} />
          </Section>
        ))}
      </PageBody>
    </>
  );
}
