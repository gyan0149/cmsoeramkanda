// Staff editor for the school details shown on the guideline pages.
import { useState, type ReactNode } from "react";
import { saveSchoolDetails, uploadFile, useContentLoaded } from "../../admin/content";
import { SchoolPageHeader } from "../../components/SchoolPageHeader";
import { PageBody, Section } from "../../components/ui";
import { DEFAULT_MISSION, DEFAULT_VISION } from "../../data/common";
import { samplePrincipalMessage } from "../../data/principal";
import { useLang } from "../../i18n";
import { useSchool } from "../../schoolContext";
import { openStaffLogin, useStaffRole } from "../../staff/staff";
import type { InfraItem, InfraKey, SchoolExtra } from "../../types/school";
import { DISCLOSURE_SECTIONS } from "../guideline/MandatoryDisclosurePage";
import { INFRA_SECTIONS, infraPhotoUrl } from "../guideline/InfrastructurePage";

const input = "w-full rounded-md border border-slate-300 px-3 py-2 text-base focus:border-brand-600 focus:outline-none";
const saveBtn = "rounded-md bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-60";

// Splits text into paragraphs at blank lines.
const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

function SaveButton({ onSave }: { onSave: () => Promise<boolean> }) {
  const { t } = useLang();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className={saveBtn}
      onClick={async () => {
        setBusy(true);
        await onSave();
        setBusy(false);
      }}
    >
      {busy ? t("Saving…", "सेव हो रहा है…") : `✓ ${t("Save", "सेव करें")}`}
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function BasicDetails() {
  const school = useSchool();
  const { t } = useLang();
  const [v, setV] = useState({
    email: school.email ?? "",
    established: school.established ? String(school.established) : "",
    totalTeachers: school.totalTeachers ? String(school.totalTeachers) : "",
    pinCode: school.pinCode ?? "",
    village: school.village ?? "",
  });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  const save = () =>
    saveSchoolDetails(
      {
        email: v.email.trim() || undefined,
        established: Number(v.established) || undefined,
        totalTeachers: Number(v.totalTeachers) || undefined,
        pinCode: v.pinCode.trim() || undefined,
        village: v.village.trim() || undefined,
      },
      "Update basic school details",
    );
  return (
    <Section title={t("Basic details", "मूल जानकारी")}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("School email ID", "स्कूल का ईमेल")}>
          <input type="email" value={v.email} onChange={set("email")} className={input} />
        </Field>
        <Field label={t("Village / town", "गाँव / कस्बा")}>
          <input value={v.village} onChange={set("village")} className={input} />
        </Field>
        <Field label={t("PIN code", "पिन कोड")}>
          <input inputMode="numeric" maxLength={6} value={v.pinCode} onChange={set("pinCode")} className={input} />
        </Field>
        <Field label={t("Year of establishment", "स्थापना वर्ष")}>
          <input inputMode="numeric" maxLength={4} value={v.established} onChange={set("established")} className={input} />
        </Field>
        <Field label={t("Total teachers", "कुल शिक्षक")}>
          <input inputMode="numeric" value={v.totalTeachers} onChange={set("totalTeachers")} className={input} />
        </Field>
      </div>
      <div className="mt-4">
        <SaveButton onSave={save} />
      </div>
    </Section>
  );
}

function TextDetails() {
  const school = useSchool();
  const { t } = useLang();
  const [message, setMessage] = useState((school.principalMessage ?? samplePrincipalMessage(school)).join("\n\n"));
  const [vision, setVision] = useState(school.vision ?? DEFAULT_VISION.en);
  const [mission, setMission] = useState((school.mission ?? DEFAULT_MISSION.map((m) => m.en)).join("\n"));
  return (
    <>
      <Section title={t("Principal's message", "प्रधानाध्यापक का संदेश")}>
        <p className="mb-2 text-sm text-slate-500">{t("Leave an empty line between paragraphs.", "पैराग्राफ़ के बीच एक खाली लाइन छोड़ें।")}</p>
        <textarea rows={10} value={message} onChange={(e) => setMessage(e.target.value)} className={input} />
        <div className="mt-3">
          <SaveButton onSave={() => saveSchoolDetails({ principalMessage: paragraphs(message) }, "Update principal's message")} />
        </div>
      </Section>
      <Section title={t("Vision & Mission", "लक्ष्य और उद्देश्य")}>
        <div className="space-y-4">
          <Field label={t("Vision", "लक्ष्य")}>
            <textarea rows={3} value={vision} onChange={(e) => setVision(e.target.value)} className={input} />
          </Field>
          <Field label={t("Mission (one point per line)", "उद्देश्य (हर लाइन में एक बात)")}>
            <textarea rows={6} value={mission} onChange={(e) => setMission(e.target.value)} className={input} />
          </Field>
          <SaveButton onSave={() => saveSchoolDetails({ vision: vision.trim(), mission: lines(mission) }, "Update vision and mission")} />
        </div>
      </Section>
    </>
  );
}

