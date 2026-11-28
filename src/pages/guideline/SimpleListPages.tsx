// Guideline pages that show one school list as a table, or a "Coming soon" note while the list is empty.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { SchoolPageHeader } from "../../components/SchoolPageHeader";
import { ComingSoonNote, DataTable, PageBody, Section, type Column } from "../../components/ui";
import { ABOUT_CM_SOE, ABOUT_CM_SOE_HI } from "../../data/common";
import { displayPhone } from "../../data/schools";
import { useLang } from "../../i18n";
import { useSchool, useSchoolPath } from "../../schoolContext";
import type { Achievement, Alumnus, CommitteeMember, FeeItem, Holiday, House } from "../../types/school";

function ListPage<T>({
  title,
  subtitle,
  section,
  rows,
  columns,
  pending,
  children,
}: {
  title: string;
  subtitle: string;
  section: string;
  rows: T[] | undefined;
  columns: Column<T>[];
  pending: string;
  children?: ReactNode;
}) {
  return (
    <>
      <SchoolPageHeader title={title} subtitle={subtitle} />
      <PageBody>
        <Section title={section}>
          {rows?.length ? <DataTable columns={columns} rows={rows} rowKey={(_, i) => String(i)} /> : <ComingSoonNote text={pending} />}
        </Section>
        {children}
      </PageBody>
    </>
  );
}

const serial = <T,>(rows: T[] | undefined): Column<T> => ({
  header: "S. No.",
  render: (row) => (rows?.indexOf(row) ?? 0) + 1,
  className: "w-16",
});

export function CommitteePage() {
  const school = useSchool();
  const { t } = useLang();
  const rows = school.committee;
  const columns: Column<CommitteeMember>[] = [
    serial(rows),
    { header: t("Name", "नाम"), render: (m) => m.name },
    { header: t("Designation", "पद"), render: (m) => m.designation },
    { header: t("Category", "श्रेणी"), render: (m) => m.category ?? "–" },
  ];
  return (
    <ListPage
      title={t("Management Committee", "विद्यालय प्रबंधन समिति")}
      subtitle={t("School Management Committee (SMC / SMDC)", "विद्यालय प्रबंधन समिति (SMC / SMDC)")}
      section={t("Committee members", "समिति के सदस्य")}
      rows={rows}
      columns={columns}
      pending={t("The list of SMC / SMDC members will be added here.", "SMC / SMDC सदस्यों की सूची यहाँ जोड़ी जाएगी।")}
    >
      <Section title={t("Role of the committee", "समिति का काम")}>
        <p className="text-slate-700">
          {t(
            "The School Management Committee has parents, teachers, local representatives and the Head Master. It meets every month, plans the school development, checks the use of school grants and helps every child to attend school.",
            "विद्यालय प्रबंधन समिति में अभिभावक, शिक्षक, स्थानीय प्रतिनिधि और प्रधानाध्यापक होते हैं। समिति हर महीने बैठक करती है, स्कूल के विकास की योजना बनाती है, स्कूल अनुदान के उपयोग की जाँच करती है और हर बच्चे को स्कूल आने में मदद करती है।",
          )}
        </p>
      </Section>
    </ListPage>
  );
}

export function HousesPage() {
  const school = useSchool();
  const { t } = useLang();
  const columns: Column<House>[] = [
    { header: t("House", "हाउस"), render: (h) => <span className="font-semibold">{h.name}</span> },
    { header: t("Colour", "रंग"), render: (h) => h.colour },
    { header: t("Motto", "आदर्श वाक्य"), render: (h) => h.motto ?? "–" },
  ];
  return (
    <ListPage
      title={t("School House", "स्कूल हाउस")}
      subtitle={t("House system for team spirit and leadership", "टीम भावना और नेतृत्व के लिए हाउस व्यवस्था")}
      section={t("Our houses", "हमारे हाउस")}
      rows={school.houses}
      columns={columns}
      pending={t("The names and colours of the school houses will be added here.", "स्कूल हाउस के नाम और रंग यहाँ जोड़े जाएँगे।")}
    >
      <Section title={t("Why houses", "हाउस क्यों")}>
        <p className="text-slate-700">
          {t(
            "Every student belongs to one house. Houses compete in sports, quiz, debate, cultural events and cleanliness through the year. Each house has a captain and a vice-captain from the senior classes.",
            "हर छात्र एक हाउस का सदस्य होता है। साल भर हाउस खेल, क्विज़, वाद-विवाद, सांस्कृतिक कार्यक्रम और स्वच्छता में प्रतियोगिता करते हैं। हर हाउस में बड़ी कक्षाओं से एक कैप्टन और एक वाइस-कैप्टन होता है।",
          )}
        </p>
      </Section>
    </ListPage>
  );
}

