import { Link } from "react-router-dom";
import { fileUrl } from "../../admin/content";
import { SchoolPageHeader } from "../../components/SchoolPageHeader";
import { Badge, PageBody, Section } from "../../components/ui";
import { imageUrl } from "../../data/schools";
import { useLang } from "../../i18n";
import { useSchool, useSchoolPath } from "../../schoolContext";
import type { Certificate } from "../../types/school";

// Certificates a school usually keeps; each shows "To be updated" until the school adds it.
const EXPECTED: { id: string; en: string; hi: string }[] = [
  { id: "building", en: "Building safety certificate", hi: "भवन सुरक्षा प्रमाण-पत्र" },
  { id: "fire", en: "Fire safety certificate", hi: "अग्नि सुरक्षा प्रमाण-पत्र" },
  { id: "sanitation", en: "Health and sanitation certificate", hi: "स्वास्थ्य और स्वच्छता प्रमाण-पत्र" },
  { id: "water", en: "Drinking water certificate", hi: "पेयजल प्रमाण-पत्र" },
  { id: "recognition", en: "Recognition / affiliation certificate", hi: "मान्यता / संबद्धता प्रमाण-पत्र" },
];

// Uploaded files live under content/; built-in ones under images/ or public/.
export function certificateUrl(file: string): string {
  if (file.startsWith("http")) return file;
  return file.startsWith("content/") ? fileUrl(file) : imageUrl(file);
}

function CertificateCard({ cert }: { cert: Certificate }) {
  const { t } = useLang();
  const url = certificateUrl(cert.file);
  const facts = [
    cert.number && { label: t("Number", "संख्या"), value: cert.number },
    cert.date && { label: t("Date", "तारीख़"), value: cert.date },
    cert.issuer && { label: t("Issued by", "जारी करने वाले"), value: cert.issuer },
    cert.validity && { label: t("Valid", "मान्य"), value: cert.validity },
  ].filter(Boolean) as { label: string; value: string }[];
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:flex-row">
      <a href={url} target="_blank" rel="noreferrer" className="block shrink-0 bg-slate-100 sm:w-48">
        <img src={url} alt={t(cert.title, cert.titleHi ?? cert.title)} loading="lazy" className="h-56 w-full object-cover object-top sm:h-full" />
      </a>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-semibold text-brand-800">{t(cert.title, cert.titleHi ?? cert.title)}</h3>
          <Badge tone="green">{t("Available", "उपलब्ध")}</Badge>
        </div>
        <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
          {facts.map((f) => (
            <div key={f.label} className="contents">
              <dt className="text-slate-500">{f.label}</dt>
              <dd className="font-medium text-slate-800">{f.value}</dd>
            </div>
          ))}
        </dl>
        <a href={url} target="_blank" rel="noreferrer" className="mt-auto self-start rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          {t("View certificate", "प्रमाण-पत्र देखें")} ↗
        </a>
      </div>
    </article>
  );
}

export function CertificatesPage() {
  const school = useSchool();
  const { t } = useLang();
  const path = useSchoolPath();
  const certs = school.certificates ?? [];
  const have = new Set(certs.map((c) => c.id));
  const missing = EXPECTED.filter((e) => !have.has(e.id));

  return (
    <>
      <SchoolPageHeader title={t("Certificates", "प्रमाण-पत्र")} subtitle={t("All certificates of the school in one place", "स्कूल के सभी प्रमाण-पत्र एक जगह")} />
      <PageBody>
        <Section title={t("Certificates of the school", "स्कूल के प्रमाण-पत्र")}>
          {certs.length ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {certs.map((c) => (
                <CertificateCard key={c.id} cert={c} />
              ))}
            </div>
          ) : (
            <p className="text-slate-600">{t("Certificates will be added here.", "प्रमाण-पत्र यहाँ जोड़े जाएँगे।")}</p>
          )}
        </Section>
        {missing.length > 0 && (
          <Section title={t("To be updated", "अपडेट होना है")}>
            <ul className="divide-y divide-slate-100">
              {missing.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-4 py-2.5">
                  <span className="text-slate-700">{t(m.en, m.hi)}</span>
                  <Badge tone="amber">{t("To be updated", "अपडेट होना है")}</Badge>
                </li>
              ))}
            </ul>
          </Section>
        )}
        <p className="text-sm text-slate-500">
          {t("These certificates also appear on the ", "ये प्रमाण-पत्र ")}
          <Link to={path("mandatory-disclosure")} className="text-brand-600 hover:underline">
            {t("Mandatory Disclosure", "अनिवार्य प्रकटीकरण")}
          </Link>
          {t(" page.", " पेज पर भी हैं।")}
        </p>
      </PageBody>
    </>
  );
}