type Row = Record<string, string>;

// Editable table for one list field (committee, houses, holidays, …).
function ListEditor({
  title,
  field,
  columns,
}: {
  title: string;
  field: "committee" | "houses" | "holidays" | "fees" | "achievements" | "alumni";
  columns: { key: string; label: string; placeholder?: string; type?: string }[];
}) {
  const school = useSchool();
  const { t } = useLang();
  const [rows, setRows] = useState<Row[]>(() => ((school[field] as unknown as Row[] | undefined) ?? []).map((r) => ({ ...r })));
  const blank = () => Object.fromEntries(columns.map((c) => [c.key, ""]));
  const update = (i: number, key: string, value: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  const clean = () =>
    rows
      .map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v)))
      .filter((r) => Object.keys(r).length);
  return (
    <Section title={title}>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-md bg-slate-50 p-2 sm:flex-row sm:items-center">
            {columns.map((c) => (
              <input
                key={c.key}
                type={c.type ?? "text"}
                aria-label={c.label}
                placeholder={c.placeholder ?? c.label}
                value={r[c.key] ?? ""}
                onChange={(e) => update(i, c.key, e.target.value)}
                className={`${input} sm:flex-1`}
              />
            ))}
            <button type="button" onClick={() => setRows(rows.filter((_, j) => j !== i))} className="self-start rounded px-2 py-2 text-sm text-red-600 hover:bg-red-50 sm:self-center">
              {t("Remove", "हटाएँ")}
            </button>
          </div>
        ))}
        {!rows.length && <p className="text-sm text-slate-500">{t("Nothing added yet.", "अभी कुछ नहीं जोड़ा गया।")}</p>}
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={() => setRows([...rows, blank()])} className="rounded-md px-4 py-2.5 font-semibold text-brand-700 ring-1 ring-brand-600">
          ➕ {t("Add row", "लाइन जोड़ें")}
        </button>
        <SaveButton onSave={() => saveSchoolDetails({ [field]: clean() } as Partial<SchoolExtra>, `Update ${field}`)} />
      </div>
    </Section>
  );
}

function InfrastructureEditor() {
  const school = useSchool();
  const { t } = useLang();
  const [items, setItems] = useState<Partial<Record<InfraKey, InfraItem>>>(() => ({ ...school.infrastructure }));
  const [uploading, setUploading] = useState<InfraKey | null>(null);
  const set = (key: InfraKey, change: InfraItem) => setItems((prev) => ({ ...prev, [key]: { ...prev[key], ...change } }));
  async function pick(key: InfraKey, file?: File) {
    if (!file) return;
    setUploading(key);
    const uploaded = await uploadFile(file);
    setUploading(null);
    if (uploaded) set(key, { photo: uploaded.path });
  }
  return (
    <Section title={t("Infrastructure", "भवन व सुविधाएँ")}>
      <div className="space-y-4">
        {INFRA_SECTIONS.map((s) => {
          const item = items[s.key];
          return (
            <div key={s.key} className="grid gap-3 rounded-md bg-slate-50 p-3 sm:grid-cols-[8rem_1fr]">
              <div>
                {item?.photo ? (
                  <img src={infraPhotoUrl(item.photo)} alt={s.en} className="aspect-[4/3] w-full rounded object-cover" />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center rounded bg-slate-200 text-xs text-slate-500">{t("No photo", "फ़ोटो नहीं")}</div>
                )}
              </div>
              <div className="space-y-2">
                <p className="font-semibold text-brand-800">{t(s.en, s.hi)}</p>
                <textarea rows={2} placeholder={t("Short description", "छोटा विवरण")} value={item?.text ?? ""} onChange={(e) => set(s.key, { text: e.target.value })} className={input} />
                <input type="file" accept="image/*" onChange={(e) => pick(s.key, e.target.files?.[0])} className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:font-semibold file:text-brand-700" />
                {uploading === s.key && <p className="text-xs text-slate-500">{t("Uploading photo…", "फ़ोटो अपलोड हो रही है…")}</p>}
              </div>
            </div>
          );
        })}
        <SaveButton onSave={() => saveSchoolDetails({ infrastructure: items }, "Update infrastructure")} />
      </div>
    </Section>
  );
}