export function HolidaysPage() {
  const school = useSchool();
  const { t } = useLang();
  const columns: Column<Holiday>[] = [
    serial(school.holidays),
    { header: t("Date", "तारीख़"), render: (h) => h.date },
    { header: t("Occasion", "अवसर"), render: (h) => h.occasion },
  ];
  return (
    <ListPage
      title={t("Holiday List", "छुट्टियों की सूची")}
      subtitle={t("As per the holiday list of the School Education & Literacy Department, Jharkhand", "स्कूली शिक्षा एवं साक्षरता विभाग, झारखंड की छुट्टियों की सूची के अनुसार")}
      section={t("Holidays this session", "इस सत्र की छुट्टियाँ")}
      rows={school.holidays}
      columns={columns}
      pending={t("The holiday list for this session will be added here.", "इस सत्र की छुट्टियों की सूची यहाँ जोड़ी जाएगी।")}
    />
  );
}

export function FeesPage() {
  const school = useSchool();
  const { t } = useLang();
  const columns: Column<FeeItem>[] = [
    serial(school.fees),
    { header: t("Item", "मद"), render: (f) => f.item },
    { header: t("Amount", "राशि"), render: (f) => f.amount },
  ];
  return (
    <ListPage
      title={t("Fee Structure", "फ़ीस")}
      subtitle={t("Fees for the current session", "इस सत्र की फ़ीस")}
      section={t("Fee details", "फ़ीस का विवरण")}
      rows={school.fees}
      columns={columns}
      pending={t("The fee details for this session will be added here.", "इस सत्र की फ़ीस का विवरण यहाँ जोड़ा जाएगा।")}
    >
      <Section title={t("Free education", "मुफ़्त शिक्षा")}>
        <p className="text-slate-700">{t(ABOUT_CM_SOE, ABOUT_CM_SOE_HI)}</p>
      </Section>
    </ListPage>
  );
}

export function AchievementsPage() {
  const school = useSchool();
  const to = useSchoolPath();
  const { t } = useLang();
  const columns: Column<Achievement>[] = [
    { header: t("Year", "वर्ष"), render: (a) => a.year, className: "w-24" },
    { header: t("Achievement", "उपलब्धि"), render: (a) => <span className="font-medium">{a.title}</span> },
    { header: t("Details", "विवरण"), render: (a) => a.detail ?? "–" },
  ];
  return (
    <ListPage
      title={t("Achievements", "उपलब्धियाँ")}
      subtitle={t("Achievements of our school and students", "हमारे स्कूल और छात्रों की उपलब्धियाँ")}
      section={t("Our achievements", "हमारी उपलब्धियाँ")}
      rows={school.achievements}
      columns={columns}
      pending={t("Board results, sports, olympiad and other achievements will be added here.", "बोर्ड रिज़ल्ट, खेल, ओलंपियाड और दूसरी उपलब्धियाँ यहाँ जोड़ी जाएँगी।")}
    >
      <p>
        <Link to={to("results")} className="font-medium text-brand-600 hover:underline">
          {t("See the results page", "रिज़ल्ट पेज देखें")} →
        </Link>
      </p>
    </ListPage>
  );
}

export function AlumniPage() {
  const school = useSchool();
  const { t } = useLang();
  const columns: Column<Alumnus>[] = [
    { header: t("Name", "नाम"), render: (a) => <span className="font-medium">{a.name}</span> },
    { header: t("Batch", "बैच"), render: (a) => a.batch },
    { header: t("Now", "अभी"), render: (a) => a.now },
  ];
  return (
    <ListPage
      title={t("Alumni", "पूर्व छात्र")}
      subtitle={t("Our former students", "हमारे पूर्व छात्र")}
      section={t("Our alumni", "हमारे पूर्व छात्र")}
      rows={school.alumni}
      columns={columns}
      pending={t("Names and stories of our former students will be added here.", "हमारे पूर्व छात्रों के नाम और कहानियाँ यहाँ जोड़ी जाएँगी।")}
    >
      <Section title={t("Join the alumni network", "पूर्व छात्र नेटवर्क से जुड़ें")}>
        <p className="text-slate-700">
          {t(
            "Did you study at this school? Call the school office and give your name, batch and present work. You can help the school as a guest speaker, career guide or mentor.",
            "क्या आप इस स्कूल में पढ़े हैं? स्कूल कार्यालय में फ़ोन करें और अपना नाम, बैच और अभी का काम बताएँ। आप अतिथि वक्ता, करियर गाइड या मार्गदर्शक के रूप में स्कूल की मदद कर सकते हैं।",
          )}
        </p>
        <a href={`tel:+91${school.hmPhone}`} className="mt-3 inline-block rounded-md bg-brand-700 px-4 py-2.5 font-semibold text-white hover:bg-brand-800">
          ☎ {displayPhone(school.hmPhone)}
        </a>
      </Section>
    </ListPage>
  );
}
