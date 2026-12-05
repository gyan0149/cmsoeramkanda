import { fileUrl } from "../../admin/content";
import { SchoolPageHeader } from "../../components/SchoolPageHeader";
import { ComingSoonNote, PageBody, PhotoPlaceholder, Section } from "../../components/ui";
import { imageUrl } from "../../data/schools";
import { useLang } from "../../i18n";
import { Link } from "react-router-dom";
import { useSchool, useSchoolPath } from "../../schoolContext";
import { certificateUrl } from "./CertificatesPage";
import type { InfraKey } from "../../types/school";

// The eight infrastructure sections named in the JEPC guideline, in its order.
export const INFRA_SECTIONS: { key: InfraKey; en: string; hi: string; about: string; aboutHi: string }[] = [
  { key: "building", en: "School Building", hi: "स्कूल भवन", about: "the school building and campus", aboutHi: "स्कूल भवन और परिसर" },
  { key: "playground", en: "Play Ground", hi: "खेल का मैदान", about: "the playground and sports facilities", aboutHi: "खेल का मैदान और खेल सुविधाएँ" },
  { key: "library", en: "Library", hi: "पुस्तकालय", about: "the library, books and reading room", aboutHi: "पुस्तकालय, किताबें और पढ़ने का कमरा" },
  { key: "laboratory", en: "Laboratory", hi: "प्रयोगशाला", about: "the science, computer and other labs", aboutHi: "विज्ञान, कंप्यूटर और दूसरी लैब" },
  { key: "hand-washing", en: "Hand Washing Unit", hi: "हाथ धोने की जगह", about: "the hand washing unit and drinking water", aboutHi: "हाथ धोने की जगह और पीने का पानी" },
  { key: "toilets", en: "Toilets", hi: "शौचालय", about: "separate toilets for girls and boys", aboutHi: "लड़कियों और लड़कों के अलग शौचालय" },
  { key: "hm-room", en: "Head Master Room", hi: "प्रधानाध्यापक कक्ष", about: "the Head Master room and office", aboutHi: "प्रधानाध्यापक कक्ष और कार्यालय" },
  { key: "other-rooms", en: "Other Rooms", hi: "दूसरे कमरे", about: "classrooms, smart classes, staff room and other rooms", aboutHi: "कक्षाएँ, स्मार्ट क्लास, स्टाफ़ रूम और दूसरे कमरे" },
];

// Uploaded photos live under content/; built-in ones under images/.
export const infraPhotoUrl = (photo: string) => (photo.startsWith("content/") ? fileUrl(photo) : imageUrl(photo));

export function InfrastructurePage() {
  const school = useSchool();
  const { t } = useLang();
  const to = useSchoolPath();
  // Building safety certificate from the certificate list or the mandatory disclosure data.
  const certFile = school.certificates?.find((c) => c.id === "building")?.file ?? school.disclosure?.building;
  const certificate = certFile ? certificateUrl(certFile) : undefined;
  return (
    <>
      <SchoolPageHeader title={t("Infrastructure", "भवन व सुविधाएँ")} subtitle={t("Buildings and facilities of the school", "स्कूल के भवन और सुविधाएँ")} />
      <PageBody>
        <nav aria-label={t("Sections", "भाग")} className="flex flex-wrap gap-2">
          {INFRA_SECTIONS.map((s) => (
            <a key={s.key} href={`#${s.key}`} className="rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700 ring-1 ring-brand-100 hover:bg-brand-100">
              {t(s.en, s.hi)}
            </a>
          ))}
        </nav>
        {INFRA_SECTIONS.map((s, i) => {
          const item = school.infrastructure?.[s.key];
          return (
            <Section key={s.key} id={s.key} title={t(s.en, s.hi)}>
              <div className="grid gap-5 md:grid-cols-5">
                <div className="overflow-hidden rounded-lg md:col-span-2">
                  <PhotoPlaceholder label={t(s.en, s.hi)} seed={i} imageUrl={item?.photo ? infraPhotoUrl(item.photo) : undefined} />
                </div>
                <div className="md:col-span-3">
                  {item?.text ? (
                    <p className="leading-relaxed text-slate-700">{item.text}</p>
                  ) : (
                    <ComingSoonNote
                      text={
                        item?.photo
                          ? t(`Details of ${s.about} will be added here.`, `${s.aboutHi} की जानकारी यहाँ जोड़ी जाएगी।`)
                          : t(`Photos and details of ${s.about} will be added here.`, `${s.aboutHi} की फ़ोटो और जानकारी यहाँ जोड़ी जाएगी।`)
                      }
                    />
                  )}
                  {s.key === "building" && certificate && (
                    <a
                      href={certificate}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 flex items-center gap-4 rounded-lg bg-brand-50 p-3 ring-1 ring-brand-100 hover:bg-brand-100"
                    >
                      <img src={certificate} alt={t("Building safety certificate", "भवन सुरक्षा प्रमाण-पत्र")} loading="lazy" className="h-28 w-20 shrink-0 rounded object-cover ring-1 ring-slate-200" />
                      <span>
                        <span className="block font-semibold text-brand-800">{t("Building safety certificate", "भवन सुरक्षा प्रमाण-पत्र")}</span>
                        <span className="text-sm text-brand-600">{t("View certificate", "प्रमाण-पत्र देखें")} ↗</span>
                      </span>
                    </a>
                  )}
                  {s.key === "building" && certificate && (
                    <Link to={to("certificates")} className="mt-2 inline-block text-sm text-brand-600 hover:underline">
                      {t("See all certificates of the school", "स्कूल के सभी प्रमाण-पत्र देखें")} →
                    </Link>
                  )}
                </div>
              </div>
            </Section>
          );
        })}
      </PageBody>
    </>
  );
}