function DisclosureEditor() {
  const school = useSchool();
  const { t } = useLang();
  const [answers, setAnswers] = useState<Record<string, string>>(() => ({ ...school.disclosure }));
  const [uploading, setUploading] = useState<string | null>(null);
  async function pick(id: string, file?: File) {
    if (!file) return;
    setUploading(id);
    const uploaded = await uploadFile(file);
    setUploading(null);
    if (uploaded) setAnswers((a) => ({ ...a, [id]: uploaded.path }));
  }
  // Rows with a value from the school data (name, U-DISE, …) are not edited here.
  const editable = DISCLOSURE_SECTIONS.map((s) => ({ ...s, rows: s.rows.filter((r) => !r.value) }));
  return (
    <Section title={t("Mandatory Disclosure", "अनिवार्य प्रकटीकरण")}>
      <p className="mb-3 text-sm text-slate-500">{t("Type the answer, or upload the certificate as a PDF or photo.", "जवाब लिखें, या प्रमाण पत्र PDF या फ़ोटो के रूप में अपलोड करें।")}</p>
      <div className="space-y-5">
        {editable.map((s) => (
          <div key={s.title} className="space-y-2">
            <h3 className="font-semibold text-brand-800">{t(s.title, s.titleHi)}</h3>
            {s.rows.map((r) => (
              <div key={r.id} className="grid gap-2 rounded-md bg-slate-50 p-2 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
                <span className="text-sm text-slate-700">{r.label}</span>
                <input value={answers[r.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [r.id]: e.target.value })} className={input} />
                <label className="cursor-pointer rounded-md px-3 py-2 text-center text-sm font-semibold text-brand-700 ring-1 ring-brand-600">
                  {uploading === r.id ? t("Uploading…", "अपलोड…") : `⬆ ${t("File", "फ़ाइल")}`}
                  <input type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => pick(r.id, e.target.files?.[0])} />
                </label>
              </div>
            ))}
          </div>
        ))}
        <SaveButton
          onSave={() =>
            saveSchoolDetails({ disclosure: Object.fromEntries(Object.entries(answers).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v)) }, "Update mandatory disclosure")
          }
        />
      </div>
    </Section>
  );
}

export function SchoolDetailsPage() {
  const { t } = useLang();
  const role = useStaffRole();
  const school = useSchool();
  const loaded = useContentLoaded();
  if (!role || !loaded) {
    return (
      <>
        <SchoolPageHeader title={t("School details", "स्कूल की जानकारी")} subtitle={school.name} />
        <PageBody>
          {role ? (
            <p className="text-slate-500">{t("Loading…", "लोड हो रहा है…")}</p>
          ) : (
            <button type="button" onClick={openStaffLogin} className={saveBtn}>
              🔐 {t("Log in to continue", "आगे बढ़ने के लिए लॉगिन करें")}
            </button>
          )}
        </PageBody>
      </>
    );
  }
  return (
    <>
      <SchoolPageHeader title={t("Edit school details", "स्कूल की जानकारी बदलें")} subtitle={t("Each part has its own Save button.", "हर भाग का अपना सेव बटन है।")} />
      <PageBody>
        <BasicDetails />
        <TextDetails />
        <ListEditor
          title={t("Management Committee (SMC / SMDC)", "विद्यालय प्रबंधन समिति")}
          field="committee"
          columns={[
            { key: "name", label: t("Name", "नाम") },
            { key: "designation", label: t("Designation", "पद"), placeholder: t("e.g. Chairperson", "जैसे: अध्यक्ष") },
            { key: "category", label: t("Category", "श्रेणी"), placeholder: t("e.g. Parent", "जैसे: अभिभावक") },
          ]}
        />
        <ListEditor
          title={t("School houses", "स्कूल हाउस")}
          field="houses"
          columns={[
            { key: "name", label: t("House name", "हाउस का नाम") },
            { key: "colour", label: t("Colour", "रंग") },
            { key: "motto", label: t("Motto", "आदर्श वाक्य") },
          ]}
        />
        <ListEditor
          title={t("Holiday list", "छुट्टियों की सूची")}
          field="holidays"
          columns={[
            { key: "date", label: t("Date", "तारीख़"), placeholder: t("e.g. 26 Jan 2027", "जैसे: 26 जनवरी 2027") },
            { key: "occasion", label: t("Occasion", "अवसर") },
          ]}
        />
        <ListEditor
          title={t("Fee structure", "फ़ीस")}
          field="fees"
          columns={[
            { key: "item", label: t("Item", "मद"), placeholder: t("e.g. Class 11 admission", "जैसे: कक्षा 11 एडमिशन") },
            { key: "amount", label: t("Amount", "राशि"), placeholder: "₹ 0" },
          ]}
        />
        <ListEditor
          title={t("Achievements", "उपलब्धियाँ")}
          field="achievements"
          columns={[
            { key: "year", label: t("Year", "वर्ष") },
            { key: "title", label: t("Achievement", "उपलब्धि") },
            { key: "detail", label: t("Details", "विवरण") },
          ]}
        />
        <ListEditor
          title={t("Alumni", "पूर्व छात्र")}
          field="alumni"
          columns={[
            { key: "name", label: t("Name", "नाम") },
            { key: "batch", label: t("Batch", "बैच"), placeholder: t("e.g. 2015", "जैसे: 2015") },
            { key: "now", label: t("Now", "अभी"), placeholder: t("e.g. Teacher, Ranchi", "जैसे: शिक्षक, राँची") },
          ]}
        />
        <InfrastructureEditor />
        <DisclosureEditor />
      </PageBody>
    </>
  );
}
